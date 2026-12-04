// Security headers for the storefront on Vercel.
// vercel.json repeats the same values (it cannot import JS), and security-headers.test.cjs checks that they match.
//
// The enforced Content-Security-Policy only blocks framing, plugins and <base>/form hijacking, so it cannot break
// the storefront or the Yandex ads. The full policy (scripts, connections, frames) is sent as Report-Only:
// violations appear in the browser console, and once it is clean, its rules can move into the enforced policy.
// When an inline <script> in index.html changes, update its sha256 hash here and in vercel.json.

export const enforcedContentSecurityPolicy = "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'";

export const reportOnlyContentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'sha256-QLV0ZDnCz5SZlAfTZznPbIdhL/1J67LCJ6qdET4yMsY=' 'sha256-fpv9sNxr9X4kpk5mmHQAc+g6wmH2n7Ml1nnqgggA6M0=' https://oauth.telegram.org https://telegram.org https://yandex.ru https://*.yandex.ru https://yastatic.net https://*.yandex.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://api.msavdo.shop https://oauth.telegram.org https://yandex.ru https://*.yandex.ru https://*.yandex.net",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://oauth.telegram.org https://yandex.ru https://*.yandex.ru https://*.yandex.net",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export const securityHeaders = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
  'Content-Security-Policy': enforcedContentSecurityPolicy,
};

export const storefrontHeaders = {
  ...securityHeaders,
  'Content-Security-Policy-Report-Only': reportOnlyContentSecurityPolicy,
};
