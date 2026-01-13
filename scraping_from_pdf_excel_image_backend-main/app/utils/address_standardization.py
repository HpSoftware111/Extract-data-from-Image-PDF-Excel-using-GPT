import re
from typing import Dict
import usaddress # type: ignore
from geopy.geocoders import Nominatim # type: ignore

STREET_SUFFIXES: Dict[str, str] = {
    "ALLEY": "Aly", "AVENUE": "Ave", "BOULEVARD": "Blvd", "CIRCLE": "Cir",
    "COURT": "Ct", "DRIVE": "Dr", "EXPRESSWAY": "Expy", "HEIGHTS": "Hts",
    "HIGHWAY": "Hwy", "JUNCTION": "Jct", "KEY": "Key", "KNOLL": "Knl", "LANE": "Ln",
    "LOOP": "Loop", "PARKWAY": "Pkwy", "PLACE": "Pl", "PLAZA": "Plz", "POINT": "Pt",
    "ROAD": "Rd", "ROW": "Row", "RUN": "Run", "SQUARE": "Sq", "STREET": "St",
    "TERRACE": "Ter", "TRAIL": "Trl", "VIEW": "Vw", "WALK": "Walk", "WAY": "Way",
    "PATH": "Path", "PIKE": "Pike"
}

DIRECTIONALS: Dict[str, str] = {
    "NORTH": "N", "SOUTH": "S", "EAST": "E", "WEST": "W",
    "NORTHEAST": "NE", "NORTHWEST": "NW", "SOUTHEAST": "SE", "SOUTHWEST": "SW"
}

UNIT_TYPES: Dict[str, str] = {
    "APARTMENT": "APT", "BASEMENT": "BSMT", "BUILDING": "BLDG", "DEPARTMENT": "DEPT",
    "FLOOR": "FL", "FRONT": "FRNT", "HANGER": "HNGR", "LOBBY": "LBBY", "LOT": "LOT",
    "LOWER": "LOWR", "OFFICE": "OFC", "PENTHOUSE": "PH", "PIER": "PIER", "REAR": "REAR",
    "ROOM": "RM", "SIDE": "SIDE", "SLIP": "SLIP", "SPACE": "SPC", "STOP": "STOP",
    "SUITE": "STE", "TRAILER": "TRLR", "UNIT": "UNIT", "UPPER": "UPPR"
}

def standardize_address(address: str) -> str:
    """
    Standardize address string according to USPS standards
    """
    words = address.split()
    result = []
    
    for i, word in enumerate(words):
        upper_word = word.upper().rstrip(',')
        
        # Handle street number
        if i == 0 and re.match(r'^\d+$', word):
            result.append(word)
            continue
            
        # Handle directional prefix (after street number)
        elif i == 1 and upper_word in DIRECTIONALS and re.match(r'^\d+$', words[0]):
            result.append(DIRECTIONALS[upper_word])
            continue
            
        # Handle street suffix followed by directional
        elif i > 0 and upper_word in DIRECTIONALS and words[i-1].upper().rstrip(',') in STREET_SUFFIXES:
            result.append(DIRECTIONALS[upper_word])
            continue
            
        # Handle street suffix
        elif upper_word in STREET_SUFFIXES:
            result.append(STREET_SUFFIXES[upper_word])
            continue
            
        # Keep other words unchanged
        result.append(word)
    
    return " ".join(result)


def standardize_street_suffix(suffix: str) -> str:
    return STREET_SUFFIXES.get(suffix.strip().upper(), suffix)


def normalize_us_address(address: str) -> str:
    address = address.strip()

    # Extract and normalize unit designators (e.g., "Unit 2", "Bldg 44")
    unit_pattern = re.compile(r'\b(' + '|'.join(UNIT_TYPES.keys()) + r')\b\s*[^,]*', flags=re.IGNORECASE)
    unit_match = unit_pattern.search(address)
    unit = ""
    if unit_match:
        unit_raw = unit_match.group(0)
        parts = unit_raw.split()
        if len(parts) >= 2:
            unit_type = UNIT_TYPES.get(parts[0].upper(), parts[0].upper())
            unit_value = " ".join(parts[1:])
            unit = f"{unit_type} {unit_value}"
        else:
            unit = UNIT_TYPES.get(parts[0].upper(), parts[0].upper())
        address = address.replace(unit_raw, "").strip()

    # Tokenize remaining address
    parts = address.split()
    if not parts:
        return address

    number = parts[0] if parts[0].isdigit() else ""
    remaining_parts = parts[1:] if number else parts

    dir_prefix = ""
    street_name = []
    suffix = ""
    dir_suffix = ""

    # Directional prefix
    if remaining_parts and remaining_parts[0].upper() in DIRECTIONALS and number:
        dir_prefix = DIRECTIONALS[remaining_parts[0].upper()]
        remaining_parts = remaining_parts[1:]

    # Directional suffix
    if remaining_parts and remaining_parts[-1].upper() in DIRECTIONALS:
        dir_suffix = DIRECTIONALS[remaining_parts[-1].upper()]
        remaining_parts = remaining_parts[:-1]

    # Street suffix
    if remaining_parts and remaining_parts[-1].upper() in STREET_SUFFIXES:
        suffix = STREET_SUFFIXES[remaining_parts[-1].upper()]
        remaining_parts = remaining_parts[:-1]

    # Street name base (do not abbreviate)
    street_name = remaining_parts

    # Build final address
    components = []
    if number:
        components.append(number)
    if dir_prefix:
        components.append(dir_prefix)
    components.extend(street_name)
    if suffix:
        components.append(suffix)
    if dir_suffix:
        components.append(dir_suffix)
    if unit:
        components.append(unit)

    return " ".join(components)

def get_address_object_from_string(address: str) -> dict:
    parsed, label = usaddress.tag(address)
    
    address_object = {
        "number": parsed.get('AddressNumber', ''),
        "street": parsed.get('StreetName', ''),
        "street_suffix": parsed.get('StreetNamePostType', ''),
        "city": parsed.get('PlaceName', ''),
        "state": parsed.get('StateName', ''),
        "zip": parsed.get('ZipCode', ''),
        "county": parsed.get('CountyName', ''),
    }
    return address_object

def normalize_us_address(raw_address):
    try:
        parsed, label = usaddress.tag(raw_address)
    except usaddress.RepeatedLabelError as e:
        print("Ambiguous address. Could not parse cleanly.")
        return None

    # Build a cleaned-up, aligned address string
    components = [
        parsed.get('AddressNumber', ''),
        parsed.get('StreetNamePreType', ''),
        parsed.get('StreetName', ''),
        parsed.get('StreetNamePostType', ''),
        parsed.get('OccupancyType', ''),
        parsed.get('OccupancyIdentifier', ''),
        parsed.get('PlaceName', ''),
        parsed.get('StateName', ''),
        parsed.get('ZipCode', '')
    ]

    # Remove empty elements and join
    clean_address = ' '.join([part for part in components if part]).replace(' ,', ',')
    return clean_address

def get_coordinates(address: str) -> tuple:
    geolocator = Nominatim(user_agent="myGeocoder")
    geocode_result = geolocator.geocode(address)
    if geocode_result:
        return geocode_result.latitude, geocode_result.longitude
    return None, None

def clean_google_formatted_address(address: str) -> str:
    parts = address.split(',')
    if len(parts) >= 3:
        # Take only first three parts: street, city, state ZIP
        return ",".join(parts[:3])
    return address
