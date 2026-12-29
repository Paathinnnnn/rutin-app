import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CloudUpload,
  Database,
  Download,
  FileSpreadsheet,
  Globe,
  HardDrive,
  Palette,
  RefreshCw,
  SlidersHorizontal,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/Toast';
import { PWAInstallButton } from '../../components/pwa/PWAInstallButton';
import { useOnlineStatus } from '../../components/pwa/useOnlineStatus';
import { usePWAInstall } from '../../components/pwa/usePWAInstall';
import { supabaseConfig } from '../../lib/supabase/client';
import { cn } from '../../utils/cn';
import { useAuth } from '../auth/AuthContext';
import { usePreferences } from '../preferences/PreferencesContext';
import { AccessibilityMenu } from '../preferences/AccessibilityMenu';
import {
  DEFAULT_PRIORITY_OPTIONS,
  FOCUS_GOAL_OPTIONS,
  LANGUAGE_OPTIONS,
} from '../preferences/types';
import { estimateJsonByteSize, formatBytes } from '../workspace/analytics';
import { SETTINGS_EXTRA } from '../workspace/featureCopy';
import { WORKSPACE_LABELS } from '../workspace/labels';
import { useWorkspace } from '../workspace/WorkspaceContext';
import { SupabaseSqlPanel } from './SupabaseSqlPanel';

const COLOR_TOKENS = [
  { name: 'Primary Blue', hex: '#3478F6' },
  { name: 'Dark Blue', hex: '#2056B5' },
  { name: 'Canvas', hex: '#F4F6FB' },
  { name: 'Surface', hex: '#FFFFFF' },
  { name: 'Success', hex: '#16A34A' },
  { name: 'Warning', hex: '#D97706' },
  { name: 'Danger', hex: '#DC2626' },
] as const;

export function SettingsPage() {
  const { showToast } = useToast();
  const {
    preferences,
    setLanguage,
    setDisplayName,
    setDailyFocusGoal,
    setDefaultPriority,
    t,
  } = usePreferences();
  const labels = WORKSPACE_LABELS[preferences.language];
  const sx = SETTINGS_EXTRA[preferences.language];
  const { user } = useAuth();
  const {
    data,
    syncMode,
    syncing,
    syncError,
    lastSyncedAt,
    loadSampleData,
    clearAllData,
    exportJson,
    exportCsv,
    importJson,
    refreshFromCloud,
    syncLocalToCloud,
  } = useWorkspace();
  const isOnline = useOnlineStatus();
  const { isInstalled, isInstallable, isIOS } = usePWAInstall();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const storageBytes = useMemo(() => estimateJsonByteSize(data), [data]);

  const handleExport = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rutin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({ tone: 'success', title: labels.exportJson });
  };

  const handleExportCsv = () => {
    const csv = exportCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rutin-aktivitas-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({ tone: 'success', title: sx.exportCsvSuccess });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = importJson(text);
    showToast({
      tone: ok ? 'success' : 'error',
      title: ok ? labels.importSuccess : labels.importFailed,
    });
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-rutin-text">{t.settings.title}</h1>
        <p className="mt-1 text-sm text-rutin-muted">{t.settings.subtitle}</p>
      </div>

      {/* Personalization & Goals */}
      <Card>
        <CardHeader
          title={sx.personalizationTitle}
          description={sx.personalizationDesc}
          action={<SlidersHorizontal className="h-5 w-5 text-rutin-muted" aria-hidden="true" />}
        />
        <div className="border-t border-rutin-border pt-4">
          <div className="space-y-5 max-w-2xl">
          <div className="space-y-1.5">
            <label
              htmlFor="setting-display-name"
              className="block text-xs font-semibold text-rutin-muted"
            >
              {sx.displayNameLabel}
            </label>
            <input
              id="setting-display-name"
              type="text"
              maxLength={60}
              value={preferences.displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={sx.displayNamePlaceholder}
              className="w-full max-w-sm rounded-lg border border-rutin-border bg-rutin-bg px-3.5 py-2 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-rutin-muted">{sx.dailyFocusGoalLabel}</p>
            <div className="flex flex-wrap gap-2">
              {FOCUS_GOAL_OPTIONS.map((goal) => {
                const active = preferences.dailyFocusGoal === goal;
                return (
                  <button
                    key={goal}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDailyFocusGoal(goal)}
                    className={cn(
                      'rounded-lg border px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors cursor-pointer',
                      active
                        ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                        : 'border-rutin-border bg-rutin-bg text-rutin-muted hover:text-rutin-text'
                    )}
                  >
                    {goal} {sx.minutesUnit}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-rutin-muted">{sx.defaultPriorityLabel}</p>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_PRIORITY_OPTIONS.map((p) => {
                const active = preferences.defaultPriority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDefaultPriority(p)}
                    className={cn(
                      'rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer',
                      active
                        ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                        : 'border-rutin-border bg-rutin-bg text-rutin-muted hover:text-rutin-text'
                    )}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
          </div>
        </div>
      </Card>

      {/* Quick 8-Language Selector Grid */}
      <Card>
        <CardHeader
          title={sx.languageSectionTitle}
          description={sx.languageSectionDesc}
          action={<Globe className="h-5 w-5 text-rutin-muted" aria-hidden="true" />}
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 border-t border-rutin-border pt-4">
          {LANGUAGE_OPTIONS.map((option) => {
            const active = preferences.language === option.code;
            return (
              <button
                key={option.code}
                type="button"
                aria-pressed={active}
                onClick={() => setLanguage(option.code)}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer',
                  active
                    ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                    : 'border-rutin-border bg-rutin-bg text-rutin-text hover:bg-rutin-hover'
                )}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{option.label}</p>
                  <p className="text-[11px] text-rutin-muted truncate">{option.region}</p>
                </div>
                <span className="shrink-0 flex items-center gap-1">
                  {active ? (
                    <Check className="h-4 w-4 text-rutin-primary" aria-hidden="true" />
                  ) : (
                    <span className="text-[10px] font-bold text-rutin-muted">{option.shortLabel}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Inline Accessibility Controls */}
      <Card>
        <div className="max-w-lg">
          <AccessibilityMenu inline />
        </div>
      </Card>

      {/* Storage Usage Breakdown */}
      <Card>
        <CardHeader
          title={sx.storageTitle}
          description={sx.storageDesc}
          action={<HardDrive className="h-5 w-5 text-rutin-muted" aria-hidden="true" />}
        />
        <div className="space-y-4 border-t border-rutin-border pt-4">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-xs font-medium text-rutin-muted">{sx.storageEstimated}</span>
            <span className="text-xl font-bold text-rutin-primary tabular-nums">
              {formatBytes(storageBytes)}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-4 gap-x-4 pt-3 border-t border-rutin-border/80">
            {[
              { label: sx.tasksCount, count: data.tasks.length },
              { label: sx.categoriesCount, count: data.categories.length },
              { label: sx.habitsCount, count: data.habits.length },
              { label: sx.habitLogsCount, count: data.habitLogs.length },
              { label: sx.notesCount, count: data.notes.length },
              { label: sx.focusSessionsCount, count: data.focusSessions.length },
            ].map((item) => (
              <div key={item.label} className="min-w-0">
                <p className="text-2xl font-bold tracking-tight text-rutin-text tabular-nums">
                  {item.count}
                </p>
                <p className="text-xs text-rutin-muted truncate">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Local Data & Backup */}
      <Card>
        <CardHeader
          title={syncMode === 'supabase' ? sx.backupCloudTitle : sx.backupLocalTitle}
          description={
            syncMode === 'supabase'
              ? `${sx.connectedAs} ${user?.email ?? ''}${lastSyncedAt ? ` · ${sx.lastSynced}: ${new Date(lastSyncedAt).toLocaleTimeString()}` : ''}`
              : labels.localModeNotice
          }
        />
        <div className="space-y-3 border-t border-rutin-border pt-4">
          {syncError ? (
            <p role="alert" className="text-xs text-rutin-danger">
              {syncError}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2.5">
            <Button variant="primary" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{labels.exportJson}</span>
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>{sx.exportCsv}</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{labels.importJson}</span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
            {syncMode === 'supabase' ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={syncing}
                  onClick={() => void refreshFromCloud()}
                >
                  <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>{sx.refreshCloud}</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={syncing}
                  onClick={async () => {
                    const ok = await syncLocalToCloud();
                    showToast({
                      tone: ok ? 'success' : 'error',
                      title: ok ? sx.uploadSuccess : sx.uploadFailed,
                    });
                  }}
                >
                  <CloudUpload className="h-4 w-4" aria-hidden="true" />
                  <span>{sx.uploadLocal}</span>
                </Button>
              </>
            ) : null}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                loadSampleData();
                showToast({
                  tone: 'info',
                  title: labels.loadSample,
                  description: labels.sampleLoadedToast,
                });
              }}
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              <span>{labels.loadSample}</span>
            </Button>
            <Button variant="danger" size="sm" onClick={() => setClearOpen(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{labels.clearData}</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* Supabase Environment Configuration */}
      <Card>
        <CardHeader title={t.settings.supabaseTitle} description={t.settings.supabaseDesc} />
        <div className="space-y-4 border-t border-rutin-border pt-4">
          <div className="flex items-start gap-3">
            {supabaseConfig.isConfigured ? (
              <CheckCircle2 className="h-5 w-5 text-rutin-success shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-rutin-warning shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-rutin-text">
                {supabaseConfig.isConfigured
                  ? t.settings.supabaseReady
                  : t.settings.supabaseMissing}
              </p>
              <p className="mt-0.5 text-sm text-rutin-muted">
                {supabaseConfig.isConfigured
                  ? `${t.settings.supabaseHostPrefix} ${supabaseConfig.urlHost}`
                  : t.settings.supabaseMissingDesc}
              </p>
            </div>
          </div>

          <dl className="divide-y divide-rutin-border border-t border-b border-rutin-border">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3 text-sm">
              <dt className="font-mono text-xs text-rutin-text">VITE_SUPABASE_URL</dt>
              <dd className={supabaseConfig.hasUrl ? 'text-rutin-success font-medium' : 'text-rutin-muted'}>
                {supabaseConfig.hasUrl
                  ? `${t.settings.envValidPrefix} (${supabaseConfig.urlHost})`
                  : t.settings.envMissing}
              </dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3 text-sm">
              <dt className="font-mono text-xs text-rutin-text">VITE_SUPABASE_ANON_KEY</dt>
              <dd className={supabaseConfig.hasAnonKey ? 'text-rutin-success font-medium' : 'text-rutin-muted'}>
                {supabaseConfig.hasAnonKey ? t.settings.envHidden : t.settings.envMissing}
              </dd>
            </div>
          </dl>

          <div className="rounded-xl border border-rutin-border/90 bg-rutin-bg/60 p-3.5 text-xs text-rutin-muted space-y-1.5 leading-relaxed">
            <p className="font-semibold text-rutin-text">{sx.sqlTitle}</p>
            <p>1. {sx.sqlStep1}</p>
            <p>2. {sx.sqlStep2}</p>
            <p>3. {sx.sqlStep3}</p>
          </div>

          <SupabaseSqlPanel language={preferences.language} />

          <p className="text-xs text-rutin-muted flex items-center gap-1.5">
            <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.settings.serviceRoleWarning}</span>
          </p>
        </div>
      </Card>

      {/* PWA Foundation */}
      <Card>
        <CardHeader title={t.settings.pwaTitle} description={t.settings.pwaDesc} />
        <div className="space-y-4 border-t border-rutin-border pt-4">
          <dl className="divide-y divide-rutin-border border-b border-rutin-border">
            <div className="flex items-center justify-between gap-4 py-3 text-sm">
              <dt className="text-rutin-muted">{t.settings.networkStatus}</dt>
              <dd className={isOnline ? 'font-medium text-rutin-success' : 'font-medium text-rutin-warning'}>
                {isOnline ? t.settings.online : t.settings.offline}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3 text-sm">
              <dt className="text-rutin-muted">{t.settings.installStatus}</dt>
              <dd className="font-medium text-rutin-text">
                {isInstalled
                  ? t.settings.installed
                  : isInstallable
                    ? t.settings.installable
                    : isIOS
                      ? t.settings.iosAvailable
                      : t.settings.browserMode}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton compact />
            {!isInstalled && !isInstallable && !isIOS ? (
              <p className="text-xs text-rutin-muted flex items-center gap-1.5">
                <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.settings.installHint}</span>
              </p>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Design Tokens & Feedback Check */}
      <Card>
        <CardHeader
          title={t.settings.designTitle}
          description={t.settings.designDesc}
          action={<Palette className="h-5 w-5 text-rutin-muted" aria-hidden="true" />}
        />
        <div className="space-y-6 border-t border-rutin-border pt-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {COLOR_TOKENS.map((token) => (
              <div key={token.name} className="space-y-1.5">
                <div
                  className="h-10 w-full rounded-lg border border-rutin-border"
                  style={{ backgroundColor: token.hex }}
                  aria-hidden="true"
                />
                <p className="text-xs font-semibold text-rutin-text">{token.name}</p>
                <p className="font-mono text-[11px] text-rutin-muted">{token.hex}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-rutin-border pt-4">
            <p className="text-xs font-medium text-rutin-muted mb-3">
              {t.settings.feedbackLabel}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  showToast({
                    tone: 'success',
                    title: t.settings.toastSuccessTitle,
                    description: t.settings.toastSuccessDesc,
                  })
                }
              >
                {t.settings.testSuccessToast}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  showToast({
                    tone: 'error',
                    title: t.settings.toastErrorTitle,
                    description: t.settings.toastErrorDesc,
                  })
                }
              >
                {t.settings.testErrorToast}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setConfirmOpen(true)}>
                {t.settings.openConfirmDialog}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title={t.settings.dialogTitle}
        description={t.settings.dialogDesc}
        confirmLabel={t.settings.dialogConfirm}
        cancelLabel={t.settings.dialogCancel}
        closeLabel={t.common.closeDialog}
        onConfirm={() => {
          setConfirmOpen(false);
          showToast({
            tone: 'info',
            title: t.settings.dialogConfirmedTitle,
            description: t.settings.dialogConfirmedDesc,
          });
        }}
        onCancel={() => setConfirmOpen(false)}
      />

      <ConfirmDialog
        open={clearOpen}
        title={labels.clearConfirmTitle}
        description={labels.clearConfirmDesc}
        confirmLabel={labels.clearData}
        cancelLabel={labels.cancel}
        variant="danger"
        onConfirm={() => {
          clearAllData();
          setClearOpen(false);
          showToast({ tone: 'info', title: labels.dataClearedToast });
        }}
        onCancel={() => setClearOpen(false)}
      />
    </div>
  );
}
