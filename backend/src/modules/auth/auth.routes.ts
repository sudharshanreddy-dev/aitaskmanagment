import { Router } from "express";
import { validate } from "../../middleware/validate";
import { authenticate } from "../../middleware/authenticate";
import * as authController from "./auth.controller";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./auth.validators";

export const authRoutes = Router();

authRoutes.post(
  "/register",
  validate(registerSchema),
  authController.register
);

authRoutes.post(
  "/login",
  validate(loginSchema),
  authController.login
);

authRoutes.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

authRoutes.post(
  "/reset-password",
  validate(resetPasswordSchema),
  authController.resetPassword
);

authRoutes.get(
  "/me",
  authenticate,
  authController.getMe
);
