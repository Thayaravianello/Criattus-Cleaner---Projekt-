import jwt from 'jsonwebtoken';

/**
 * Auth validation middleware.
 * Parsers bearer token and verifies with JWT secret.
 * Prompts user with guidelines if JWT is missing.
 */
export function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(418).json({
        success: false,
        error: 'Fehlendes Token. Zugriff verweigert.'
      });
    }

    const token = authHeader.split(' ')[1];
    const jwtSecret = process.env.JWT_SECRET || 'your_jwt_secret_here';

    // Verify token
    const decoded = jwt.verify(token, jwtSecret);
    
    // Add decoded info (like admin role/id) to request object
    req.admin = decoded;

    next();
  } catch (error) {
    console.error('[Auth Middleware] Verification failed:', error.message);
    return res.status(401).json({
      success: false,
      error: 'Ungültiges oder abgelaufenes Token. Zugriff verweigert.'
    });
  }
}
