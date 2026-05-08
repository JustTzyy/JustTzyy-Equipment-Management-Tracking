import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Search, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import { getSales, createSale, updateSaleStatus } from '../services/salesService';
import { getEquipment } from '../services/equipmentService';
import { Button } from '../components/ui/Button';
import { Input, Select, Field } from '../components/ui/Input';
import { Modal, ModalFooter } from '../components/ui/Modal';
import { StatusPill } from '../components/ui/StatusPill';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Card } from '../components/ui/Card';
import { format } from 'date-fns';

const CAN_WRITE    = ['Admin', 'SalesStaff'];
const STATUSES     = ['Pending', 'Active', 'Completed', 'Cancelled'];
const TX_TYPES     = ['Rental', 'Sale'];

export default function SalesPage() {
  const { user }             = useAuth();
  const [sales, setSales]    = useState([]);
  const [equipment, setEq]   = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading]= useState(true);
  const [search, setSearch]  = useState('');
  const [statusFilter, setStatus] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const canWrite             = CAN_WRITE.includes(user?.role);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  const load = () => {
    setLoading(true);
    getSales(statusFilter || undefined)
      .then((d) => { setSales(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [statusFilter]);
  useEffect(() => { getEquipment().then(setEq); }, []);

  useEffect(() => {
    let d = sales;
    if (search) d = d.filter((s) =>
      [s.equipmentCode, s.clientName, s.clientContact, s.transactionType].some((f) =>
        f?.toLowerCase().includes(search.toLowerCase())
      )
    );
    setFiltered(d);
  }, [sales, search]);

  const onSubmit = async (data) => {
    try {
      await createSale(data);
      toast.success('Transaction created');
      setFormOpen(false);
      load();
    } catch { toast.error('Something went wrong'); }
  };

  const handleStatus = async (id, status) => {
    try {
      await updateSaleStatus(id, status);
      toast.success(`Marked as ${status}`);
      load();
    } catch { toast.error('Could not update status'); }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Sales & Rentals</h1>
          <p className="text-sm text-muted mt-0.5">{sales.length} transactions</p>
        </div>
        {canWrite && (
          <Button variant="primary" size="sm" onClick={() => { reset({}); setFormOpen(true); }}>
            <Plus size={14} /> New Transaction
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            className="pl-8"
            placeholder="Search client, equipment..."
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
        {loading ? <TableSkeleton rows={6} cols={8} /> : filtered.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title={search || statusFilter ? 'No results match your filters' : 'No transactions yet'}
            description={!search && !statusFilter ? 'Create your first sales or rental transaction.' : undefined}
            action={canWrite && !search && !statusFilter
              ? <Button size="sm" onClick={() => { reset({}); setFormOpen(true); }}><Plus size={13} /> New Transaction</Button>
              : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Equipment', 'Type', 'Client', 'Start', 'End', 'Amount', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-border hover:bg-surface transition-colors">
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-foreground">{s.equipmentCode}</td>
                    <td className="px-4 py-2.5 text-muted">{s.transactionType}</td>
                    <td className="px-4 py-2.5">
                      <p className="text-foreground font-medium">{s.clientName}</p>
                      <p className="text-xs text-subtle">{s.clientContact}</p>
                    </td>
                    <td className="px-4 py-2.5 text-muted whitespace-nowrap">
                      {s.startDate ? format(new Date(s.startDate), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-subtle whitespace-nowrap">
                      {s.endDate ? format(new Date(s.endDate), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-foreground tabular-nums">
                      ₱{Number(s.totalAmount).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5"><StatusPill status={s.status} /></td>
                    <td className="px-4 py-2.5">
                      <div className="flex gap-2">
                        {s.status === 'Pending' && (
                          <button onClick={() => handleStatus(s.id, 'Active')}
                            className="text-xs text-info hover:underline">
                            Activate
                          </button>
                        )}
                        {s.status === 'Active' && (
                          <button onClick={() => handleStatus(s.id, 'Completed')}
                            className="text-xs text-success hover:underline">
                            Complete
                          </button>
                        )}
                        {['Pending', 'Active'].includes(s.status) && (
                          <button onClick={() => handleStatus(s.id, 'Cancelled')}
                            className="text-xs text-danger hover:underline">
                            Cancel
                          </button>
                        )}
                      </div>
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
        title="New Transaction"
        description="Create a new sales or rental transaction"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Field label="Equipment">
            <Select {...register('equipmentId', { required: 'Required' })}>
              <option value="">Select equipment…</option>
              {equipment.map((eq) => (
                <option key={eq.id} value={eq.id}>{eq.equipmentCode} — {eq.model}</option>
              ))}
            </Select>
          </Field>
          <Field label="Transaction Type">
            <Select {...register('transactionType')}>
              {TX_TYPES.map((t) => <option key={t}>{t}</option>)}
            </Select>
          </Field>
          <Field label="Client Name">
            <Input {...register('clientName', { required: 'Required' })} placeholder="Company or person name" />
          </Field>
          <Field label="Client Contact">
            <Input {...register('clientContact', { required: 'Required' })} placeholder="Email or phone" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start Date">
              <Input {...register('startDate', { required: 'Required' })} type="date" />
            </Field>
            <Field label="End Date">
              <Input {...register('endDate')} type="date" />
            </Field>
          </div>
          <Field label="Total Amount (₱)">
            <Input {...register('totalAmount')} type="number" step="0.01" placeholder="0.00" />
          </Field>
          <ModalFooter>
            <Button type="button" variant="ghost" size="sm" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create Transaction'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </div>
  );
}
