import uuid from 'react-native-uuid';

export function generateId(): string {
  return uuid.v4() as string;
}

export function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function extractTitle(html: string): string {
  const plain = stripHtml(html);
  const firstLine = plain.split('\n')[0]?.trim();
  return firstLine?.slice(0, 80) ?? '';
}

export function getPreview(html: string, maxLength = 120): string {
  const plain = stripHtml(html);
  if (plain.length <= maxLength) return plain;
  return plain.slice(0, maxLength).trim() + '…';
}
