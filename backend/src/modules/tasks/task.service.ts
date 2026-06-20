import { prisma } from "../../config/db";
import { AppError } from "../../middleware/errorHandler";
import { redis, cacheKeys } from "../../config/redis";
import type {
  CreateTaskInput,
  UpdateTaskInput,
  CompleteTaskInput,
  TaskQueryInput,
} from "./task.validators";
import { Status } from "@prisma/client";

const invalidateAICache = async (userId: string) => {
  await redis.del(cacheKeys.aiRecommendations(userId));
};

export const getProjectTasks = async (
  projectId: string,
  userId: string,
  query: TaskQueryInput
) => {
  // Verify project ownership
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
  });

  if (!project) {
    throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
  }

  const tasks = await prisma.task.findMany({
    where: {
      projectId,
      userId,
      ...(query.status && { status: query.status as Status }),
    },
    orderBy: [{ aiPriorityScore: "desc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });

  return tasks;
};

export const getTaskById = async (taskId: string, userId: string) => {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    include: { project: { select: { id: true, name: true } } },
  });

  if (!task) {
    throw new AppError("Task not found", 404, "TASK_NOT_FOUND");
  }

  return task;
};

export const createTask = async (
  projectId: string,
  userId: string,
  input: CreateTaskInput
) => {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
  });

  if (!project) {
    throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
  }

  const task = await prisma.task.create({
    data: {
      ...input,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      projectId,
      userId,
    },
  });

  await invalidateAICache(userId);

  return task;
};

export const updateTask = async (
  taskId: string,
  userId: string,
  input: UpdateTaskInput
) => {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
  });

  if (!task) {
    throw new AppError("Task not found", 404, "TASK_NOT_FOUND");
  }

  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...input,
      dueDate: input.dueDate !== undefined
        ? input.dueDate ? new Date(input.dueDate) : null
        : undefined,
    },
  });

  await invalidateAICache(userId);

  return updatedTask;
};

export const deleteTask = async (taskId: string, userId: string) => {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
  });

  if (!task) {
    throw new AppError("Task not found", 404, "TASK_NOT_FOUND");
  }

  await prisma.task.delete({ where: { id: taskId } });
  await invalidateAICache(userId);
};

export const toggleTaskComplete = async (
  taskId: string,
  userId: string,
  input: CompleteTaskInput
) => {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
  });

  if (!task) {
    throw new AppError("Task not found", 404, "TASK_NOT_FOUND");
  }

  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: {
      status: input.completed ? "COMPLETED" : "PENDING",
    },
  });

  await invalidateAICache(userId);

  return updatedTask;
};
