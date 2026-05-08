import { cn } from '../../lib/utils';

export function Skeleton({ className }) {
  return (
    <div className={cn('skeleton rounded-md', className)} />
  );
}

export function TableSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div className="space-y-px">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 px-4 py-3 border-b border-border">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton
              key={c}
              className={cn('h-4', c === 0 ? 'w-24' : c === cols - 1 ? 'w-16' : 'flex-1')}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ className }) {
  return (
    <Card className={cn('p-4', className)}>
      <Skeleton className="h-6 w-16 mb-1" />
      <Skeleton className="h-3 w-24" />
    </Card>
  );
}

function Card({ className, children }) {
  return (
    <div className={cn('bg-surface border border-border rounded-lg', className)}>
      {children}
    </div>
  );
}
