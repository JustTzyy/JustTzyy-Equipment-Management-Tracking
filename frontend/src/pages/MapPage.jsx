import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMapEvents } from 'react-leaflet';
import { MapPin, RefreshCw, X, KeyRound, RotateCcw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getLocations, updateLocation } from '../services/equipmentService';
import { getCheckouts, checkout, returnKey } from '../services/keyCheckoutService';
import { cn } from '../lib/utils';
import 'leaflet/dist/leaflet.css';

const STATUS_COLORS = {
  Available:   '#3dd68c',
  InUse:       '#3b82f6',
  Maintenance: '#e5a02f',
  Retired:     '#555555',
};

const DAVAO = [7.1907, 125.4553];

function ClickHandler({ placing, onPlace }) {
  useMapEvents({
    click(e) { if (placing) onPlace(e.latlng.lat, e.latlng.lng); },
  });
  return null;
}

export default function MapPage() {
  const [locations, setLocations]     = useState([]);
  const [openCheckouts, setCheckouts] = useState({}); // equipmentId → checkout record
  const [selected, setSelected]       = useState(null);
  const [placing, setPlacing]         = useState(null);
  const [loading, setLoading]         = useState(false);
  const [lastUpdated, setLast]        = useState(null);
  const [coModal, setCoModal]         = useState(false);  // checkout modal open
  const [coNotes, setCoNotes]         = useState('');
  const [coSubmitting, setCoSubmitting] = useState(false);
  const markerRefs                    = useRef({});

  const loadLocations = async () => {
    setLoading(true);
    try {
      const data = await getLocations();
      setLocations(data);
      setLast(new Date());
    } finally { setLoading(false); }
  };

  const loadCheckouts = async () => {
    try {
      const data = await getCheckouts({ openOnly: true });
      const map  = {};
      data.forEach((c) => { map[c.equipmentId] = c; });
      setCheckouts(map);
    } catch { /* silent */ }
  };

  const load = async () => {
    await Promise.all([loadLocations(), loadCheckouts()]);
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30_000);
    return () => clearInterval(interval);
  }, []);

  const withCoords = locations.filter((l) => l.latitude != null && l.longitude != null);

  const handleSidebarClick = (loc) => {
    if (placing?.id === loc.id) { setPlacing(null); return; }
    setSelected(loc);
    if (loc.latitude && markerRefs.current[loc.id]) markerRefs.current[loc.id].openPopup();
  };

  const handlePlace = async (lat, lng) => {
    if (!placing) return;
    try {
      let locationName;
      try {
        const geo = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
          { headers: { 'Accept-Language': 'en' } }
        ).then((r) => r.json());
        const a = geo.address ?? {};
        locationName = a.suburb ?? a.village ?? a.city_district ?? a.neighbourhood ?? a.quarter ?? a.city ?? a.town ?? a.county ?? 'Unknown';
      } catch { locationName = 'Unknown'; }
      await updateLocation(placing.id, { latitude: lat, longitude: lng, locationName });
      toast.success(`${placing.equipmentCode} placed in ${locationName}`);
      setPlacing(null);
      await load();
    } catch { toast.error('Failed to save location'); }
  };

  const startPlacing = (loc) => {
    setPlacing(loc); setSelected(null);
    toast(`Click the map to place ${loc.equipmentCode}`, { duration: 10000, id: 'placing-toast' });
  };
  const cancelPlacing = () => { setPlacing(null); toast.dismiss('placing-toast'); };

  // ── Key checkout actions ──────────────────────────────────────────────────
  const openCheckout = (loc) => {
    setSelected(loc); setCoNotes(''); setCoModal(true);
  };

  const handleCheckout = async () => {
    if (!selected) return;
    setCoSubmitting(true);
    try {
      await checkout({ equipmentId: selected.id, notes: coNotes || undefined });
      toast.success(`Key checked out for ${selected.equipmentCode}`);
      setCoModal(false);
      await load();
      // keep selected so panel stays open
      setSelected((prev) => locations.find((l) => l.id === prev?.id) ?? prev);
    } catch { toast.error('Failed to check out key'); }
    finally { setCoSubmitting(false); }
  };

  const handleReturn = async (checkoutId) => {
    if (!confirm('Confirm key return?')) return;
    try {
      await returnKey(checkoutId);
      toast.success('Key returned');
      await load();
    } catch { toast.error('Could not process return'); }
  };

  // ── Detail panel (shown when an item is selected) ─────────────────────────
  const activeCheckout = selected ? openCheckouts[selected.id] : null;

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

        {/* Placing hint */}
        {placing && (
          <div className="px-4 py-2.5 border-b border-border bg-accent/10 flex items-center justify-between gap-2">
            <p className="text-xs text-accent font-medium">
              Click map to place <span className="font-mono">{placing.equipmentCode}</span>
            </p>
            <button onClick={cancelPlacing} className="text-accent hover:text-accent/70"><X size={13} /></button>
          </div>
        )}

        {/* Selected equipment detail panel */}
        {selected && !placing && (
          <div className="border-b border-border bg-elevated px-4 py-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold font-mono text-foreground">{selected.equipmentCode}</p>
              <button onClick={() => setSelected(null)} className="text-muted hover:text-foreground">
                <X size={12} />
              </button>
            </div>
            <p className="text-xs text-muted">{selected.type} — {selected.model}</p>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: STATUS_COLORS[selected.status] ?? '#555' }} />
              <span className="text-xs text-muted">{selected.status === 'InUse' ? 'In Use' : selected.status}</span>
            </div>
            {selected.locationName && (
              <p className="text-xs text-subtle">📍 {selected.locationName}</p>
            )}

            {/* Key checkout section */}
            <div className="pt-1 border-t border-border/60">
              <p className="text-[10px] font-semibold text-muted uppercase tracking-wider mb-1.5">Key Checkout</p>
              {activeCheckout ? (
                <div className="space-y-1.5">
                  <p className="text-xs text-foreground">
                    <span className="text-muted">Held by: </span>{activeCheckout.checkedOutByName}
                  </p>
                  <p className="text-xs text-subtle">
                    Since {new Date(activeCheckout.checkoutTime).toLocaleString([], {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                  {activeCheckout.notes && (
                    <p className="text-xs text-subtle italic">"{activeCheckout.notes}"</p>
                  )}
                  <button
                    onClick={() => handleReturn(activeCheckout.id)}
                    className="flex items-center gap-1.5 text-xs text-accent hover:text-accent/80 font-medium mt-1"
                  >
                    <RotateCcw size={11} /> Return Key
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => openCheckout(selected)}
                  disabled={selected.status === 'Retired'}
                  className={cn(
                    'flex items-center gap-1.5 text-xs font-medium transition-colors',
                    selected.status === 'Retired'
                      ? 'text-subtle cursor-not-allowed'
                      : 'text-accent hover:text-accent/80'
                  )}
                >
                  <KeyRound size={11} /> Check Out Key
                </button>
              )}
            </div>
          </div>
        )}

        {/* Equipment list */}
        <div className="flex-1 overflow-y-auto">
          {locations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <MapPin size={20} className="text-subtle mb-2" />
              <p className="text-xs text-muted">No equipment found</p>
            </div>
          ) : (
            locations.map((loc) => {
              const isPlacing  = placing?.id === loc.id;
              const isSelected = selected?.id === loc.id;
              const hasKey     = !!openCheckouts[loc.id];
              return (
                <div
                  key={loc.id}
                  className={cn(
                    'flex items-start gap-3 px-4 py-3 border-b border-border',
                    'hover:bg-elevated transition-colors',
                    isSelected && 'bg-elevated border-l-2 border-l-accent',
                    isPlacing  && 'bg-accent/10 border-l-2 border-l-accent'
                  )}
                >
                  <button onClick={() => handleSidebarClick(loc)} className="flex items-start gap-3 flex-1 text-left min-w-0">
                    <span className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                      style={{ background: STATUS_COLORS[loc.status] ?? '#555' }} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-semibold font-mono text-foreground truncate">{loc.equipmentCode}</p>
                        {hasKey && <KeyRound size={10} className="text-warning flex-shrink-0" title="Key is out" />}
                      </div>
                      <p className="text-xs text-muted truncate">{loc.type} — {loc.model}</p>
                      {loc.latitude ? (
                        <p className="text-[10px] text-subtle mt-0.5">
                          {loc.locationName ?? `${Number(loc.latitude).toFixed(4)}, ${Number(loc.longitude).toFixed(4)}`}
                        </p>
                      ) : (
                        <p className="text-[10px] text-subtle mt-0.5">No location set</p>
                      )}
                    </div>
                  </button>

                  <button
                    onClick={() => isPlacing ? cancelPlacing() : startPlacing(loc)}
                    title={isPlacing ? 'Cancel placing' : loc.latitude ? 'Move on map' : 'Place on map'}
                    className={cn(
                      'p-1.5 rounded transition-colors flex-shrink-0 mt-0.5',
                      isPlacing ? 'text-accent bg-accent/10' : 'text-muted hover:text-accent hover:bg-elevated'
                    )}
                  >
                    <MapPin size={13} />
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-border text-xs text-subtle">
          {withCoords.length} of {locations.length} placed · auto-refresh 30s
        </div>
      </div>

      {/* Map */}
      <div className={cn('flex-1 relative', placing && 'cursor-crosshair')}>
        <MapContainer center={DAVAO} zoom={12} style={{ width: '100%', height: '100%' }} zoomControl>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            subdomains="abcd"
            maxZoom={20}
          />
          <ClickHandler placing={placing} onPlace={handlePlace} />

          {withCoords.map((loc) => {
            const color      = STATUS_COLORS[loc.status] ?? '#555';
            const isSelected = selected?.id === loc.id;
            const isPlacing  = placing?.id === loc.id;
            const hasKey     = !!openCheckouts[loc.id];
            return (
              <CircleMarker
                key={loc.id}
                ref={(ref) => { if (ref) markerRefs.current[loc.id] = ref; }}
                center={[Number(loc.latitude), Number(loc.longitude)]}
                radius={isSelected || isPlacing ? 12 : 8}
                pathOptions={{
                  color:       isSelected || isPlacing ? color : '#ffffff',
                  weight:      isSelected || isPlacing ? 3 : 2,
                  fillColor:   color,
                  fillOpacity: 1,
                  opacity:     1,
                }}
                eventHandlers={{ click: () => !placing && setSelected(loc) }}
              >
                <Popup minWidth={180}>
                  <div style={{ fontFamily: 'Inter, sans-serif', padding: '2px 0' }}>
                    <p style={{ fontWeight: 700, fontSize: 13, fontFamily: 'monospace', color: '#18181b', marginBottom: 2 }}>
                      {loc.equipmentCode}
                    </p>
                    <p style={{ fontSize: 11, color: '#71717a', marginBottom: 4 }}>
                      {loc.type} — {loc.model}
                    </p>
                    <p style={{ fontSize: 12, fontWeight: 600, color, marginBottom: 4 }}>
                      ● {loc.status === 'InUse' ? 'In Use' : loc.status}
                    </p>
                    {(loc.locationName || loc.siteName) && (
                      <p style={{ fontSize: 11, color: '#52525b', marginBottom: 4 }}>
                        📍 {loc.locationName ?? loc.siteName}
                      </p>
                    )}
                    {hasKey ? (
                      <p style={{ fontSize: 11, color: '#e5a02f', marginBottom: 4, fontWeight: 600 }}>
                        🔑 Key is out — {openCheckouts[loc.id]?.checkedOutByName}
                      </p>
                    ) : (
                      <p style={{ fontSize: 11, color: '#3dd68c' }}>🔑 Key available</p>
                    )}
                    <p style={{ fontSize: 10, color: '#a1a1aa', fontFamily: 'monospace', marginTop: 4 }}>
                      {Number(loc.latitude).toFixed(5)}, {Number(loc.longitude).toFixed(5)}
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>

      {/* Key Checkout Modal */}
      {coModal && selected && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
          <div className="bg-surface border border-border rounded-xl shadow-2xl w-80 p-5 space-y-4">
            <div>
              <p className="text-sm font-semibold text-foreground">Check Out Key</p>
              <p className="text-xs text-muted mt-0.5">
                Equipment: <span className="font-mono font-semibold">{selected.equipmentCode}</span>
                {selected.locationName && ` · ${selected.locationName}`}
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Notes (optional)</label>
              <input
                value={coNotes}
                onChange={(e) => setCoNotes(e.target.value)}
                placeholder="e.g. taken for maintenance check"
                className="w-full px-3 py-1.5 text-sm bg-elevated border border-border rounded-md text-foreground placeholder:text-subtle focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setCoModal(false)}
                className="px-3 py-1.5 text-sm text-muted hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCheckout}
                disabled={coSubmitting}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-accent text-white rounded-md hover:bg-accent/90 disabled:opacity-50 transition-colors font-medium"
              >
                {coSubmitting ? <Loader2 size={13} className="animate-spin" /> : <KeyRound size={13} />}
                Check Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
