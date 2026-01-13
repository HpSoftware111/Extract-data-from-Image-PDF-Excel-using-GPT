from fastapi import APIRouter, BackgroundTasks, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse
from app.services.file_processor import process_file
from app.services.address_service import get_autocomplete_address
from app.models.schemas import UploadResponse, ProgressResponse
from app.utils.progress import update_progress, progress_store
import uuid
from app.utils.helpers import supabase
router = APIRouter()

@router.post("/upload/file/", response_model=UploadResponse)
async def upload_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    state: str = Form(None),
    stateShort: str = Form(None),
    county: str = Form(None),
    city: str = Form(None),
):
    request_id = str(uuid.uuid4())
    update_progress(request_id, 5)
    
    file_content = await file.read()
    update_progress(request_id, 10)
    background_tasks.add_task(
        process_file,
        file_content,
        file.filename,
        state,
        county,
        city,
        request_id,
        stateShort
    )
    
    return {"request_id": request_id, "message": "Processing started"}

@router.get("/progress/{request_id}", response_model=ProgressResponse)
async def get_progress(request_id: str):
    try:
        progress = progress_store.get(f"progress:{request_id}")
        error = progress_store.get(f"error:{request_id}")
        
        if error:
            return {
                "status": "error",
                "error": error,
                "progress": 0
            }
            
        return {
            "status": "processing",
            "progress": int(progress) if progress else 0
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

@router.get("/get_processed_data/{request_id}")
async def get_processed_data(request_id: str):
    """
    Retrieve processed data for a given request_id.
    Returns empty array if no data found (processing may still be in progress or no addresses were extracted).
    """
    try:
        print(f"~~~~~~~~~ GETTING PROCESSED DATA for request_id: {request_id} ~~~~~~~~~")
        
        # Check for processing errors first
        error = progress_store.get(f"error:{request_id}")
        if error:
            print(f"Processing error found for {request_id}: {error}")
            return {
                "data": [],
                "error": error,
                "status": "error"
            }
        
        # Query database for processed documents
        response = supabase.table('documents').select('*').eq('request_id', request_id).execute()
        results = response.data if response.data else []
        
        print(f"Found {len(results)} records for request_id: {request_id}")
        
        # Return empty array instead of 404 - let frontend handle empty state
        # This allows frontend to distinguish between:
        # - Processing still in progress (empty array)
        # - Processing complete with no addresses (empty array)
        # - Processing failed (error status)
        return {"data": results}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error getting processed data for {request_id}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/update-address/{id}/{stateShort}/{countycsv}/{citycsv}")
async def update_address(id: int, stateShort: str = "None", countycsv: str = "None", citycsv: str = "None"):
    """
    Update/retry address verification for a specific document ID.
    """
    try:
        # Convert "None" strings to empty strings
        stateShort = "" if stateShort == "None" else stateShort
        countycsv = "" if countycsv == "None" else countycsv
        citycsv = "" if citycsv == "None" else citycsv
        
        # Fetch the requested address from the database
        response = supabase.table('documents').select('*').eq('id', id).single().execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="Document not found")
        
        requested_address = response.data.get('requested_address', '')
        if not requested_address:
            raise HTTPException(status_code=400, detail="No requested_address found for this document")
        
        print(f"Updating address for ID {id}: {requested_address}")
        
        # Use get_autocomplete_address to verify the address
        verified_result = get_autocomplete_address(
            requested_address,
            state=None if not stateShort else stateShort,
            county=None if not countycsv else countycsv,
            city=None if not citycsv else citycsv,
            stateShort=stateShort if stateShort else None,
            country="US"
        )
        
        # Determine status based on filtering criteria
        status = True
        if stateShort or countycsv or citycsv:
            # Check if the verified result matches the filter criteria
            if stateShort and verified_result.get('stateFound') != stateShort:
                status = False
            if countycsv and verified_result.get('countyFound') != countycsv:
                status = False
            if citycsv and verified_result.get('cityFound') != citycsv:
                status = False
        
        # Update the document in the database
        update_data = {
            'formatted_address': verified_result.get('formatted_address', ''),
            'street_address': verified_result.get('street', ''),
            'status': status,
            'city': verified_result.get('cityFound', ''),
            'state': verified_result.get('stateFound', ''),
            'modified': 1,
            'zip': verified_result.get('postal_code', ''),
            'county': verified_result.get('countyFound', '')
        }
        
        update_response = supabase.table('documents').update(update_data).eq('id', id).execute()
        
        print(f"Address updated successfully for ID {id}")
        return JSONResponse(content={"message": "Address details updated successfully"})
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating address: {e}")
        raise HTTPException(status_code=500, detail=f"Error updating address: {str(e)}")

@router.post("/edit-row/")
async def edit_row(
    state: str = Form(None),
    formatted_address: str = Form(None),
    street_address: str = Form(None),
    city: str = Form(None),
    zip: str = Form(None),
    county: str = Form(None),
    row_id: str = Form(None)
):
    """
    Edit/update a row in the documents table.
    Accepts form data with address fields and updates the document by ID.
    """
    try:
        if not row_id:
            raise HTTPException(status_code=400, detail="row_id is required")
        
        print(f"Editing row with ID: {row_id}")
        
        # Prepare update data (only include fields that are provided)
        update_data = {
            'modified': 1
        }
        
        if formatted_address is not None:
            update_data['formatted_address'] = formatted_address
        if street_address is not None:
            update_data['street_address'] = street_address
        if city is not None:
            update_data['city'] = city
        if state is not None:
            update_data['state'] = state
        if zip is not None:
            update_data['zip'] = zip
        if county is not None:
            update_data['county'] = county
        
        # Update the row in the database
        update_response = supabase.table('documents').update(update_data).eq('id', row_id).execute()
        
        if not update_response.data:
            raise HTTPException(status_code=404, detail=f"Document with ID {row_id} not found")
        
        print(f"Row {row_id} updated successfully")
        return JSONResponse(content={"message": "Row updated successfully"})
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating row: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error updating row: {str(e)}")

@router.get("/set_status_false/{id}")
async def set_status_false(id: str):
    """
    Set the status of a document to False (unmatched).
    """
    try:
        update_response = supabase.table('documents').update({
            'status': False
        }).eq('id', id).execute()
        
        if not update_response.data:
            raise HTTPException(status_code=404, detail=f"Document with ID {id} not found")
        
        return JSONResponse(content={"message": "Status updated to false successfully"})
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating status: {str(e)}")

@router.get("/set_status_true/{id}")
async def set_status_true(id: str):
    """
    Set the status of a document to True (matched).
    """
    try:
        update_response = supabase.table('documents').update({
            'status': True
        }).eq('id', id).execute()
        
        if not update_response.data:
            raise HTTPException(status_code=404, detail=f"Document with ID {id} not found")
        
        return JSONResponse(content={"message": "Status updated to true successfully"})
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating status: {str(e)}")