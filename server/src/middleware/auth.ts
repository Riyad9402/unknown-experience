import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '../firebase';

/**
 * Verifies Firebase Auth ID token for protected admin routes.
 * In local dev without Firebase credentials, accepts the configured ADMIN_API_KEY
 * via Bearer token so you can test the full Admin Console immediately.
 */
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing Authorization Bearer token' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  const auth = getAuth();

  if (auth) {
    try {
      const decoded = await auth.verifyIdToken(token);
      (req as Request & { user?: unknown }).user = decoded;
      next();
      return;
    } catch {
      res.status(401).json({ error: 'Invalid or expired Firebase ID token' });
      return;
    }
  }

  const devKey = process.env.ADMIN_API_KEY || 'unknown-dev-admin';
  if (token === devKey) {
    next();
    return;
  }

  res.status(403).json({ error: 'Invalid admin credentials' });
}
