import { Request, Response, NextFunction } from "express";
import * as projectService from "./project.service";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "./project.validators";

export const getProjects = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const projects = await projectService.getUserProjects(req.user!.userId);
    res.status(200).json({ projects });
  } catch (error) {
    next(error);
  }
};

export const getProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await projectService.getProjectById(
      req.params.id as string,
      req.user!.userId
    );
    res.status(200).json({ project });
  } catch (error) {
    next(error);
  }
};

export const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await projectService.createProject(
      req.user!.userId,
      req.body as CreateProjectInput
    );
    res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await projectService.updateProject(
      req.params.id as string,
      req.user!.userId,
      req.body as UpdateProjectInput
    );
    res.status(200).json({ project });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await projectService.deleteProject(req.params.id as string, req.user!.userId);
    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    next(error);
  }
};
