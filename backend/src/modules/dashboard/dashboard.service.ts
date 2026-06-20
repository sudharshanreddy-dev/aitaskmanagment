import { prisma } from "../../config/db";

export const getDashboardStats = async (userId: string) => {
  const [
    totalProjects,
    totalTasks,
    completedTasks,
    overdueTasks,
    user,
  ] = await Promise.all([
    prisma.project.count({ where: { userId } }),
    prisma.task.count({ where: { userId } }),
    prisma.task.count({ where: { userId, status: "COMPLETED" } }),
    prisma.task.count({
      where: {
        userId,
        status: { not: "COMPLETED" },
        dueDate: { lt: new Date() },
      },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      select: { latestInsight: true },
    }),
  ]);

  return {
    totalProjects,
    totalTasks,
    completedTasks,
    overdueTasks,
    pendingTasks: totalTasks - completedTasks,
    completionRate:
      totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0,
    latestInsight: user?.latestInsight || null,
  };
};
