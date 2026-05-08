import { cn } from '../../lib/utils';

const variants = {
  default:  'bg-elevated border-border text-muted',
  accent:   'bg-accent-muted border-accent/20 text-accent',
  success:  'bg-success-muted border-success/20 text-success',
  warning:  'bg-warning-muted border-warning/20 text-warning',
  danger:   'bg-danger-muted border-danger/20 text-danger',
};

export function Badge({ variant = 'default', className, children }) {
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
}
