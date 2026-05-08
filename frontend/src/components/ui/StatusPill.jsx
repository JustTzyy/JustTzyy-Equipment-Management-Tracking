import { cn } from '../../lib/utils';

const config = {
  // Equipment status
  Available:   { dot: 'bg-success',  text: 'text-success',  bg: 'bg-success-muted',  label: 'Available' },
  InUse:       { dot: 'bg-info',     text: 'text-info',     bg: 'bg-info-muted',     label: 'In Use' },
  Maintenance: { dot: 'bg-warning',  text: 'text-warning',  bg: 'bg-warning-muted',  label: 'Maintenance' },
  Retired:     { dot: 'bg-subtle',   text: 'text-subtle',   bg: 'bg-elevated',       label: 'Retired' },
  // Site status
  Active:      { dot: 'bg-success',  text: 'text-success',  bg: 'bg-success-muted',  label: 'Active' },
  Completed:   { dot: 'bg-muted',    text: 'text-muted',    bg: 'bg-elevated',       label: 'Completed' },
  OnHold:      { dot: 'bg-warning',  text: 'text-warning',  bg: 'bg-warning-muted',  label: 'On Hold' },
  // Employee status
  Inactive:    { dot: 'bg-subtle',   text: 'text-subtle',   bg: 'bg-elevated',       label: 'Inactive' },
  OnLeave:     { dot: 'bg-warning',  text: 'text-warning',  bg: 'bg-warning-muted',  label: 'On Leave' },
  // Transaction status
  Pending:     { dot: 'bg-warning',  text: 'text-warning',  bg: 'bg-warning-muted',  label: 'Pending' },
  Cancelled:   { dot: 'bg-subtle',   text: 'text-subtle',   bg: 'bg-elevated',       label: 'Cancelled' },
  // Key checkout
  Out:         { dot: 'bg-danger',   text: 'text-danger',   bg: 'bg-danger-muted',   label: 'Out' },
  Returned:    { dot: 'bg-success',  text: 'text-success',  bg: 'bg-success-muted',  label: 'Returned' },
  // Role
  Admin:       { dot: 'bg-accent',   text: 'text-accent',   bg: 'bg-accent-muted',   label: 'Admin' },
  Pending:     { dot: 'bg-warning',  text: 'text-warning',  bg: 'bg-warning-muted',  label: 'Pending' },
};

export function StatusPill({ status, className }) {
  const c = config[status] ?? { dot: 'bg-subtle', text: 'text-muted', bg: 'bg-elevated', label: status };

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium',
      c.bg, c.text, className
    )}>
      <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', c.dot)} />
      {c.label}
    </span>
  );
}
