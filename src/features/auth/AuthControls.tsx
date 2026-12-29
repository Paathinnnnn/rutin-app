import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../utils/cn';

interface AuthModeSwitchProps {
  active: 'login' | 'register';
  loginLabel: string;
  registerLabel: string;
}

export function AuthModeSwitch({ active, loginLabel, registerLabel }: AuthModeSwitchProps) {
  return (
    <div
      role="tablist"
      aria-label="Authentication mode"
      className="grid grid-cols-2 gap-1 rounded-xl bg-rutin-surface-subtle p-1 mb-5"
    >
      <Link
        to="/login"
        role="tab"
        aria-selected={active === 'login'}
        className={cn(
          'flex min-h-[38px] items-center justify-center rounded-lg px-3 text-xs font-semibold transition-all duration-150 whitespace-nowrap',
          active === 'login'
            ? 'bg-rutin-surface text-rutin-text shadow-sm'
            : 'text-rutin-muted hover:text-rutin-text'
        )}
      >
        {loginLabel}
      </Link>
      <Link
        to="/register"
        role="tab"
        aria-selected={active === 'register'}
        className={cn(
          'flex min-h-[38px] items-center justify-center rounded-lg px-3 text-xs font-semibold transition-all duration-150 whitespace-nowrap',
          active === 'register'
            ? 'bg-rutin-surface text-rutin-text shadow-sm'
            : 'text-rutin-muted hover:text-rutin-text'
        )}
      >
        {registerLabel}
      </Link>
    </div>
  );
}

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string;
  showPasswordToggle?: boolean;
  passwordVisible?: boolean;
  onTogglePassword?: () => void;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
}

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(function AuthInput(
  {
    id,
    label,
    icon,
    error,
    showPasswordToggle = false,
    passwordVisible = false,
    onTogglePassword,
    showPasswordLabel = 'Show password',
    hidePasswordLabel = 'Hide password',
    className,
    type,
    ...props
  },
  ref
) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-semibold text-rutin-text tracking-[0.01em]">
        {label}
      </label>
      <div className="relative flex items-center group">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 text-rutin-muted group-focus-within:text-rutin-primary transition-colors flex items-center"
        >
          {icon}
        </span>
        <input
          ref={ref}
          id={id}
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            'w-full min-h-[44px] rounded-xl border border-rutin-border bg-rutin-bg pl-10 pr-4 text-sm text-rutin-text placeholder:text-rutin-muted/75 transition-all duration-150',
            'hover:border-rutin-primary/45 focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none focus:ring-3 focus:ring-rutin-primary/15',
            showPasswordToggle && 'pr-11',
            error && 'border-rutin-danger bg-rutin-surface focus:border-rutin-danger focus:ring-rutin-danger/15',
            className
          )}
          {...props}
        />
        {showPasswordToggle && onTogglePassword ? (
          <button
            type="button"
            onClick={onTogglePassword}
            aria-label={passwordVisible ? hidePasswordLabel : showPasswordLabel}
            className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-lg text-rutin-muted hover:bg-rutin-hover hover:text-rutin-text transition-colors cursor-pointer"
          >
            {passwordVisible ? (
              <Eye className="h-4 w-4" aria-hidden="true" />
            ) : (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-rutin-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
});

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.18 7.18 0 0 1 4.89 12c0-.79.14-1.57.38-2.29V6.62H1.29A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.235 2.686.235v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.269h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"
      />
    </svg>
  );
}

export function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0 fill-rutin-text" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

interface OAuthGridProps {
  onSelect: (provider: 'google' | 'facebook' | 'apple') => void;
}

export function OAuthProviderGrid({ onSelect }: OAuthGridProps) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      <button
        type="button"
        onClick={() => onSelect('google')}
        aria-label="Google"
        className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rutin-border bg-rutin-surface px-3 text-xs font-semibold text-rutin-text hover:bg-rutin-hover hover:border-rutin-primary/40 transition-all duration-150 cursor-pointer"
      >
        <GoogleIcon />
        <span className="hidden sm:inline">Google</span>
      </button>
      <button
        type="button"
        onClick={() => onSelect('facebook')}
        aria-label="Facebook"
        className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rutin-border bg-rutin-surface px-3 text-xs font-semibold text-rutin-text hover:bg-rutin-hover hover:border-rutin-primary/40 transition-all duration-150 cursor-pointer"
      >
        <FacebookIcon />
        <span className="hidden sm:inline">Facebook</span>
      </button>
      <button
        type="button"
        onClick={() => onSelect('apple')}
        aria-label="Apple"
        className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rutin-border bg-rutin-surface px-3 text-xs font-semibold text-rutin-text hover:bg-rutin-hover hover:border-rutin-primary/40 transition-all duration-150 cursor-pointer"
      >
        <AppleIcon />
        <span className="hidden sm:inline">Apple</span>
      </button>
    </div>
  );
}
