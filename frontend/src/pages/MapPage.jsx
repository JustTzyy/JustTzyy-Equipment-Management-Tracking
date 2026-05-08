import { useEffect, useState } from 'react';
import { APIProvider, Map, AdvancedMarker, InfoWindow } from '@vis.gl/react-google-maps';
import { MapPin, Truck, RefreshCw } from 'lucide-react';
import { getLocations } from '../services/equipmentService';
import { StatusPill } from '../components/ui/StatusPill';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

const STATUS_COLORS = {
  Available:   '#3dd68c',
  InUse:       '#3b82f6',
  Maintenance: '#e5a02f',
  Retired:     '#555555',
};

const MAP_STYLE = [
  { elementType: 'geometry',            stylers: [{ color: '#1a1a1a' }] },
  { elementType: 'labels.text.fill',    stylers: [{ color: '#666666' }] },
  { elementType: 'labels.text.stroke',  stylers: [{ color: '#111111' }] },
  { featureType: 'road',                elementType: 'geometry', stylers: [{ color: '#2a2a2a' }] },
  { featureType: 'road',                elementType: 'geometry.stroke', stylers: [{ color: '#111111' }] },
  { featureType: 'water',               elementType: 'geometry', stylers: [{ color: '#0d0d0d' }] },
  { featureType: 'poi',                 stylers: [{ visibility: 'off' }] },
  { featureType: 'transit',             stylers: [{ visibility: 'off' }] },
];

export default function MapPage() {
  const [locations, setLocations] = useState([]);
  const [selected, setSelected]   = useState(null);
  const [loading, setLoading]     = useState(false);
  const [lastUpdated, setLast]    = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getLocations();
      setLocations(data);
      setLast(new Date());
    } finally { setLoading(false); }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30_000);
    return () => clearInterval(interval);
  }, []);

  const withCoords = locations.filter((l) => l.latitude != null && l.longitude != null);
  const center = { lat: 14.5995, lng: 120.9842 };

  return (
    <div className="flex h-full">
      {/* Side panel */}
      <div className="w-72 bg-surface border-r border-border flex flex-col flex-shrink-0">
        <div className="px-4 py-3 border-b border-border">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Equipment Locations</h2>
            <button onClick={load} disabled={loading}
              className="p-1.5 rounded text-muted hover:text-foreground hover:bg-elevated transition-colors">
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
          {lastUpdated && (
            <p className="text-xs text-subtle mt-0.5">
              Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>

        {/* Legend */}
        <div className="px-4 py-2.5 border-b border-border flex flex-wrap gap-3">
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <span key={status} className="flex items-center gap-1.5 text-xs text-muted">
              <span className="w-2 h-2 rounded-full" style={{ background: color }} />
              {status === 'InUse' ? 'In Use' : status}
            </span>
          ))}
        </div>

        {/* Equipment list */}
        <div className="flex-1 overflow-y-auto">
          {locations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <MapPin size={20} className="text-subtle mb-2" />
              <p className="text-xs text-muted">No equipment with location data</p>
            </div>
          ) : (
            locations.map((loc) => (
              <button
                key={loc.id}
                onClick={() => setSelected(loc)}
                className={cn(
                  'w-full flex items-start gap-3 px-4 py-3 border-b border-border text-left',
                  'hover:bg-elevated transition-colors',
                  selected?.id === loc.id && 'bg-elevated border-l-2 border-l-accent'
                )}
              >
                <span
                  className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                  style={{ background: STATUS_COLORS[loc.status] ?? '#555' }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold font-mono text-foreground truncate">{loc.equipmentCode}</p>
                  <p className="text-xs text-muted truncate">{loc.type} — {loc.model}</p>
                  {loc.latitude ? (
                    <p className="text-[10px] text-subtle mt-0.5">
                      {Number(loc.latitude).toFixed(4)}, {Number(loc.longitude).toFixed(4)}
                    </p>
                  ) : (
                    <p className="text-[10px] text-subtle mt-0.5">No coordinates</p>
                  )}
                </div>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-border text-xs text-subtle">
          {withCoords.length} of {locations.length} with coordinates · auto-refresh 30s
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <APIProvider apiKey={MAPS_API_KEY}>
          <Map
            defaultCenter={center}
            defaultZoom={12}
            mapId="equiptrack-map"
            style={{ width: '100%', height: '100%' }}
            styles={MAP_STYLE}
            disableDefaultUI
            zoomControl
          >
            {withCoords.map((loc) => (
              <AdvancedMarker
                key={loc.id}
                position={{ lat: Number(loc.latitude), lng: Number(loc.longitude) }}
                onClick={() => setSelected(loc)}
              >
                <div
                  className="relative cursor-pointer"
                  title={`${loc.equipmentCode} — ${loc.status}`}
                >
                  <div
                    className="w-3 h-3 rounded-full border-2 border-white shadow-lg transition-transform hover:scale-125"
                    style={{ background: STATUS_COLORS[loc.status] ?? '#555' }}
                  />
                  {selected?.id === loc.id && (
                    <div className="absolute -top-0.5 -left-0.5 w-4 h-4 rounded-full border-2 border-white animate-ping opacity-50"
                      style={{ background: STATUS_COLORS[loc.status] ?? '#555' }} />
                  )}
                </div>
              </AdvancedMarker>
            ))}

            {selected && selected.latitude && (
              <InfoWindow
                position={{ lat: Number(selected.latitude), lng: Number(selected.longitude) }}
                onCloseClick={() => setSelected(null)}
              >
                <div className="p-1 min-w-[140px]">
                  <p className="font-semibold text-gray-800 font-mono text-sm">{selected.equipmentCode}</p>
                  <p className="text-gray-600 text-xs">{selected.type} — {selected.model}</p>
                  <p className="text-xs mt-1 font-medium" style={{ color: STATUS_COLORS[selected.status] }}>
                    ● {selected.status === 'InUse' ? 'In Use' : selected.status}
                  </p>
                </div>
              </InfoWindow>
            )}
          </Map>
        </APIProvider>

        {/* No API key overlay */}
        {!MAPS_API_KEY && (
          <div className="absolute inset-0 bg-surface flex items-center justify-center">
            <div className="text-center">
              <MapPin size={32} className="text-subtle mx-auto mb-3" />
              <p className="text-sm font-medium text-foreground mb-1">Google Maps API key required</p>
              <p className="text-xs text-muted">Add VITE_GOOGLE_MAPS_API_KEY to your .env.local</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
