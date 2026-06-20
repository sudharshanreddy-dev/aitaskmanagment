import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import * as taskController from "./task.controller";
import {
  createTaskSchema,
  updateTaskSchema,
  completeTaskSchema,
  taskQuerySchema,
} from "./task.validators";

// Standalone task routes (for /tasks/:id operations)
export const taskRoutes = Router({ mergeParams: true });

taskRoutes.use(authenticate);

// Nested under /projects/:projectId/tasks
taskRoutes.get(
  "/",
  validate(taskQuerySchema, "query"),
  taskController.getProjectTasks
);
taskRoutes.post(
  "/",
  validate(createTaskSchema),
  taskController.createTask
);

// Standalone task routes registered separately in index.ts
export const standaloneTaskRoutes = Router();
standaloneTaskRoutes.use(authenticate);

standaloneTaskRoutes.get("/:id", taskController.getTask);
standaloneTaskRoutes.put(
  "/:id",
  validate(updateTaskSchema),
  taskController.updateTask
);
standaloneTaskRoutes.delete("/:id", taskController.deleteTask);
standaloneTaskRoutes.patch(
  "/:id/complete",
  validate(completeTaskSchema),
  taskController.completeTask
);
