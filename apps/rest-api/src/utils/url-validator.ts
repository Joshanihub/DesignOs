/**
 * SSRF URL Validator
 * Prevents requests to internal IPs or sensitive domains
 */

const ALLOWED_DOMAINS = [
  'api.openai.com',
  'api.anthropic.com',
  'api.replicate.com',
  'supabase.co',
  'stripe.com',
  'resend.com',
  'images.unsplash.com',
  'fonts.googleapis.com',
];

const DISALLOWED_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^169\.254\./, // AWS metadata
  /^10\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^192\.168\./,
  /\.internal$/,
  /\.local$/,
];

export const validateUrl = (url: string): boolean => {
  try {
    const parsedUrl = new URL(url);
    
    // Only allow http and https
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return false;
    }

    const { hostname } = parsedUrl;

    // Check against disallowed patterns (IPs, internal domains)
    if (DISALLOWED_PATTERNS.some(pattern => pattern.test(hostname))) {
      return false;
    }

    // Optional: Check against allowed domains list if strict mode is enabled
    // For now, we'll just block internal IPs to prevent SSRF
    return true;
  } catch (error) {
    return false;
  }
};
