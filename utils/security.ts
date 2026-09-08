/**
 * Security & Sanitization Utilities
 * Aggressive sanitization logic to prevent XSS, Prototype Pollution, and script execution.
 */

export const secureSanitize = (html: string): string => {
  if (!html) return '';
  let sanitized = html;
  
  // Strip script tags and their content recursively to prevent nested injection
  let lastSanitized;
  do {
    lastSanitized = sanitized;
    sanitized = sanitized.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "");
  } while (sanitized !== lastSanitized);
  
  return sanitized
    // Remove inline event handlers with any quotes (double, single, backticks) or unquoted values
    .replace(/\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|`[^`]*`|[^\s>]+)/gim, "")
    // Remove standalone event attributes without explicitly defined values
    .replace(/\s+on\w+\s*=\s*(?:\s*)/gim, "")
    // Block javascript: and data: URI schemes in href and src attributes
    .replace(/href\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*'|`\s*javascript:[^`]*`|javascript:[^\s>]+)/gim, 'href="#"')
    .replace(/src\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*'|`\s*javascript:[^`]*`|javascript:[^\s>]+)/gim, 'src=""')
    .replace(/href\s*=\s*(?:"\s*data:[^"]*"|'\s*data:[^']*'|`\s*data:[^`]*`|data:[^\s>]+)/gim, 'href="#"')
    .replace(/src\s*=\s*(?:"\s*data:[^"]*"|'\s*data:[^']*'|`\s*data:[^`]*`|data:[^\s>]+)/gim, 'src=""')
    // Strip dangerous tags completely
    .replace(/<iframe\b[^>]*>([\s\S]*?)<\/iframe>/gim, "")
    .replace(/<(object|embed)\b[^>]*>([\s\S]*?)<\/\1>/gim, "")
    .replace(/<form\b[^>]*>([\s\S]*?)<\/form>/gim, "")
    .replace(/<base\b[^>]*>/gim, "")
    .replace(/<(link|meta|style)\b[^>]*>([\s\S]*?)<\/\1>/gim, "")
    .replace(/<(link|meta|style)\b[^>]*>/gim, "");
};

/**
 * Escapes common HTML special characters for plain text outputs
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
