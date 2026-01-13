import io
from pdf2image import convert_from_path
from openai import OpenAI
import base64
import argparse
import json
import os
from PIL import Image
import pandas as pd
import datetime
import googlemaps
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

def convert_pdf_to_image(pdf_path):
    images = convert_from_path(pdf_path)
    return images

def encode_image_to_base64(image):
    img_byte_arr = io.BytesIO()
    image.save(img_byte_arr, format='PNG')
    return base64.b64encode(img_byte_arr.getvalue()).decode("utf-8")

def ask_chatgpt(image, MODEL, client):
    encoded_image = encode_image_to_base64(image)

    response = client.chat.completions.create(
        model=MODEL,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You are a helpful assistant that responds in Markdown. Help me extract text from this image and return the data in a structured JSON format suitable for creating a table."},
            {"role": "user", "content": [
                {"type": "text", "text": "I will input images to you that will have addresses. I want you to extract out only the addresses from the image and give me a list of addresses present in the data in a JSON response."},
                {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{encoded_image}"}},
            ]}
        ],
    )

    json_data = json.loads(response.choices[0].message.content)
    print(response.choices[0].message.content)
    return json_data    

def ask_chatgpt_dataframe(data, MODEL, client):
    # Split the dataframe into lists of 10 rows each
    data_list = [data[i:i+10] for i in range(0, data.shape[0], 10)]
    dict_data = {}
    for i, data__ in enumerate(data_list):
        response = client.chat.completions.create(
            model=MODEL,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": "You are a helpful assistant that responds in Markdown. Help me extract text from this data and return the data in a structured JSON format suitable for creating a table."},
                {"role": "user", "content": [
                    {"type": "text", "text":f'{data__}'"/n/n The data that I have provided you has addresses in it. I want you to extract out only the addresses and give me a list of addresses present in the data in a JSON response."}
                ]}
            ],
        )

        json_data = json.loads(response.choices[0].message.content)
        dict_data[f"page_{i}"] = json_data
        
    return dict_data

def verify_address(address, gmaps_client):
    try:
        geocode_result = gmaps_client.geocode(address)
        if geocode_result:
            return geocode_result[0]['formatted_address']
        else:
            return address
    except Exception as e:
        print(f"Error verifying address {address}: {e}")
        return address

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Convert a PDF file to images and ask ChatGPT to extract text from the images.")
    parser.add_argument("input_path", type=str, help="Path to the PDF file or directory of files")

    args = parser.parse_args()
    input_path = args.input_path
    
    # Load configuration from environment variables
    MODEL = os.getenv("MODEL", "gpt-4o")
    openai_api_key = os.getenv("OPENAI_API_KEY", "")
    google_maps_api_key = os.getenv("GOOGLE_MAPS_API_KEY", "")
    
    if not openai_api_key:
        raise ValueError("OPENAI_API_KEY is required. Please set it in your .env file.")
    if not google_maps_api_key:
        raise ValueError("GOOGLE_MAPS_API_KEY is required. Please set it in your .env file.")

    client = OpenAI(api_key=openai_api_key)
    gmaps_client = googlemaps.Client(key=google_maps_api_key)

    if input_path.endswith(".pdf"):
        images = convert_pdf_to_image(input_path)
        dict_data = {}
        for i, image in enumerate(images):
            json_data = ask_chatgpt(image, MODEL, client)
            dict_data[f"page_{i}.png"] = json_data

        # Verify and complete addresses
        for page in dict_data:
            addresses = dict_data[page]['addresses']
            verified_addresses = [verify_address(addr, gmaps_client) for addr in addresses]
            dict_data[page]['verified_addresses'] = verified_addresses

        # Create a json file with the extracted and verified data
        json_file_path = f"{os.path.basename(input_path)}.json"
        with open(json_file_path, "w", encoding="utf-8") as file:
            json.dump(dict_data, file, indent=4)

    elif input_path.endswith(".png" or ".jpg" or ".jpeg"):
        image = Image.open(input_path)
        json_data = ask_chatgpt(image, MODEL, client)
        
        # Verify and complete addresses
        addresses = json_data['addresses']
        verified_addresses = [verify_address(addr, gmaps_client) for addr in addresses]
        json_data['verified_addresses'] = verified_addresses

        # Create a json file with the extracted and verified data
        json_file_path = f"{os.path.basename(input_path)}.json"
        with open(json_file_path, "w", encoding="utf-8") as file:
            json.dump(json_data, file, indent=4)

    elif input_path.endswith(".xlsx"):
        data = pd.read_excel(input_path)
        json_data = ask_chatgpt_dataframe(data, MODEL, client)

        # Verify and complete addresses
        for page in json_data:
            addresses = json_data[page]['addresses']
            verified_addresses = [verify_address(addr, gmaps_client) for addr in addresses]
            json_data[page]['verified_addresses'] = verified_addresses

        # Create a json file with the extracted and verified data
        json_file_path = f"{os.path.basename(input_path)}.json"
        with open(json_file_path, "w", encoding="utf-8") as file:
            json.dump(json_data, file, indent=4)

    elif input_path.endswith(".csv"):
        data = pd.read_csv(input_path)
        json_data = ask_chatgpt_dataframe(data, MODEL, client)

        # Verify and complete addresses
        for page in json_data:
            addresses = json_data[page]['addresses']
            verified_addresses = [verify_address(addr, gmaps_client) for addr in addresses]
            json_data[page]['verified_addresses'] = verified_addresses

        # Create a json file with the extracted and verified data
        json_file_path = f"{os.path.basename(input_path)}.json"
        with open(json_file_path, "w", encoding="utf-8") as file:
            json.dump(json_data, file, indent=4)


"""
 {"type": "text", "text": "I will input images to you that will have addresses. I want you to extract the address from the image and return it in a structured JSON format suitable for creating a csv file. From your response i will create CSV file with columns: Street Address, City, State, ZipCode. these are few examples of addresses separated by star (*); * 112 AUCILLA LN, Woodstock, GA30189 * 9710 MAIN ST, Woodstock, GA 30188 * 595 RIVERCREST DR, Woodstock, GA 30188. Please note that its not necesary that the complete address is present like in the examples. Any thing that is not present should be left blank."},
"""
