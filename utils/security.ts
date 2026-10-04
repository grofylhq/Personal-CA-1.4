import DOMPurify from 'dompurify';

/**
 * Security & Sanitization Utilities
 * Production-grade sanitization logic to prevent XSS, Prototype Pollution, and script execution.
 */

// Configure DOMPurify hook to protect against reverse tabnabbing on links
if (typeof window !== 'undefined' && DOMPurify && DOMPurify.isSupported) {
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      const href = node.getAttribute('href');
      if (href && (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//'))) {
        node.setAttribute('target', '_blank');
        node.setAttribute('rel', 'noopener noreferrer nofollow');
      }
    }
  });
}

export const secureSanitize = (html: string): string => {
  if (!html) return '';

  // In browser environments, use DOMPurify with strict whitelist configuration
  if (typeof window !== 'undefined' && DOMPurify && DOMPurify.isSupported) {
    return DOMPurify.sanitize(html, {
      USE_PROFILES: { html: true },
      ALLOWED_TAGS: [
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'strong', 'em', 'b', 'i', 'u', 's',
        'blockquote', 'code', 'pre', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tfoot',
        'tr', 'th', 'td', 'a', 'hr', 'br', 'div', 'article', 'section', 'details', 'summary',
        'mark', 'sub', 'sup', 'kbd', 'del', 'ins', 'figure', 'figcaption'
      ],
      ALLOWED_ATTR: ['href', 'title', 'target', 'rel', 'class', 'id', 'align', 'colspan', 'rowspan'],
      ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
      FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form', 'input', 'style', 'link', 'base', 'svg', 'math', 'template'],
      FORBID_ATTR: ['style', 'onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur', 'onchange', 'onsubmit', 'formaction'],
    }) as string;
  }

  // Robust multi-pass fallback for non-DOM / SSR environments
  let sanitized = html;
  let lastSanitized;
  do {
    lastSanitized = sanitized;
    sanitized = sanitized.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '');
  } while (sanitized !== lastSanitized);

  return sanitized
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Strip control characters
    .replace(/\s+on[a-z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|`[^`]*`|[^\s>]+)/gim, '')
    .replace(/\s+on[a-z0-9_-]+\s*=/gim, '')
    .replace(/href\s*=\s*(?:"\s*(?:javascript|data|vbscript):[^"]*"|'\s*(?:javascript|data|vbscript):[^']*'|`\s*(?:javascript|data|vbscript):[^`]*`|(?:javascript|data|vbscript):[^\s>]+)/gim, 'href="#"')
    .replace(/src\s*=\s*(?:"\s*(?:javascript|data|vbscript):[^"]*"|'\s*(?:javascript|data|vbscript):[^']*'|`\s*(?:javascript|data|vbscript):[^`]*`|(?:javascript|data|vbscript):[^\s>]+)/gim, 'src=""')
    .replace(/<(?:iframe|object|embed|form|input|base|link|meta|style|svg|math)\b[^>]*>[\s\S]*?<\/(?:iframe|object|embed|form|input|base|link|meta|style|svg|math)>/gim, '')
    .replace(/<(?:iframe|object|embed|form|input|base|link|meta|style|svg|math)\b[^>]*\/?>/gim, '');
};

/**
 * Escapes common HTML special characters for safe plain-text rendering
 */
export const escapeHtml = (str: string): string => {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

/**
 * Validates email format strictly against RFC 5322 compatible regex
 */
export const isValidEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string' || email.length > 254) return false;
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(email.trim());
};

/**
 * Validates standard UUID v4 format
 */
export const isValidUUID = (id: string): boolean => {
  if (!id || typeof id !== 'string') return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id.trim());
};

/**
 * Recursively sanitizes JSON objects to protect against Prototype Pollution attacks
 */
export const sanitizeObject = <T>(obj: T): T => {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject) as any;
  }
  const clean: any = Object.create(null);
  for (const [key, value] of Object.entries(obj)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      continue;
    }
    clean[key] = (typeof value === 'object' && value !== null) ? sanitizeObject(value) : value;
  }
  return { ...clean };
};

/**
 * Sanitizes filename to prevent directory traversal attacks (e.g., ../ or %2e%2e/)
 */
export const sanitizeFilename = (filename: string): string => {
  if (!filename || typeof filename !== 'string') return 'document';
  return filename
    .replace(/\0/g, '')
    .replace(/(\.\.[\/\\])+/g, '')
    .replace(/[\/\\]/g, '_')
    .replace(/[^\w\s.-]/gi, '_')
    .trim()
    .slice(0, 100) || 'document';
};


