import sanitizeHtml from 'sanitize-html';

export function sanitizeRichHtml(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: [
      'p', 'br', 'strong', 'b', 'em', 'i', 'u',
      'h2', 'h3', 'h4', 'ul', 'ol', 'li',
      'blockquote', 'code', 'pre', 'a', 'hr',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer', target: '_blank' }),
    },
  });
}

/**
 * Converts plain multi-line text into clean <p>/<br> HTML while leaving
 * already-structured HTML intact, then sanitizes strictly.
 */
export function formatAndSanitizeBody(raw: string): string {
  const trimmed = raw.trim();
  const hasBlockHtml = /<(p|h[1-6]|ul|ol|li|blockquote|pre|div)\b/i.test(trimmed);
  if (hasBlockHtml) return sanitizeRichHtml(trimmed);

  const paragraphs = trimmed
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p.replace(/\n/g, '<br />')}</p>`)
    .join('\n');

  return sanitizeRichHtml(paragraphs);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

/**
 * Parses comma-separated SEO tags cleanly, deduplicating case-insensitively.
 */
export function parseTags(raw?: string | null): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(',')) {
    const clean = part.trim().replace(/^#+/, '').replace(/\s+/g, ' ');
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= 12) break;
  }
  return out;
}

export function countWords(raw: string): number {
  const plain = raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!plain) return 0;
  return plain.split(' ').length;
}

export function estimateReadTime(raw: string): string {
  const words = countWords(raw);
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}
