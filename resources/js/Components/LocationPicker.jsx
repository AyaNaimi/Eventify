import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Search, MapPin } from 'lucide-react';

// Fix Leaflet default icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

function LocationMarker({ position, setPosition }) {
    const map = useMapEvents({
        click(e) {
            setPosition(e.latlng);
            map.flyTo(e.latlng, map.getZoom());
        },
    });

    useEffect(() => {
        if (position) {
            map.flyTo(position, map.getZoom());
        }
    }, [position, map]);

    return position === null ? null : (
        <Marker position={position}>
            <Popup>Event Location</Popup>
        </Marker>
    );
}

function Recenter({ lat, lng }) {
    const map = useMap();
    useEffect(() => {
        if (lat && lng) {
            map.flyTo([lat, lng], 13);
        }
    }, [lat, lng]);
    return null;
}

export default function LocationPicker({ latitude, longitude, onLocationSelect, address, onAddressChange, error }) {
    const [position, setPosition] = useState(latitude && longitude ? { lat: parseFloat(latitude), lng: parseFloat(longitude) } : null);
    const [searchQuery, setSearchQuery] = useState(address || '');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        if (latitude && longitude) {
            setPosition({ lat: parseFloat(latitude), lng: parseFloat(longitude) });
        }
    }, [latitude, longitude]);

    const handleSearch = async () => {
        if (!searchQuery) return;
        setSearching(true);
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
            const data = await response.json();
            setSearchResults(data);
        } catch (e) {
            console.error("Geocoding error:", e);
        } finally {
            setSearching(false);
        }
    };

    const selectResult = (result) => {
        const lat = parseFloat(result.lat);
        const lon = parseFloat(result.lon);
        const newPos = { lat, lng: lon };
        setPosition(newPos);
        onLocationSelect({ lat, lng: lon, address: result.display_name });
        onAddressChange(result.display_name); // Update address text
        setSearchResults([]); // Clear results
    };

    const handleMapClick = async (latlng) => {
        setPosition(latlng);
        // Reverse geocode
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}`);
            const data = await response.json();
            onLocationSelect({ lat: latlng.lat, lng: latlng.lng, address: data.display_name });
            onAddressChange(data.display_name);
        } catch (e) {
            onLocationSelect({ lat: latlng.lat, lng: latlng.lng, address: `${latlng.lat}, ${latlng.lng}` });
        }
    };

    return (
        <div className="space-y-4">
            <div className="relative">
                <input
                    type="text"
                    className={`glass-input w-full h-12 pl-10 pr-24 text-white ${error ? 'border-red-500/50' : ''}`}
                    placeholder="Search address or city..."
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        onAddressChange(e.target.value);
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearch())}
                />
                <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <button
                    type="button"
                    onClick={handleSearch}
                    disabled={searching}
                    className="absolute right-2 top-2 btn-glass py-1 px-3 text-xs"
                >
                    {searching ? '...' : 'Find'}
                </button>

                {searchResults.length > 0 && (
                    <div className="absolute z-[1000] w-full mt-2 bg-slate-800 border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto">
                        {searchResults.map((result) => (
                            <button
                                key={result.place_id}
                                type="button"
                                className="w-full text-left px-4 py-3 hover:bg-white/5 text-slate-200 text-sm border-b border-white/5 last:border-0 transition-colors"
                                onClick={() => selectResult(result)}
                            >
                                {result.display_name}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className={`h-64 w-full rounded-2xl overflow-hidden border border-white/10 shadow-inner relative z-0 ${error ? 'border-red-500/50' : ''}`}>
                {/* Use a key to force re-render when position changes drastically if needed, though Recenter handles it */}
                <MapContainer center={position || [48.8566, 2.3522]} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        className="map-tiles-dark" // We can try to style tiles with CSS filters for dark mode
                    />
                    <LocationMarker position={position} setPosition={handleMapClick} />
                    {position && <Recenter lat={position.lat} lng={position.lng} />}
                </MapContainer>

                {/* CSS hack for dark mode tiles */}
                <style>{`
                    .leaflet-layer,
                    .leaflet-control-zoom-in,
                    .leaflet-control-zoom-out,
                    .leaflet-control-attribution {
                        filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%);
                    }
                `}</style>
            </div>

            {!position && <p className="text-xs text-amber-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> Please select a location on the map</p>}
        </div>
    );
}
