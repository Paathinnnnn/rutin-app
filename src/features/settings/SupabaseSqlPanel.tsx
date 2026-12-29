import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Download } from 'lucide-react';
import schemaSql from '../../../supabase/schema.sql?raw';
import seedSql from '../../../supabase/seed.sql?raw';
import { cn } from '../../utils/cn';
import { useToast } from '../../components/ui/Toast';
import type { LanguageCode } from '../preferences/types';

type SqlTab = 'schema' | 'seed' | 'env';

const ENV_TEMPLATE = `# Salin ke file .env di root proyek (jangan pernah commit ke GitHub)
VITE_SUPABASE_URL="https://YOUR_PROJECT_ID.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR_PUBLIC_ANON_KEY"`;

const PANEL_COPY: Record<
  LanguageCode,
  {
    schemaTab: string;
    seedTab: string;
    envTab: string;
    copyBtn: string;
    copiedBtn: string;
    downloadBtn: string;
    showCode: string;
    hideCode: string;
    copiedToast: string;
    copyError: string;
  }
> = {
  id: {
    schemaTab: 'schema.sql',
    seedTab: 'seed.sql',
    envTab: '.env',
    copyBtn: 'Salin Kode',
    copiedBtn: 'Tersalin',
    downloadBtn: 'Unduh File',
    showCode: 'Lihat Kode SQL',
    hideCode: 'Sembunyikan Kode',
    copiedToast: 'Berhasil disalin ke clipboard.',
    copyError: 'Gagal menyalin otomatis. Silakan unduh file atau salin manual.',
  },
  en: {
    schemaTab: 'schema.sql',
    seedTab: 'seed.sql',
    envTab: '.env',
    copyBtn: 'Copy Code',
    copiedBtn: 'Copied',
    downloadBtn: 'Download',
    showCode: 'Show SQL Code',
    hideCode: 'Hide Code',
    copiedToast: 'Copied to clipboard.',
    copyError: 'Could not copy automatically. Please download or copy manually.',
  },
  ms: {
    schemaTab: 'schema.sql',
    seedTab: 'seed.sql',
    envTab: '.env',
    copyBtn: 'Salin Kod',
    copiedBtn: 'Disalin',
    downloadBtn: 'Muat Turun',
    showCode: 'Lihat Kod SQL',
    hideCode: 'Sembunyikan Kod',
    copiedToast: 'Berjaya disalin ke papan keratan.',
    copyError: 'Gagal menyalin secara automatik.',
  },
  zh: {
    schemaTab: 'schema.sql',
    seedTab: 'seed.sql',
    envTab: '.env',
    copyBtn: '复制代码',
    copiedBtn: '已复制',
    downloadBtn: '下载文件',
    showCode: '查看 SQL 代码',
    hideCode: '隐藏代码',
    copiedToast: '已复制到剪贴板。',
    copyError: '无法自动复制，请下载文件后手动复制。',
  },
  ja: {
    schemaTab: 'schema.sql',
    seedTab: 'seed.sql',
    envTab: '.env',
    copyBtn: 'コピー',
    copiedBtn: 'コピー済み',
    downloadBtn: 'ダウンロード',
    showCode: 'SQLコードを表示',
    hideCode: 'コードを隠す',
    copiedToast: 'クリップボードにコピーしました。',
    copyError: '自動コピーに失敗しました。',
  },
  ko: {
    schemaTab: 'schema.sql',
    seedTab: 'seed.sql',
    envTab: '.env',
    copyBtn: '코드 복사',
    copiedBtn: '복사됨',
    downloadBtn: '다운로드',
    showCode: 'SQL 코드 보기',
    hideCode: '코드 숨기기',
    copiedToast: '클립보드에 복사되었습니다.',
    copyError: '자동 복사에 실패했습니다.',
  },
  es: {
    schemaTab: 'schema.sql',
    seedTab: 'seed.sql',
    envTab: '.env',
    copyBtn: 'Copiar código',
    copiedBtn: 'Copiado',
    downloadBtn: 'Descargar',
    showCode: 'Ver código SQL',
    hideCode: 'Ocultar código',
    copiedToast: 'Copiado al portapapeles.',
    copyError: 'No se pudo copiar automáticamente.',
  },
  fr: {
    schemaTab: 'schema.sql',
    seedTab: 'seed.sql',
    envTab: '.env',
    copyBtn: 'Copier le code',
    copiedBtn: 'Copié',
    downloadBtn: 'Télécharger',
    showCode: 'Afficher le SQL',
    hideCode: 'Masquer le code',
    copiedToast: 'Copié dans le presse-papiers.',
    copyError: 'Impossible de copier automatiquement.',
  },
};

interface SupabaseSqlPanelProps {
  language: LanguageCode;
}

export function SupabaseSqlPanel({ language }: SupabaseSqlPanelProps) {
  const copy = PANEL_COPY[language];
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<SqlTab>('schema');
  const [expanded, setExpanded] = useState(false);
  const [justCopied, setJustCopied] = useState(false);

  const activeContent =
    activeTab === 'schema' ? schemaSql : activeTab === 'seed' ? seedSql : ENV_TEMPLATE;
  const activeFilename =
    activeTab === 'schema' ? 'schema.sql' : activeTab === 'seed' ? 'seed.sql' : '.env.local.example';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setJustCopied(true);
      showToast({ tone: 'success', title: activeFilename, description: copy.copiedToast });
      window.setTimeout(() => setJustCopied(false), 1800);
    } catch {
      showToast({ tone: 'error', title: activeFilename, description: copy.copyError });
    }
  };

  const handleDownload = () => {
    const blob = new Blob([activeContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFilename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3 rounded-xl border border-rutin-border/90 bg-rutin-bg/70 p-3.5 sm:p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Supabase files"
          className="inline-flex items-center gap-1 rounded-lg bg-rutin-surface-subtle p-1 self-start"
        >
          {(['schema', 'seed', 'env'] as const).map((tab) => {
            const label =
              tab === 'schema' ? copy.schemaTab : tab === 'seed' ? copy.seedTab : copy.envTab;
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(tab);
                  setJustCopied(false);
                }}
                className={cn(
                  'rounded-md px-3 py-1.5 font-mono text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer',
                  active
                    ? 'bg-rutin-surface text-rutin-text shadow-xs'
                    : 'text-rutin-muted hover:text-rutin-text'
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-rutin-border bg-rutin-surface px-3 py-1.5 text-xs font-semibold text-rutin-text hover:border-rutin-primary/50 hover:text-rutin-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            {justCopied ? (
              <Check className="h-3.5 w-3.5 text-rutin-success" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{justCopied ? copy.copiedBtn : copy.copyBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-rutin-border bg-rutin-surface px-3 py-1.5 text-xs font-semibold text-rutin-text hover:border-rutin-primary/50 hover:text-rutin-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.downloadBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rutin-primary hover:bg-rutin-primary-soft transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{expanded ? copy.hideCode : copy.showCode}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {expanded ? (
        <pre className="max-h-72 overflow-auto rounded-lg border border-rutin-border bg-rutin-surface p-3.5 font-mono text-[11px] leading-relaxed text-rutin-text select-all">
          <code>{activeContent}</code>
        </pre>
      ) : null}
    </div>
  );
}
