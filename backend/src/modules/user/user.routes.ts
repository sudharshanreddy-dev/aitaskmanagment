import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import * as userController from "./user.controller";
import {
  updateProfileSchema,
  changePasswordSchema,
} from "./user.validators";

export const userRoutes = Router();

userRoutes.use(authenticate);

userRoutes.put(
  "/",
  validate(updateProfileSchema),
  userController.updateProfile
);

userRoutes.put(
  "/password",
  validate(changePasswordSchema),
  userController.changePassword
);
