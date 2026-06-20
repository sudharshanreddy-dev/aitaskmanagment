import type {
  User,
  Project,
  Task,
  DashboardStats,
  AIRecommendation,
} from '@/types';

// Simulated delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// In-memory store
let currentUser: User = {
  id: '1',
  fullName: 'Alex Johnson',
  email: 'alex@example.com',
  createdAt: '2024-01-15T10:00:00Z',
};

let projects: Project[] = [
  {
    id: 'p1',
    name: 'Website Redesign',
    description: 'Redesign the company website with a modern look and feel',
    color: '#3B82F6',
    userId: '1',
    taskCount: 8,
    completedTaskCount: 3,
    createdAt: '2024-06-01T10:00:00Z',
    updatedAt: '2024-06-15T10:00:00Z',
  },
  {
    id: 'p2',
    name: 'Mobile App MVP',
    description: 'Build the first version of the mobile application',
    color: '#10B981',
    userId: '1',
    taskCount: 12,
    completedTaskCount: 5,
    createdAt: '2024-05-20T10:00:00Z',
    updatedAt: '2024-06-10T10:00:00Z',
  },
  {
    id: 'p3',
    name: 'Marketing Campaign',
    description: 'Q3 marketing campaign planning and execution',
    color: '#F59E0B',
    userId: '1',
    taskCount: 6,
    completedTaskCount: 2,
    createdAt: '2024-06-05T10:00:00Z',
    updatedAt: '2024-06-12T10:00:00Z',
  },
];

let tasks: Task[] = [
  {
    id: 't1',
    title: 'Design homepage mockup',
    description: 'Create high-fidelity mockup for the new homepage',
    status: 'in_progress',
    priority: 'high',
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    estimatedMinutes: 120,
    projectId: 'p1',
    userId: '1',
    completedAt: null,
    createdAt: '2024-06-01T10:00:00Z',
    updatedAt: '2024-06-15T10:00:00Z',
    aiPriorityScore: 9.2,
  },
  {
    id: 't2',
    title: 'Set up CI/CD pipeline',
    description: 'Configure GitHub Actions for automated deployments',
    status: 'pending',
    priority: 'medium',
    dueDate: new Date(Date.now() + 5 * 86400000).toISOString(),
    estimatedMinutes: 90,
    projectId: 'p1',
    userId: '1',
    completedAt: null,
    createdAt: '2024-06-02T10:00:00Z',
    updatedAt: '2024-06-10T10:00:00Z',
    aiPriorityScore: 7.5,
  },
  {
    id: 't3',
    title: 'Write API documentation',
    description: 'Document all REST API endpoints',
    status: 'completed',
    priority: 'low',
    dueDate: new Date(Date.now() - 1 * 86400000).toISOString(),
    estimatedMinutes: 60,
    projectId: 'p1',
    userId: '1',
    completedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    createdAt: '2024-06-03T10:00:00Z',
    updatedAt: '2024-06-08T10:00:00Z',
    aiPriorityScore: 4.0,
  },
  {
    id: 't4',
    title: 'Implement user authentication',
    description: 'Build login and registration flows',
    status: 'completed',
    priority: 'urgent',
    dueDate: new Date(Date.now() - 3 * 86400000).toISOString(),
    estimatedMinutes: 180,
    projectId: 'p2',
    userId: '1',
    completedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    createdAt: '2024-05-20T10:00:00Z',
    updatedAt: '2024-06-01T10:00:00Z',
    aiPriorityScore: 9.8,
  },
  {
    id: 't5',
    title: 'Build onboarding screens',
    description: 'Design and implement 4 onboarding screens',
    status: 'in_progress',
    priority: 'high',
    dueDate: new Date(Date.now() + 1 * 86400000).toISOString(),
    estimatedMinutes: 150,
    projectId: 'p2',
    userId: '1',
    completedAt: null,
    createdAt: '2024-05-22T10:00:00Z',
    updatedAt: '2024-06-05T10:00:00Z',
    aiPriorityScore: 8.7,
  },
  {
    id: 't6',
    title: 'Set up push notifications',
    description: 'Integrate Firebase Cloud Messaging',
    status: 'pending',
    priority: 'medium',
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    estimatedMinutes: 120,
    projectId: 'p2',
    userId: '1',
    completedAt: null,
    createdAt: '2024-05-25T10:00:00Z',
    updatedAt: '2024-06-02T10:00:00Z',
    aiPriorityScore: 6.3,
  },
  {
    id: 't7',
    title: 'Create social media calendar',
    description: 'Plan content for the next 3 months',
    status: 'pending',
    priority: 'high',
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
    estimatedMinutes: 90,
    projectId: 'p3',
    userId: '1',
    completedAt: null,
    createdAt: '2024-06-05T10:00:00Z',
    updatedAt: '2024-06-10T10:00:00Z',
    aiPriorityScore: 7.8,
  },
  {
    id: 't8',
    title: 'Design email templates',
    description: 'Create responsive email templates for campaigns',
    status: 'pending',
    priority: 'medium',
    dueDate: new Date(Date.now() + 4 * 86400000).toISOString(),
    estimatedMinutes: 60,
    projectId: 'p3',
    userId: '1',
    completedAt: null,
    createdAt: '2024-06-06T10:00:00Z',
    updatedAt: '2024-06-09T10:00:00Z',
    aiPriorityScore: 5.5,
  },
];

let nextProjectId = 4;
let nextTaskId = 9;

function recalcProjectCounts(projectId: string) {
  const proj = projects.find((p) => p.id === projectId);
  if (proj) {
    const projectTasks = tasks.filter((t) => t.projectId === projectId);
    proj.taskCount = projectTasks.length;
    proj.completedTaskCount = projectTasks.filter(
      (t) => t.status === 'completed'
    ).length;
  }
}

// Mock API functions
export const mockApi = {
  // Auth
  async login(email: string, _password: string) {
    await delay(800);
    if (email === 'fail@test.com') throw new Error('Invalid credentials');
    const token = 'mock-jwt-token-' + Date.now();
    return { token, user: currentUser };
  },

  async register(fullName: string, email: string, _password: string) {
    await delay(800);
    currentUser = { ...currentUser, fullName, email };
    const token = 'mock-jwt-token-' + Date.now();
    return { token, user: currentUser };
  },

  async forgotPassword(_email: string) {
    await delay(800);
    return { message: 'If an account exists with this email, a reset link has been sent.' };
  },

  async resetPassword(_token: string, _password: string) {
    await delay(800);
    return { message: 'Password has been reset successfully.' };
  },

  async getMe() {
    await delay(400);
    return currentUser;
  },

  async updateProfile(data: { fullName: string; email: string }) {
    await delay(600);
    currentUser = { ...currentUser, ...data };
    return currentUser;
  },

  async changePassword(_currentPassword: string, _newPassword: string) {
    await delay(600);
    return { message: 'Password changed successfully.' };
  },

  // Dashboard
  async getDashboard(): Promise<DashboardStats> {
    await delay(600);
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
    const overdueTasks = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed'
    ).length;
    return {
      totalProjects: projects.length,
      totalTasks,
      completedTasks,
      overdueTasks,
      latestInsight: 'You have 2 high-priority tasks due this week. Consider focusing on the Website Redesign project first.',
    };
  },

  // Projects
  async getProjects(): Promise<Project[]> {
    await delay(500);
    return [...projects];
  },

  async getProject(id: string): Promise<Project & { tasks: Task[] }> {
    await delay(500);
    const project = projects.find((p) => p.id === id);
    if (!project) throw new Error('Project not found');
    const projectTasks = tasks
      .filter((t) => t.projectId === id)
      .sort((a, b) => (b.aiPriorityScore || 0) - (a.aiPriorityScore || 0));
    return { ...project, tasks: projectTasks };
  },

  async createProject(data: { name: string; description: string; color: string }): Promise<Project> {
    await delay(600);
    const newProject: Project = {
      id: 'p' + nextProjectId++,
      ...data,
      userId: '1',
      taskCount: 0,
      completedTaskCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    projects.push(newProject);
    return newProject;
  },

  async updateProject(id: string, data: { name: string; description: string; color: string }): Promise<Project> {
    await delay(600);
    const idx = projects.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Project not found');
    projects[idx] = { ...projects[idx], ...data, updatedAt: new Date().toISOString() };
    return projects[idx];
  },

  async deleteProject(id: string): Promise<void> {
    await delay(600);
    projects = projects.filter((p) => p.id !== id);
    tasks = tasks.filter((t) => t.projectId !== id);
  },

  // Tasks
  async getTasks(projectId: string, status?: string): Promise<Task[]> {
    await delay(400);
    let filtered = tasks.filter((t) => t.projectId === projectId);
    if (status && status !== 'all') {
      filtered = filtered.filter((t) => t.status === status);
    }
    return filtered.sort((a, b) => (b.aiPriorityScore || 0) - (a.aiPriorityScore || 0));
  },

  async createTask(projectId: string, data: Partial<Task>): Promise<Task> {
    await delay(600);
    const newTask: Task = {
      id: 't' + nextTaskId++,
      title: data.title || '',
      description: data.description || '',
      status: data.status || 'pending',
      priority: data.priority || 'medium',
      dueDate: data.dueDate || null,
      estimatedMinutes: data.estimatedMinutes || null,
      projectId,
      userId: '1',
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      aiPriorityScore: Math.round((Math.random() * 5 + 5) * 10) / 10,
    };
    tasks.push(newTask);
    recalcProjectCounts(projectId);
    return newTask;
  },

  async updateTask(taskId: string, data: Partial<Task>): Promise<Task> {
    await delay(500);
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');
    tasks[idx] = {
      ...tasks[idx],
      ...data,
      updatedAt: new Date().toISOString(),
      completedAt: data.status === 'completed' ? new Date().toISOString() : tasks[idx].completedAt,
    };
    recalcProjectCounts(tasks[idx].projectId);
    return tasks[idx];
  },

  async deleteTask(taskId: string): Promise<void> {
    await delay(500);
    const task = tasks.find((t) => t.id === taskId);
    tasks = tasks.filter((t) => t.id !== taskId);
    if (task) recalcProjectCounts(task.projectId);
  },

  async toggleTaskStatus(taskId: string): Promise<Task> {
    await delay(300);
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');
    const current = tasks[idx];
    const newStatus = current.status === 'completed' ? 'pending' : 'completed';
    tasks[idx] = {
      ...current,
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date().toISOString() : null,
      updatedAt: new Date().toISOString(),
    };
    recalcProjectCounts(current.projectId);
    return tasks[idx];
  },

  // AI Recommendations
  async getRecommendations(_projectId?: string): Promise<AIRecommendation> {
    await delay(1500);
    const pendingTasks = tasks.filter((t) => t.status !== 'completed');
    const prioritized = pendingTasks
      .map((t) => ({
        taskId: t.id,
        title: t.title,
        projectName: projects.find((p) => p.id === t.projectId)?.name || 'Unknown',
        priorityScore: t.aiPriorityScore || Math.round(Math.random() * 10 * 10) / 10,
        reason: getAIReason(t),
        originalPriority: t.priority,
        dueDate: t.dueDate,
      }))
      .sort((a, b) => b.priorityScore - a.priorityScore);

    const now = new Date();
    const schedule = pendingTasks.slice(0, 4).map((t, i) => {
      const start = new Date(now);
      start.setHours(9 + i * 2, 0, 0, 0);
      const end = new Date(start);
      end.setMinutes(end.getMinutes() + (t.estimatedMinutes || 60));
      return {
        taskId: t.id,
        title: t.title,
        projectName: projects.find((p) => p.id === t.projectId)?.name || 'Unknown',
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        estimatedMinutes: t.estimatedMinutes || 60,
      };
    });

    return {
      prioritizedTasks: prioritized,
      dailySchedule: schedule,
      insight: 'Based on your task patterns, you are most productive in the morning. I\'ve scheduled high-priority tasks between 9 AM and 1 PM. Consider tackling the homepage mockup first as it has the highest impact.',
      cached: false,
      remainingRequests: 8,
    };
  },
};

function getAIReason(task: Task): string {
  const reasons: string[] = [];
  if (task.priority === 'urgent' || task.priority === 'high') {
    reasons.push('High priority task');
  }
  if (task.dueDate && new Date(task.dueDate) < new Date(Date.now() + 3 * 86400000)) {
    reasons.push('Due soon');
  }
  if (task.estimatedMinutes && task.estimatedMinutes > 100) {
    reasons.push('Requires significant time investment');
  }
  if (reasons.length === 0) {
    reasons.push('Good time to work on this based on your schedule');
  }
  return reasons.join('. ') + '.';
}
