import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "./errorHandler";
import { globalRateLimiter } from "../config/redis";

export interface JwtPayload {
  userId: string;
  email: string;
}

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(
        "Authorization token required",
        401,
        "UNAUTHORIZED"
      );
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = decoded;

    // Apply global rate limiting per user
    const { success } = await globalRateLimiter.limit(decoded.userId);
    if (!success) {
      throw new AppError(
        "Too many requests, please slow down",
        429,
        "RATE_LIMIT_EXCEEDED"
      );
    }

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError("Invalid token", 401, "INVALID_TOKEN"));
      return;
    }
    if (error instanceof jwt.TokenExpiredError) {
      next(new AppError("Token expired", 401, "TOKEN_EXPIRED"));
      return;
    }
    next(error);
  }
};
