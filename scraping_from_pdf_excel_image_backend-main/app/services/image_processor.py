from io import BytesIO
from PIL import Image
from app.services.address_service import verify_addresses
from app.utils.progress import update_progress
from app.constants import PROGRESS_STAGES
import json

async def process_image(
    content: bytes,
    state: str,
    county: str,
    city: str,
    request_id: str,
    stateShort: str
) -> dict:
    """
    Process an image file to extract and verify addresses.
    """
    try:
        update_progress(request_id, PROGRESS_STAGES['FILE_READ'])
        
        # Open image from bytes
        image = Image.open(BytesIO(content))
        update_progress(request_id, PROGRESS_STAGES['EXTRACTION'])
        
        # Import ask_chatgpt locally to avoid circular import
        from app.services.gpt_service import ask_chatgpt
        
        # Extract addresses using GPT Vision
        json_response = await ask_chatgpt(image)
        json_data = json.loads(json_response)
        addresses = json_data.get('addresses', [])
        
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
        print(f"Image processing error: {e}")
        raise