/**
 * Security Headers Middleware
 * Protects against MIME-sniffing, Clickjacking, XSS reflection, and information disclosure.
 */
export function securityHeaders() {
  return (req, res, next) => {
    // Prevent browsers from MIME-sniffing the response body away from declared Content-Type
    res.setHeader('X-Content-Type-Options', 'nosniff');

    // Prevent framing to defend against clickjacking attacks
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');

    // Defend against cross-site scripting in legacy browsers
    res.setHeader('X-XSS-Protection', '1; mode=block');

    // Control referrer information leaked in outgoing request headers
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Restrict access to sensitive browser device features
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    // Enforce HTTPS HSTS when in production
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }

    next();
  };
}
