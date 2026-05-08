import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const variants = {
  primary:     'bg-accent hover:bg-accent-hover text-white shadow-sm',
  secondary:   'bg-surface border border-border text-foreground hover:bg-elevated hover:border-border-subtle',
  ghost:       'text-muted hover:text-foreground hover:bg-elevated',
  destructive: 'bg-danger-muted border border-danger/20 text-danger hover:bg-danger/20',
  outline:     'border border-border text-foreground hover:bg-elevated',
};

const sizes = {
  sm: 'h-7 px-2.5 text-xs gap-1.5',
  md: 'h-8 px-3 text-sm gap-2',
  lg: 'h-9 px-4 text-sm gap-2',
};

export const Button = forwardRef(function Button(
  { variant = 'secondary', size = 'md', className, children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium',
        'transition-colors duration-150 cursor-pointer',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});
