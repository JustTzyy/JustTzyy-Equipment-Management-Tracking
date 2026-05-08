import { cn } from '../../lib/utils';

export function Card({ className, children, hover = false, ...props }) {
  return (
    <div
      className={cn(
        'bg-surface border border-border rounded-lg',
        hover && 'hover:border-border-subtle hover:bg-elevated transition-colors duration-150 cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children }) {
  return (
    <div className={cn('flex items-center justify-between px-4 py-3 border-b border-border', className)}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children }) {
  return (
    <h3 className={cn('text-sm font-semibold text-foreground', className)}>{children}</h3>
  );
}

export function CardBody({ className, children }) {
  return <div className={cn('px-4 py-3', className)}>{children}</div>;
}

export function StatCard({ label, value, icon: Icon, color = 'accent', trend, onClick, className }) {
  const colorMap = {
    accent:  { bg: 'bg-accent-muted',   icon: 'text-accent'  },
    success: { bg: 'bg-success-muted',  icon: 'text-success' },
    warning: { bg: 'bg-warning-muted',  icon: 'text-warning' },
    danger:  { bg: 'bg-danger-muted',   icon: 'text-danger'  },
    info:    { bg: 'bg-info-muted',     icon: 'text-info'    },
  };
  const c = colorMap[color] ?? colorMap.accent;

  return (
    <Card onClick={onClick} className={cn('p-4', onClick && 'cursor-pointer hover:border-border-subtle hover:bg-elevated transition-colors duration-150', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-2xl font-semibold text-foreground tracking-tight">{value}</p>
          <p className="text-xs text-muted mt-0.5">{label}</p>
          {trend && <p className="text-xs text-muted mt-1">{trend}</p>}
        </div>
        {Icon && (
          <div className={cn('p-2 rounded-lg', c.bg)}>
            <Icon size={16} className={c.icon} />
          </div>
        )}
      </div>
    </Card>
  );
}
