import { useState } from 'react';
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
  User,
} from 'lucide-react';
import { useToast } from '../../components/ui/Toast';
import { cn } from '../../utils/cn';
import { usePreferences } from '../preferences/PreferencesContext';
import type { LanguageCode } from '../preferences/types';
import { useAuth, type OAuthProvider } from './AuthContext';
import { AUTH_EXTRA_COPY } from './authCopy';
import { AuthSplitLayout } from './AuthSplitLayout';
import { AuthInput, AuthModeSwitch, OAuthProviderGrid } from './AuthControls';
import { evaluatePasswordStrength } from './passwordStrength';

const VERIFY_EMAIL_MESSAGES: Record<LanguageCode, string> = {
  id: 'Akun berhasil dibuat! Silakan cek inbox email Anda untuk verifikasi sebelum masuk.',
  en: 'Account created! Please check your email inbox to verify your address before signing in.',
  ms: 'Akaun berjaya dicipta! Sila semak peti masuk e-mel anda untuk pengesahan sebelum log masuk.',
  zh: '账号已创建！请在登录前查收邮箱并完成验证。',
  ja: 'アカウントを作成しました。ログイン前にメールボックスを確認して認証を完了してください。',
  ko: '계정이 생성되었습니다! 로그인하기 전에 이메일 받은편지함에서 인증을 완료해 주세요.',
  es: '¡Cuenta creada! Revisa tu correo electrónico para verificar tu dirección antes de iniciar sesión.',
  fr: 'Compte créé ! Veuillez vérifier votre boîte mail pour confirmer votre adresse avant de vous connecter.',
};

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Minimal 2 karakter / Minimum 2 characters.'),
    email: z.string().trim().email('Masukkan alamat email yang valid / Enter a valid email.'),
    password: z.string().min(8, 'Minimal 8 karakter / Minimum 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Konfirmasi kata sandi tidak cocok / Passwords do not match.',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { preferences, t } = usePreferences();
  const extra = AUTH_EXTRA_COPY[preferences.language];
  const { isConfigured, signUp, signInWithOAuth } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const watchedPassword = watch('password') ?? '';
  const strength = evaluatePasswordStrength(watchedPassword);
  const strengthText =
    strength.level === 'strong'
      ? extra.strengthStrong
      : strength.level === 'good'
        ? extra.strengthGood
        : strength.level === 'fair'
          ? extra.strengthFair
          : extra.strengthWeak;

  const onSubmit = async (values: RegisterFormValues) => {
    if (!isConfigured) {
      setSubmitNotice(t.auth.unconfiguredRegisterNotice);
      showToast({
        tone: 'error',
        title: t.auth.registerTitle,
        description: t.auth.unconfiguredShort,
      });
      return;
    }

    setSubmitting(true);
    setSubmitNotice(null);
    setVerifyNotice(null);
    const result = await signUp(values.name, values.email, values.password);
    setSubmitting(false);

    if (result.error) {
      setSubmitNotice(result.error);
      showToast({
        tone: 'error',
        title: t.auth.registerTitle,
        description: result.error,
      });
      return;
    }

    if (result.needsEmailVerification) {
      const msg = VERIFY_EMAIL_MESSAGES[preferences.language];
      setVerifyNotice(msg);
      showToast({ tone: 'info', title: t.auth.registerTitle, description: msg });
      return;
    }

    showToast({ tone: 'success', title: t.auth.registerTitle, description: values.email });
    navigate('/');
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    if (!isConfigured) {
      setSubmitNotice(t.auth.oauthUnavailable);
      showToast({
        tone: 'info',
        title: t.auth.registerTitle,
        description: t.auth.oauthUnavailable,
      });
      return;
    }
    const result = await signInWithOAuth(provider);
    if (result.error) {
      setSubmitNotice(result.error);
    }
  };

  return (
    <AuthSplitLayout
      welcomeHeading={t.auth.welcomeRegisterHeading}
      welcomeDesc={t.auth.welcomeRegisterDesc}
      welcomeTagline={t.auth.welcomeTagline}
    >
      <AuthModeSwitch
        active="register"
        loginLabel={extra.tabLogin}
        registerLabel={extra.tabRegister}
      />

      <div>
        <h1 className="text-[28px] sm:text-3xl font-bold tracking-tight text-rutin-text leading-tight">
          {t.auth.registerTitle}
        </h1>
        <p className="mt-1.5 text-sm text-rutin-muted leading-relaxed">{t.auth.registerSubtitle}</p>
      </div>

      {!isConfigured ? (
        <div
          role="status"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-rutin-warning/40 bg-rutin-warning-soft/70 px-3.5 py-2 text-xs text-rutin-warning-text leading-snug"
        >
          <AlertTriangle
            className="h-4 w-4 shrink-0 mt-0.5 text-rutin-warning"
            aria-hidden="true"
          />
          <span>{t.auth.unconfiguredShort}</span>
        </div>
      ) : null}

      {verifyNotice ? (
        <div
          role="status"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-rutin-success/40 bg-rutin-success-soft px-3.5 py-2.5 text-xs text-rutin-text leading-relaxed"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 mt-0.5 text-rutin-success"
            aria-hidden="true"
          />
          <span>{verifyNotice}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-2.5">
        <AuthInput
          id="register-name"
          label={t.auth.nameLabel}
          placeholder={t.auth.namePlaceholder}
          autoComplete="name"
          icon={<User className="h-4 w-4" />}
          error={errors.name?.message}
          {...register('name')}
        />
        <AuthInput
          id="register-email"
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
            id="register-password"
            type={showPassword ? 'text' : 'password'}
            label={t.auth.passwordLabel}
            placeholder={t.auth.passwordPlaceholder}
            autoComplete="new-password"
            icon={<Lock className="h-4 w-4" />}
            error={errors.password?.message}
            showPasswordToggle
            passwordVisible={showPassword}
            onTogglePassword={() => setShowPassword((prev) => !prev)}
            showPasswordLabel={t.auth.showPassword}
            hidePasswordLabel={t.auth.hidePassword}
            {...register('password')}
          />
          {watchedPassword.length > 0 ? (
            <div className="mt-2 space-y-1">
              <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={cn(
                      'h-1 rounded-full transition-colors duration-200',
                      step <= strength.score
                        ? strength.level === 'strong'
                          ? 'bg-rutin-success'
                          : strength.level === 'good'
                            ? 'bg-rutin-primary'
                            : strength.level === 'fair'
                              ? 'bg-rutin-warning'
                              : 'bg-rutin-danger'
                        : 'bg-rutin-border'
                    )}
                  />
                ))}
              </div>
              <p className="text-[11px] text-rutin-muted">
                {extra.strengthLabel}: <strong className="font-semibold text-rutin-text">{strengthText}</strong>
              </p>
            </div>
          ) : null}
        </div>
        <AuthInput
          id="register-confirm-password"
          type={showPassword ? 'text' : 'password'}
          label={t.auth.confirmPasswordLabel}
          placeholder={t.auth.confirmPasswordPlaceholder}
          autoComplete="new-password"
          icon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        {submitNotice ? (
          <p role="alert" className="text-xs text-rutin-danger leading-relaxed">
            {submitNotice}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="group mt-1 w-full min-h-[45px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1730] hover:bg-[#15284C] dark:bg-rutin-primary dark:text-rutin-on-primary dark:hover:bg-rutin-primary-dark text-white text-sm font-semibold transition-all duration-150 shadow-sm hover:shadow-md cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          <span>{t.auth.registerSubmit}</span>
          {!submitting ? (
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          ) : null}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-rutin-border" aria-hidden="true" />
        <span className="text-[11px] font-medium text-rutin-muted whitespace-nowrap">
          {extra.continueWith}
        </span>
        <span className="h-px flex-1 bg-rutin-border" aria-hidden="true" />
      </div>

      <OAuthProviderGrid onSelect={(provider) => void handleOAuth(provider)} />

      <div className="mt-4 flex flex-col items-center gap-2 text-center">
        <p className="text-xs text-rutin-muted">
          {t.auth.haveAccount}{' '}
          <Link
            to="/login"
            className="font-semibold text-rutin-primary hover:underline underline-offset-4"
          >
            {t.auth.loginLink}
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
