import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

const fieldBase =
  'w-full rounded-lg border border-rutin-border bg-rutin-surface px-3.5 py-2.5 text-sm text-rutin-text placeholder:text-rutin-muted/75 transition-colors duration-150 focus:border-rutin-primary focus:outline-none focus:ring-2 focus:ring-rutin-primary/25 disabled:bg-rutin-surface-subtle disabled:text-rutin-muted';

interface FieldWrapperProps {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  children: React.ReactNode;
}

function FieldWrapper({ id, label, error, helperText, required, children }: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-rutin-text">
        {label}
        {required ? <span className="text-rutin-danger ml-0.5">*</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-rutin-danger">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${id}-help`} className="text-xs text-rutin-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ id, label, error, helperText, required, className, ...props }, ref) => (
    <FieldWrapper id={id} label={label} error={error} helperText={helperText} required={required}>
      <input
        ref={ref}
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : helperText ? `${id}-help` : undefined}
        className={cn(fieldBase, error && 'border-rutin-danger focus:border-rutin-danger focus:ring-rutin-danger/25', className)}
        {...props}
      />
    </FieldWrapper>
  )
);
TextInput.displayName = 'TextInput';

interface TextareaInputProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
}

export const TextareaInput = forwardRef<HTMLTextAreaElement, TextareaInputProps>(
  ({ id, label, error, helperText, required, className, rows = 3, ...props }, ref) => (
    <FieldWrapper id={id} label={label} error={error} helperText={helperText} required={required}>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : helperText ? `${id}-help` : undefined}
        className={cn(fieldBase, error && 'border-rutin-danger focus:border-rutin-danger focus:ring-rutin-danger/25', className)}
        {...props}
      />
    </FieldWrapper>
  )
);
TextareaInput.displayName = 'TextareaInput';

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
}

export const SelectInput = forwardRef<HTMLSelectElement, SelectInputProps>(
  ({ id, label, error, helperText, required, className, children, ...props }, ref) => (
    <FieldWrapper id={id} label={label} error={error} helperText={helperText} required={required}>
      <select
        ref={ref}
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : helperText ? `${id}-help` : undefined}
        className={cn(fieldBase, error && 'border-rutin-danger focus:border-rutin-danger focus:ring-rutin-danger/25', className)}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  )
);
SelectInput.displayName = 'SelectInput';
