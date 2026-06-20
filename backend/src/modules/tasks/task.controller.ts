import { Request, Response, NextFunction } from "express";
import * as taskService from "./task.service";
import type {
  CreateTaskInput,
  UpdateTaskInput,
  CompleteTaskInput,
  TaskQueryInput,
} from "./task.validators";

export const getProjectTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const tasks = await taskService.getProjectTasks(
      req.params.projectId as string,
      req.user!.userId,
      req.query as TaskQueryInput
    );
    res.status(200).json({ tasks });
  } catch (error) {
    next(error);
  }
};

export const getTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await taskService.getTaskById(
      req.params.id as string,
      req.user!.userId
    );
    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await taskService.createTask(
      req.params.projectId as string,
      req.user!.userId,
      req.body as CreateTaskInput
    );
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await taskService.updateTask(
      req.params.id as string,
      req.user!.userId,
      req.body as UpdateTaskInput
    );
    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await taskService.deleteTask(req.params.id as string, req.user!.userId);
    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const completeTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await taskService.toggleTaskComplete(
      req.params.id as string,
      req.user!.userId,
      req.body as CompleteTaskInput
    );
    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
};
