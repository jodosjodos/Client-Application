import rateLimit from "express-rate-limit";
import { Request, Response } from "express";

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      error: "Too Many Requests",
      message:
        "Too many requests from this IP, please try again after 15 minutes.",
      retryAfter: req.rateLimit?.resetTime,
    });
  },
});

// Strict rate limiter for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login requests per windowMs
  skipSuccessfulRequests: true, // Don't count successful requests
  message: "Too many login attempts, please try again later.",
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      error: "Too Many Login Attempts",
      message:
        "Account temporarily locked due to multiple failed login attempts. Try again after 15 minutes.",
      retryAfter: req.rateLimit?.resetTime,
    });
  },
});

// Rate limiter for credit/financial operations
export const financialLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Limit each IP to 20 financial transactions per hour
  message: "Too many financial transactions, please try again later.",
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      error: "Transaction Limit Exceeded",
      message:
        "You have exceeded the hourly transaction limit. Please try again later.",
      retryAfter: req.rateLimit?.resetTime,
    });
  },
});

// Strict limiter for password reset or sensitive operations
export const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Only 3 attempts per hour
  message: "Too many attempts for this operation.",
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      error: "Rate Limit Exceeded",
      message:
        "Too many attempts for this sensitive operation. Please try again after 1 hour.",
      retryAfter: req.rateLimit?.resetTime,
    });
  },
});
