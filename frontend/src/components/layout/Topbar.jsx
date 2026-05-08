import { useLocation } from 'react-router-dom';
import { Search, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

const crumbMap = {
  '/dashboard':  ['Dashboard'],
  '/equipment':  ['Equipment'],
  '/map':        ['Map View'],
  '/inventory':  ['Inventory'],
  '/hr':         ['HR', 'Employees'],
  '/sales':      ['Sales'],
  '/checkouts':  ['Key Checkout'],
  '/audit':      ['Audit Logs'],
  '/settings':   ['Settings'],
};

export default function Topbar({ onSearchOpen, actions }) {
  const { pathname } = useLocation();
  const crumbs = crumbMap[pathname] ?? [pathname.replace('/', '')];

  return (
    <header className="h-11 flex items-center justify-between px-4 border-b border-border bg-bg flex-shrink-0">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1 text-xs text-muted">
        <span className="text-subtle">EquipTrack</span>
        {crumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1">
            <ChevronRight size={11} className="text-subtle" />
            <span className={i === crumbs.length - 1 ? 'text-foreground font-medium' : ''}>
              {crumb}
            </span>
          </span>
        ))}
      </nav>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {actions}
        <button
          onClick={onSearchOpen}
          className={cn(
            'flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-muted',
            'border border-border hover:border-border-subtle hover:text-foreground',
            'transition-colors bg-surface'
          )}
        >
          <Search size={12} />
          <span>Search</span>
          <kbd className="hidden sm:flex items-center gap-0.5 text-[10px] border border-border rounded px-1">
            <span>⌘K</span>
          </kbd>
        </button>
      </div>
    </header>
  );
}
