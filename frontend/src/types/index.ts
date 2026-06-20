export interface User {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  userId: string;
  taskCount: number;
  completedTaskCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string | null;
  estimatedMinutes: number | null;
  projectId: string;
  userId: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  aiPriorityScore?: number;
}

export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  latestInsight?: string;
}

export interface AIPrioritizedTask {
  taskId: string;
  title: string;
  projectName: string;
  priorityScore: number;
  reason: string;
  originalPriority: string;
  dueDate: string | null;
}

export interface AIScheduleBlock {
  taskId: string;
  title: string;
  projectName: string;
  startTime: string;
  endTime: string;
  estimatedMinutes: number;
}

export interface AIRecommendation {
  prioritizedTasks: AIPrioritizedTask[];
  dailySchedule: AIScheduleBlock[];
  insight: string;
  cached: boolean;
  cachedAt?: string;
  remainingRequests: number;
}

export type ProjectFormData = {
  name: string;
  description: string;
  color: string;
};

export type TaskFormData = {
  title: string;
  description: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimatedMinutes: number | null;
  status: 'pending' | 'in_progress' | 'completed';
};
