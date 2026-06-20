import axios from 'axios';
import toast from 'react-hot-toast';
import { config } from './config';
import type {
  User,
  Project,
  Task,
  DashboardStats,
  AIRecommendation,
  AIPrioritizedTask,
  AIScheduleBlock,
} from '@/types';

const api = axios.create({
  baseURL: config.API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401 and network errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.hash.includes('/login')) {
        toast.error('Session expired. Please log in again.');
        window.location.hash = '#/login';
      }
    }
    if (!error.response) {
      toast.error('Network error. Please check your connection.');
    }
    return Promise.reject(error);
  }
);

// Helper to normalize status from backend (PENDING -> pending)
const normalizeStatus = (status: string): Task['status'] => {
  const map: Record<string, Task['status']> = {
    'PENDING': 'pending',
    'IN_PROGRESS': 'in_progress',
    'COMPLETED': 'completed',
  };
  return map[status] || 'pending';
};

// Helper to normalize priority from backend (HIGH -> high)
const normalizePriority = (priority: string): Task['priority'] => {
  const map: Record<string, Task['priority']> = {
    'LOW': 'low',
    'MEDIUM': 'medium',
    'HIGH': 'high',
    'URGENT': 'urgent',
  };
  return map[priority] || 'medium';
};

// Helper to denormalize status for backend (pending -> PENDING)
const denormalizeStatus = (status: string): string => {
  return status.toUpperCase();
};

// Helper to denormalize priority for backend (high -> HIGH)
const denormalizePriority = (priority: string): string => {
  return priority.toUpperCase();
};

// Transform backend task to frontend format
const transformTask = (task: any): Task => ({
  id: task.id,
  title: task.title,
  description: task.description || '',
  status: normalizeStatus(task.status),
  priority: normalizePriority(task.priority),
  dueDate: task.dueDate,
  estimatedMinutes: task.estimatedMinutes,
  projectId: task.projectId,
  userId: task.userId,
  completedAt: task.completedAt,
  createdAt: task.createdAt,
  updatedAt: task.updatedAt,
  aiPriorityScore: task.aiPriorityScore,
});

// Transform backend project to frontend format
const transformProject = (project: any): Project => ({
  id: project.id,
  name: project.name,
  description: project.description || '',
  color: project.color,
  userId: project.userId,
  taskCount: project.taskCount || project._count?.tasks || 0,
  completedTaskCount: project.completedCount || 0,
  createdAt: project.createdAt,
  updatedAt: project.updatedAt,
});

// Production API implementation
export const productionApi = {
  // Auth
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const response = await api.post('/api/auth/login', { email, password });
    return {
      token: response.data.token,
      user: response.data.user,
    };
  },

  async register(fullName: string, email: string, password: string): Promise<{ token: string; user: User }> {
    const response = await api.post('/api/auth/register', { email, password, fullName });
    return {
      token: response.data.token,
      user: response.data.user,
    };
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await api.post('/api/auth/forgot-password', { email });
    return response.data;
  },

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const response = await api.post('/api/auth/reset-password', { token, newPassword: password });
    return response.data;
  },

  async getMe(): Promise<User> {
    const response = await api.get('/api/auth/me');
    return response.data.user;
  },

  async updateProfile(data: { fullName: string; email: string }): Promise<User> {
    const response = await api.put('/api/profile', data);
    return response.data.user;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const response = await api.put('/api/profile/password', { currentPassword, newPassword });
    return response.data;
  },

  // Dashboard
  async getDashboard(): Promise<DashboardStats> {
    const response = await api.get('/api/dashboard');
    return {
      totalProjects: response.data.totalProjects,
      totalTasks: response.data.totalTasks,
      completedTasks: response.data.completedTasks,
      overdueTasks: response.data.overdueTasks,
      latestInsight: response.data.latestInsight,
    };
  },

  // Projects
  async getProjects(): Promise<Project[]> {
    const response = await api.get('/api/projects');
    return response.data.projects.map(transformProject);
  },

  async getProject(id: string): Promise<Project & { tasks: Task[] }> {
    const response = await api.get(`/api/projects/${id}`);
    const project = response.data.project;
    return {
      ...transformProject(project),
      taskCount: project._count?.tasks || project.tasks?.length || 0,
      tasks: (project.tasks || []).map(transformTask),
    };
  },

  async createProject(data: { name: string; description: string; color: string }): Promise<Project> {
    const response = await api.post('/api/projects', data);
    return transformProject(response.data.project);
  },

  async updateProject(id: string, data: { name: string; description: string; color: string }): Promise<Project> {
    const response = await api.put(`/api/projects/${id}`, data);
    return transformProject(response.data.project);
  },

  async deleteProject(id: string): Promise<void> {
    await api.delete(`/api/projects/${id}`);
  },

  // Tasks
  async getTasks(projectId: string, status?: string): Promise<Task[]> {
    const params = status && status !== 'all' ? { status: denormalizeStatus(status) } : {};
    const response = await api.get(`/api/projects/${projectId}/tasks`, { params });
    return response.data.tasks.map(transformTask);
  },

  async createTask(projectId: string, data: Partial<Task>): Promise<Task> {
    const payload = {
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
      priority: data.priority ? denormalizePriority(data.priority) : 'MEDIUM',
      estimatedMinutes: data.estimatedMinutes,
    };
    const response = await api.post(`/api/projects/${projectId}/tasks`, payload);
    return transformTask(response.data.task);
  },

  async updateTask(taskId: string, data: Partial<Task>): Promise<Task> {
    const payload: any = {};
    if (data.title !== undefined) payload.title = data.title;
    if (data.description !== undefined) payload.description = data.description;
    if (data.dueDate !== undefined) payload.dueDate = data.dueDate;
    if (data.priority !== undefined) payload.priority = denormalizePriority(data.priority);
    if (data.status !== undefined) payload.status = denormalizeStatus(data.status);
    if (data.estimatedMinutes !== undefined) payload.estimatedMinutes = data.estimatedMinutes;
    
    const response = await api.put(`/api/tasks/${taskId}`, payload);
    return transformTask(response.data.task);
  },

  async deleteTask(taskId: string): Promise<void> {
    await api.delete(`/api/tasks/${taskId}`);
  },

  async toggleTaskStatus(taskId: string): Promise<Task> {
    // First get the current task to determine current status
    const getResponse = await api.get(`/api/tasks/${taskId}`);
    const currentTask = getResponse.data;
    const currentStatus = currentTask.status;
    const isCompleted = currentStatus === 'COMPLETED';
    
    const response = await api.patch(`/api/tasks/${taskId}/complete`, {
      completed: !isCompleted,
    });
    
    // The response might be minimal, so merge with original task data
    const updatedTask = response.data.task || response.data;
    return transformTask({
      ...currentTask,
      ...updatedTask,
      status: updatedTask.status || (isCompleted ? 'PENDING' : 'COMPLETED'),
    });
  },

  // AI Recommendations
  async getRecommendations(projectId?: string): Promise<AIRecommendation> {
    const params = projectId ? { projectId } : {};
    const response = await api.post('/api/ai/recommendations', {}, { params });
    
    const { priorityList, schedule, insight, cached, rateLimitRemaining } = response.data;

    // For priorityList, we need to fetch task details if not included
    // The backend returns minimal data, so we'll fetch tasks if needed
    const taskMap = new Map<string, { title: string; projectName: string; priority: string; dueDate: string | null }>();
    
    // If priorityList doesn't have titles, we need to fetch them
    // Try to get tasks from all projects first
    try {
      const projectsResponse = await api.get('/api/projects');
      const projects = projectsResponse.data.projects || [];
      
      for (const project of projects) {
        const projectDetail = await api.get(`/api/projects/${project.id}`);
        const tasks = projectDetail.data.project?.tasks || [];
        for (const task of tasks) {
          taskMap.set(task.id, {
            title: task.title,
            projectName: project.name,
            priority: normalizePriority(task.priority),
            dueDate: task.dueDate,
          });
        }
      }
    } catch (e) {
      console.warn('Could not fetch task details for AI recommendations');
    }

    // Transform priorityList to our format
    const prioritizedTasks: AIPrioritizedTask[] = (priorityList || []).map((item: any) => {
      const taskInfo = taskMap.get(item.taskId);
      return {
        taskId: item.taskId,
        title: item.title || taskInfo?.title || 'Task',
        projectName: item.projectName || taskInfo?.projectName || 'Project',
        priorityScore: item.priorityScore || 0,
        reason: item.reason || '',
        originalPriority: item.originalPriority || taskInfo?.priority || 'medium',
        dueDate: item.dueDate || taskInfo?.dueDate || null,
      };
    });

    // Transform schedule to our format
    const dailySchedule: AIScheduleBlock[] = (schedule || []).map((item: any) => {
      const taskInfo = taskMap.get(item.taskId);
      return {
        taskId: item.taskId,
        title: item.title || taskInfo?.title || 'Task',
        projectName: item.projectName || taskInfo?.projectName || 'Project',
        startTime: item.suggestedStart,
        endTime: item.suggestedEnd,
        estimatedMinutes: item.estimatedMinutes || 60,
      };
    });

    return {
      prioritizedTasks,
      dailySchedule,
      insight: insight || 'No insights available.',
      cached: cached || false,
      remainingRequests: rateLimitRemaining ?? 10,
    };
  },
};
