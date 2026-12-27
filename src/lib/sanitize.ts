import sanitizeHtml from 'sanitize-html';

const ALLOWED_IFRAME_HOSTNAMES = [
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'player.vimeo.com',
  'codepen.io',
  'www.google.com',
  'maps.google.com',
  'open.spotify.com',
  'platform.twitter.com',
  'x.com',
  'www.instagram.com',
  'docs.google.com',
  'jsfiddle.net',
  'stackblitz.com',
  'codesandbox.io',
  'www.loom.com',
  'loom.com',
];

export function sanitizeRichHtml(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: [
      'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'del',
      'h2', 'h3', 'h4', 'ul', 'ol', 'li',
      'blockquote', 'code', 'pre', 'a', 'hr',
      'img', 'figure', 'figcaption', 'div', 'span', 'iframe',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading', 'class', 'style'],
      iframe: [
        'src',
        'title',
        'width',
        'height',
        'allow',
        'allowfullscreen',
        'frameborder',
        'loading',
        'referrerpolicy',
        'class',
        'style',
      ],
      div: ['class', 'style'],
      span: ['class', 'style'],
      figure: ['class', 'style'],
      figcaption: ['class', 'style'],
      p: ['style', 'class'],
      h2: ['style', 'class'],
      h3: ['style', 'class'],
      h4: ['style', 'class'],
      blockquote: ['style', 'class'],
      code: ['class'],
      pre: ['class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      img: ['http', 'https'],
      iframe: ['https'],
    },
    allowProtocolRelative: false,
    allowedIframeHostnames: ALLOWED_IFRAME_HOSTNAMES,
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/],
        'max-width': [/^\d+(px|%)$/],
        width: [/^\d+(px|%)$/],
        height: [/^\d+(px|%|auto)$/],
        margin: [/^[\d\spxauto%-]+$/],
        'border-radius': [/^\d+px$/],
        border: [/^(0|none)$/],
        display: [/^(block|inline-block)$/],
        'aspect-ratio': [/^\d+\s*\/\s*\d+$/],
      },
    },
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer', target: '_blank' }),
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          loading: 'lazy',
        },
      }),
      iframe: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          loading: 'lazy',
          referrerpolicy: 'strict-origin-when-cross-origin',
          allowfullscreen: 'true',
          frameborder: '0',
        },
      }),
    },
  });
}

/**
 * Extracts a safe YouTube privacy-enhanced embed URL from any YouTube link or iframe snippet.
 */
export function extractYouTubeEmbedUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;

  // Allow pasting full iframe HTML snippet
  const srcMatch = raw.match(/src=["']([^"']+)["']/i);
  const candidate = srcMatch ? srcMatch[1] : raw;

  try {
    const u = new URL(candidate);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    let id = '';
    if (host === 'youtu.be') {
      id = u.pathname.replace(/^\/+/, '').split('/')[0] || '';
    } else if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'm.youtube.com') {
      if (u.pathname.startsWith('/embed/')) {
        id = u.pathname.replace('/embed/', '').split('/')[0] || '';
      } else if (u.pathname.startsWith('/shorts/')) {
        id = u.pathname.replace('/shorts/', '').split('/')[0] || '';
      } else if (u.pathname.startsWith('/live/')) {
        id = u.pathname.replace('/live/', '').split('/')[0] || '';
      } else {
        id = u.searchParams.get('v') || '';
      }
    }
    if (!/^[a-zA-Z0-9_-]{6,20}$/.test(id)) return null;
    return `https://www.youtube-nocookie.com/embed/${id}`;
  } catch {
    return null;
  }
}

/**
 * Converts plain multi-line text into clean <p>/<br> HTML while leaving
 * already-structured HTML intact, then sanitizes strictly.
 */
export function formatAndSanitizeBody(raw: string): string {
  const trimmed = raw.trim();
  const hasBlockHtml = /<(p|h[1-6]|ul|ol|li|blockquote|pre|div|figure|iframe|img|hr|table)\b/i.test(trimmed);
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
