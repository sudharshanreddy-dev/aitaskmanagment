import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FolderOpen,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Sparkles,
  Calendar,
  MoreVertical,
  Edit3,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api-service';
import { appEvents, EVENTS } from '@/lib/events';
import { AnimatedCounter } from '@/components/AnimatedCounter';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton, ProjectCardSkeleton } from '@/components/ui/Skeleton';
import type { DashboardStats, Project } from '@/types';

const PRESET_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [projectsLoading, setProjectsLoading] = useState(true);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [deleteProject, setDeleteProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', color: PRESET_COLORS[0] });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setStatsLoading(true);
    setProjectsLoading(true);
    try {
      const [s, p] = await Promise.all([api.getDashboard(), api.getProjects()]);
      setStats(s);
      setProjects(p);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setStatsLoading(false);
      setProjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setSaving(true);
    try {
      await api.createProject(formData);
      toast.success('Project created!');
      setShowCreateModal(false);
      setFormData({ name: '', description: '', color: PRESET_COLORS[0] });
      fetchData();
      appEvents.emit(EVENTS.PROJECTS_UPDATED); // Notify sidebar
    } catch {
      toast.error('Failed to create project');
    } finally {
      setSaving(false);
    }
  };

  const handleEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProject || !formData.name.trim()) return;
    setSaving(true);
    try {
      await api.updateProject(editProject.id, formData);
      toast.success('Project updated!');
      setEditProject(null);
      fetchData();
      appEvents.emit(EVENTS.PROJECTS_UPDATED); // Notify sidebar
    } catch {
      toast.error('Failed to update project');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!deleteProject) return;
    setDeleting(true);
    try {
      await api.deleteProject(deleteProject.id);
      toast.success('Project deleted');
      setDeleteProject(null);
      fetchData();
      appEvents.emit(EVENTS.PROJECTS_UPDATED); // Notify sidebar
    } catch {
      toast.error('Failed to delete project');
    } finally {
      setDeleting(false);
    }
  };

  const openEditModal = (project: Project) => {
    setFormData({ name: project.name, description: project.description, color: project.color });
    setEditProject(project);
    setOpenMenu(null);
  };

  const statCards = [
    { label: 'Total Projects', value: stats?.totalProjects || 0, icon: FolderOpen, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Tasks', value: stats?.totalTasks || 0, icon: Clock, color: 'from-indigo-500 to-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Completed', value: stats?.completedTasks || 0, icon: CheckCircle2, color: 'from-green-500 to-green-600', bg: 'bg-green-50' },
    { label: 'Overdue', value: stats?.overdueTasks || 0, icon: AlertTriangle, color: 'from-red-500 to-red-600', bg: 'bg-red-50' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Greeting */}
      <div className="mb-8">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-gray-900 sm:text-3xl"
        >
          {getGreeting()}, {user?.fullName?.split(' ')[0]} 👋
        </motion.h1>
        <p className="mt-1 text-sm text-gray-500">
          <Calendar size={14} className="mr-1 inline" />
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* AI Insight Banner */}
      {stats?.latestInsight && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-4"
        >
          <div className="flex items-start gap-3">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <Sparkles size={20} className="mt-0.5 text-blue-600" />
            </motion.div>
            <div>
              <p className="text-sm font-medium text-blue-900">AI Insight</p>
              <p className="mt-0.5 text-sm text-blue-700">{stats.latestInsight}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          : statCards.map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -2, boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}
                className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">{card.label}</span>
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.bg}`}>
                    <card.icon size={18} className={`bg-gradient-to-r ${card.color} bg-clip-text text-transparent`} style={{ color: card.color.includes('blue') ? '#3B82F6' : card.color.includes('green') ? '#10B981' : card.color.includes('red') ? '#EF4444' : '#6366F1' }} />
                  </div>
                </div>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  <AnimatedCounter value={card.value} />
                </p>
              </motion.div>
            ))}
      </div>

      {/* Projects Section */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Your Projects</h2>
        <Button
          icon={<Plus size={16} />}
          onClick={() => {
            setFormData({ name: '', description: '', color: PRESET_COLORS[0] });
            setShowCreateModal(true);
          }}
          size="sm"
        >
          New Project
        </Button>
      </div>

      {projectsLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Create your first project to start organizing your tasks."
          action={
            <Button
              icon={<Plus size={16} />}
              onClick={() => {
                setFormData({ name: '', description: '', color: PRESET_COLORS[0] });
                setShowCreateModal(true);
              }}
            >
              Create Project
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {projects.map((project, i) => {
            const progress = project.taskCount > 0 ? (project.completedTaskCount / project.taskCount) * 100 : 0;
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -2, boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}
                className="group relative cursor-pointer rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all"
                onClick={() => navigate(`/projects/${project.id}`)}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1 h-10 w-1.5 rounded-full" style={{ backgroundColor: project.color }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {project.name}
                      </h3>
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenu(openMenu === project.id ? null : project.id);
                          }}
                          className="rounded-lg p-1 text-gray-400 opacity-0 transition-opacity hover:bg-gray-100 hover:text-gray-600 group-hover:opacity-100"
                        >
                          <MoreVertical size={16} />
                        </button>
                        {openMenu === project.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="absolute right-0 top-8 z-20 w-36 rounded-xl border border-gray-100 bg-white py-1 shadow-lg"
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(project);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                              <Edit3 size={14} /> Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteProject(project);
                                setOpenMenu(null);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </motion.div>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">{project.description}</p>
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-gray-500">
                          {project.completedTaskCount}/{project.taskCount} tasks
                        </span>
                        <span className="font-medium text-gray-700">{Math.round(progress)}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-gray-400">
                      Created {format(new Date(project.createdAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Project"
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <Input
            label="Project Name"
            value={formData.name}
            onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g., Website Redesign"
            required
          />
          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
            placeholder="Brief project description..."
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Color</label>
            <div className="flex gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData((f) => ({ ...f, color }))}
                  className={`h-8 w-8 rounded-full transition-all ${
                    formData.color === color ? 'ring-2 ring-offset-2 ring-blue-500' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Create Project
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Project Modal */}
      <Modal
        isOpen={!!editProject}
        onClose={() => setEditProject(null)}
        title="Edit Project"
      >
        <form onSubmit={handleEditProject} className="space-y-4">
          <Input
            label="Project Name"
            value={formData.name}
            onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Color</label>
            <div className="flex gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData((f) => ({ ...f, color }))}
                  className={`h-8 w-8 rounded-full transition-all ${
                    formData.color === color ? 'ring-2 ring-offset-2 ring-blue-500' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setEditProject(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteProject}
        onClose={() => setDeleteProject(null)}
        title="Delete Project"
        size="sm"
      >
        <p className="text-sm text-gray-600">
          Are you sure you want to delete <strong>{deleteProject?.name}</strong>? This will also delete all tasks in this project. This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteProject(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteProject} isLoading={deleting}>
            Delete Project
          </Button>
        </div>
      </Modal>
    </motion.div>
  );
}
