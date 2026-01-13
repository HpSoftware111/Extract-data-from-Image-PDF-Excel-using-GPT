from fastapi import BackgroundTasks, FastAPI, UploadFile, File, HTTPException, Form # type: ignore
from pdf2image import convert_from_bytes # type: ignore
from fastapi.responses import JSONResponse # type: ignore
import csv # type: ignore
import openai # type: ignore
import os
import io
import tempfile
import json
import base64
import pandas as pd # type: ignore
import googlemaps # type: ignore
from PIL import Image # type: ignore
from datetime import datetime
from supabase import create_client, Client # type: ignore
from typing import List, Dict
from pydantic import BaseModel # type: ignore
from pathlib import Path
import requests # type: ignore
from io import StringIO
from fastapi.middleware.cors import CORSMiddleware # type: ignore
from PyPDF2 import PdfReader # type: ignore
from app.constants import PROGRESS_STAGES, BATCH_SIZE
from app.utils.address_standardization import standardize_address, normalize_us_address, get_address_object_from_string, get_coordinates, clean_google_formatted_address
from app.config import settings
import uuid
from fastapi.exceptions import RequestValidationError # type: ignore
from geopy.geocoders import Nominatim # type: ignore
import asyncio
import re

app = FastAPI()

# Configure CORS using settings from environment
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Load configuration from environment variables
SUPABASE_URL = settings.SUPABASE_URL
SUPABASE_KEY = settings.SUPABASE_KEY
OPENAI_API_KEY = settings.OPENAI_API_KEY
GOOGLE_MAPS_API_KEY = settings.GOOGLE_MAPS_API_KEY
MODEL = settings.MODEL

# Initialize clients with environment variables
if SUPABASE_URL and SUPABASE_KEY:
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
else:
    # Fallback: create a dummy client if credentials are not provided
    # Note: This will fail if Supabase is actually used, but allows the app to start
    supabase: Client = None  # type: ignore

if OPENAI_API_KEY:
    client = openai.OpenAI(api_key=OPENAI_API_KEY)
else:
    raise ValueError("OPENAI_API_KEY is required. Please set it in your .env file.")

if GOOGLE_MAPS_API_KEY:
    gmaps_client = googlemaps.Client(key=GOOGLE_MAPS_API_KEY)
else:
    raise ValueError("GOOGLE_MAPS_API_KEY is required. Please set it in your .env file.")


UPLOAD_CHUNK_SIZE = 1024 * 1024  # 1MB chunks
TEMP_DIR = Path("temp_uploads")  # Create a directory for temporary files

# Ensure temp directory exists
TEMP_DIR.mkdir(exist_ok=True)

# Global dictionary to track progress
progress_tracker: Dict[str, float] = {}

def update_progress(request_id: str, progress: float) -> None:
    print(f"Updating progress for {request_id}: {progress}")
    progress_tracker[request_id] = round(progress, 1)

def encode_image_to_base64(image, max_size=(1024, 1024)):
    image.thumbnail(max_size)
    img_byte_arr = io.BytesIO()
    image.save(img_byte_arr, format='PNG')
    return base64.b64encode(img_byte_arr.getvalue()).decode("utf-8")

def ask_chatgpt(image):
    encoded_image = encode_image_to_base64(image)
    prompt = "You are a helpful assistant that responds in Markdown. Help me extract text from this image and return the data in a structured JSON format suitable for creating a table."
    prompt2 = "I will input images to you that will have addresses. I want you to accurately perform OCR on it, I want you to extract out only the addresses from the image and give me a list of addresses present in the data in a JSON response in a single key called addresses. The addresses should be in the format of '1234 Main St, Anytown, USA'"
    response = client.chat.completions.create(
        model=MODEL,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": [
                {"type": "text", "text": prompt2},
                {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{encoded_image}","detail": "high"}},
            ]}
        ],
    )
    json_data = response.choices[0].message.content
    return json_data

def ask_chatgpt_dataframe(data, state, county, city, request_id: str, stateShort):
    header = list(data.columns)
    data_str = data.to_string(index=False)

    prompt = (
        f"{data_str}\n\n"
        "The data I have provided contains addresses. "
        "Please extract only the addresses and return them as a JSON object under a single key called 'addresses'. The addresses should be in the format of '1234 Main St, Anytown, USA'"
    )

    response = client.chat.completions.create(
        model=MODEL,
        response_format={"type": "json_object"},
        messages=[  
            {"role": "system", "content": "You are a helpful assistant that extracts addresses from the data and responds with a JSON object."},
            {"role": "user", "content": prompt}
        ],
    )

    update_progress(request_id, 30)
    print("GPT: RESPONSE:", response.choices[0].message.content)
    
    try:
        json_data = json.loads(response.choices[0].message.content)
    except json.JSONDecodeError as e:
        print(f"Error decoding JSON: {e}")
        raise

    # Progress update after getting addresses (50%)
    update_progress(request_id, 40)

    verified_addresses = []
    addresses = json_data.get('addresses', [])

    for idx, addr in enumerate(addresses):
        verified_address = get_autocomplete_address(addr, state, county, city, stateShort)
        # time.sleep(0.05)  
        print("VERIFIED ADDRESS",verified_address)
        verified_addresses.append(verified_address)

        # Incremental progress during verification
        progress = 40 + (idx + 1) / len(addresses) * 40  # from 50% to 80%
        update_progress(request_id, progress)

    result = {
        "extracted_addresses": addresses,
        "verified_addresses": verified_addresses
    }
    print("VERIFIED ADDRESSES (api):", verified_addresses)
    # Finalize progress to 85%
    update_progress(request_id, PROGRESS_STAGES['VERIFICATION'])

    return result

def ask_chatgpt_text(data, state, county, city, request_id: str, stateShort, total_modules):

    prompt = (
        f"{data}\n\n"
        "The data I have provided contains addresses. "
        "Please extract only the addresses and return them as a JSON object under a single key called 'addresses'. The addresses should be in the format of '1234 Main St, Anytown, USA'"
    )

    response = client.chat.completions.create(
        model=MODEL,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You are a helpful assistant that extracts addresses from the data and responds with a JSON object."},
            {"role": "user", "content": prompt}
        ],
    )

    print("GPT: RESPONSE:", response.choices[0].message.content)
    
    try:
        json_data = json.loads(response.choices[0].message.content)
    except json.JSONDecodeError as e:
        print(f"Error decoding JSON: {e}")
        raise

    verified_addresses = []
    addresses = json_data.get('addresses', [])

    for idx, addr in enumerate(addresses):
        verified_address = get_autocomplete_address(addr, state, county, city, stateShort)
        print("VERIFIED ADDRESS",verified_address)
        verified_addresses.append(verified_address)
        
        current_progress = progress_tracker.get(request_id) or PROGRESS_STAGES['EXTRACTION']
        # Calculate progress safely
        progress_per_address = (
            (PROGRESS_STAGES['VERIFICATION'] - PROGRESS_STAGES['EXTRACTION']) / 
            total_modules / 
            max(len(addresses), 1)  # Prevent division by zero
        )
        new_progress = current_progress + progress_per_address
        update_progress(request_id, new_progress)
        
    result = {
        "extracted_addresses": addresses,
        "verified_addresses": verified_addresses
    }
    return result

def transform_csv(csv_file: io.StringIO, filename: str, request_id_str: str, state: str, county: str, city: str):
    csv_file.seek(0)
    csv_reader = csv.reader(csv_file)
    header = next(csv_reader)
    print("INSIDE TRANSFORM CSV")
    
    # Create in-memory CSV files for correct and error rows
    correct_csv = io.StringIO()
    error_csv = io.StringIO()
    correct_writer = csv.writer(correct_csv)
    error_writer = csv.writer(error_csv)

    # Write headers to both CSVs
    correct_writer.writerow(header)
    error_writer.writerow(header)

    filter_criteria_provided = state or county or city
    row_count = 0  # Counter for processed rows

    # Convert csv_reader to list to get total rows
    csv_file.seek(0)
    next(csv.reader(csv_file))  # Skip header again
    total_rows = sum(1 for row in csv.reader(csv_file))
    
    # Reset file position for actual processing
    csv_file.seek(0)
    next(csv_reader)  # Skip header once more
    status = True
    for row in csv_reader:
        if len(row) != 7:
            continue
        requested_address, full_address, address, stateCsv, cityCsv, zip_code, countyCsv = row
        status = True
        # if filter_criteria_provided:
        #     if not match_if_provided(normalize_county(county), normalize_county(countyCsv)):
        #         status = False
        #     if not match_if_provided(normalize_text(state), normalize_text(stateCsv)):
        #         status = False
        #     if not match_if_provided(normalize_text(city), normalize_text(cityCsv)):
        #         status = False


        # # Write row to the appropriate CSV based on the status
        # if status:
        #     correct_writer.writerow(row)
        #     print("trued data------------->", city, county, state, zip_code)
        #     print("trued data------------->", stateCsv, countyCsv, cityCsv)
        # else:
        #     error_writer.writerow(row)
        #     print("falsed data------------->", city, county, state, zip_code)
        #     print("falsed data------------->", stateCsv, countyCsv, cityCsv)
            
        # Update progress every 5 rows
        row_count += 1
        if row_count % 5 == 0:
            progress = PROGRESS_STAGES['CSV_GENERATION'] + (
                row_count / total_rows * 
                (PROGRESS_STAGES['COMPLETE'] - PROGRESS_STAGES['CSV_GENERATION'])
            )
            update_progress(request_id_str, round(progress, 1))
        # Check if the requested address already exists in the database
        existing = supabase.table('documents') \
            .select("id") \
            .eq("requested_address", requested_address) \
            .eq("request_id", request_id_str) \
            .execute()
        print("EXISTING:", existing.data)
        # Only insert if not found
        if not existing.data:
            data, count = supabase.table('documents').insert({
                "requested_address": requested_address,
                "formatted_address": full_address,
                "street_address": address,
                "state": stateCsv,
                "city": cityCsv,
                "zip": zip_code,
                "county": countyCsv,
                "status": status,
                "filename": filename,
                "request_id": request_id_str
            }).execute()
    update_progress(request_id_str, PROGRESS_STAGES['COMPLETE'])

    # Upload CSV files to Supabase storage
    upload_csv_to_supabase_storage(correct_csv, f"{request_id_str}_correct.csv")
    upload_csv_to_supabase_storage(error_csv, f"{request_id_str}_error.csv")

def upload_csv_to_supabase_storage(csv_data: io.StringIO, filename: str):
    csv_data.seek(0)
    # Create a temporary file for the CSV data
    with tempfile.NamedTemporaryFile(delete=False, suffix='.csv') as tmp_file:
        tmp_file.write(csv_data.getvalue().encode())
        tmp_file_path = tmp_file.name
    
    try:
        # Upload the temporary file to Supabase storage
        with open(tmp_file_path, 'rb') as file_data:
            supabase.storage.from_("documents").upload(
                path=filename,
                file=file_data,
                file_options={"content-type": "text/csv"}
            )
    finally:
        # Delete the temporary file
        os.remove(tmp_file_path)
        
def create_csv(dict_data, isArray=True):
    csv_file = io.StringIO()
    csv_writer = csv.writer(csv_file)
    csv_writer.writerow(["Requested Address","Full Address", "Address", "State", "City", "Zip", "County"])
    pages = dict_data.values() if isArray else [dict_data]
    for page in pages:
        verified_addresses = page.get('verified_addresses', [])
        for addr in verified_addresses:
            csv_writer.writerow([
                addr.get('requested_address',''),
                 addr.get('formatted_address', ''),
                addr.get('street', ''),
                addr.get('stateFound', ''),
                addr.get('cityFound', ''),
                addr.get('postal_code', ''),
                addr.get('county', ''),
                # addr.get('latitude', ''),
                # addr.get('longitude', ''),
                # addr.get('extracted_address', '')
            ])
    
    csv_file.seek(0)
    return csv_file

def get_autocomplete_address(extracted_address, state=None, county=None, city=None, stateShort=None, country="US"):
    try:
        count = 0
        components = {'country': [country]}
        location = None
        radius = None
        
        address_from_incomplete = extracted_address.split(',')[0]

        req_address = ", ".join(filter(None, [address_from_incomplete, city, county, stateShort, country]))
        incomplete_address = req_address
        # Normalize the address BEFORE sending to Google
        normalized_address = normalize_us_address(incomplete_address)
        # Build a general location for more relevant autocomplete
        location_query = ", ".join(filter(None, [city, county, state, country]))

        if location_query and location_query != country:
            geolocator = Nominatim(user_agent="myGeocoder")
            geocode_result = geolocator.geocode(location_query)
            if geocode_result:
                location = (geocode_result.latitude, geocode_result.longitude)
                radius = 50000

        # Google Places Autocomplete
        autocomplete_result = gmaps_client.places_autocomplete(
            input_text=normalized_address,
            components=components,
            location=location,
            radius=radius,
            session_token="12323"
        )

        count += 1

        if autocomplete_result:
            # Get the street name from autocomplete description
            street_from_autocomplete = autocomplete_result[0]['description'].split(',')[0]
            
            # Apply standardization to the street part
            standardized_street = standardize_address(street_from_autocomplete)
            place_id = autocomplete_result[0]['place_id']
            place_details = gmaps_client.place(place_id, session_token="12323")
            count += 1

            if place_details['status'] == 'OK':
                result = place_details['result']
                # Use standardized street part + rest of the address
                formatted_address = standardized_street + "," + ",".join(result['formatted_address'].split(',')[1:])
                # Apply your USPS-compliant logic to Google's result
                standardized_address = standardize_address(formatted_address)
                # Extract street portion
                street_address = standardized_address.split(',')[0]
                # Parse address components
                address_components = result['address_components']

                street = ""
                streetnumber = ""
                postal_code = ""
                stateFound = ""
                countyFound = ""
                cityFound = ""

                for component in address_components:
                    types = component['types']
                    name = component['long_name']

                    if 'route' in types:
                        street = standardize_address(name)
                    elif 'street_number' in types:
                        streetnumber = name
                    elif 'postal_code' in types:
                        postal_code = name
                    elif 'administrative_area_level_2' in types:
                        countyFound = name
                    elif 'administrative_area_level_1' in types:
                        stateFound = component['short_name']
                    elif 'locality' in types:
                        cityFound = name
                    elif 'postal_town' in types and not cityFound:
                        cityFound = name
                    elif 'sublocality_level_1' in types and not cityFound:
                        cityFound = name
                    elif 'administrative_area_level_3' in types and not cityFound:
                        cityFound = name
                    elif 'neighborhood' in types and not cityFound:
                        cityFound = name

                if formatted_address == f"{state}, {county}, {city}" or formatted_address == "United States":
                    formatted_address = f"{incomplete_address},{state},{country}"
            
            autocomplete_address = autocomplete_result[0]['description']
            address_without_street = autocomplete_address.split(',')[1:]
            if not cityFound:
                cityFound = address_without_street[0]
            street_address = autocomplete_address.split(',')[0]
            standardized_street = standardize_address(street_address)
            formatted_address = f"{standardized_street},{','.join(address_without_street)}"
            longitude, latitude = get_coordinates(autocomplete_address)

        return {
            'requested_address': req_address,
            'formatted_address': formatted_address if 'formatted_address' in locals() else incomplete_address,
            'street': street_address if 'street_address' in locals() else incomplete_address,
            'postal_code': postal_code,
            'county': countyFound,
            'stateFound': stateFound,
            'cityFound': cityFound,
            'extracted_address': extracted_address,
            'latitude': latitude,
            'longitude': longitude
        }

    except Exception as e:
        print("     16. ERROR:", e)
        return {
            'requested_address': req_address,
            'formatted_address': extracted_address,
            'street': extracted_address,
            'postal_code': "",
            'county': "",
            'stateFound': "",
            'cityFound': "",
            'extracted_address': extracted_address,
            'latitude': 0,
            'longitude': 0
        }

@app.get("/progress/{request_id}")
def get_progress(request_id: str):
    progress = progress_tracker.get(request_id)
    if progress is None:
        raise HTTPException(status_code=404, detail="Progress not found")
    response=JSONResponse(content={"progress": (progress)})
    return response

def process_file(temp_file_path: str, filename:str, state: str, county: str, city: str, request_id_str: str, stateShort:str):
    update_progress(request_id_str, PROGRESS_STAGES['INIT'])
    file_extension = filename.split(".")[-1].lower()
    file_content = Path(temp_file_path).read_bytes()
    update_progress(request_id_str, PROGRESS_STAGES['FILE_READ'])
    print(file_extension,filename)
    if file_extension == "csv":        
        #csv_file = io.StringIO(contents.decode("utf-8"))
        data = pd.read_csv(io.BytesIO(file_content))
        json_data = ask_chatgpt_dataframe(data, state, county, city,request_id_str,stateShort)
        print("json data====>", json_data)
        update_progress(request_id_str, PROGRESS_STAGES['VERIFICATION'])
        csv_file = create_csv(json_data,isArray=False)
        update_progress(request_id_str, PROGRESS_STAGES['CSV_GENERATION'])
        transform_csv(csv_file,filename,request_id_str,stateShort,county,city)
    elif file_extension in ["xlsx", "xls"]:
        print(f"Processing Excel file: {filename}")

        if file_extension == "xlsx":
            data = pd.read_excel(io.BytesIO(file_content), engine='openpyxl')
        else:
            data = pd.read_excel(io.BytesIO(file_content), engine='xlrd')

        # Check if data was read successfully
        if data.empty:
            raise HTTPException(
                status_code=400,
                detail="Excel file appears to be empty"
            )
        
        print(f"Successfully read Excel file with {len(data)} rows")
        json_data = ask_chatgpt_dataframe(data, state, county, city,request_id_str,stateShort)
        csv_file = create_csv(json_data,isArray=False)
        transform_csv(csv_file,filename,request_id_str,stateShort,county,city)
        
    elif file_extension == "pdf":
        print("PDF file processing...", filename)
        pdf = PdfReader(io.BytesIO(file_content))
        all_text = []
        total_pages = len(pdf.pages)
        text_extraction_failed = True

        # Try text extraction first
        for i, page in enumerate(pdf.pages):
            text = page.extract_text()
            if text.strip():
                all_text.append(text)
                text_extraction_failed = False
            progress = PROGRESS_STAGES['FILE_READ'] + (
                (i + 1) / total_pages * 
                (PROGRESS_STAGES['EXTRACTION'] - PROGRESS_STAGES['FILE_READ'])
            )
            update_progress(request_id_str, progress)

        # If text extraction failed, convert PDF to images
        if text_extraction_failed or not all_text:
            print("Text extraction failed, converting PDF to images...")
            try:
                # Convert PDF to images
                images = convert_from_bytes(file_content)
                total_images = len(images)
                all_addresses = {}
                all_verified_addresses = []
                all_extracted_addresses = []

                # Process each image
                for i, image in enumerate(images):
                    try:
                        # Update progress for image processing
                        progress = PROGRESS_STAGES['FILE_READ'] + (
                            (i + 1) / total_images * 
                            (PROGRESS_STAGES['EXTRACTION'] - PROGRESS_STAGES['FILE_READ'])
                        )
                        update_progress(request_id_str, progress)

                        # Process image using GPT vision
                        json_data = ask_chatgpt(image)
                        print(f"Image {i+1} OCR result:", json_data)
                        
                        data = json.loads(json_data)
                        addresses = data.get('addresses', [])
                        
                        # Verify addresses
                        verified_addresses = []
                        for addr in addresses:
                            try:
                                verified_address = get_autocomplete_address(addr, state, county, city, stateShort)
                                print("VERIFIED ADDRESS",verified_address)
                                verified_addresses.append(verified_address)
                            except Exception as e:
                                print(f"Error verifying address: {e}")
                                continue

                        all_verified_addresses.extend(verified_addresses)
                        all_extracted_addresses.extend(addresses)

                    except Exception as e:
                        print(f"Error processing image {i+1}: {e}")
                        continue

                all_addresses['verified_addresses'] = all_verified_addresses
                all_addresses['extracted_addresses'] = all_extracted_addresses

            except Exception as e:
                print(f"Error converting PDF to images: {e}")
                raise HTTPException(status_code=500, detail="Failed to process PDF")

        else:
            # Process extracted text if successful
            batched_text = [
                "\n=== PAGE BREAK ===\n".join(all_text[i:i + BATCH_SIZE])
                for i in range(0, len(all_text), BATCH_SIZE)
            ]
            all_addresses = {}
            all_verified_addresses = []
            all_extracted_addresses = []
            
            print("TOTAL PAGES:", total_pages)
            print("BATCHED TEXT LENGTH:", len(batched_text))
            
            for i, batch in enumerate(batched_text):
                addresses = ask_chatgpt_text(batch, state, county, city, request_id_str, stateShort, len(batched_text))
                all_verified_addresses.extend(addresses.get('verified_addresses',[]))
                all_extracted_addresses.extend(addresses.get('extracted_addresses',[]))
                progress = PROGRESS_STAGES['EXTRACTION'] + (
                    (i + 1) / len(batched_text) * 
                    (PROGRESS_STAGES['VERIFICATION'] - PROGRESS_STAGES['EXTRACTION'])
                )
                update_progress(request_id_str, progress)

            all_addresses['verified_addresses'] = all_verified_addresses
            all_addresses['extracted_addresses'] = all_extracted_addresses

        print("STARTING CSV GENERATION")
        csv_file = create_csv(all_addresses, isArray=False)
        print("CSV GENERATED")
        transform_csv(csv_file, filename, request_id_str, stateShort, county, city)
        
    elif file_extension in ["jpg", "jpeg", "png"]:
        print("Image file processing...", filename)
        images = [Image.open(io.BytesIO(file_content))]
        dict_data = {}
        total_images = len(images)
        print("Total images:", total_images)
        cumulative_progress = 0 
        for i, image in enumerate(images):
            try:
                json_data = ask_chatgpt(image)
                print("json data====>", json_data)
                dict_data[f"page_{i}.png"] = json.loads(json_data)
                verified_addresses = []
                addresses = dict_data[f"page_{i}.png"].get('addresses', [])
                total_addresses = len(addresses)

                # Calculate incremental progress for each address
                if total_addresses > 0:
                    incremental_progress = (75 / total_images) / total_addresses
                else:
                    incremental_progress = 0

                for addr in addresses:
                    try:
                        verified_address = get_autocomplete_address(addr, state, county, city,stateShort)
                        print("VERIFIED ADDRESS",verified_address)
                        verified_addresses.append(verified_address)
                    except Exception as e:
                        continue

                    # Update progress for each address processed
                    cumulative_progress += incremental_progress
                    update_progress(request_id_str, cumulative_progress)

                dict_data[f"page_{i}.png"]['verified_addresses'] = verified_addresses
                with open('sda.json','w') as file:
                    json.dump(dict_data,file,indent=4)
            except Exception as e:
                print(e)
                continue
        csv_file = create_csv(dict_data)
            #data, count = supabase.table('documents').insert({"client_name": client_name,"client_last_name": client_last,"court_name": court_name,"UTT":utt_number,"result": finalized_array}).execute()
        transform_csv(csv_file,filename,request_id_str,stateShort,county,city)      
        

    else:
        raise HTTPException(status_code=400, detail="Unsupported file type")


@app.post("/upload/file/")
async def upload_file(
    background_tasks: BackgroundTasks,
    state: str = Form(None),
    stateShort: str = Form(None),
    county: str = Form(None),
    city: str = Form(None),
    file: UploadFile = File(..., description="Upload a file")
):
    request_id = str(uuid.uuid4())
    
    temp_file_path = TEMP_DIR / f"{request_id}_{file.filename}"
    
    try:
        print("=========== Uploading file ===========")
        print("State",state)
        print("StateShort",stateShort)
        print("County",county)
        print("City",city)
        # Stream the file to disk in chunks
        with open(temp_file_path, "wb") as buffer:
            while chunk := await file.read(UPLOAD_CHUNK_SIZE):
                buffer.write(chunk)

        # Process the file content directly without temporary file
        background_tasks.add_task(
            process_file,
            str(temp_file_path),
            file.filename,
            state,
            county,
            city,
            request_id,
            stateShort
        )

        return JSONResponse({
            "request_id": request_id,
            "message": "Processing started",
        })

    except Exception as e:
        print(f"Upload error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred while processing the file: {str(e)}"
        )

# Add exception handler for large files
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc):
    return JSONResponse(
        status_code=413,
        content={
            "detail": "File size too large. Please try a smaller file or contact support.",
            "error": str(exc)
        }
    )

# Model for the processed data
class ProcessedData(BaseModel):
    id: int
    request_id: str
    formatted_address: str
    street_address: str
    state: str
    city: str
    zip: str
    county: str
    status: bool
    filename: str

@app.get("/get_processed_data/{request_id}")
async def get_processed_data(request_id: str , stateShort: str ='' , countycsv: str=''):
    try:
        response = supabase.from_('documents').select('*').eq('request_id', request_id).execute()        
        #print(response)
        data = response.data
        tasks = []

        for record in data:
            print("record******************************",record)
            doc_id = record['id']
            city = (record.get('city') or '').strip()
            county = (record.get('county') or '').strip()
            state = (record.get('state') or '').strip()
            zip_code = (record.get('zip') or '').strip()

            # If any important field is missing
            if not city or not county or not state or not zip_code:
                print(f"Enriching ID {doc_id}...")

                # ✅ Don't call the function here — just prepare the coroutine
                update_address(
                    id=doc_id,
                    stateShort=state or '',
                    countycsv=county or '',
                    citycsv=city or ''
                )
                await asyncio.sleep(0.05)  # Optional: Add a small delay to avoid overwhelming the API
        response = supabase.from_('documents').select('*').eq('request_id', request_id).execute()        
        #print(response)
        data = response.data
        return {"data": data}

    except Exception as e:
        print("Error in enrich_incomplete_addresses:", str(e))
        raise HTTPException(status_code=500, detail="Internal Server Error")



class CorrectCsvData(BaseModel):
    correctCsvData: list
class Item(BaseModel):
    id: str
    city:str
    county:str
    created_at:str
    filename:str
    formatted_address:str
    request_id:str
    state:str
    status:str
    street_address:str
    zip:str
# Define the API endpoint
@app.get("/sendforskiptrace/{request_id}")
async def send_to_batchdata(request_id: str):
    # Fetch correct data from the database
    correctCsvData = supabase.from_('documents').select('*').eq('request_id', request_id).eq('status', 'true').execute()

    # Prepare the payload for the API request
    payload = {"requests": []}
    
    # Store payload data to merge later with API response
    payload_data = []

    for entry in correctCsvData.data:
        response_json = entry.get('batch_data_response', {})
        match_count = response_json.get("results", {}).get("meta", {}).get("results", {}).get("matchCount", 0)
        print(match_count)
        # Check if match count is 1
        if match_count == 1:
            properties = response_json.get("results", {}).get("properties", [])
            for property in properties:
                owner = property.get("owner", {})
                address = property.get("address", {})
                mailing_address = owner.get("mailingAddress", {})

                # Build the request for each matched property
                skip_trace_request = {
                    "name": {
                        "full": owner.get("fullName", ""),
                        "first": next((name.get("first", "") for name in owner.get("names", [])), ""),
                        "last": next((name.get("last", "") for name in owner.get("names", [])), ""),
                    },
                    "propertyAddress": {
                        "street": entry.get('street_address',''),
                        "city": entry.get('city'),
                        "state": entry.get('state'),
                        "zip": entry.get('zip')
                    },
                    "mailingAddress": {
                        "street": mailing_address.get("street", ""),
                        "city": mailing_address.get("city", ""),
                        "state": mailing_address.get("state", ""),
                        "zip": mailing_address.get("zip", ""),
                    },
                    "county": entry.get('county')
                }

                # Save fields required for the CSV from the payload
                payload_entry = {
                    "Input_First_Name": skip_trace_request["name"]["first"],
                    "Input_Last_Name": skip_trace_request["name"]["last"],
                    "Input_Mailing_Address": skip_trace_request["mailingAddress"]["street"],
                    "Input_Mailing_City": skip_trace_request["mailingAddress"]["city"],
                    "Input_Mailing_State": skip_trace_request["mailingAddress"]["state"],
                    "Input_Mailing_Zip": skip_trace_request["mailingAddress"]["zip"],
                    "Input_Property_Address": skip_trace_request["propertyAddress"]["street"],
                    "Input_Property_City": skip_trace_request["propertyAddress"]["city"],
                    "Input_Property_State": skip_trace_request["propertyAddress"]["state"],
                    "Input_Property_Zip": skip_trace_request["propertyAddress"]["zip"]
                }

                payload_data.append(payload_entry)
                payload["requests"].append(skip_trace_request)
    
    # Proceed only if there are any matched properties
    if payload["requests"]:
        # Define the URL and headers for the external API
        url = "https://api.batchdata.com/v1/property/skip-trace"
        headers = {
            "Authorization": "Bearer Hlb5Q0b5hJlKWKqJH2XoujssxwEusuA1dTH2CgHl",
            "Content-Type": "application/json",
            "Accept": "application/json, application/xml"
        }

        # Send the request to the external API
        response = requests.post(url, json=payload, headers=headers)

        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail="Error from external API")

        # Parse and flatten the response
        responseJson = response.json()
        with open("flatten_response.json",'w') as file:
            json.dump(responseJson.get("results"),file,indent=4)
        flattened_data = []
        for person, payload_entry in zip(responseJson.get("results", {}).get("persons", []), payload_data):
            flattened_person = flatten_json(person)

            # Merge the payload fields with the flattened API response data
            flattened_person.update(payload_entry)
            flattened_data.append(flattened_person)
        with open("flatten_last.json",'w') as file:
            json.dump(flattened_data,file,indent=4)
        # Collect all unique headers (keys from the flattened data)
        required_headers = [
            "Input_First_Name", "Input_Last_Name", "Input_Mailing_Address", "Input_Mailing_City",
            "Input_Mailing_State", "Input_Mailing_Zip", "Input_Property_Address", "Input_Property_City",
            "Input_Property_State", "Input_Property_Zip", "OWNER_FIRST_NAME", "OWNER_LAST_NAME",
            "Data_Mailing_Address", "Data_Mailing_City", "Data_Mailing_State", "Data_Mailing_Zip",
            "Phone1_Number", "Phone1_Type", "Phone2_Number", "Phone2_Type", "Phone3_Number", "Phone3_Type",
            "Phone4_Number", "Phone4_Type", "Phone5_Number", "Phone5_Type", "Phone6_Number", "Phone6_Type",
            "Phone7_Number", "Phone7_Type", "Phone8_Number", "Phone8_Type", "Phone9_Number", "Phone9_Type",
            "Phone10_Number", "Phone10_Type", "Email1", "Email2", "Email3", "LITIGATOR", "USPS_DELIVERABLE"
        ]

        # Convert data to CSV with only the required headers
        csv_output = StringIO()
        csv_writer = csv.DictWriter(csv_output, fieldnames=required_headers)
        csv_writer.writeheader()
        field_mapping = {
        "OWNER_FIRST_NAME": "property_owner_name_first",  # Assuming the first name in the names list is the owner's first name
        "OWNER_LAST_NAME": "property_owner_name_last",   # Assuming the last name in the names list is the owner's last name
        "Data_Mailing_Address": "property_owner_mailingAddress_street",
        "Data_Mailing_City": "property_owner_mailingAddress_city",
        "Data_Mailing_State": "property_owner_mailingAddress_state",
        "Data_Mailing_Zip": "property_owner_mailingAddress_zip",
        "Phone1_Number": "phoneNumbers_0_number",        # Assuming the first phone in the phones list is Phone1
        "Phone1_Type": "phoneNumbers_0_type",            # Assuming the first phone in the phones list is Phone1's type
        "Phone2_Number": "phoneNumbers_1_number",        # Assuming the second phone in the phones list is Phone2
        "Phone2_Type": "phoneNumbers_1_type",            # Assuming the second phone in the phones list is Phone2's type
        "Phone3_Number": "phoneNumbers_2_number",        # Assuming the third phone in the phones list is Phone3
        "Phone3_Type": "phoneNumbers_2_type",            # Assuming the third phone in the phones list is Phone3's type
        "Phone4_Number": "phoneNumbers_3_number",        # Assuming the fourth phone in the phones list is Phone4
        "Phone4_Type": "phoneNumbers_3_type",            # Assuming the fourth phone in the phones list is Phone4's type
        "Phone5_Number": "phoneNumbers_4_number",        # Assuming the fifth phone in the phones list is Phone5
        "Phone5_Type": "phoneNumbers_4_type",            # Assuming the fifth phone in the phones list is Phone5's type
        "Phone6_Number": "phoneNumbers_5_number",        # Assuming the sixth phone in the phones list is Phone6
        "Phone6_Type": "phoneNumbers_5_type",            # Assuming the sixth phone in the phones list is Phone6's type
        "Phone7_Number": "phoneNumbers_6_number",        # Assuming the seventh phone in the phones list is Phone7
        "Phone7_Type": "phoneNumbers_6_type",            # Assuming the seventh phone in the phones list is Phone7's type
        "Phone8_Number": "phoneNumbers_7_number",        # Assuming the eighth phone in the phones list is Phone8
        "Phone8_Type": "phoneNumbers_7_type",            # Assuming the eighth phone in the phones list is Phone8's type
        "Phone9_Number": "phoneNumbers_8_number",        # Assuming the ninth phone in the phones list is Phone9
        "Phone9_Type": "phoneNumbers_8_type",            # Assuming the ninth phone in the phones list is Phone9's type
        "Phone10_Number": "phoneNumbers_9_number",       # Assuming the tenth phone in the phones list is Phone10
        "Phone10_Type": "phoneNumbers_9_type",           # Assuming the tenth phone in the phones list is Phone10's type
        "Email1": "emails_0_email",                      # Assuming the first email in the emails list is Email1
        "Email2": "emails_1_email",                      # Assuming the second email in the emails list is Email2
        "Email3": "emails_2_email",                      # Assuming the third email in the emails list is Email3
        "LITIGATOR": "litigator",                   # Assuming there's a direct key for litigator status
        "USPS_DELIVERABLE": "property_uspsDeliverable"       # Assuming there's a direct key for USPS deliverable status
        }
        for item in flattened_data:
            filtered_item = {}
            
            # Use field_mapping to match the keys in flattened_data with required_headers
            for header in required_headers:
                mapped_key = field_mapping.get(header)
                if mapped_key:
                    filtered_item[header] = item.get(mapped_key, '')  # Use the mapped key from the field_mapping
                else:
                    # If the header is not in field_mapping, look directly in the item
                    filtered_item[header] = item.get(header, '')
            
            csv_writer.writerow(filtered_item)
        
        # Upload the CSV to Supabase storage
        upload_csv_to_supabase_storage(csv_output, f"{request_id}_skip_trace.csv")
        expiry_duration = 60 * 60  # URL valid for 1 hour (in seconds)
        signed_url_skp_trace = supabase.storage.from_('documents').create_signed_url(f"{request_id}_skip_trace.csv", expiry_duration)
        
        # Return the signed URL response
        response_data = {
            "skip_trace_csv": signed_url_skp_trace
        }
        response = JSONResponse(content=response_data)
        return response
    else:
        raise HTTPException(status_code=404, detail="No matched addresses found for skip tracing")


# Helper function to flatten JSON
def flatten_json(y, prefix=''):
    out = {}
    if isinstance(y, dict):
        for k, v in y.items():
            if isinstance(v, (dict, list)):
                out.update(flatten_json(v, f"{prefix}{k}_"))
            else:
                out[f"{prefix}{k}"] = v
    elif isinstance(y, list):
        for i, item in enumerate(y):
            out.update(flatten_json(item, f"{prefix}{i}_"))
    else:
        out[prefix[:-1]] = y
    return out


@app.get("/sendforproperty/{request_id}")
async def send_to_batchdata_prop(request_id: str):
    # Fetch data from the Supabase 'documents' table where request_id matches and status is 'true'
    correctCsvData = supabase.from_('documents').select('*').eq('request_id', request_id).eq('status', 'true').execute()

    if not correctCsvData.data:
        raise HTTPException(status_code=404, detail="No matching records found")

    # URL and headers for the external API
    url_all = "https://api.batchdata.com/v1/property/lookup/all-attributes"
    headers = {
        "Authorization": "Bearer Hlb5Q0b5hJlKWKqJH2XoujssxwEusuA1dTH2CgHl",
        "Content-Type": "application/json",
        "Accept": "application/json, application/xml"
    }

    flattened_data_all = []

    # Columns to include in the CSV, in the exact order specified
    desired_columns = [
        "address_street", "address_city", "address_state", "address_zip", "address_county",
        "owner_fullName", "owner_mailingAddress_street", "owner_mailingAddress_city",
        "owner_mailingAddress_state", "owner_mailingAddress_zip",
        "owner_names_0_full", "owner_names_0_first", "owner_names_0_middle", "owner_names_0_last",
        "owner_names_1_full", "owner_names_1_first", "owner_names_1_middle", "owner_names_1_last"
    ]
       
    # Iterate over each entry in correctCsvData
    for entry in correctCsvData.data:
        payload_all = {"requests": [
            {"address": {
                "street": entry.get('street_address', ''),
                "city": entry.get('city'),
                "state": entry.get('state'),
                "county": entry.get('county'),
                "zip": entry.get('zip')
            }}
        ]
        }

        # Send the request to the external API for each entry
        response_all = requests.post(url_all, json=payload_all, headers=headers)

      
        response_json_all = response_all.json()

        # Save the response to the database in the 'batch_data_response' column for the corresponding ID
        update_response = supabase.from_('documents').update({
            "batch_data_response": response_json_all
        }).eq('id', entry['id']).execute()

    

        # Function to flatten the JSON structure
        def flatten_json(y, prefix=''):
            out = {}
            if isinstance(y, dict):
                for k, v in y.items():
                    if isinstance(v, (dict, list)):
                        out.update(flatten_json(v, f"{prefix}{k}_"))
                    else:
                        out[f"{prefix}{k}"] = v
            elif isinstance(y, list):
                for i, item in enumerate(y):
                    out.update(flatten_json(item, f"{prefix}{i}_"))
            else:
                out[prefix[:-1]] = y
            return out

        for property in response_json_all.get("results", {}).get("properties", []):
            flattened_property = flatten_json(property)
            # Filter and order the flattened data based on the desired columns
            filtered_property = {col: flattened_property.get(col, '') for col in desired_columns}
            flattened_data_all.append(filtered_property)

    # Create CSV data from the filtered and ordered data
    csv_output_all = StringIO()
    csv_writer_all = csv.DictWriter(csv_output_all, fieldnames=desired_columns)
    csv_writer_all.writeheader()
    csv_writer_all.writerows(flattened_data_all)
    csv_data_all = csv_output_all.getvalue()

    # Upload the CSV file to Supabase storage
    upload_csv_to_supabase_storage(csv_output_all, f"{request_id}_property_attr.csv")
    expiry_duration = 60 * 60  # URL valid for 1 hour (in seconds)
    
    signed_url_property = supabase.storage.from_('documents').create_signed_url(f"{request_id}_property_attr.csv", expiry_duration)
    response_data = {
        "property_attr_csv": signed_url_property
    }
    
    response = JSONResponse(content=response_data)
    return response

@app.get("/get_signed_url_skip/{request_id}")
async def get_signed_url_skip(request_id: str):
    try:
        skip_trace_key = f"{request_id}_skip_trace.csv"
        
        # Check if files exist
        files_list = supabase.storage.from_("documents").list()
        skip_trace_exists = any(file['name'] == skip_trace_key for file in files_list)
        expiry_duration = 60 * 60 
        # Generate signed URLs if files exist, otherwise return "No doc found"
        if skip_trace_exists:
            signed_url_skip_trace = supabase.storage.from_("documents").create_signed_url(skip_trace_key, expiry_duration)
        else:
            signed_url_skip_trace = "No doc found"

        
        
        response_data = {
            "skip_trace_csv": signed_url_skip_trace
        }
        
        response = JSONResponse(content=response_data)
        return response
    
    except Exception as e:
        raise HTTPException(status_code=500, detail="An error occurred while generating signed URLs")


@app.get("/get_signed_url_property/{request_id}")
async def get_signed_url_property(request_id: str):
    try:
        
        property_attr_key = f"{request_id}_property_attr.csv"
        
        # Check if files exist
        files_list = supabase.storage.from_("documents").list()
        property_attr_exists = any(file['name'] == property_attr_key for file in files_list)
        
        # Generate signed URLs if files exist, otherwise return "No doc found"
        expiry_duration = 60 * 60 
        if property_attr_exists:
            signed_url_property_attr = supabase.storage.from_("documents").create_signed_url(property_attr_key, expiry_duration)
        else:
            signed_url_property_attr = "No doc found"
        
        response_data = {
            "property_attr_csv": signed_url_property_attr
        }
        
        response = JSONResponse(content=response_data)
        return response
    
    except Exception as e:
        raise HTTPException(status_code=500, detail="An error occurred while generating signed URLs")
@app.get("/get_all_data/")
async def get_processed_data():
    try:
        response = supabase.from_('documents').select('*').execute()
        

        #print(response)
        data = response.data
        if not data:
            raise HTTPException(status_code=404, detail="Data not found")
        return {"data": data}
    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/set_status_false/{id}")
async def set_status_false(id: str):
    try:
        update_response = supabase.table('documents').update({
            'status': False
        }).eq('id', id).execute()


    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating the row in the table: {str(e)}")

    response = JSONResponse(content={"message": "Status updated to false successfully"})
    return response

@app.get("/set_status_true/{id}")
async def set_status_true(id: str):
    try:
        update_response = supabase.table('documents').update({
            'status': True
        }).eq('id', id).execute()


    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating the row in the table: {str(e)}")

    response = JSONResponse(content={"message": "Status updated to true successfully"})
    return response
@app.get("/update-address/{id}/{stateShort}/{countycsv}/{cityscv}")
def update_address(id: int ,stateShort: str ='' , countycsv: str='' , citycsv: str='' ):
    # Fetch the requested address from the Supabase table
    try:
        response =  supabase.table('documents').select('*').eq('id', id).single().execute()
        # # if response.status_code != 200:
        # #     raise HTTPException(status_code=404, detail="Item not found")
        
        print("1. Update address response:", response.data)

        requested_address = response.data['requested_address']
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching requested address: {str(e)}")

    # Perform geocoding
    status = True
    try:
        geocode_result = gmaps_client.geocode(requested_address)
        if not geocode_result:
            raise HTTPException(status_code=404, detail="Geocode result not found")

        print("2. Geocode result:", geocode_result)
        formatted_address = geocode_result[0]['formatted_address']
        address_components = geocode_result[0]['address_components']
        if stateShort !="":
            filter_criteria_provided = True
        elif countycsv !="":
            filter_criteria_provided = True
        elif citycsv !="":
            filter_criteria_provided = True
        else:
            filter_criteria_provided=False
        print(formatted_address)
        print(address_components)
        #address = next((comp['long_name'] for comp in address_components if 'route' in comp['types']), None)
        state = next((comp['short_name'] for comp in address_components if 'administrative_area_level_1' in comp['types']), None)
        zip_code = next((comp['long_name'] for comp in address_components if 'postal_code' in comp['types']), None)
        # city =next((comp['long_name'] for comp in address_components if 'locality' in comp['types']), None)
        city = next(
            (comp['long_name'] for comp in address_components 
            if 'locality' in comp['types'] 
            or 'postal_town' in comp['types'] 
            or 'sublocality_level_1' in comp['types']),
            None
        )
        county = next((comp['long_name'] for comp in address_components if 'administrative_area_level_2' in comp['types']), None)
        if filter_criteria_provided:
            if not match_if_provided(state, stateShort):
                status = False
            if not match_if_provided(county, countycsv):
                status = False
            if not match_if_provided(city, citycsv):
                status = False
        if status == False:
            print("falsed data in update address------------->", city, county, state, zip_code)
            print("falsed data in update address------------->", stateShort, countycsv, citycsv)
        else:
            print(" data in update address------------->", city, county, state, zip_code)
            print(" data in update address------------->", stateShort, countycsv, citycsv)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error in geocoding: {str(e)}")
    print("stateShort:", stateShort)
    
    # Update the row in the Supabase table
    try:
        update_response = supabase.table('documents').update({
            'formatted_address': formatted_address,
            'street_address': formatted_address.split(',')[0],
            'status':status,
            'city':city,
            'state': state,
            'modified':1,
            'zip': zip_code,
            'county': county
        }).eq('id', id).execute()


    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating the row in the table: {str(e)}")

    response=JSONResponse( content={"message": "Address details updated successfully"})
    return response



class EditRowRequest(BaseModel):
    formatted_address: str
    street_address: str
    state: str
    city: str
    zip: str
    county: str



@app.post("/edit-row/")
async def edit_row(state: str = Form(None),formatted_address: str = Form(None),street_address: str = Form(None),city: str = Form(None),zip: str = Form(None),county: str = Form(None),row_id: str = Form(None)):
    # Fetch the requested address from the Supabase table
    
    print(row_id)
    # Update the row in the Supabase table
    try:
        update_response = supabase.table('documents').update({
            'formatted_address': formatted_address,
            'street_address': street_address,

            'city':city,
            'state': state,
            'modified':1,
            'zip': zip,
            'county': county
        }).eq('id', row_id).execute()


    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating the row in the table: {str(e)}")

    response=JSONResponse( content={"message": "Address details updated successfully"})
    return response

def match_if_provided(actual, expected):
    return not expected and not actual or (actual == expected)

def normalize_county(name: str) -> str:
    if not name:
        return ""
    return name.strip().lower().replace(" county", "").replace("county", "").strip()
def normalize_text(name: str) -> str:
    return name.strip().lower() if name else ""
def parse_address_fields(requested_address: str):
    # Clean up whitespace and split by commas
    parts = [part.strip() for part in requested_address.replace('\n', ' ').split(',') if part.strip()]

    # Initialize default values
    city = ''
    county = ''
    state = ''
    zip_code = ''

    # Helper patterns
    zip_pattern = re.compile(r'\b\d{5}(?:-\d{4})?\b')  # US ZIP code pattern
    state_pattern = re.compile(r'\b[A-Z]{2}\b')        # State abbreviation (e.g., GA)

    for part in parts:
        if 'county' in part.lower():
            county = part
        elif zip_pattern.search(part):
            zip_code = zip_pattern.search(part).group()
        elif state_pattern.search(part):
            state = state_pattern.search(part).group()
        elif not city:  # Assume the first unknown part is city
            city = part

    return {
        'city': city,
        'county': county,
        'state': state,
        'zip_code': zip_code
    }





if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
