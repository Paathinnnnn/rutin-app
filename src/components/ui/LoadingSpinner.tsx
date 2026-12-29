import { cn } from '../../utils/cn';

interface LoadingSpinnerProps {
  label?: string;
  className?: string;
}

export function LoadingSpinner({ label = 'Memuat data...', className }: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('flex items-center justify-center gap-2.5 text-sm text-rutin-muted', className)}
    >
      <span
        aria-hidden="true"
        className="h-4 w-4 rounded-full border-2 border-rutin-border border-t-rutin-primary animate-spin"
      />
      <span>{label}</span>
    </div>
  );
}
