import usaddress
import json
from typing import Dict, Optional
from dataclasses import dataclass
from functools import lru_cache
import googlemaps
from supabase import create_client, Client

@dataclass
class AddressComponents:
    street_number: str = ''
    street_name: str = ''
    city: str = ''
    state: str = ''
    zip_code: str = ''
    county: str = ''

class AddressParser:
    def __init__(self, supabase_client: Client, gmaps_client: Optional[googlemaps.Client] = None):
        self.supabase = supabase_client
        self.gmaps = gmaps_client
        self.use_google_api = bool(gmaps_client)
    
    @lru_cache(maxsize=1000)
    def get_cached_address(self, address: str, state: str) -> Optional[Dict]:
        """Check if address was previously verified"""
        try:
            response = self.supabase.table('verified_addresses').select('*')\
                .eq('original_address', address)\
                .eq('state', state)\
                .single()\
                .execute()
            return response.data
        except:
            return None

    def parse_with_usaddress(self, address: str) -> AddressComponents:
        """Parse address using usaddress library"""
        try:
            parsed, _ = usaddress.tag(address)
            return AddressComponents(
                street_number=parsed.get('AddressNumber', ''),
                street_name=f"{parsed.get('StreetName', '')} {parsed.get('StreetNamePostType', '')}".strip(),
                city=parsed.get('PlaceName', ''),
                state=parsed.get('StateName', ''),
                zip_code=parsed.get('ZipCode', ''),
            )
        except:
            return AddressComponents()

    def verify_address(self, address: str, state: str, county: str = '', city: str = '') -> Dict:
        """Main address verification method"""
        # Check cache first
        cached = self.get_cached_address(address, state)
        if cached:
            return cached

        # Parse locally first
        components = self.parse_with_usaddress(address)
        
        # If Google API is enabled and local parsing is insufficient
        if self.use_google_api and (not components.zip_code or not components.city):
            try:
                result = self.gmaps.geocode(
                    address,
                    components={'administrative_area': state, 'country': 'US'}
                )
                if result:
                    # Extract components from Google response
                    addr_components = result[0]['address_components']
                    formatted = result[0]['formatted_address']
                    
                    verified = {
                        'formatted_address': formatted,
                        'street_address': formatted.split(',')[0],
                        'city': next((c['long_name'] for c in addr_components if 'locality' in c['types']), city),
                        'state': next((c['short_name'] for c in addr_components if 'administrative_area_level_1' in c['types']), state),
                        'zip': next((c['long_name'] for c in addr_components if 'postal_code' in c['types']), ''),
                        'county': next((c['long_name'] for c in addr_components if 'administrative_area_level_2' in c['types']), county),
                        'status': 'verified'
                    }
                    
                    # Cache the result
                    self.supabase.table('verified_addresses').insert({
                        'original_address': address,
                        **verified
                    }).execute()
                    
                    return verified
            except Exception as e:
                print(f"Google API error: {e}")

        # Fallback to local parsing result
        return {
            'formatted_address': address,
            'street_address': f"{components.street_number} {components.street_name}".strip(),
            'city': components.city or city,
            'state': components.state or state,
            'zip': components.zip_code,
            'county': county,
            'status': 'local_parsed'
        } 


