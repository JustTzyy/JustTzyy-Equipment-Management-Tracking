import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Truck, MapPin, Package, Users,
  ShoppingCart, KeyRound, ClipboardList, Settings,
  ChevronLeft, ChevronRight, LogOut, Building2,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Tooltip } from '../ui/Tooltip';
import { cn } from '../../lib/utils';

const navItems = [
  { to: '/dashboard',  label: 'Dashboard',   icon: LayoutDashboard, roles: null },
  { to: '/equipment',  label: 'Equipment',   icon: Truck,            roles: null },
  { to: '/map',        label: 'Map',          icon: MapPin,           roles: null },
  { to: '/inventory',  label: 'Inventory',   icon: Package,          roles: ['Admin','SiteManager','SalesStaff'] },
  { to: '/hr',         label: 'HR',           icon: Users,            roles: ['Admin','HRStaff','SiteManager'] },
  { to: '/sales',      label: 'Sales',        icon: ShoppingCart,     roles: ['Admin','SalesStaff'] },
  { to: '/checkouts',  label: 'Key Checkout', icon: KeyRound,         roles: null },
  { to: '/audit',      label: 'Audit Logs',   icon: ClipboardList,    roles: ['Admin'] },
];

function NavItem({ item, collapsed }) {
  return (
    <Tooltip content={collapsed ? item.label : null} side="right">
      <NavLink
        to={item.to}
        className={({ isActive }) => cn(
          'flex items-center gap-2.5 rounded-md mx-2 transition-colors duration-150',
          collapsed ? 'px-2 py-2 justify-center' : 'px-2.5 py-1.5',
          isActive
            ? 'bg-accent-muted text-accent'
            : 'text-muted hover:text-foreground hover:bg-elevated'
        )}
      >
        <item.icon size={15} className="flex-shrink-0" />
        {!collapsed && (
          <span className="text-sm font-medium truncate">{item.label}</span>
        )}
      </NavLink>
    </Tooltip>
  );
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout }          = useAuth();
  const navigate                  = useNavigate();

  const visible = navItems.filter(
    (item) => !item.roles || item.roles.includes(user?.role)
  );

  return (
    <motion.aside
      animate={{ width: collapsed ? 52 : 224 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col bg-surface border-r border-border flex-shrink-0 overflow-hidden"
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center h-12 border-b border-border px-3 flex-shrink-0',
        collapsed ? 'justify-center' : 'gap-2.5'
      )}>
        <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center flex-shrink-0">
          <Building2 size={13} className="text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="text-sm font-semibold text-foreground truncate"
            >
              EquipTrack
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-2 space-y-0.5 overflow-y-auto overflow-x-hidden">
        {visible.map((item) => (
          <NavItem key={item.to} item={item} collapsed={collapsed} />
        ))}
      </nav>

      {/* Bottom: settings + user */}
      <div className="border-t border-border py-2 space-y-0.5">
        <Tooltip content={collapsed ? 'Settings' : null} side="right">
          <NavLink
            to="/settings"
            className={({ isActive }) => cn(
              'flex items-center gap-2.5 rounded-md mx-2 transition-colors duration-150',
              collapsed ? 'px-2 py-2 justify-center' : 'px-2.5 py-1.5',
              isActive
                ? 'bg-accent-muted text-accent'
                : 'text-muted hover:text-foreground hover:bg-elevated'
            )}
          >
            <Settings size={15} />
            {!collapsed && <span className="text-sm font-medium">Settings</span>}
          </NavLink>
        </Tooltip>

        {/* User row */}
        <div className={cn(
          'flex items-center gap-2 rounded-md mx-2 px-2 py-1.5',
          'hover:bg-elevated transition-colors cursor-pointer group',
          collapsed && 'justify-center'
        )}
          onClick={() => navigate('/settings')}
        >
          {user?.profilePicture ? (
            <img src={user.profilePicture} alt={user.name}
              className="w-5 h-5 rounded-full flex-shrink-0" />
          ) : (
            <div className="w-5 h-5 rounded-full bg-accent-muted flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-semibold text-accent">
                {user?.name?.[0]?.toUpperCase()}
              </span>
            </div>
          )}
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">{user?.name}</p>
              <p className="text-[10px] text-muted truncate">{user?.role}</p>
            </div>
          )}
          {!collapsed && (
            <Tooltip content="Sign out" side="right">
              <button
                onClick={(e) => { e.stopPropagation(); logout(); }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded text-muted hover:text-foreground transition-all"
              >
                <LogOut size={12} />
              </button>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className={cn(
          'absolute top-3.5 -right-3 z-20 w-6 h-6 rounded-full',
          'bg-elevated border border-border text-muted',
          'hover:text-foreground hover:border-border-subtle transition-colors',
          'flex items-center justify-center shadow-sm'
        )}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  );
}
