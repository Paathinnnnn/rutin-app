import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useToast } from '../../components/ui/Toast';
import { usePreferences } from '../preferences/PreferencesContext';
import { useAuth, type OAuthProvider } from './AuthContext';
import { AUTH_EXTRA_COPY } from './authCopy';
import { AuthSplitLayout } from './AuthSplitLayout';
import { AuthInput, AuthModeSwitch, OAuthProviderGrid } from './AuthControls';

const REMEMBER_EMAIL_KEY = 'rutin.auth.remember_email';

const loginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid / Enter a valid email.'),
  password: z.string().min(8, 'Minimal 8 karakter / Minimum 8 characters.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { preferences, t } = usePreferences();
  const extra = AUTH_EXTRA_COPY[preferences.language];
  const { isConfigured, signIn, signInWithOAuth, resetPassword } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Restore remembered email only (never passwords)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (saved) {
        setValue('email', saved);
        setRememberMe(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [setValue]);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      if (rememberMe) {
        window.localStorage.setItem(REMEMBER_EMAIL_KEY, values.email.trim());
      } else {
        window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // ignore storage errors
    }

    if (!isConfigured) {
      setInfoNotice(null);
      setSubmitNotice(t.auth.unconfiguredLoginNotice);
      showToast({
        tone: 'error',
        title: t.auth.loginTitle,
        description: t.auth.unconfiguredShort,
      });
      return;
    }

    setSubmitting(true);
    setSubmitNotice(null);
    setInfoNotice(null);
    const result = await signIn(values.email, values.password);
    setSubmitting(false);

    if (result.error) {
      setSubmitNotice(result.error);
      showToast({
        tone: 'error',
        title: t.auth.loginTitle,
        description: result.error,
      });
      return;
    }

    showToast({
      tone: 'success',
      title: t.auth.loginTitle,
      description: values.email,
    });
    navigate('/');
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    if (!isConfigured) {
      setInfoNotice(null);
      setSubmitNotice(t.auth.oauthUnavailable);
      showToast({
        tone: 'info',
        title: t.auth.loginTitle,
        description: t.auth.oauthUnavailable,
      });
      return;
    }

    setSubmitNotice(null);
    setInfoNotice(null);
    const result = await signInWithOAuth(provider);
    if (result.error) {
      setSubmitNotice(result.error);
      showToast({
        tone: 'error',
        title: t.auth.loginTitle,
        description: result.error,
      });
    }
  };

  const handleForgotPassword = async () => {
    const email = getValues('email').trim();
    const parsed = z.string().email().safeParse(email);
    if (!isConfigured) {
      setInfoNotice(null);
      setSubmitNotice(t.auth.unconfiguredShort);
      return;
    }
    if (!parsed.success) {
      setInfoNotice(null);
      setSubmitNotice(t.auth.resetNeedEmail);
      return;
    }
    setSubmitNotice(null);
    const result = await resetPassword(email);
    if (result.error) {
      setSubmitNotice(result.error);
      return;
    }
    setInfoNotice(t.auth.resetSentNotice);
    showToast({
      tone: 'success',
      title: t.auth.forgotPassword,
      description: t.auth.resetSentNotice,
    });
  };

  return (
    <AuthSplitLayout
      welcomeHeading={t.auth.welcomeHeading}
      welcomeDesc={t.auth.welcomeDesc}
      welcomeTagline={t.auth.welcomeTagline}
    >
      <AuthModeSwitch
        active="login"
        loginLabel={extra.tabLogin}
        registerLabel={extra.tabRegister}
      />

      <div>
        <h1 className="text-[28px] sm:text-3xl font-bold tracking-tight text-rutin-text leading-tight">
          {t.auth.loginTitle}
        </h1>
        <p className="mt-1.5 text-sm text-rutin-muted leading-relaxed">{t.auth.loginSubtitle}</p>
      </div>

      {!isConfigured ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-rutin-warning/40 bg-rutin-warning-soft/70 px-3.5 py-2.5 text-xs text-rutin-warning-text leading-relaxed"
        >
          <AlertTriangle
            className="h-4 w-4 shrink-0 mt-0.5 text-rutin-warning"
            aria-hidden="true"
          />
          <span>{t.auth.unconfiguredShort}</span>
        </div>
      ) : null}

      {infoNotice ? (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-rutin-success/40 bg-rutin-success-soft px-3.5 py-2.5 text-xs text-rutin-text leading-relaxed"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 mt-0.5 text-rutin-success"
            aria-hidden="true"
          />
          <span>{infoNotice}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <AuthInput
          id="login-email"
          type="email"
          label={t.auth.emailLabel}
          placeholder={t.auth.emailPlaceholder}
          autoComplete="email"
          icon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <div>
          <AuthInput
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            label={t.auth.passwordLabel}
            placeholder={t.auth.passwordPlaceholder}
            autoComplete="current-password"
            icon={<Lock className="h-4 w-4" />}
            error={errors.password?.message}
            showPasswordToggle
            passwordVisible={showPassword}
            onTogglePassword={() => setShowPassword((prev) => !prev)}
            showPasswordLabel={t.auth.showPassword}
            hidePasswordLabel={t.auth.hidePassword}
            {...register('password')}
          />
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-rutin-text select-none cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-rutin-border accent-[#0B1730] dark:accent-rutin-primary cursor-pointer"
              />
              <span>{t.auth.rememberMe}</span>
            </label>
            <button
              type="button"
              onClick={() => void handleForgotPassword()}
              className="text-xs font-semibold text-rutin-muted hover:text-rutin-primary transition-colors cursor-pointer"
            >
              {t.auth.forgotPassword}
            </button>
          </div>
        </div>

        {submitNotice ? (
          <p role="alert" className="text-xs text-rutin-danger leading-relaxed">
            {submitNotice}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="group w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1730] hover:bg-[#15284C] dark:bg-rutin-primary dark:text-rutin-on-primary dark:hover:bg-rutin-primary-dark text-white text-sm font-semibold transition-all duration-150 shadow-sm hover:shadow-md cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : null}
          <span>{t.auth.loginSubmit}</span>
          {!submitting ? (
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          ) : null}
        </button>
      </form>

      {/* Hairline divider + Balanced OAuth Grid */}
      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-rutin-border" aria-hidden="true" />
        <span className="text-[11px] font-medium text-rutin-muted whitespace-nowrap">
          {extra.continueWith}
        </span>
        <span className="h-px flex-1 bg-rutin-border" aria-hidden="true" />
      </div>

      <OAuthProviderGrid onSelect={(provider) => void handleOAuth(provider)} />

      <div className="mt-6 flex flex-col items-center gap-3 text-center">
        <p className="text-xs text-rutin-muted">
          {t.auth.noAccount}{' '}
          <Link
            to="/register"
            className="font-semibold text-rutin-primary hover:underline underline-offset-4"
          >
            {t.auth.registerLink}
          </Link>
        </p>

        <p className="inline-flex items-center gap-1.5 text-[11px] text-rutin-muted/85">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-rutin-success" aria-hidden="true" />
          <span>{extra.legalNote}</span>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
