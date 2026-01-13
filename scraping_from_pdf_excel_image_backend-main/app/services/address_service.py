import asyncio
from typing import List
import googlemaps # type: ignore
from concurrent.futures import ThreadPoolExecutor
from app.utils.progress import update_progress
from app.constants import VERIFY_BATCH_SIZE, PROGRESS_STAGES
from app.config import settings
from geopy.geocoders import Nominatim # type: ignore
from app.utils.address_standardization import standardize_address, normalize_us_address, get_address_object_from_string, get_coordinates, clean_google_formatted_address

# Initialize Google Maps client
gmaps_client = googlemaps.Client(key=settings.GOOGLE_MAPS_API_KEY)

# Thread pool for synchronous Google Maps API calls
_executor = ThreadPoolExecutor(max_workers=10)

async def verify_addresses(
    addresses: List[str],
    state: str = None,
    county: str = None,
    city: str = None,
    stateShort: str = None,
    request_id: str = None
) -> List[dict]:
    """
    Verify a list of addresses using Google Maps API in parallel batches.
    Returns a list of verified address dictionaries.
    """
    verified_addresses = []
    total_addresses = len(addresses)
    
    if total_addresses == 0:
        return verified_addresses
    
    # Process addresses in parallel batches
    for batch_start in range(0, total_addresses, VERIFY_BATCH_SIZE):
        batch_end = min(batch_start + VERIFY_BATCH_SIZE, total_addresses)
        batch_addresses = addresses[batch_start:batch_end]
        
        # Run address verification in parallel using thread pool
        loop = asyncio.get_event_loop()
        tasks = [
            loop.run_in_executor(
                _executor,
                get_autocomplete_address,
                addr,
                state,
                county,
                city,
                stateShort
            )
            for addr in batch_addresses
        ]
        
        try:
            # Execute batch in parallel
            batch_results = await asyncio.gather(*tasks, return_exceptions=True)
            
            # Process results
            for idx, result in enumerate(batch_results):
                if isinstance(result, Exception):
                    print(f"Error verifying address {batch_addresses[idx]}: {result}")
                    verified_addresses.append({
                        'requested_address': batch_addresses[idx],
                        'formatted_address': batch_addresses[idx],
                        'street': batch_addresses[idx],
                        'postal_code': "",
                        'county': "",
                        'stateFound': "",
                        'cityFound': "",
                        'extracted_address': batch_addresses[idx],
                        'latitude': 0,
                        'longitude': 0
                    })
                else:
                    verified_addresses.append(result)
            
            # Update progress after each batch
            if request_id:
                progress = PROGRESS_STAGES['GPT_PROCESSING'] + (
                    (batch_end / total_addresses) * 
                    (PROGRESS_STAGES['VERIFICATION'] - PROGRESS_STAGES['GPT_PROCESSING'])
                )
                update_progress(request_id, int(progress))
                
        except Exception as e:
            print(f"Error in batch verification: {e}")
            # Add error addresses for the batch
            for addr in batch_addresses:
                verified_addresses.append({
                    'requested_address': addr,
                    'formatted_address': addr,
                    'street': addr,
                    'postal_code': "",
                    'county': "",
                    'stateFound': "",
                    'cityFound': "",
                    'extracted_address': addr,
                    'latitude': 0,
                    'longitude': 0
                })
    
    if request_id:
        update_progress(request_id, PROGRESS_STAGES['VERIFICATION'])
    
    return verified_addresses

def get_autocomplete_address(extracted_address, state=None, county=None, city=None, stateShort=None, country="US"):
    """Synchronous function to get autocomplete address (runs in thread pool)."""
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

        # Initialize default values
        latitude = 0
        longitude = 0
        postal_code = ""
        stateFound = ""
        countyFound = ""
        cityFound = ""
        formatted_address = incomplete_address
        street_address = incomplete_address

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
                
                # Extract coordinates from place_details result
                if 'geometry' in result and 'location' in result['geometry']:
                    location = result['geometry']['location']
                    latitude = location.get('lat', 0)
                    longitude = location.get('lng', 0)

        return {
            'requested_address': req_address,
            'formatted_address': formatted_address,
            'street': street_address,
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
        # Ensure req_address is defined even if error occurs early
        if 'req_address' not in locals():
            address_from_incomplete = extracted_address.split(',')[0] if extracted_address else ""
            req_address = ", ".join(filter(None, [address_from_incomplete, city, county, stateShort, "US"]))
        
        return {
            'requested_address': req_address if 'req_address' in locals() else extracted_address,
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
