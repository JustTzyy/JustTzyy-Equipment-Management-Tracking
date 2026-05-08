import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Search, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from '../services/hrService';
import { Button } from '../components/ui/Button';
import { Input, Select, Field } from '../components/ui/Input';
import { Modal, ModalFooter } from '../components/ui/Modal';
import { StatusPill } from '../components/ui/StatusPill';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Card } from '../components/ui/Card';

const CAN_WRITE = ['Admin', 'HRStaff'];
const STATUSES  = ['Active', 'OnLeave', 'Inactive'];

export default function HRPage() {
  const { user }                    = useAuth();
  const [employees, setEmployees]   = useState([]);
  const [filtered, setFiltered]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [statusFilter, setStatus]   = useState('');
  const [editing, setEditing]       = useState(null);
  const [formOpen, setFormOpen]     = useState(false);
  const canWrite                    = CAN_WRITE.includes(user?.role);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = () => {
    setLoading(true);
    getEmployees().then((d) => { setEmployees(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let d = employees;
    if (search) d = d.filter((e) =>
      [e.employeeCode, e.fullName, e.position, e.department, e.phoneNumber].some((f) =>
        f?.toLowerCase().includes(search.toLowerCase())
      )
    );
    if (statusFilter) d = d.filter((e) => e.status === statusFilter);
    setFiltered(d);
  }, [employees, search, statusFilter]);

  const openCreate = () => { reset({}); setEditing(null); setFormOpen(true); };
  const openEdit   = (emp) => {
    reset({ ...emp, hireDate: emp.hireDate?.slice(0, 10) });
    setEditing(emp);
    setFormOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editing) { await updateEmployee(editing.id, data); toast.success('Employee updated'); }
      else         { await createEmployee(data); toast.success('Employee added'); }
      setFormOpen(false);
      load();
    } catch { toast.error('Something went wrong'); }
  };

  const onDelete = async (emp) => {
    if (!confirm(`Delete ${emp.fullName}? This cannot be undone.`)) return;
    try { await deleteEmployee(emp.id); toast.success('Employee deleted'); load(); }
    catch { toast.error('Could not delete — may have related records'); }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">HR — Employees</h1>
          <p className="text-sm text-muted mt-0.5">{employees.length} total</p>
        </div>
        {canWrite && (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={14} /> Add Employee
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            className="pl-8"
            placeholder="Search employees..."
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
            icon={Users}
            title={search || statusFilter ? 'No results match your filters' : 'No employees yet'}
            description={!search && !statusFilter ? 'Add your first employee to start tracking.' : undefined}
            action={canWrite && !search && !statusFilter
              ? <Button size="sm" onClick={openCreate}><Plus size={13} /> Add Employee</Button>
              : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Code', 'Name', 'Position', 'Department', 'Phone', 'Hire Date', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((emp) => (
                  <tr key={emp.id} className="border-b border-border hover:bg-surface transition-colors group">
                    <td className="px-4 py-2.5 font-mono text-xs text-subtle">{emp.employeeCode}</td>
                    <td className="px-4 py-2.5 font-medium text-foreground">{emp.fullName}</td>
                    <td className="px-4 py-2.5 text-muted">{emp.position}</td>
                    <td className="px-4 py-2.5 text-muted">{emp.department}</td>
                    <td className="px-4 py-2.5 text-subtle">{emp.phoneNumber ?? <span className="text-subtle">—</span>}</td>
                    <td className="px-4 py-2.5 text-muted">{emp.hireDate?.slice(0, 10) ?? '—'}</td>
                    <td className="px-4 py-2.5"><StatusPill status={emp.status} /></td>
                    <td className="px-4 py-2.5">
                      {canWrite && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                          <button onClick={() => openEdit(emp)}
                            className="p-1.5 rounded text-muted hover:text-foreground hover:bg-elevated transition-colors">
                            <Pencil size={13} />
                          </button>
                          {user?.role === 'Admin' && (
                            <button onClick={() => onDelete(emp)}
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
        title={editing ? 'Edit Employee' : 'Add Employee'}
        description={editing ? `Editing ${editing.fullName}` : 'Register a new employee'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First Name">
              <Input {...register('firstName', { required: 'Required' })} placeholder="Juan" />
              {errors.firstName && <p className="text-xs text-danger mt-1">{errors.firstName.message}</p>}
            </Field>
            <Field label="Last Name">
              <Input {...register('lastName', { required: 'Required' })} placeholder="dela Cruz" />
              {errors.lastName && <p className="text-xs text-danger mt-1">{errors.lastName.message}</p>}
            </Field>
          </div>
          {!editing && (
            <Field label="Employee Code">
              <Input {...register('employeeCode', { required: 'Required' })} placeholder="EMP-001" />
              {errors.employeeCode && <p className="text-xs text-danger mt-1">{errors.employeeCode.message}</p>}
            </Field>
          )}
          <Field label="Position">
            <Input {...register('position', { required: 'Required' })} placeholder="Operator, Foreman…" />
          </Field>
          <Field label="Department">
            <Input {...register('department', { required: 'Required' })} placeholder="Operations, Engineering…" />
          </Field>
          <Field label="Phone Number">
            <Input {...register('phoneNumber')} placeholder="+63 9XX XXX XXXX" />
          </Field>
          <Field label="Hire Date">
            <Input {...register('hireDate', { required: 'Required' })} type="date" />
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
              {isSubmitting ? 'Saving…' : editing ? 'Save Changes' : 'Add Employee'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </div>
  );
}
