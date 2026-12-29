import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';

interface MarkdownPreviewProps {
  content: string;
  emptyLabel: string;
  onToggleChecklistLine?: (lineIndex: number) => void;
}

function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="rounded bg-rutin-surface-subtle px-1.5 py-0.5 font-mono text-[12px] text-rutin-primary"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-rutin-text">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

/**
 * Pure React Markdown renderer (zero dangerouslySetInnerHTML).
 * Supports headings (#/##/###), bold, italic, inline code, bullet lists,
 * blockquotes, and interactive - [ ] / - [x] checklists.
 */
export function MarkdownPreview({
  content,
  emptyLabel,
  onToggleChecklistLine,
}: MarkdownPreviewProps) {
  if (!content.trim()) {
    return <p className="text-sm text-rutin-muted italic py-4">{emptyLabel}</p>;
  }

  const lines = content.split('\n');

  return (
    <div className="space-y-1.5 text-sm text-rutin-text leading-relaxed">
      {lines.map((line, index) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={index} className="h-2" aria-hidden="true" />;
        }

        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={index} className="text-sm font-bold text-rutin-text pt-2">
              {renderInline(trimmed.slice(4))}
            </h3>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={index} className="text-base font-bold text-rutin-text pt-2">
              {renderInline(trimmed.slice(3))}
            </h2>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h1 key={index} className="text-lg font-bold text-rutin-text pt-1">
              {renderInline(trimmed.slice(2))}
            </h1>
          );
        }

        const checkMatch = /^-\s*\[([ xX])\]\s*(.*)$/.exec(trimmed);
        if (checkMatch) {
          const checked = checkMatch[1].toLowerCase() === 'x';
          const label = checkMatch[2];
          return (
            <button
              key={index}
              type="button"
              onClick={() => onToggleChecklistLine?.(index)}
              className="flex w-full items-start gap-2.5 py-0.5 text-left cursor-pointer group"
            >
              <span
                className={cn(
                  'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                  checked
                    ? 'border-rutin-success bg-rutin-success text-white'
                    : 'border-rutin-border bg-rutin-surface group-hover:border-rutin-primary'
                )}
              >
                {checked ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
              </span>
              <span className={cn(checked && 'line-through text-rutin-muted')}>
                {renderInline(label)}
              </span>
            </button>
          );
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={index} className="flex items-start gap-2 pl-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rutin-primary" aria-hidden="true" />
              <span>{renderInline(trimmed.slice(2))}</span>
            </div>
          );
        }

        if (trimmed.startsWith('> ')) {
          return (
            <blockquote
              key={index}
              className="border-l-2 border-rutin-primary bg-rutin-surface-subtle/60 px-3 py-1.5 text-rutin-muted italic rounded-r-md"
            >
              {renderInline(trimmed.slice(2))}
            </blockquote>
          );
        }

        return <p key={index}>{renderInline(line)}</p>;
      })}
    </div>
  );
}
