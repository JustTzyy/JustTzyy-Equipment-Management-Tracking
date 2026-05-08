import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search, LayoutDashboard, Truck, MapPin, Package,
  Users, ShoppingCart, KeyRound, ClipboardList, Settings,
} from 'lucide-react';
import { cn } from '../../lib/utils';

const commands = [
  { label: 'Dashboard',    to: '/dashboard', icon: LayoutDashboard, group: 'Navigate' },
  { label: 'Equipment',    to: '/equipment', icon: Truck,            group: 'Navigate' },
  { label: 'Map View',     to: '/map',       icon: MapPin,           group: 'Navigate' },
  { label: 'Inventory',    to: '/inventory', icon: Package,          group: 'Navigate' },
  { label: 'HR',           to: '/hr',        icon: Users,            group: 'Navigate' },
  { label: 'Sales',        to: '/sales',     icon: ShoppingCart,     group: 'Navigate' },
  { label: 'Key Checkouts',to: '/checkouts', icon: KeyRound,         group: 'Navigate' },
  { label: 'Audit Logs',   to: '/audit',     icon: ClipboardList,    group: 'Navigate' },
  { label: 'Settings',     to: '/settings',  icon: Settings,         group: 'Navigate' },
];

export function CommandPalette({ open, onClose }) {
  const [query, setQuery]       = useState('');
  const [active, setActive]     = useState(0);
  const navigate                = useNavigate();
  const inputRef                = useRef(null);

  const filtered = query.trim()
    ? commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
    : commands;

  useEffect(() => {
    if (open) { setQuery(''); setActive(0); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  useEffect(() => { setActive(0); }, [query]);

  const go = (cmd) => { navigate(cmd.to); onClose(); };

  const handleKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === 'Enter' && filtered[active]) go(filtered[active]);
    if (e.key === 'Escape') onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg bg-elevated border border-border rounded-xl shadow-2xl overflow-hidden"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search size={14} className="text-muted flex-shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Search or jump to..."
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-subtle outline-none"
              />
              <kbd className="px-1.5 py-0.5 text-[10px] text-muted border border-border rounded">ESC</kbd>
            </div>

            {/* Results */}
            <div className="max-h-72 overflow-y-auto py-1.5">
              {filtered.length === 0 ? (
                <p className="text-xs text-muted text-center py-6">No results for "{query}"</p>
              ) : (
                filtered.map((cmd, i) => (
                  <button
                    key={cmd.to}
                    onClick={() => go(cmd)}
                    onMouseEnter={() => setActive(i)}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2 text-left transition-colors',
                      active === i ? 'bg-accent-muted text-accent' : 'text-foreground hover:bg-surface'
                    )}
                  >
                    <cmd.icon size={14} className="flex-shrink-0 text-muted" />
                    <span className="text-sm">{cmd.label}</span>
                    <span className="ml-auto text-xs text-subtle">{cmd.group}</span>
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center gap-3 px-4 py-2 border-t border-border text-[10px] text-subtle">
              <span><kbd className="px-1 border border-border rounded">↑↓</kbd> navigate</span>
              <span><kbd className="px-1 border border-border rounded">↵</kbd> select</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
