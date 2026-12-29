import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  meta?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  meta,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-5',
        className
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rutin-primary-soft/60 ring-1 ring-rutin-primary/10 mb-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rutin-surface text-rutin-primary shadow-sm ring-1 ring-rutin-border/80">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
      <h3 className="text-base font-semibold tracking-tight text-rutin-text">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-rutin-muted leading-relaxed">
        {description}
      </p>
      {meta ? (
        <p className="mt-2 text-xs text-rutin-muted/85">{meta}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
