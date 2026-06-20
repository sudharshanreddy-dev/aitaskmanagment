import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import * as aiController from "./ai.controller";

export const aiRoutes = Router();

aiRoutes.use(authenticate);

aiRoutes.post("/recommendations", aiController.getRecommendations);
