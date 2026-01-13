from openai import AsyncOpenAI # type: ignore
from app.config import settings
from app.utils.progress import update_progress, progress_tracker
from app.constants import PROGRESS_STAGES, MODEL
from app.services.address_service import get_autocomplete_address
from io import BytesIO
import base64
from PIL import Image
import json

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

def encode_image_to_base64(image, max_size=(1024, 1024)):
    """Encode image to base64 string for GPT Vision API."""
    if isinstance(image, bytes):
        image = Image.open(BytesIO(image))
    elif not isinstance(image, Image.Image):
        image = Image.open(image)
    
    image.thumbnail(max_size)
    img_byte_arr = BytesIO()
    image.save(img_byte_arr, format='PNG')
    return base64.b64encode(img_byte_arr.getvalue()).decode("utf-8")

async def extract_addresses(data: str) -> list:
    """
    Extract addresses from text data using GPT-4o.
    Returns a list of address strings.
    """
    prompt = (
        f"{data}\n\n"
        "The data I have provided contains addresses. "
        "Please extract only the addresses and return them as a JSON object under a single key called 'addresses'. "
        "The addresses should be in the format of '1234 Main St, Anytown, USA'"
    )

    response = await client.chat.completions.create(
        model=MODEL,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You are a helpful assistant that extracts addresses from the data and responds with a JSON object."},
            {"role": "user", "content": prompt}
        ],
    )

    try:
        json_data = json.loads(response.choices[0].message.content)
        addresses = json_data.get('addresses', [])
        return addresses if isinstance(addresses, list) else []
    except json.JSONDecodeError as e:
        print(f"Error decoding JSON: {e}")
        print(f"Response content: {response.choices[0].message.content}")
        return []

async def ask_chatgpt(image):
    encoded_image = encode_image_to_base64(image)
    prompt = "You are a helpful assistant that responds in Markdown. Help me extract text from this image and return the data in a structured JSON format suitable for creating a table."
    prompt2 = "I will input images to you that will have addresses. I want you to accurately perform OCR on it, I want you to extract out only the addresses from the image and give me a list of addresses present in the data in a JSON response in a single key called addresses. The addresses should be in the format of '1234 Main St, Anytown, USA'"
    response = await client.chat.completions.create(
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

async def ask_chatgpt_dataframe(data, state, county, city, request_id: str, stateShort):
    header = list(data.columns)
    data_str = data.to_string(index=False)

    prompt = (
        f"{data_str}\n\n"
        "The data I have provided contains addresses. "
        "Please extract only the addresses and return them as a JSON object under a single key called 'addresses'. The addresses should be in the format of '1234 Main St, Anytown, USA'"
    )

    response = await client.chat.completions.create(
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

async def ask_chatgpt_text(data, state, county, city, request_id: str, stateShort, total_modules):

    prompt = (
        f"{data}\n\n"
        "The data I have provided contains addresses. "
        "Please extract only the addresses and return them as a JSON object under a single key called 'addresses'. The addresses should be in the format of '1234 Main St, Anytown, USA'"
    )

    response = await client.chat.completions.create(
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