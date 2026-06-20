import { prisma } from "../../config/db";
import { AppError } from "../../middleware/errorHandler";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "./project.validators";

export const getUserProjects = async (userId: string) => {
  const projects = await prisma.project.findMany({
    where: { userId },
    include: {
      _count: {
        select: {
          tasks: true,
        },
      },
      tasks: {
        select: {
          status: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return projects.map((project) => ({
    id: project.id,
    name: project.name,
    description: project.description,
    color: project.color,
    taskCount: project._count.tasks,
    completedCount: project.tasks.filter((t) => t.status === "COMPLETED")
      .length,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  }));
};

export const getProjectById = async (projectId: string, userId: string) => {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
    include: {
      tasks: {
        orderBy: { createdAt: "desc" },
      },
      _count: {
        select: { tasks: true },
      },
    },
  });

  if (!project) {
    throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
  }

  return project;
};

export const createProject = async (
  userId: string,
  input: CreateProjectInput
) => {
  const project = await prisma.project.create({
    data: {
      ...input,
      userId,
    },
  });

  return project;
};

export const updateProject = async (
  projectId: string,
  userId: string,
  input: UpdateProjectInput
) => {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
  });

  if (!project) {
    throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
  }

  return prisma.project.update({
    where: { id: projectId },
    data: input,
  });
};

export const deleteProject = async (projectId: string, userId: string) => {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
  });

  if (!project) {
    throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
  }

  await prisma.project.delete({ where: { id: projectId } });
};
