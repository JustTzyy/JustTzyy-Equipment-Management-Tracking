import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Search, Package, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import { getInventory, createItem, updateItem, deleteItem } from '../services/inventoryService';
import { Button } from '../components/ui/Button';
import { Input, Select, Field } from '../components/ui/Input';
import { Modal, ModalFooter } from '../components/ui/Modal';
import { StatusPill } from '../components/ui/StatusPill';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Card } from '../components/ui/Card';
import { cn } from '../lib/utils';

const CAN_WRITE  = ['Admin', 'SiteManager'];
const CATEGORIES = ['Parts', 'Fuel', 'Supplies', 'Tools'];
const SKU_PREFIX = { Parts: 'PRT', Fuel: 'FUL', Supplies: 'SUP', Tools: 'TLS' };
const genSku     = (list, cat = 'Parts') => `${SKU_PREFIX[cat] ?? 'ITM'}-${String(list.length + 1).padStart(3, '0')}`;

export default function InventoryPage() {
  const { user }              = useAuth();
  const [items, setItems]     = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [catFilter, setCat]   = useState('');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const canWrite              = CAN_WRITE.includes(user?.role);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm();
  const watchedCategory = watch('category');

  const load = () => {
    setLoading(true);
    getInventory({}).then((d) => { setItems(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!editing && watchedCategory) {
      setValue('sku', genSku(items, watchedCategory));
    }
  }, [watchedCategory]);

  useEffect(() => {
    let d = items;
    if (search) d = d.filter((i) =>
      [i.name, i.sku, i.category, i.unit].some((f) =>
        f?.toLowerCase().includes(search.toLowerCase())
      )
    );
    if (catFilter) d = d.filter((i) => i.category === catFilter);
    setFiltered(d);
  }, [items, search, catFilter]);

  const openCreate = () => { reset({ sku: genSku(items, 'Parts'), category: 'Parts' }); setEditing(null); setFormOpen(true); };
  const openEdit   = (item) => { reset(item); setEditing(item); setFormOpen(true); };

  const onSubmit = async (data) => {
    try {
      if (editing) { await updateItem(editing.id, data); toast.success('Item updated'); }
      else         { await createItem(data); toast.success('Item added'); }
      setFormOpen(false);
      load();
    } catch { toast.error('Something went wrong'); }
  };

  const onDelete = async (item) => {
    if (!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try { await deleteItem(item.id); toast.success('Item deleted'); load(); }
    catch { toast.error('Could not delete item'); }
  };

  const lowStockCount = items.filter((i) => i.isLowStock).length;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Inventory</h1>
          <p className="text-sm text-muted mt-0.5">
            {items.length} items
            {lowStockCount > 0 && (
              <span className="ml-2 text-warning font-medium">· {lowStockCount} low stock</span>
            )}
          </p>
        </div>
        {canWrite && (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={14} /> Add Item
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            className="pl-8"
            placeholder="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={catFilter} onChange={(e) => setCat(e.target.value)} className="w-36">
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </div>

      {/* Table */}
      <Card>
        {loading ? <TableSkeleton rows={6} cols={8} /> : filtered.length === 0 ? (
          <EmptyState
            icon={Package}
            title={search || catFilter ? 'No results match your filters' : 'No inventory items yet'}
            description={!search && !catFilter ? 'Add your first inventory item to start tracking.' : undefined}
            action={canWrite && !search && !catFilter
              ? <Button size="sm" onClick={openCreate}><Plus size={13} /> Add Item</Button>
              : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Name', 'SKU', 'Category', 'Qty', 'Unit', 'Min Qty', 'Unit Cost', ''].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className="border-b border-border hover:bg-surface transition-colors group">
                    <td className="px-4 py-2.5 font-medium text-foreground">
                      {item.isLowStock && (
                        <AlertTriangle size={12} className="inline text-warning mr-1.5 mb-0.5" />
                      )}
                      {item.name}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-subtle">{item.sku}</td>
                    <td className="px-4 py-2.5 text-muted">{item.category}</td>
                    <td className={cn(
                      'px-4 py-2.5 font-semibold tabular-nums',
                      item.isLowStock ? 'text-warning' : 'text-foreground'
                    )}>
                      {item.quantity}
                    </td>
                    <td className="px-4 py-2.5 text-muted">{item.unit}</td>
                    <td className="px-4 py-2.5 text-subtle">{item.minimumQuantity}</td>
                    <td className="px-4 py-2.5 text-foreground tabular-nums">
                      ₱{Number(item.unitCost).toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5">
                      {canWrite && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                          <button onClick={() => openEdit(item)}
                            className="p-1.5 rounded text-muted hover:text-foreground hover:bg-elevated transition-colors">
                            <Pencil size={13} />
                          </button>
                          {user?.role === 'Admin' && (
                            <button onClick={() => onDelete(item)}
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
        title={editing ? 'Edit Item' : 'Add Inventory Item'}
        description={editing ? `Editing ${editing.name}` : 'Add a new item to inventory'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {!editing && (
            <>
              <Field label="Name">
                <Input {...register('name', { required: 'Required' })} placeholder="e.g. Hydraulic Oil" />
                {errors.name && <p className="text-xs text-danger mt-1">{errors.name.message}</p>}
              </Field>
              <Field label={<span>SKU <span className="text-subtle font-normal normal-case">· auto-generated</span></span>}>
                <Input {...register('sku', { required: 'Required' })} className="font-mono" />
              </Field>
            </>
          )}
          {editing && (
            <Field label="Name">
              <Input {...register('name', { required: 'Required' })} placeholder="Item name" />
            </Field>
          )}
          <Field label="Category">
            <Select {...register('category')}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Quantity">
              <Input {...register('quantity')} type="number" step="0.01" placeholder="0" />
            </Field>
            <Field label="Unit">
              <Input {...register('unit')} placeholder="pcs, L, kg…" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Min Quantity">
              <Input {...register('minimumQuantity')} type="number" step="0.01" placeholder="0" />
            </Field>
            <Field label="Unit Cost (₱)">
              <Input {...register('unitCost')} type="number" step="0.01" placeholder="0.00" />
            </Field>
          </div>
          <ModalFooter>
            <Button type="button" variant="ghost" size="sm" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : editing ? 'Save Changes' : 'Add Item'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </div>
  );
}
