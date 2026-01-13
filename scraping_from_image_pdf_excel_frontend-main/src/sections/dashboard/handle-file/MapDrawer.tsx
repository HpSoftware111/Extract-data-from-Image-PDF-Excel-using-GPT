import { Box, Drawer, Stack, Typography, IconButton } from "@mui/material";
import { FC, useState, useEffect, useRef } from "react";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { Autocomplete } from "@react-google-maps/api";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from '@mui/icons-material/Search';

interface MapDrawerProps {
    mapOpen: boolean;
    setMapOpen: (mapOpen: boolean) => void;
    selectedLocation: {
        lat: number;
        lng: number;
        address: string;
    } | null;
}

const MapDrawer: FC<MapDrawerProps> = ({ mapOpen, setMapOpen, selectedLocation }) => {
    const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
    const [currentLocation, setCurrentLocation] = useState(selectedLocation);
    const [address, setAddress] = useState(selectedLocation?.address || "");
    const mapRef = useRef<google.maps.Map | null>(null);

    useEffect(() => {
        if (selectedLocation) {
            setCurrentLocation(selectedLocation);
            setAddress(selectedLocation.address);
        }
    }, [selectedLocation]);

    const onMapLoad = (map: google.maps.Map) => {
        mapRef.current = map;
    };

    const handlePlaceChanged = () => {
        if (autocomplete) {
            const place = autocomplete.getPlace();
            if (place.geometry && place.geometry.location) {
                const newLocation = {
                    lat: place.geometry.location.lat(),
                    lng: place.geometry.location.lng(),
                    address: place.formatted_address || place.name || ''
                };
                setCurrentLocation(newLocation);
                setAddress(newLocation.address);
                mapRef.current?.panTo(place.geometry.location);
            }
        }
    };

    const onAutocompleteLoad = (autocompleteInstance: google.maps.places.Autocomplete) => {
        setAutocomplete(autocompleteInstance);
    };

    return (
        <Drawer
            anchor="right"
            open={mapOpen}
            onClose={() => setMapOpen(false)}
            sx={{
                '& .MuiDrawer-paper': {
                    width: '40%',
                    minWidth: '300px',
                    marginTop: '64px',
                    height: 'calc(100% - 64px)',
                    overflow: 'hidden'
                },
                '& .MuiBackdrop-root': {
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                }
            }}
        >
            <Box sx={{ 
                p: 2, 
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
            }}>
                <Stack spacing={2} sx={{ flex: 1, overflow: 'hidden' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6">Location Map</Typography>
                        <IconButton onClick={() => setMapOpen(false)}>
                            <CloseIcon />
                        </IconButton>
                    </Stack>
                    
                    {currentLocation && (
                        <LoadScript 
                            googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
                            libraries={["places"]}
                        >
                            <Box sx={{ 
                                position: 'relative', 
                                zIndex: 1000,
                                '& .pac-container': {
                                    zIndex: 1100,
                                    borderRadius: '4px',
                                    border: '1px solid #ccc',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
                                    fontSize: '14px',
                                    marginTop: '4px'
                                }
                            }}>
                                <Autocomplete
                                    onLoad={onAutocompleteLoad}
                                    onPlaceChanged={handlePlaceChanged}
                                    options={{
                                        types: ['address'],
                                        componentRestrictions: { country: 'us' }
                                    }}
                                >
                                    <Box sx={{ 
                                        position: 'relative',
                                        display: 'flex',
                                        alignItems: 'center',
                                        width: '100%'
                                    }}>
                                        <SearchIcon sx={{ 
                                            position: 'absolute',
                                            left: 8,
                                            color: 'text.secondary',
                                            zIndex: 1
                                        }} />
                                        <input
                                            type="text"
                                            placeholder="Search location"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            style={{
                                                width: '100%',
                                                height: '40px',
                                                padding: '0 12px 0 36px',
                                                borderRadius: '4px',
                                                border: '1px solid #ccc',
                                                fontSize: '14px',
                                                outline: 'none',
                                                position: 'relative',
                                                backgroundColor: '#fff'
                                            }}
                                        />
                                    </Box>
                                </Autocomplete>
                            </Box>

                            <Box sx={{ 
                                flex: 1,
                                position: 'relative',
                                zIndex: 1,
                                mt: 2,
                                height: 'calc(100% - 60px)',
                                overflow: 'hidden'
                            }}>
                                <GoogleMap
                                    mapContainerStyle={{ 
                                        width: '100%', 
                                        height: '100%',
                                        borderRadius: '4px'
                                    }}
                                    center={currentLocation}
                                    zoom={15}
                                    onLoad={onMapLoad}
                                >
                                    <Marker position={currentLocation} />
                                </GoogleMap>
                            </Box>
                        </LoadScript>
                    )}
                </Stack>
            </Box>
        </Drawer>
    );
};

export default MapDrawer;
