import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Search, Users, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import {
  getEmployees, createEmployee, updateEmployee, deleteEmployee,
  getUsers, createUser, updateUserRole,
} from '../services/hrService';
import { Button } from '../components/ui/Button';
import { Input, Select, Field } from '../components/ui/Input';
import { Modal, ModalFooter } from '../components/ui/Modal';
import { StatusPill } from '../components/ui/StatusPill';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Card } from '../components/ui/Card';
import { cn } from '../lib/utils';

const ROLES      = ['Admin', 'SiteManager', 'EquipmentOperator', 'HRStaff', 'SalesStaff'];
const EMP_STATUS = ['Active', 'OnLeave', 'Inactive'];
const genEmpCode = (list) => `EMP-${String(list.length + 1).padStart(3, '0')}`;

// ─── Users Tab ───────────────────────────────────────────────────────────────
function UsersTab() {
  const { user: me }             = useAuth();
  const [users, setUsers]        = useState([]);
  const [filtered, setFiltered]  = useState([]);
  const [loading, setLoading]    = useState(true);
  const [search, setSearch]      = useState('');
  const [editing, setEditing]    = useState(null);   // for role edit
  const [addOpen, setAddOpen]    = useState(false);
  const [roleOpen, setRoleOpen]  = useState(false);
  const isAdmin                  = me?.role === 'Admin';

  const { register: regAdd, handleSubmit: hsAdd, reset: resetAdd, formState: { isSubmitting: addSubmitting } } = useForm();
  const { register: regRole, handleSubmit: hsRole, reset: resetRole, formState: { isSubmitting: roleSubmitting } } = useForm();

  const load = () => {
    setLoading(true);
    getUsers().then((d) => { setUsers(d); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);
  useEffect(() => {
    setFiltered(
      search
        ? users.filter((u) =>
            [u.name, u.email, u.role].some((f) => f?.toLowerCase().includes(search.toLowerCase()))
          )
        : users
    );
  }, [users, search]);

  const openRoleEdit = (u) => {
    setEditing(u);
    resetRole({ role: u.role });
    setRoleOpen(true);
  };

  const onAddUser = async (data) => {
    try {
      await createUser(data);
      toast.success('User added — they can now log in with their Google account');
      setAddOpen(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.message ?? 'Something went wrong');
    }
  };

  const onSaveRole = async (data) => {
    try {
      await updateUserRole(editing.id, data.role);
      toast.success('Role updated');
      setRoleOpen(false);
      load();
    } catch {
      toast.error('Something went wrong');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{users.length} registered users</p>
        {isAdmin && (
          <Button variant="primary" size="sm" onClick={() => { resetAdd({}); setAddOpen(true); }}>
            <Plus size={14} /> Add User
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
        <Input className="pl-8" placeholder="Search users…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <Card>
        {loading ? <TableSkeleton rows={5} cols={5} /> : filtered.length === 0 ? (
          <EmptyState icon={Users} title="No users found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Avatar', 'Name', 'Email', 'Role', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} className="border-b border-border hover:bg-surface transition-colors group">
                    <td className="px-4 py-2.5">
                      {u.profilePicture
                        ? <img src={u.profilePicture} alt={u.name} className="w-7 h-7 rounded-full object-cover" />
                        : <div className="w-7 h-7 rounded-full bg-accent-muted flex items-center justify-center">
                            <span className="text-xs font-bold text-accent">{u.name?.[0]?.toUpperCase()}</span>
                          </div>
                      }
                    </td>
                    <td className="px-4 py-2.5 font-medium text-foreground">{u.name}</td>
                    <td className="px-4 py-2.5 text-muted text-xs">{u.email}</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-accent-muted text-accent">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusPill status={u.isApproved ? 'Active' : 'Pending'} />
                    </td>
                    <td className="px-4 py-2.5">
                      {isAdmin && u.id !== me?.id && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                          <button onClick={() => openRoleEdit(u)}
                            title="Edit role"
                            className="p-1.5 rounded text-muted hover:text-foreground hover:bg-elevated transition-colors">
                            <Pencil size={13} />
                          </button>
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

      {/* Add User Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add User" description="Create a user account. They log in with their Google account using this email.">
        <form onSubmit={hsAdd(onAddUser)} className="space-y-3">
          <Field label="Full Name">
            <Input {...regAdd('name', { required: 'Required' })} placeholder="Juan dela Cruz" />
          </Field>
          <Field label="Email">
            <Input {...regAdd('email', { required: 'Required' })} type="email" placeholder="juan@example.com" />
          </Field>
          <Field label="Role">
            <Select {...regAdd('role', { required: 'Required' })}>
              <option value="">Select role…</option>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </Select>
          </Field>
          <ModalFooter>
            <Button type="button" variant="ghost" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={addSubmitting}>
              {addSubmitting ? 'Adding…' : 'Add User'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>

      {/* Edit Role Modal */}
      <Modal open={roleOpen} onClose={() => setRoleOpen(false)} title="Edit Role" description={`Change role for ${editing?.name}`}>
        <form onSubmit={hsRole(onSaveRole)} className="space-y-3">
          <Field label="Role">
            <Select {...regRole('role', { required: 'Required' })}>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </Select>
          </Field>
          <ModalFooter>
            <Button type="button" variant="ghost" size="sm" onClick={() => setRoleOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={roleSubmitting}>
              {roleSubmitting ? 'Saving…' : 'Save Role'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </div>
  );
}

// ─── Employees Tab ────────────────────────────────────────────────────────────
function EmployeesTab() {
  const { user }                    = useAuth();
  const [employees, setEmployees]   = useState([]);
  const [filtered, setFiltered]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [statusFilter, setStatus]   = useState('');
  const [editing, setEditing]       = useState(null);
  const [formOpen, setFormOpen]     = useState(false);
  const canWrite                    = ['Admin', 'HRStaff'].includes(user?.role);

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

  const openCreate = () => { reset({ employeeCode: genEmpCode(employees) }); setEditing(null); setFormOpen(true); };
  const openEdit   = (emp) => { reset({ ...emp, hireDate: emp.hireDate?.slice(0, 10) }); setEditing(emp); setFormOpen(true); };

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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{employees.length} total</p>
        {canWrite && (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={14} /> Add Employee
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <Input className="pl-8" placeholder="Search employees…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onChange={(e) => setStatus(e.target.value)} className="w-36">
          <option value="">All Status</option>
          {EMP_STATUS.map((s) => <option key={s}>{s}</option>)}
        </Select>
      </div>

      <Card>
        {loading ? <TableSkeleton rows={6} cols={8} /> : filtered.length === 0 ? (
          <EmptyState icon={Users} title={search || statusFilter ? 'No results match your filters' : 'No employees yet'}
            action={canWrite && !search && !statusFilter
              ? <Button size="sm" onClick={openCreate}><Plus size={13} /> Add Employee</Button> : undefined}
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
                    <td className="px-4 py-2.5 text-subtle">{emp.phoneNumber ?? '—'}</td>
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

      <Modal open={formOpen} onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Employee' : 'Add Employee'}
        description={editing ? `Editing ${editing.fullName}` : 'Register a new employee'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First Name">
              <Input {...register('firstName', { required: 'Required' })} placeholder="Juan" />
              {errors.firstName && <p className="text-xs text-danger mt-1">{errors.firstName.message}</p>}
            </Field>
            <Field label="Last Name">
              <Input {...register('lastName', { required: 'Required' })} placeholder="dela Cruz" />
            </Field>
          </div>
          {!editing && (
            <Field label={<span>Employee Code <span className="text-subtle font-normal normal-case">· auto-generated</span></span>}>
              <Input {...register('employeeCode', { required: 'Required' })} className="font-mono" />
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
                {EMP_STATUS.map((s) => <option key={s}>{s}</option>)}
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

// ─── Page Shell ───────────────────────────────────────────────────────────────
const TABS = [
  { id: 'users',     label: 'Users',     icon: UserCog },
  { id: 'employees', label: 'Employees', icon: Users   },
];

export default function HRPage() {
  const [activeTab, setActiveTab] = useState('users');
  const { user } = useAuth();
  const showUsers = user?.role === 'Admin';

  const visibleTabs = showUsers ? TABS : TABS.filter((t) => t.id === 'employees');

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-foreground">HR</h1>
        <p className="text-sm text-muted mt-0.5">User accounts and employee management</p>
      </div>

      <div className="flex gap-1 border-b border-border">
        {visibleTabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors',
              activeTab === id
                ? 'border-accent text-accent'
                : 'border-transparent text-muted hover:text-foreground'
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'users'     && <UsersTab />}
      {activeTab === 'employees' && <EmployeesTab />}
    </div>
  );
}
