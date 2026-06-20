import { Request, Response, NextFunction } from "express";
import * as dashboardService from "./dashboard.service";

export const getStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await dashboardService.getDashboardStats(req.user!.userId);
    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};
