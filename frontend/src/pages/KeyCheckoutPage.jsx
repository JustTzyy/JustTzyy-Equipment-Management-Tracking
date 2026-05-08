import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Search, KeyRound, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import { getCheckouts, checkout, returnKey } from '../services/keyCheckoutService';
import { getEquipment } from '../services/equipmentService';
import { getSites } from '../services/siteService';
import { Button } from '../components/ui/Button';
import { Input, Select, Field } from '../components/ui/Input';
import { Modal, ModalFooter } from '../components/ui/Modal';
import { StatusPill } from '../components/ui/StatusPill';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Card } from '../components/ui/Card';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

export default function KeyCheckoutPage() {
  const { user }              = useAuth();
  const [logs, setLogs]       = useState([]);
  const [equipment, setEq]    = useState([]);
  const [sites, setSites]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  const load = () => {
    setLoading(true);
    getCheckouts({ openOnly })
      .then((d) => { setLogs(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [openOnly]);
  useEffect(() => { getEquipment().then(setEq); getSites().then(setSites); }, []);

  const filtered = search
    ? logs.filter((l) =>
        [l.equipmentCode, l.checkedOutByName, l.siteName].some((f) =>
          f?.toLowerCase().includes(search.toLowerCase())
        )
      )
    : logs;

  const onCheckout = async (data) => {
    try {
      await checkout(data);
      toast.success('Key checked out');
      setFormOpen(false);
      load();
    } catch { toast.error('Something went wrong'); }
  };

  const onReturn = async (id) => {
    if (!confirm('Confirm key return?')) return;
    try { await returnKey(id); toast.success('Key returned'); load(); }
    catch { toast.error('Could not process return'); }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Key Checkout Log</h1>
          <p className="text-sm text-muted mt-0.5">
            {logs.length} records · {logs.filter((l) => !l.isReturned).length} currently out
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => { reset({}); setFormOpen(true); }}>
          <Plus size={14} /> Check Out Key
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 items-center">
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            className="pl-8"
            placeholder="Search equipment, person..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-muted cursor-pointer select-none">
          <div
            onClick={() => setOpenOnly((o) => !o)}
            className={cn(
              'w-8 h-4.5 rounded-full relative transition-colors cursor-pointer',
              openOnly ? 'bg-accent' : 'bg-elevated border border-border'
            )}
          >
            <span className={cn(
              'absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white shadow transition-transform',
              openOnly ? 'translate-x-3.5' : 'translate-x-0.5'
            )} />
          </div>
          Open only
        </label>
      </div>

      {/* Table */}
      <Card>
        {loading ? <TableSkeleton rows={6} cols={7} /> : filtered.length === 0 ? (
          <EmptyState
            icon={KeyRound}
            title={search || openOnly ? 'No results match your filters' : 'No checkout records yet'}
            description={!search && !openOnly ? 'Check out a key to start the log.' : undefined}
            action={!search && !openOnly
              ? <Button size="sm" onClick={() => { reset({}); setFormOpen(true); }}><Plus size={13} /> Check Out Key</Button>
              : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Equipment', 'Checked Out By', 'Site', 'Checkout Time', 'Return Time', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id} className="border-b border-border hover:bg-surface transition-colors">
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-foreground">{log.equipmentCode}</td>
                    <td className="px-4 py-2.5 text-foreground">{log.checkedOutByName}</td>
                    <td className="px-4 py-2.5 text-muted">{log.siteName ?? <span className="text-subtle">—</span>}</td>
                    <td className="px-4 py-2.5 text-muted whitespace-nowrap">
                      {format(new Date(log.checkoutTime), 'MMM d, yyyy HH:mm')}
                    </td>
                    <td className="px-4 py-2.5 text-subtle whitespace-nowrap">
                      {log.returnTime ? format(new Date(log.returnTime), 'MMM d, yyyy HH:mm') : <span className="text-subtle">—</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusPill status={log.isReturned ? 'Returned' : 'Out'} />
                    </td>
                    <td className="px-4 py-2.5">
                      {!log.isReturned && (
                        <button onClick={() => onReturn(log.id)}
                          className="flex items-center gap-1.5 text-xs text-accent hover:text-accent/80 font-medium transition-colors">
                          <RotateCcw size={12} /> Return
                        </button>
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
        title="Check Out Key"
        description="Log a key checkout for equipment"
      >
        <form onSubmit={handleSubmit(onCheckout)} className="space-y-3">
          <Field label="Equipment">
            <Select {...register('equipmentId', { required: 'Required' })}>
              <option value="">Select equipment…</option>
              {equipment.map((eq) => (
                <option key={eq.id} value={eq.id}>{eq.equipmentCode} — {eq.model}</option>
              ))}
            </Select>
          </Field>
          <Field label="Site">
            <Select {...register('siteId', { required: 'Required' })}>
              <option value="">Select site…</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Notes">
            <Input {...register('notes')} placeholder="Optional notes…" />
          </Field>
          <ModalFooter>
            <Button type="button" variant="ghost" size="sm" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Processing…' : 'Check Out'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </div>
  );
}
