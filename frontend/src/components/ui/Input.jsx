import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        'w-full h-8 px-3 rounded-md text-sm bg-surface',
        'border border-border text-foreground placeholder:text-placeholder',
        'transition-colors duration-150',
        'hover:border-border-subtle focus:outline-none focus:border-accent',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  );
});

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        'w-full px-3 py-2 rounded-md text-sm bg-surface resize-none',
        'border border-border text-foreground placeholder:text-placeholder',
        'transition-colors duration-150',
        'hover:border-border-subtle focus:outline-none focus:border-accent',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  );
});

export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        'w-full h-8 px-3 rounded-md text-sm bg-surface',
        'border border-border text-foreground',
        'transition-colors duration-150',
        'hover:border-border-subtle focus:outline-none focus:border-accent',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        '[&>option]:bg-elevated',
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});

export const Label = function Label({ className, children, ...props }) {
  return (
    <label
      className={cn('block text-xs font-medium text-muted mb-1.5', className)}
      {...props}
    >
      {children}
    </label>
  );
};

export function Field({ label, children, className }) {
  return (
    <div className={cn('flex flex-col', className)}>
      {label && <Label>{label}</Label>}
      {children}
    </div>
  );
}
