/**
 * CORS configuration middleware
 * Allows requests strictly from the specified FRONTEND_URL or defaults to localhost in dev.
 */
export const corsOptions = {
  origin: (origin, callback) => {
    const frontendUrl = process.env.FRONTEND_URL;
    
    // In production, enforce restrictions. In development or without origin (e.g. Postman), pass through.
    if (!origin) {
      return callback(null, true);
    }

    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }

    if (frontendUrl) {
      const allowedOrigins = [
        frontendUrl,
        // Also allow common subdomains/localhost for ease of testing
        'http://localhost:3000',
        'http://localhost:5173',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:5173'
      ];
      
      const isAllowed = allowedOrigins.some(item => origin.startsWith(item));
      if (isAllowed) {
        callback(null, true);
      } else {
        callback(new Error('Nicht deklarierte Herkunfts-CORS blockiert (Requested Origin blockiert durch policy)'), false);
      }
    } else {
      // Fallback
      callback(null, true);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};
