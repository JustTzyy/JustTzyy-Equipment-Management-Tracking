import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Plus, Pencil, Trash2, Search, HardHat, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import { getSites, createSite, updateSite, deleteSite } from '../services/siteService';
import { Button } from '../components/ui/Button';
import { Input, Select, Field } from '../components/ui/Input';
import { Modal, ModalFooter } from '../components/ui/Modal';
import { StatusPill } from '../components/ui/StatusPill';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Card } from '../components/ui/Card';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon broken by Vite bundling
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const DAVAO = [7.1907, 125.4553];
const CAN_WRITE = ['Admin', 'SiteManager'];
const STATUSES  = ['Active', 'OnHold', 'Completed'];

function LocationPicker({ position, onChange }) {
  useMapEvents({
    click(e) {
      onChange([e.latlng.lat, e.latlng.lng]);
    },
  });
  return position ? <Marker position={position} /> : null;
}

function SiteMapPicker({ value, onChange }) {
  return (
    <div className="rounded-lg overflow-hidden border border-border" style={{ height: 220 }}>
      <MapContainer
        center={value ?? DAVAO}
        zoom={value ? 15 : 12}
        style={{ width: '100%', height: '100%' }}
        zoomControl
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap contributors &copy; CARTO'
          subdomains="abcd"
          maxZoom={20}
        />
        <LocationPicker position={value} onChange={onChange} />
      </MapContainer>
    </div>
  );
}

export default function SitesPage() {
  const { user }                = useAuth();
  const [sites, setSites]       = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [editing, setEditing]   = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [pinPos, setPinPos]     = useState(null);
  const canWrite                = CAN_WRITE.includes(user?.role);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = () => {
    setLoading(true);
    getSites().then((d) => { setSites(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let d = sites;
    if (search) d = d.filter((s) =>
      [s.name, s.address].some((f) => f?.toLowerCase().includes(search.toLowerCase()))
    );
    setFiltered(d);
  }, [sites, search]);

  const openCreate = () => {
    reset({});
    setPinPos(null);
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (site) => {
    reset({
      name:      site.name,
      address:   site.address,
      status:    site.status,
      startDate: site.startDate?.slice(0, 10),
      endDate:   site.endDate?.slice(0, 10),
    });
    setPinPos(site.latitude && site.longitude
      ? [Number(site.latitude), Number(site.longitude)]
      : null);
    setEditing(site);
    setFormOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        latitude:  pinPos ? pinPos[0] : null,
        longitude: pinPos ? pinPos[1] : null,
      };
      if (editing) { await updateSite(editing.id, payload); toast.success('Site updated'); }
      else         { await createSite(payload); toast.success('Site created'); }
      setFormOpen(false);
      load();
    } catch { toast.error('Something went wrong'); }
  };

  const onDelete = async (site) => {
    if (!confirm(`Delete "${site.name}"? This cannot be undone.`)) return;
    try { await deleteSite(site.id); toast.success('Site deleted'); load(); }
    catch { toast.error('Could not delete — may have related records'); }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Construction Sites</h1>
          <p className="text-sm text-muted mt-0.5">{sites.length} total</p>
        </div>
        {canWrite && (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={14} /> Add Site
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
        <Input
          className="pl-8"
          placeholder="Search sites..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <Card>
        {loading ? <TableSkeleton rows={4} cols={6} /> : filtered.length === 0 ? (
          <EmptyState
            icon={HardHat}
            title={search ? 'No results match your search' : 'No sites yet'}
            description={!search ? 'Add a construction site, then assign equipment to it.' : undefined}
            action={canWrite && !search
              ? <Button size="sm" onClick={openCreate}><Plus size={13} /> Add Site</Button>
              : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Name', 'Address', 'Coordinates', 'Start', 'End', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((site) => (
                  <tr key={site.id} className="border-b border-border hover:bg-surface transition-colors group">
                    <td className="px-4 py-2.5 font-medium text-foreground">{site.name}</td>
                    <td className="px-4 py-2.5 text-muted max-w-[180px] truncate">{site.address ?? <span className="text-subtle">—</span>}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-subtle">
                      {site.latitude && site.longitude
                        ? `${Number(site.latitude).toFixed(4)}, ${Number(site.longitude).toFixed(4)}`
                        : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-muted">{site.startDate?.slice(0, 10) ?? '—'}</td>
                    <td className="px-4 py-2.5 text-subtle">{site.endDate?.slice(0, 10) ?? '—'}</td>
                    <td className="px-4 py-2.5"><StatusPill status={site.status} /></td>
                    <td className="px-4 py-2.5">
                      {canWrite && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                          <button onClick={() => openEdit(site)}
                            className="p-1.5 rounded text-muted hover:text-foreground hover:bg-elevated transition-colors">
                            <Pencil size={13} />
                          </button>
                          {user?.role === 'Admin' && (
                            <button onClick={() => onDelete(site)}
                              className="p-1.5 rounded text-muted hover:text-danger transition-colors">
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Site' : 'Add Construction Site'}
        description={editing ? `Editing ${editing.name}` : 'Register a new construction site'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Field label="Site Name">
            <Input {...register('name', { required: 'Required' })} placeholder="e.g. Davao Tower Project" />
            {errors.name && <p className="text-xs text-danger mt-1">{errors.name.message}</p>}
          </Field>
          <Field label="Address">
            <Input {...register('address')} placeholder="e.g. Quirino Ave, Davao City" />
          </Field>

          {/* Map picker */}
          <div>
            <p className="text-xs font-medium text-muted mb-1.5">
              Location <span className="text-subtle font-normal">— click map to pin</span>
            </p>
            <SiteMapPicker value={pinPos} onChange={setPinPos} />
            {pinPos ? (
              <p className="text-[11px] font-mono text-subtle mt-1.5">
                <MapPin size={10} className="inline mr-1" />
                {pinPos[0].toFixed(6)}, {pinPos[1].toFixed(6)}
                <button type="button" onClick={() => setPinPos(null)}
                  className="ml-2 text-danger hover:underline text-[10px]">clear</button>
              </p>
            ) : (
              <p className="text-[11px] text-subtle mt-1.5">No location pinned</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start Date">
              <Input {...register('startDate')} type="date" />
            </Field>
            <Field label="End Date">
              <Input {...register('endDate')} type="date" />
            </Field>
          </div>
          <Field label="Status">
            <Select {...register('status')}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </Select>
          </Field>
          <ModalFooter>
            <Button type="button" variant="ghost" size="sm" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : editing ? 'Save Changes' : 'Add Site'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </div>
  );
}
