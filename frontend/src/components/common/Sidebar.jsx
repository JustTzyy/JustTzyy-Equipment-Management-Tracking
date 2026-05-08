import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard, Truck, MapPin, Package,
  Users, ShoppingCart, KeyRound, ClipboardList
} from 'lucide-react';

const links = [
  { to: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard, roles: null },
  { to: '/equipment',  label: 'Equipment',  icon: Truck,            roles: null },
  { to: '/map',        label: 'Map',         icon: MapPin,           roles: null },
  { to: '/inventory',  label: 'Inventory',  icon: Package,          roles: ['Admin','SiteManager','SalesStaff'] },
  { to: '/hr',         label: 'HR',          icon: Users,            roles: ['Admin','HRStaff','SiteManager'] },
  { to: '/sales',      label: 'Sales',       icon: ShoppingCart,     roles: ['Admin','SalesStaff'] },
  { to: '/checkouts',  label: 'Key Checkout',icon: KeyRound,         roles: null },
  { to: '/audit',      label: 'Audit Logs',  icon: ClipboardList,    roles: ['Admin'] },
];

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="w-56 bg-gray-900 text-gray-300 flex flex-col py-4">
      {links
        .filter((l) => !l.roles || l.roles.includes(user?.role))
        .map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-5 py-2.5 text-sm hover:bg-gray-800 transition-colors
               ${isActive ? 'bg-gray-800 text-yellow-400 font-semibold' : ''}`
            }>
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
    </aside>
  );
}
