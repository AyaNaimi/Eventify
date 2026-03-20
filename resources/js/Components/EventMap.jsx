import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useTheme } from '@/Components/ThemeProvider';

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

export default function EventMap({ latitude, longitude, popupContent }) {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    if (!latitude || !longitude) return null;

    const position = [parseFloat(latitude), parseFloat(longitude)];

    return (
        <div className={`h-full w-full min-h-[300px] rounded-2xl overflow-hidden shadow-lg relative z-0 border ${isDark ? 'border-white/10' : 'border-black/5'}`}>
            <MapContainer center={position} zoom={14} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={position}>
                    <Popup>
                        <div className="font-sans text-xs font-bold uppercase tracking-wider">
                            {popupContent || "Lieu de l'événement"}
                        </div>
                    </Popup>
                </Marker>
            </MapContainer>
            <style>{`
                .leaflet-layer {
                    filter: ${isDark ? 'invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%)' : 'none'};
                }
                .leaflet-control-zoom-in,
                .leaflet-control-zoom-out {
                    background: ${isDark ? '#1f2937 !important' : '#ffffff !important'};
                    color: ${isDark ? '#ffffff !important' : '#000000 !important'};
                    border: ${isDark ? '1px solid rgba(255,255,255,0.1) !important' : '1px solid rgba(0,0,0,0.1) !important'};
                }
                .leaflet-popup-content-wrapper {
                    background: ${isDark ? 'rgba(15, 23, 42, 0.95)' : '#ffffff'};
                    color: ${isDark ? 'white' : 'black'};
                    backdrop-filter: blur(10px);
                    border-radius: 12px;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.2);
                }
                .leaflet-popup-tip {
                    background: ${isDark ? 'rgba(15, 23, 42, 0.95)' : '#ffffff'};
                }
                .leaflet-attribution-container {
                    background: ${isDark ? 'rgba(0,0,0,0.5) !important' : 'rgba(255,255,255,0.5) !important'};
                    backdrop-filter: blur(5px);
                    color: ${isDark ? '#ffffff' : '#000000'} !important;
                }
                .leaflet-control-attribution a {
                    color: ${isDark ? '#06b6d4' : '#0f766e'} !important;
                }
            `}</style>
        </div>
    );
}

