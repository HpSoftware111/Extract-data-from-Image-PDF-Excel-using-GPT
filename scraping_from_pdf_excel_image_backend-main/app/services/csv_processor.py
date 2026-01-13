import pandas as pd
import json
from io import BytesIO
import io
from app.services.gpt_service import extract_addresses
from app.services.address_service import verify_addresses
from app.utils.progress import update_progress
from app.constants import MAX_ROWS, PROGRESS_STAGES, BATCH_SIZE

async def process_csv(
    content: bytes,
    state: str,
    county: str,
    city: str,
    request_id: str,
    stateShort: str
) -> dict:
    try:
        
        # Read CSV efficiently
        data = pd.read_csv(
            io.BytesIO(content),
            # Optimize CSV reading
            on_bad_lines='skip',  # Skip problematic lines
            low_memory=True,      # Memory efficient for large files
        )
            
        # Limit rows if needed
        if len(data) > MAX_ROWS:
            data = data.head(MAX_ROWS)

        data_str = data.to_string(index=False)
        update_progress(request_id, PROGRESS_STAGES['FILE_READ'])
        
        # Extract addresses
        addresses = await extract_addresses(data_str)
        update_progress(request_id, PROGRESS_STAGES['EXTRACTION'])
        
        print("GPT RESPONSE CSV: ", addresses)
        
        # Verify addresses
        verified_addresses = await verify_addresses(
            addresses,
            state,
            county,
            city,
            stateShort,
            request_id
        )

        print("Verified Addresses from CSV: ", verified_addresses)
        
        return {
            "extracted_addresses": addresses,
            "verified_addresses": verified_addresses
        }
        
    except pd.errors.EmptyDataError:
        print("CSV file is empty")
        return {
            "extracted_addresses": [],
            "verified_addresses": []
        }
    except Exception as e:
        print(f"CSV processing error: {e}")
        raise 