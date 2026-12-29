import test from 'node:test';
import assert from 'node:assert/strict';
import { stripMarkdownForPreview } from './markdown';

test('stripMarkdownForPreview strips headings, quotes, checklists, and inline styles cleanly', () => {
  const input = [
    '## Jurnal Harian',
    '',
    '> Fokus pada **satu hal** penting',
    '- [ ] Selesaikan `schema.sql`',
    '- [x] Review *lint* & test',
    '- Rapikan catatan',
    '- ',
    '- [ ] ',
  ].join('\n');

  assert.equal(
    stripMarkdownForPreview(input),
    'Jurnal Harian · Fokus pada satu hal penting · Selesaikan schema.sql · Review lint & test · Rapikan catatan'
  );
});

test('stripMarkdownForPreview returns empty string for blank input', () => {
  assert.equal(stripMarkdownForPreview(''), '');
  assert.equal(stripMarkdownForPreview('   \n  \n'), '');
});
