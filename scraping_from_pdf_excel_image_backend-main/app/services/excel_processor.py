import pandas as pd
from io import BytesIO
import io
from app.services.gpt_service import extract_addresses
from app.services.address_service import verify_addresses
from app.utils.progress import update_progress
from app.constants import MAX_ROWS, PROGRESS_STAGES

async def process_excel(
    content: bytes,
    state: str,
    county: str,
    city: str,
    request_id: str,
    stateShort: str
) -> dict:
    try:
        update_progress(request_id, PROGRESS_STAGES['FILE_READ'])
        
        # Detect if content is CSV or Excel
        try:
            # Try reading as CSV first (faster)
            data = pd.read_csv(io.BytesIO(content))
        except:
            # Fall back to Excel if CSV fails
            data = pd.read_excel(
                BytesIO(content),
                engine='openpyxl'
            )
            
        # Limit rows if needed
        if len(data) > MAX_ROWS:
            data = data.head(MAX_ROWS)
            
        # Convert to string format efficiently
        data_str = data.to_string(index=False)
        update_progress(request_id, PROGRESS_STAGES['EXTRACTION'])
        
        # Extract addresses
        addresses = await extract_addresses(data_str)
        update_progress(request_id, PROGRESS_STAGES['GPT_PROCESSING'])
        
        # Verify addresses
        verified_addresses = await verify_addresses(
            addresses,
            state,
            county,
            city,
            stateShort,
            request_id
        )
        
        return {
            "page_0": {
                "addresses": addresses,
                "verified_addresses": verified_addresses
            }
        }
        
    except Exception as e:
        print(f"Data processing error: {e}")
        raise 