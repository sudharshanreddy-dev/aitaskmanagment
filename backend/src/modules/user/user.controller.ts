import { Request, Response, NextFunction } from "express";
import * as userService from "./user.service";
import type {
  UpdateProfileInput,
  ChangePasswordInput,
} from "./user.validators";

export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await userService.updateProfile(
      req.user!.userId,
      req.body as UpdateProfileInput
    );
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await userService.changePassword(
      req.user!.userId,
      req.body as ChangePasswordInput
    );
    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    next(error);
  }
};
