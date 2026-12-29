import { useMemo, useRef, useState } from 'react';
import {
  Bold,
  CheckSquare,
  Code,
  Copy,
  Download,
  Eye,
  FilePlus2,
  Heading2,
  Italic,
  List,
  NotebookPen,
  PencilLine,
  Pin,
  PinOff,
  Plus,
  Quote,
  Search,
  Trash2,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/ui/Toast';
import { cn } from '../../utils/cn';
import { getBcp47Locale } from '../../utils/date';
import { usePreferences } from '../preferences/PreferencesContext';
import type { LanguageCode } from '../preferences/types';
import { countWords } from '../workspace/analytics';
import { WORKSPACE_LABELS } from '../workspace/labels';
import type { ExtendedNoteRecord } from '../workspace/types';
import { useWorkspace } from '../workspace/WorkspaceContext';
import { MarkdownPreview } from './MarkdownPreview';
import { stripMarkdownForPreview } from './markdown';

const EXTRA: Record<
  LanguageCode,
  {
    all: string;
    pinnedOnly: string;
    copy: string;
    copied: string;
    duplicate: string;
    duplicated: string;
    download: string;
    chars: string;
    writeMode: string;
    previewMode: string;
    templatesLabel: string;
    tplJournal: string;
    tplJournalBody: string;
    tplMeeting: string;
    tplMeetingBody: string;
    tplStudy: string;
    tplStudyBody: string;
  }
> = {
  id: {
    all: 'Semua',
    pinnedOnly: 'Disematkan',
    copy: 'Salin',
    copied: 'Catatan disalin ke clipboard.',
    duplicate: 'Duplikat',
    duplicated: 'Catatan berhasil diduplikat.',
    download: 'Unduh .md',
    chars: 'karakter',
    writeMode: 'Tulis',
    previewMode: 'Pratinjau',
    templatesLabel: 'Template:',
    tplJournal: 'Jurnal Harian',
    tplJournalBody:
      '## Jurnal Harian\n\n> Satu hal yang disyukuri hari ini:\n\n### Prioritas Utama\n- [ ] \n- [ ] \n\n### Refleksi Singkat\n- ',
    tplMeeting: 'Catatan Rapat',
    tplMeetingBody:
      '## Catatan Rapat\n\n**Topik:** \n**Peserta:** \n\n### Poin Diskusi\n- \n\n### Tindak Lanjut\n- [ ] ',
    tplStudy: 'Ringkasan Belajar',
    tplStudyBody:
      '## Ringkasan Materi\n\n### Konsep Inti\n- \n\n### Pertanyaan / Perlu Diulang\n- [ ] \n\n> Catatan penting: ',
  },
  en: {
    all: 'All',
    pinnedOnly: 'Pinned',
    copy: 'Copy',
    copied: 'Note copied to clipboard.',
    duplicate: 'Duplicate',
    duplicated: 'Note duplicated.',
    download: 'Download .md',
    chars: 'chars',
    writeMode: 'Write',
    previewMode: 'Preview',
    templatesLabel: 'Templates:',
    tplJournal: 'Daily Journal',
    tplJournalBody:
      '## Daily Journal\n\n> One thing I am grateful for today:\n\n### Top Priorities\n- [ ] \n- [ ] \n\n### Quick Reflection\n- ',
    tplMeeting: 'Meeting Notes',
    tplMeetingBody:
      '## Meeting Notes\n\n**Topic:** \n**Attendees:** \n\n### Key Points\n- \n\n### Action Items\n- [ ] ',
    tplStudy: 'Study Summary',
    tplStudyBody:
      '## Study Summary\n\n### Core Concepts\n- \n\n### Review Checklist\n- [ ] \n\n> Key takeaway: ',
  },
  ms: {
    all: 'Semua',
    pinnedOnly: 'Disemat',
    copy: 'Salin',
    copied: 'Nota disalin ke papan keratan.',
    duplicate: 'Pendua',
    duplicated: 'Nota berjaya disalin.',
    download: 'Muat turun .md',
    chars: 'aksara',
    writeMode: 'Tulis',
    previewMode: 'Pratonton',
    templatesLabel: 'Templat:',
    tplJournal: 'Jurnal Harian',
    tplJournalBody:
      '## Jurnal Harian\n\n> Perkara yang disyukuri hari ini:\n\n### Keutamaan Utama\n- [ ] \n- [ ] \n\n### Refleksi\n- ',
    tplMeeting: 'Nota Mesyuarat',
    tplMeetingBody:
      '## Nota Mesyuarat\n\n**Topik:** \n**Peserta:** \n\n### Perbincangan\n- \n\n### Tindakan\n- [ ] ',
    tplStudy: 'Ringkasan Belajar',
    tplStudyBody:
      '## Ringkasan Pelajaran\n\n### Konsep Utama\n- \n\n### Semak Semula\n- [ ] \n\n> Nota penting: ',
  },
  zh: {
    all: '全部',
    pinnedOnly: '已置顶',
    copy: '复制',
    copied: '笔记已复制到剪贴板。',
    duplicate: '复制副本',
    duplicated: '已创建笔记副本。',
    download: '下载 .md',
    chars: '字符',
    writeMode: '编辑',
    previewMode: '预览',
    templatesLabel: '模板：',
    tplJournal: '每日日记',
    tplJournalBody:
      '## 每日日记\n\n> 今天值得感恩的一件事：\n\n### 今日重点\n- [ ] \n- [ ] \n\n### 简短复盘\n- ',
    tplMeeting: '会议纪要',
    tplMeetingBody:
      '## 会议纪要\n\n**主题：** \n**参会人：** \n\n### 讨论要点\n- \n\n### 待办事项\n- [ ] ',
    tplStudy: '学习总结',
    tplStudyBody:
      '## 学习总结\n\n### 核心概念\n- \n\n### 复习清单\n- [ ] \n\n> 重点提示：',
  },
  ja: {
    all: 'すべて',
    pinnedOnly: '固定済み',
    copy: 'コピー',
    copied: 'メモをコピーしました。',
    duplicate: '複製',
    duplicated: 'メモを複製しました。',
    download: '.md 保存',
    chars: '文字',
    writeMode: '編集',
    previewMode: 'プレビュー',
    templatesLabel: 'テンプレート:',
    tplJournal: '日記',
    tplJournalBody:
      '## 毎日の日記\n\n> 今日感謝したこと:\n\n### 最優先事項\n- [ ] \n- [ ] \n\n### ふりかえり\n- ',
    tplMeeting: '議事録',
    tplMeetingBody:
      '## 会議メモ\n\n**議題:** \n**参加者:** \n\n### 要点\n- \n\n### アクション\n- [ ] ',
    tplStudy: '学習まとめ',
    tplStudyBody:
      '## 学習まとめ\n\n### 重要ポイント\n- \n\n### 復習リスト\n- [ ] \n\n> まとめ: ',
  },
  ko: {
    all: '전체',
    pinnedOnly: '고정됨',
    copy: '복사',
    copied: '메모가 클립보드에 복사되었습니다.',
    duplicate: '복제',
    duplicated: '메모가 복제되었습니다.',
    download: '.md 저장',
    chars: '자',
    writeMode: '작성',
    previewMode: '미리보기',
    templatesLabel: '템플릿:',
    tplJournal: '일일 일기',
    tplJournalBody:
      '## 일일 일기\n\n> 오늘 감사한 일:\n\n### 핵심 우선순위\n- [ ] \n- [ ] \n\n### 짧은 회고\n- ',
    tplMeeting: '회의록',
    tplMeetingBody:
      '## 회의 노트\n\n**주제:** \n**참석자:** \n\n### 주요 내용\n- \n\n### 실행 항목\n- [ ] ',
    tplStudy: '학습 요약',
    tplStudyBody:
      '## 학습 요약\n\n### 핵심 개념\n- \n\n### 복습 체크\n- [ ] \n\n> 핵심 메모: ',
  },
  es: {
    all: 'Todas',
    pinnedOnly: 'Fijadas',
    copy: 'Copiar',
    copied: 'Nota copiada al portapapeles.',
    duplicate: 'Duplicar',
    duplicated: 'Nota duplicada.',
    download: 'Descargar .md',
    chars: 'caracteres',
    writeMode: 'Escribir',
    previewMode: 'Vista previa',
    templatesLabel: 'Plantillas:',
    tplJournal: 'Diario',
    tplJournalBody:
      '## Diario personal\n\n> Algo por lo que agradezco hoy:\n\n### Prioridades\n- [ ] \n- [ ] \n\n### Reflexión\n- ',
    tplMeeting: 'Reunión',
    tplMeetingBody:
      '## Notas de reunión\n\n**Tema:** \n**Participantes:** \n\n### Puntos clave\n- \n\n### Pendientes\n- [ ] ',
    tplStudy: 'Resumen',
    tplStudyBody:
      '## Resumen de estudio\n\n### Conceptos clave\n- \n\n### Repaso\n- [ ] \n\n> Idea principal: ',
  },
  fr: {
    all: 'Toutes',
    pinnedOnly: 'Épinglées',
    copy: 'Copier',
    copied: 'Note copiée dans le presse-papiers.',
    duplicate: 'Dupliquer',
    duplicated: 'Note dupliquée.',
    download: 'Télécharger .md',
    chars: 'caractères',
    writeMode: 'Écrire',
    previewMode: 'Aperçu',
    templatesLabel: 'Modèles :',
    tplJournal: 'Journal',
    tplJournalBody:
      '## Journal quotidien\n\n> Une chose positive aujourd’hui :\n\n### Priorités\n- [ ] \n- [ ] \n\n### Bilan\n- ',
    tplMeeting: 'Réunion',
    tplMeetingBody:
      '## Notes de réunion\n\n**Sujet :** \n**Participants :** \n\n### Points clés\n- \n\n### Actions\n- [ ] ',
    tplStudy: 'Fiche de cours',
    tplStudyBody:
      '## Résumé de cours\n\n### Concepts clés\n- \n\n### À réviser\n- [ ] \n\n> À retenir : ',
  },
};

export function NotesPage() {
  const { preferences, t } = usePreferences();
  const labels = WORKSPACE_LABELS[preferences.language];
  const ex = EXTRA[preferences.language];
  const { data, addNote, updateNote, deleteNote } = useWorkspace();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');
  const [selectedId, setSelectedId] = useState<string | null>(() => data.notes[0]?.id ?? null);
  const [deleteTarget, setDeleteTarget] = useState<ExtendedNoteRecord | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const pinnedCount = useMemo(
    () => data.notes.filter((n) => Boolean(n.is_pinned)).length,
    [data.notes]
  );

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.notes
      .filter((n) => {
        if (pinnedOnly && !n.is_pinned) return false;
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) || (n.content ?? '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (Boolean(a.is_pinned) !== Boolean(b.is_pinned)) {
          return a.is_pinned ? -1 : 1;
        }
        return b.updated_at.localeCompare(a.updated_at);
      });
  }, [data.notes, query, pinnedOnly]);

  const activeNote =
    filteredNotes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? null;

  const handleCreateNote = (title = labels.newNote, content = '') => {
    const created = addNote(title, content);
    setPinnedOnly(false);
    setEditorMode('write');
    setSelectedId(created.id);
    showToast({ tone: 'success', title });
  };

  const handleDuplicate = (note: ExtendedNoteRecord) => {
    const created = addNote(`${note.title || labels.newNote} (Copy)`, note.content ?? '');
    setSelectedId(created.id);
    showToast({ tone: 'success', title: ex.duplicate, description: ex.duplicated });
  };

  const handleCopy = async (note: ExtendedNoteRecord) => {
    const text = `# ${note.title || labels.newNote}\n\n${note.content ?? ''}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast({ tone: 'success', title: ex.copy, description: ex.copied });
    } catch {
      showToast({ tone: 'error', title: ex.copy, description: 'Clipboard unavailable.' });
    }
  };

  const handleDownload = (note: ExtendedNoteRecord) => {
    const slug = (note.title || 'rutin-note')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const text = `# ${note.title || labels.newNote}\n\n${note.content ?? ''}\n`;
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'rutin-note'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const insertFormat = (prefix: string, suffix = '') => {
    if (!activeNote) return;
    setEditorMode('write');
    const el = textareaRef.current;
    const current = activeNote.content ?? '';
    if (!el) {
      updateNote(activeNote.id, { content: `${current}${prefix}${suffix}` });
      return;
    }
    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const selected = current.slice(start, end);
    const next = `${current.slice(0, start)}${prefix}${selected}${suffix}${current.slice(end)}`;
    updateNote(activeNote.id, { content: next });
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + prefix.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleToggleChecklistLine = (lineIndex: number) => {
    if (!activeNote) return;
    const lines = (activeNote.content ?? '').split('\n');
    const line = lines[lineIndex];
    if (line === undefined) return;
    if (/^(\s*)-\s*\[\s\]/.test(line)) {
      lines[lineIndex] = line.replace(/^(\s*)-\s*\[\s\]/, '$1- [x]');
    } else if (/^(\s*)-\s*\[[xX]\]/.test(line)) {
      lines[lineIndex] = line.replace(/^(\s*)-\s*\[[xX]\]/, '$1- [ ]');
    }
    updateNote(activeNote.id, { content: lines.join('\n') });
  };

  const formatUpdated = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString(getBcp47Locale(preferences.language), {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const templates = [
    { label: ex.tplJournal, body: ex.tplJournalBody },
    { label: ex.tplMeeting, body: ex.tplMeetingBody },
    { label: ex.tplStudy, body: ex.tplStudyBody },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-rutin-text">{t.notes.title}</h1>
          <p className="mt-1 text-sm text-rutin-muted">{t.notes.subtitle}</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => handleCreateNote()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{labels.newNote}</span>
        </Button>
      </div>

      {/* Quick Note Starter Templates */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-rutin-muted">{ex.templatesLabel}</span>
        {templates.map((tpl) => (
          <button
            key={tpl.label}
            type="button"
            onClick={() => handleCreateNote(tpl.label, tpl.body)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rutin-border bg-rutin-surface px-3 py-1.5 text-xs font-medium text-rutin-text hover:border-rutin-primary hover:text-rutin-primary transition-colors cursor-pointer"
          >
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tpl.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Notes list */}
        <Card className="p-4 flex flex-col">
          <div className="relative mb-3">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-rutin-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.searchNotes}
              className="w-full rounded-lg border border-rutin-border bg-rutin-bg py-2 pl-9 pr-3 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 mb-3">
            <button
              type="button"
              onClick={() => setPinnedOnly(false)}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                !pinnedOnly
                  ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                  : 'border-rutin-border text-rutin-muted hover:text-rutin-text'
              )}
            >
              {ex.all} ({data.notes.length})
            </button>
            <button
              type="button"
              onClick={() => setPinnedOnly(true)}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                pinnedOnly
                  ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                  : 'border-rutin-border text-rutin-muted hover:text-rutin-text'
              )}
            >
              <Pin className="h-3 w-3" aria-hidden="true" />
              {ex.pinnedOnly} ({pinnedCount})
            </button>
          </div>

          <div className="flex-1 divide-y divide-rutin-border max-h-[520px] overflow-y-auto">
            {filteredNotes.length === 0 ? (
              <p className="py-10 text-center text-xs text-rutin-muted">
                {data.notes.length === 0 ? labels.emptyNotes : labels.noResults}
              </p>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setSelectedId(note.id)}
                    className={cn(
                      'w-full px-3 py-3 text-left transition-colors cursor-pointer first:rounded-t-lg last:rounded-b-lg',
                      isSelected ? 'bg-rutin-primary-soft' : 'hover:bg-rutin-hover'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={cn(
                          'text-sm font-semibold truncate',
                          isSelected ? 'text-rutin-primary' : 'text-rutin-text'
                        )}
                      >
                        {note.title || labels.newNote}
                      </p>
                      {note.is_pinned ? (
                        <Pin className="h-3.5 w-3.5 shrink-0 text-rutin-primary" aria-hidden="true" />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-rutin-muted line-clamp-2">
                      {stripMarkdownForPreview(note.content ?? '') || '—'}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </Card>

        {/* Note Editor with Markdown Toolbar & Safe Preview */}
        <Card className="lg:col-span-2 flex flex-col min-h-[460px]">
          {activeNote ? (
            <div className="flex flex-1 flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rutin-border pb-3">
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                  placeholder={labels.noteTitlePlaceholder}
                  aria-label={labels.titleLabel}
                  className="flex-1 min-w-[160px] bg-transparent text-lg font-bold text-rutin-text placeholder:text-rutin-muted focus:outline-none"
                />
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="icon"
                    aria-label={ex.duplicate}
                    title={ex.duplicate}
                    onClick={() => handleDuplicate(activeNote)}
                  >
                    <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="icon"
                    aria-label={ex.copy}
                    title={ex.copy}
                    onClick={() => void handleCopy(activeNote)}
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="icon"
                    aria-label={ex.download}
                    title={ex.download}
                    onClick={() => handleDownload(activeNote)}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="icon"
                    aria-label={activeNote.is_pinned ? labels.unpin : labels.pin}
                    title={activeNote.is_pinned ? labels.unpin : labels.pin}
                    onClick={() => updateNote(activeNote.id, { is_pinned: !activeNote.is_pinned })}
                  >
                    {activeNote.is_pinned ? (
                      <PinOff className="h-4 w-4 text-rutin-primary" aria-hidden="true" />
                    ) : (
                      <Pin className="h-4 w-4" aria-hidden="true" />
                    )}
                  </Button>
                  <Button
                    variant="icon"
                    aria-label={`${labels.delete} ${activeNote.title}`}
                    title={labels.delete}
                    onClick={() => setDeleteTarget(activeNote)}
                    className="hover:text-rutin-danger"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              {/* Formatting Toolbar + Write/Preview Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rutin-border bg-rutin-bg px-2.5 py-1.5">
                <div className="flex flex-wrap items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="Bold"
                    title="Bold"
                    onClick={() => insertFormat('**', '**')}
                    className="rounded-md p-1.5 text-rutin-muted hover:bg-rutin-surface hover:text-rutin-text cursor-pointer"
                  >
                    <Bold className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Italic"
                    title="Italic"
                    onClick={() => insertFormat('*', '*')}
                    className="rounded-md p-1.5 text-rutin-muted hover:bg-rutin-surface hover:text-rutin-text cursor-pointer"
                  >
                    <Italic className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Heading"
                    title="Heading"
                    onClick={() => insertFormat('\n## ')}
                    className="rounded-md p-1.5 text-rutin-muted hover:bg-rutin-surface hover:text-rutin-text cursor-pointer"
                  >
                    <Heading2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Bullet list"
                    title="Bullet list"
                    onClick={() => insertFormat('\n- ')}
                    className="rounded-md p-1.5 text-rutin-muted hover:bg-rutin-surface hover:text-rutin-text cursor-pointer"
                  >
                    <List className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Checklist"
                    title="Checklist"
                    onClick={() => insertFormat('\n- [ ] ')}
                    className="rounded-md p-1.5 text-rutin-muted hover:bg-rutin-surface hover:text-rutin-text cursor-pointer"
                  >
                    <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Inline code"
                    title="Inline code"
                    onClick={() => insertFormat('`', '`')}
                    className="rounded-md p-1.5 text-rutin-muted hover:bg-rutin-surface hover:text-rutin-text cursor-pointer"
                  >
                    <Code className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Quote"
                    title="Quote"
                    onClick={() => insertFormat('\n> ')}
                    className="rounded-md p-1.5 text-rutin-muted hover:bg-rutin-surface hover:text-rutin-text cursor-pointer"
                  >
                    <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-rutin-surface-subtle p-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditorMode('write')}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer',
                      editorMode === 'write'
                        ? 'bg-rutin-surface text-rutin-primary shadow-sm'
                        : 'text-rutin-muted hover:text-rutin-text'
                    )}
                  >
                    <PencilLine className="h-3 w-3" aria-hidden="true" />
                    <span>{ex.writeMode}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode('preview')}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer',
                      editorMode === 'preview'
                        ? 'bg-rutin-surface text-rutin-primary shadow-sm'
                        : 'text-rutin-muted hover:text-rutin-text'
                    )}
                  >
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    <span>{ex.previewMode}</span>
                  </button>
                </div>
              </div>

              {editorMode === 'write' ? (
                <textarea
                  ref={textareaRef}
                  value={activeNote.content ?? ''}
                  onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                  placeholder={labels.noteContentPlaceholder}
                  aria-label={labels.noteContentPlaceholder}
                  className="flex-1 min-h-[260px] w-full resize-none bg-transparent text-sm text-rutin-text placeholder:text-rutin-muted focus:outline-none leading-relaxed font-sans"
                />
              ) : (
                <div className="flex-1 min-h-[260px] w-full overflow-y-auto px-1 py-2">
                  <MarkdownPreview
                    content={activeNote.content ?? ''}
                    emptyLabel={labels.emptyNotes}
                    onToggleChecklistLine={handleToggleChecklistLine}
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rutin-border pt-3 text-xs text-rutin-muted tabular-nums">
                <span>
                  {labels.saved} · {formatUpdated(activeNote.updated_at)}
                </span>
                <span>
                  {countWords(activeNote.content ?? '')} {labels.words} ·{' '}
                  {(activeNote.content ?? '').length} {ex.chars}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                icon={NotebookPen}
                title={t.notes.title}
                description={labels.emptyNotes}
                action={
                  <Button variant="primary" size="sm" onClick={() => handleCreateNote()}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>{labels.newNote}</span>
                  </Button>
                }
              />
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={labels.delete}
        description={deleteTarget ? `${labels.delete} "${deleteTarget.title}"?` : ''}
        confirmLabel={labels.delete}
        cancelLabel={labels.cancel}
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            deleteNote(deleteTarget.id);
            if (selectedId === deleteTarget.id) setSelectedId(null);
            showToast({ tone: 'info', title: labels.delete, description: deleteTarget.title });
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
