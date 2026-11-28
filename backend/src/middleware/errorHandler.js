export function errorHandler(err, req, res, next) {
  // Safe sanitized logging: never print auth headers, cookies, or body credentials
  const safePath = req.originalUrl || req.url;
  const safeMethod = req.method;
  console.error(`[ERROR] ${safeMethod} ${safePath} - ${err.message || 'Application Error'}`);

  const statusCode = err.statusCode || (err.status && typeof err.status === 'number' ? err.status : 500);

  let message = err.message || 'Internal Server Error';
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'An unexpected server error occurred. Please try again later.';
  } else if (err.name?.includes('Prisma') || err.code?.startsWith('P')) {
    message = 'A database operation could not be completed.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { errorType: err.name })
  });
}
