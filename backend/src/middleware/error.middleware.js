/**
 * Universal Error handling middleware.
 * Ensures that no raw stack traces are printed to users on production environment.
 */
export function errorMiddleware(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  
  console.error(`[Error Handler] Details:`, {
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? '🥞 Hidden' : err.stack,
    path: req.path,
    method: req.method
  });

  res.status(statusCode).json({
    success: false,
    error: err.message || 'Ein interner Serverfehler ist aufgetreten.',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
}
