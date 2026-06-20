import { config } from './config';
import { mockApi } from './mock-data';
import { productionApi } from './production-api';
import type {
  User,
  Project,
  Task,
  DashboardStats,
  AIRecommendation,
} from '@/types';

// API Interface - both mock and production APIs implement this
interface ApiService {
  // Auth
  login(email: string, password: string): Promise<{ token: string; user: User }>;
  register(fullName: string, email: string, password: string): Promise<{ token: string; user: User }>;
  forgotPassword(email: string): Promise<{ message: string }>;
  resetPassword(token: string, password: string): Promise<{ message: string }>;
  getMe(): Promise<User>;
  updateProfile(data: { fullName: string; email: string }): Promise<User>;
  changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }>;

  // Dashboard
  getDashboard(): Promise<DashboardStats>;

  // Projects
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project & { tasks: Task[] }>;
  createProject(data: { name: string; description: string; color: string }): Promise<Project>;
  updateProject(id: string, data: { name: string; description: string; color: string }): Promise<Project>;
  deleteProject(id: string): Promise<void>;

  // Tasks
  getTasks(projectId: string, status?: string): Promise<Task[]>;
  createTask(projectId: string, data: Partial<Task>): Promise<Task>;
  updateTask(taskId: string, data: Partial<Task>): Promise<Task>;
  deleteTask(taskId: string): Promise<void>;
  toggleTaskStatus(taskId: string): Promise<Task>;

  // AI
  getRecommendations(projectId?: string): Promise<AIRecommendation>;
}

// Create the unified API service
const createApiService = (): ApiService => {
  if (config.USE_MOCK_API) {
    console.log('🔧 Using Mock API');
    return mockApi;
  } else {
    console.log('🚀 Using Production API:', config.API_BASE_URL);
    return productionApi;
  }
};

// Export the API service
export const api = createApiService();

// Export for direct access if needed
export { mockApi, productionApi };
