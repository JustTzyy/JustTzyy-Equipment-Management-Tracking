import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, KeyRound, MapPin, ArrowRight, ShoppingCart, Package } from 'lucide-react';
import { StatCard, Card, CardHeader, CardTitle } from '../components/ui/Card';
import { StatusPill } from '../components/ui/StatusPill';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import { getEquipment } from '../services/equipmentService';
import { getCheckouts } from '../services/keyCheckoutService';
import { getSales } from '../services/salesService';
import { getInventory } from '../services/inventoryService';
import { format } from 'date-fns';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
}

export default function DashboardPage() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [equipment, setEquipment] = useState([]);
  const [checkouts, setCheckouts] = useState([]);
  const [sales, setSales] = useState([]);
  const [inventoryCount, setInventoryCount] = useState(0);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const [eq, co] = await Promise.all([getEquipment(), getCheckouts({ openOnly: true })]);
      setEquipment(eq);
      setCheckouts(co);
      
      // Load inventory items for equipment only
      try {
        const allInventory = await getInventory({});
        const equipmentInventory = allInventory.filter((item) => item.equipmentId);
        setInventoryCount(equipmentInventory.reduce((sum, item) => sum + (item.quantity || 0), 0));
      } catch { /* silent */ }
      
      // Load sales/rentals only for admin
      if (user?.role === 'Admin') {
        try {
          const allSales = await getSales('Active');
          setSales(allSales);
        } catch { /* silent */ }
      }
    };
    
    loadData().finally(() => setLoading(false));
  }, [user?.role]);

  const s = {
    total:     equipment.length,
    available: equipment.filter((e) => e.status === 'Available').length,
    inUse:     equipment.filter((e) => e.status === 'InUse').length,
    openKeys:  checkouts.length,
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Good {greeting()}, {user?.name}!</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Equipment"    value={s.total}     icon={Truck}    color="accent" onClick={() => navigate('/equipment')} />
        <StatCard label="Available"          value={s.available} icon={Truck}    color="success" onClick={() => navigate('/equipment')} />
        <StatCard label="In Use"             value={s.inUse}     icon={MapPin}   color="info" onClick={() => navigate('/equipment')} />
        <StatCard label="Equipment Inventory" value={inventoryCount} icon={Package} color="warning" onClick={() => navigate('/inventory')} />
      </div>

      {/* Equipment table */}
      <Card>
        <CardHeader>
          <CardTitle>Equipment Overview</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/equipment')}>
            View all <ArrowRight size={12} />
          </Button>
        </CardHeader>

        {loading ? <TableSkeleton rows={5} cols={5} /> : equipment.length === 0 ? (
          <EmptyState icon={Truck} title="No equipment yet"
            description="Add your first piece of equipment to get started."
            action={<Button size="sm" variant="secondary" onClick={() => navigate('/equipment')}>Go to Equipment</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Code','Type','Model','Status','Location'].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {equipment.slice(0, 8).map((eq) => (
                  <tr key={eq.id} onClick={() => navigate('/equipment')}
                    className="border-b border-border hover:bg-surface transition-colors cursor-pointer">
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-foreground">{eq.equipmentCode}</td>
                    <td className="px-4 py-2.5 text-muted">{eq.type}</td>
                    <td className="px-4 py-2.5 text-foreground">{eq.model}</td>
                    <td className="px-4 py-2.5"><StatusPill status={eq.status} /></td>
                    <td className="px-4 py-2.5 text-muted">{eq.locationName ?? <span className="text-subtle">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Open checkouts */}
      {checkouts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Open Key Checkouts</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/checkouts')}>
              View all <ArrowRight size={12} />
            </Button>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Equipment','Checked Out By','Location','Since'].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {checkouts.slice(0, 5).map((co) => (
                  <tr key={co.id} className="border-b border-border hover:bg-surface transition-colors">
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-foreground">{co.equipmentCode}</td>
                    <td className="px-4 py-2.5 text-foreground">{co.checkedOutByName}</td>
                    <td className="px-4 py-2.5 text-muted">{co.locationName ?? <span className="text-subtle">—</span>}</td>
                    <td className="px-4 py-2.5 text-xs text-muted">{format(new Date(co.checkoutTime), 'MMM d, HH:mm')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Active Rentals (Admin Only) */}
      {user?.role === 'Admin' && sales.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart size={16} />
              Active Rentals
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Equipment','Client','Start Date','Duration (days)','Amount'].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sales.slice(0, 5).map((s) => {
                  const startDate = new Date(s.startDate);
                  const endDate = s.endDate ? new Date(s.endDate) : new Date();
                  const duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
                  return (
                    <tr key={s.id} className="border-b border-border hover:bg-surface transition-colors">
                      <td className="px-4 py-2.5 font-mono text-xs font-semibold text-foreground">{s.equipmentCode}</td>
                      <td className="px-4 py-2.5 text-foreground">{s.clientName}</td>
                      <td className="px-4 py-2.5 text-muted text-xs">{format(startDate, 'MMM d, yyyy')}</td>
                      <td className="px-4 py-2.5 text-xs text-muted">{duration}</td>
                      <td className="px-4 py-2.5 text-foreground font-semibold">${s.totalAmount.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
