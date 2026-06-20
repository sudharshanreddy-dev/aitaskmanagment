import { Request, Response, NextFunction } from "express";
import { aiRateLimiter } from "../../config/redis";
import { AppError } from "../../middleware/errorHandler";
import * as aiService from "./ai.service";

export const getRecommendations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Strict rate limit for AI endpoint
    const { success, remaining } = await aiRateLimiter.limit(
      req.user!.userId
    );

    if (!success) {
      throw new AppError(
        "AI rate limit exceeded. Please wait before requesting again.",
        429,
        "AI_RATE_LIMIT_EXCEEDED"
      );
    }

    const { projectId } = req.query as { projectId?: string };

    const recommendations = await aiService.getAIRecommendations(
      req.user!.userId,
      projectId
    );

    res.status(200).json({
      ...recommendations,
      rateLimitRemaining: remaining,
    });
  } catch (error) {
    next(error);
  }
};
