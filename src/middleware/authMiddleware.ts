import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser, UserRole } from '../models/User';

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

export interface JwtUserPayload {
  id: string;
  email: string;
  role: UserRole;
}

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }
  return secret;
};

/**
 * Verify JWT Bearer token from Authorization header and attach req.user
 */
export const verifyToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Access denied. Authorization Bearer token missing.',
    });
    return;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Access denied. Authentication token missing.',
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as JwtUserPayload;

    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid session. User no longer exists.',
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message:
        error instanceof jwt.TokenExpiredError
          ? 'Authentication token has expired.'
          : 'Invalid authentication token.',
    });
  }
};

/**
 * Role-Based Access Control middleware factory.
 * Blocks requests whose authenticated user role is not in allowedRoles with 403 Forbidden.
 */
export const authorizeRoles = (...allowedRoles: UserRole[]) => {
  const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase() as UserRole);

  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    const userRole = String(req.user.role || '').toUpperCase() as UserRole;
    if (!normalizedAllowed.includes(userRole)) {
      res.status(403).json({
        success: false,
        message: `Forbidden. Role '${userRole}' is not authorized to perform this action. Allowed roles: ${normalizedAllowed.join(', ')}.`,
      });
      return;
    }

    next();
  };
};

// Backwards-compatible aliases
export const protect = verifyToken;
export const adminOnly = authorizeRoles('ADMIN');
