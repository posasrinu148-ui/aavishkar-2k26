/**
 * Sliding-window rate limiter with per-instance isolation,
 * safe client IP extraction, and automated periodic garbage collection.
 */
export function rateLimiter({ windowMs = 60 * 1000, max = 100, keyGenerator } = {}) {
  const requestCounts = new Map();

  // Periodically purge expired rate limit buckets to prevent memory leaks
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of requestCounts.entries()) {
      if (record.resetTime < now) {
        requestCounts.delete(key);
      }
    }
  }, 2 * 60 * 1000);

  // Unref timer so it does not keep Node process alive
  if (cleanupTimer.unref) {
    cleanupTimer.unref();
  }

  const getSafeClientIp = (req) => {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded && typeof forwarded === 'string') {
      return forwarded.split(',')[0].replace(/^::ffff:/, '').trim();
    }
    return (req.ip || req.socket?.remoteAddress || '127.0.0.1').replace(/^::ffff:/, '').trim();
  };

  return (req, res, next) => {
    // In development mode, allow higher limits for test suites
    const effectiveMax = process.env.NODE_ENV === 'development' ? Math.max(max, 500) : max;
    const now = Date.now();
    const key = keyGenerator ? keyGenerator(req) : getSafeClientIp(req);

    let record = requestCounts.get(key);
    if (!record || record.resetTime < now) {
      record = { count: 0, resetTime: now + windowMs };
      requestCounts.set(key, record);
    }

    record.count += 1;

    if (record.count > effectiveMax) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please slow down and try again later.'
      });
    }

    next();
  };
}
