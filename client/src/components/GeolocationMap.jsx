import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet marker icons
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

export default function GeolocationMap({ onLocationSelect }) {
    const mapRef = useRef(null);
    const mapInstance = useRef(null);
    const markerRef = useRef(null);
    const [loading, setLoading] = useState(true);
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState('');

    const handleMapClick = (e) => {
        const { lat, lng } = e.latlng;
        setLocation({ lat, lng });
        updateMap(lat, lng);
        getReverseGeocoding(lat, lng);
    };

    const getReverseGeocoding = async (lat, lng) => {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
                { headers: { 'Accept-Language': 'en' } }
            );
            const data = await response.json();
            const addr = data.address?.road || data.address?.residential || data.address?.suburb || 'Location pinned';
            setAddress(addr);

            if (onLocationSelect) {
                onLocationSelect({
                    lat,
                    lng,
                    address: addr
                });
            }
        } catch (err) {
            console.error('Geocoding error:', err);
            setAddress('Location pinned');
        }
    };

    const updateMap = (lat, lng) => {
        if (mapInstance.current) {
            mapInstance.current.setView([lat, lng], 15);

            if (markerRef.current) {
                markerRef.current.setLatLng([lat, lng]);
            } else {
                markerRef.current = L.marker([lat, lng], {
                    draggable: true,
                    icon: L.icon({
                        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                        iconSize: [25, 41],
                        iconAnchor: [12, 41],
                        popupAnchor: [1, -34],
                        shadowSize: [41, 41]
                    })
                }).addTo(mapInstance.current);

                markerRef.current.on('dragend', () => {
                    const newLat = markerRef.current.getLatLng().lat;
                    const newLng = markerRef.current.getLatLng().lng;
                    setLocation({ lat: newLat, lng: newLng });
                    getReverseGeocoding(newLat, newLng);
                    if (onLocationSelect) {
                        onLocationSelect({ lat: newLat, lng: newLng });
                    }
                });
            }
        }
    };

    const getCurrentLocation = () => {
        setLoading(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                position => {
                    const { latitude, longitude } = position.coords;
                    setLocation({ lat: latitude, lng: longitude });
                    updateMap(latitude, longitude);
                    getReverseGeocoding(latitude, longitude);
                    setLoading(false);
                },
                error => {
                    console.error('Geolocation error:', error);
                    toast.error('Could not get your location');
                    setLoading(false);
                }
            );
        } else {
            toast.error('Geolocation not supported');
            setLoading(false);
        }
    };

    useEffect(() => {
        // Only initialize if map hasn't been created yet
        if (!mapInstance.current && mapRef.current) {
            initMap();
            getCurrentLocation();
        }

        // Cleanup on unmount
        return () => {
            if (mapInstance.current) {
                mapInstance.current.off('click', handleMapClick);
                mapInstance.current.remove();
                mapInstance.current = null;
                markerRef.current = null;
            }
        };
    }, []);

    const initMap = () => {
        // Initialize map with default center
        mapInstance.current = L.map(mapRef.current).setView([20.5937, 78.9629], 5);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(mapInstance.current);

        mapInstance.current.on('click', handleMapClick);
    };

    return (
        <div className="geolocation-map">
            <div className="map-header">
                <h3>Select Location</h3>
                <button onClick={getCurrentLocation} className="btn-locate" disabled={loading}>
                    {loading ? '⏳ Getting location...' : '📍 Current Location'}
                </button>
            </div>

            <div ref={mapRef} className="map-container" />

            {location && (
                <div className="location-info">
                    <div className="info-item">
                        <label>Latitude:</label>
                        <span>{location.lat.toFixed(6)}</span>
                    </div>
                    <div className="info-item">
                        <label>Longitude:</label>
                        <span>{location.lng.toFixed(6)}</span>
                    </div>
                    <div className="info-item">
                        <label>Address:</label>
                        <span>{address || 'Loading...'}</span>
                    </div>
                </div>
            )}

            <style>{`
                .geolocation-map {
                    border-radius: 12px;
                    overflow: hidden;
                    background: #f3f4f6;
                }

                .map-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1rem;
                    background: white;
                    border-bottom: 1px solid #e5e7eb;
                }

                .map-header h3 {
                    margin: 0;
                    font-size: 1.1rem;
                    color: #1f2937;
                }

                .btn-locate {
                    padding: 0.5rem 1rem;
                    background: #0d9488;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.2s ease;
                }

                .btn-locate:hover:not(:disabled) {
                    background: #0a8070;
                }

                .btn-locate:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .map-container {
                    width: 100%;
                    height: 400px;
                    z-index: 10;
                }

                .location-info {
                    padding: 1rem;
                    background: white;
                    border-top: 1px solid #e5e7eb;
                }

                .info-item {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.5rem 0;
                    font-size: 0.9rem;
                }

                .info-item label {
                    font-weight: 600;
                    color: #374151;
                    min-width: 100px;
                }

                .info-item span {
                    color: #6b7280;
                    word-break: break-all;
                }
            `}</style>
        </div>
    );
}
