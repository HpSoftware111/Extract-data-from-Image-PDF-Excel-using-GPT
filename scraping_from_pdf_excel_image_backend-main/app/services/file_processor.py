from app.services.pdf_processor import process_pdf
from app.services.image_processor import process_image
from app.services.csv_processor import process_csv
from app.services.excel_processor import process_excel
from app.utils.progress import progress_store
from app.utils.csv_helper import create_csv, transform_csv
import pandas as pd
from io import BytesIO

async def process_file(
    content: bytes,
    filename: str,
    state: str,
    county: str,
    city: str,
    request_id: str,
    stateShort: str
):
    try:
        file_extension = filename.split('.')[-1].lower()
        
        # Convert Excel to CSV first for better performance
        if file_extension in ['xlsx', 'xls']:
            try:
                # Read Excel
                df = pd.read_excel(
                    BytesIO(content),
                    engine='openpyxl' if file_extension == 'xlsx' else 'xlrd'
                )
                # Convert to CSV in memory
                csv_buffer = BytesIO()
                df.to_csv(csv_buffer, index=False)
                content = csv_buffer.getvalue()
                file_extension = 'csv'  # Treat as CSV from here
            except Exception as e:
                print(f"Excel conversion error: {e}")
                # If conversion fails, fall back to original Excel processing
                pass

        processors = {
            "pdf": process_pdf,
            "csv": process_csv,
            "xlsx": process_excel,
            "xls": process_excel,
            "jpg": process_image,
            "jpeg": process_image,
            "png": process_image
        }
        
        processor = processors.get(file_extension)
        if not processor:
            raise ValueError(f"Unsupported file type: {file_extension}")
            
        result = await processor(
            content,
            state,
            county,
            city,
            request_id,
            stateShort
        )

        print("FILE PROCESSOR RESULT: ", result)
        
        # Create CSV from result
        # PDF/Image/Excel processors return {"page_0": {...}} format (nested)
        # CSV processor returns {"extracted_addresses": ..., "verified_addresses": ...} format (flat)
        # Detect format: if result has "page_0" key, it's nested (use isArray=True)
        # Otherwise, it's flat (use isArray=False)
        isArray = any(key.startswith('page_') for key in result.keys())
        csv_file = create_csv(result, isArray=isArray)
        print("CSV FILE: ", csv_file)
        transform_csv(csv_file, filename, request_id, stateShort, county, city)
        
        return result
        
    except Exception as e:
        progress_store.set(f"error:{request_id}", str(e))
        raise 