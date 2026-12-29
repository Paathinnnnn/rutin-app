/**
 * Pure helper converting light Markdown notes into clean plain-text snippets
 * for note list previews without exposing raw syntax like `##`, `>`, or `- [ ]`.
 */
export function stripMarkdownForPreview(content: string): string {
  if (!content) return '';
  return content
    .split('\n')
    .map((line) => {
      let cleaned = line.trim();
      if (!cleaned) return '';
      cleaned = cleaned.replace(/^#{1,6}(\s+|$)/, '');
      cleaned = cleaned.replace(/^>(\s+|$)/, '');
      cleaned = cleaned.replace(/^-\s*\[[ xX]\](\s+|$)/, '');
      cleaned = cleaned.replace(/^[-*](\s+|$)/, '');
      cleaned = cleaned.replace(/\*\*([^*]+)\*\*/g, '$1');
      cleaned = cleaned.replace(/\*([^*]+)\*/g, '$1');
      cleaned = cleaned.replace(/`([^`]+)`/g, '$1');
      return cleaned.trim();
    })
    .filter(Boolean)
    .join(' · ');
}
