import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Search, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import { getEquipment, createEquipment, updateEquipment, deleteEquipment } from '../services/equipmentService';
import { Button } from '../components/ui/Button';
import { Input, Select, Field } from '../components/ui/Input';
import { Modal, ModalFooter } from '../components/ui/Modal';
import { StatusPill } from '../components/ui/StatusPill';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Card } from '../components/ui/Card';

const CAN_WRITE = ['Admin', 'SiteManager'];
const STATUSES  = ['Available', 'InUse', 'Maintenance', 'Retired'];

const genCode   = (list) => `EQ-${String(list.length + 1).padStart(3, '0')}`;
const genSerial = ()     => `SN-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

export default function EquipmentPage() {
  const { user }                  = useAuth();
  const [equipment, setEquipment] = useState([]);
  const [filtered, setFiltered]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [statusFilter, setStatus] = useState('');
  const [editing, setEditing]     = useState(null);
  const [formOpen, setFormOpen]   = useState(false);
  const canWrite                  = CAN_WRITE.includes(user?.role);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = () => {
    setLoading(true);
    getEquipment().then((d) => { setEquipment(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let d = equipment;
    if (search) d = d.filter((e) =>
      [e.equipmentCode, e.type, e.model, e.serialNumber].some((f) =>
        f?.toLowerCase().includes(search.toLowerCase())
      )
    );
    if (statusFilter) d = d.filter((e) => e.status === statusFilter);
    setFiltered(d);
  }, [equipment, search, statusFilter]);

  const openCreate = () => {
    reset({ equipmentCode: genCode(equipment), serialNumber: genSerial() });
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit   = (eq) => { reset({ type: eq.type, model: eq.model, status: eq.status }); setEditing(eq); setFormOpen(true); };

  const onSubmit = async (data) => {
    try {
      if (editing) { await updateEquipment(editing.id, data); toast.success('Equipment updated'); }
      else         { await createEquipment(data); toast.success('Equipment added'); }
      setFormOpen(false);
      load();
    } catch { toast.error('Something went wrong'); }
  };

  const onDelete = async (eq) => {
    if (!confirm(`Delete ${eq.equipmentCode}? This cannot be undone.`)) return;
    try { await deleteEquipment(eq.id); toast.success('Equipment deleted'); load(); }
    catch { toast.error('Could not delete — may have related records'); }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Equipment</h1>
          <p className="text-sm text-muted mt-0.5">{equipment.length} total</p>
        </div>
        {canWrite && (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={14} /> Add Equipment
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            className="pl-8"
            placeholder="Search equipment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onChange={(e) => setStatus(e.target.value)} className="w-36">
          <option value="">All Status</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </Select>
      </div>

      {/* Table */}
      <Card>
        {loading ? <TableSkeleton rows={6} cols={6} /> : filtered.length === 0 ? (
          <EmptyState
            icon={Truck}
            title={search || statusFilter ? 'No results match your filters' : 'No equipment yet'}
            description={!search && !statusFilter ? 'Add your first piece of equipment to start tracking.' : undefined}
            action={canWrite && !search && !statusFilter
              ? <Button size="sm" onClick={openCreate}><Plus size={13} /> Add Equipment</Button>
              : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Code','Type','Model','Serial No.','Status','Location',''].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((eq) => (
                  <tr key={eq.id} className="border-b border-border hover:bg-surface transition-colors group">
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-foreground">{eq.equipmentCode}</td>
                    <td className="px-4 py-2.5 text-muted">{eq.type}</td>
                    <td className="px-4 py-2.5 text-foreground">{eq.model}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-subtle">{eq.serialNumber}</td>
                    <td className="px-4 py-2.5"><StatusPill status={eq.status} /></td>
                    <td className="px-4 py-2.5 text-muted">{eq.locationName ?? <span className="text-subtle">—</span>}</td>
                    <td className="px-4 py-2.5">
                      {canWrite && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                          <button onClick={() => openEdit(eq)}
                            className="p-1.5 rounded text-muted hover:text-foreground hover:bg-elevated transition-colors">
                            <Pencil size={13} />
                          </button>
                          {user?.role === 'Admin' && (
                            <button onClick={() => onDelete(eq)}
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
        title={editing ? 'Edit Equipment' : 'Add Equipment'}
        description={editing ? `Editing ${editing.equipmentCode}` : 'Register a new piece of equipment'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {!editing && (
            <>
              <Field label={<span>Equipment Code <span className="text-subtle font-normal normal-case">· auto-generated</span></span>}>
                <Input {...register('equipmentCode', { required: 'Required' })} className="font-mono" />
                {errors.equipmentCode && <p className="text-xs text-danger mt-1">{errors.equipmentCode.message}</p>}
              </Field>
              <Field label={<span>Serial Number <span className="text-subtle font-normal normal-case">· auto-generated</span></span>}>
                <Input {...register('serialNumber', { required: 'Required' })} className="font-mono" />
              </Field>
            </>
          )}
          <Field label="Type">
            <Input {...register('type', { required: 'Required' })}
              placeholder="Excavator, Crane, Bulldozer…" />
          </Field>
          <Field label="Model">
            <Input {...register('model', { required: 'Required' })} placeholder="e.g. CAT 390F" />
          </Field>
          {editing && (
            <Field label="Status">
              <Select {...register('status')}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </Select>
            </Field>
          )}
          <ModalFooter>
            <Button type="button" variant="ghost" size="sm" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : editing ? 'Save Changes' : 'Add Equipment'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </div>
  );
}
