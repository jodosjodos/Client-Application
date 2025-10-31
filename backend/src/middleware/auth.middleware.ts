import { Request, Response, NextFunction } from 'express';
import authService from '../modules/auth/auth.service';

// Extend Express Request interface to include user property
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        role: string;
        deviceId?: string;
      };
    }
  }
}

/**
 * Authentication middleware
 * Verifies JWT token and adds user to request object
 */
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Extract token
    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Authentication token missing' });
    }

    // Verify token
    const decoded = authService.validateToken(token);

    // Add user to request object
    req.user = decoded;

    next();
  } catch (error) {

    console.log('====================================');
    console.log(error);
    console.log('====================================');
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

/**
 * Role-based authorization middleware
 * @param roles Allowed roles
 */
export const authorize = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Access denied' });
      }

      next();
    } catch (error) {
      return res.status(500).json({ message: 'Authorization error' });
    }
  };
};

/**
 * Device verification middleware
 * Ensures the request is coming from an approved device
 */
export const verifyDevice = (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // If no deviceId in token, skip device verification
    if (!req.user.deviceId) {
      return next();
    }

    // Device ID should be included in request headers for verification
    const requestDeviceId = req.headers['x-device-id'] as string;
    if (!requestDeviceId) {
      return res.status(400).json({ message: 'Device ID required' });
    }

    // Verify that the device ID in the token matches the one in the request
    if (req.user.deviceId !== requestDeviceId) {
      return res.status(403).json({ message: 'Device mismatch' });
    }

    next();
  } catch (error) {
    return res.status(500).json({ message: 'Device verification error' });
  }
};