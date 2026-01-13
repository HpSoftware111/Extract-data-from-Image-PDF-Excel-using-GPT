def verify_address(address, state, country):
    """
    Verify and format an address by searching in the specified state and country.
    
    Parameters:
    - address (str): The address to be verified.
    - state (str): The state for address verification.
    - country (str): The country for address verification.
    
    Returns:
    - dict: The formatted address with details like address, zipcode, city, state, and country.
    """
    try:
        # Define a function to perform geocoding and check for specificity
        def geocode_and_check(query, components=None):
            geocode_result = gmaps_client.geocode(query, components=components)
            if geocode_result:
                # Debugging information
                print(f"Geocode results for query '{query}': {geocode_result}")
                
                # Check for specificity: Look for results containing a street number
                for result in geocode_result:
                    if any('street_number' in component['types'] for component in result['address_components']):
                        return result
                # If no specific results, return the first result
                return geocode_result[0]
            return None
        
        # Initial query with state and country
        query = f"{address}, {state}, {country}"
        result = geocode_and_check(query)

        if not result:
            # Retry with only country if no specific results
            print(f"No specific results for '{query}', trying a broader search.")
            query = f"{address}, {country}"
            result = geocode_and_check(query)
        
        if not result:
            # Retry with just the address if still no results
            print(f"No results for '{query}', trying general search.")
            query = f"{address}"
            result = geocode_and_check(query, components={"country": country})
        
        if result:
            address_components = result['address_components']
            formatted_address = result['formatted_address']

            # Extract address details
            address_data = {
                'address': formatted_address,
                'zipcode': '',
                'city': '',
                'state': '',
                'country': ''
            }
            for component in address_components:
                if 'postal_code' in component['types']:
                    address_data['zipcode'] = component['long_name']
                elif 'locality' in component['types']:
                    address_data['city'] = component['long_name']
                elif 'administrative_area_level_1' in component['types']:
                    address_data['state'] = component['long_name']
                elif 'country' in component['types']:
                    address_data['country'] = component['long_name']
            
            # Debugging info
            print(f"Verified address for '{address}': {formatted_address}")

            return address_data
        else:
            print(f"No geocode results for address '{address}' with state '{state}' and country '{country}'.")
            return None  # Returning None to indicate that the address could not be verified
    except Exception as e:
        print(f"Error verifying address '{address}': {e}")
        return None  # Returning None in case of an error