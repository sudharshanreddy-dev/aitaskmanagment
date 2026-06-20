import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import * as projectController from "./project.controller";
import {
  createProjectSchema,
  updateProjectSchema,
} from "./project.validators";
import { taskRoutes } from "../tasks/task.routes";

export const projectRoutes = Router();

projectRoutes.use(authenticate);

projectRoutes.get("/", projectController.getProjects);
projectRoutes.post(
  "/",
  validate(createProjectSchema),
  projectController.createProject
);
projectRoutes.get("/:id", projectController.getProject);
projectRoutes.put(
  "/:id",
  validate(updateProjectSchema),
  projectController.updateProject
);
projectRoutes.delete("/:id", projectController.deleteProject);

// Nested task routes under projects
projectRoutes.use("/:projectId/tasks", taskRoutes);
