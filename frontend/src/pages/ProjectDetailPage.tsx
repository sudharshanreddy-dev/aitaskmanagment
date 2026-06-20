import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Plus,
  Check,
  MoreVertical,
  Edit3,
  Trash2,
  Clock,
  Calendar,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format, formatDistanceToNow } from 'date-fns';
import { api } from '@/lib/api-service';
import { appEvents, EVENTS } from '@/lib/events';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { TaskSkeleton, Skeleton } from '@/components/ui/Skeleton';
import type { Task, Project } from '@/types';

const PRIORITY_COLORS: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700',
  high: 'bg-orange-100 text-orange-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-green-100 text-green-700',
};

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  // Task modals
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTask, setDeleteTask] = useState<Task | null>(null);
  const [taskMenu, setTaskMenu] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium' as Task['priority'],
    estimatedMinutes: '',
    status: 'pending' as Task['status'],
  });

  const fetchProject = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.getProject(id);
      setProject(data);
      setTasks(data.tasks);
    } catch {
      toast.error('Failed to load project');
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const filteredTasks =
    activeTab === 'all' ? tasks : tasks.filter((t) => t.status === activeTab);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !taskForm.title.trim()) return;
    setSaving(true);
    try {
      await api.createTask(id, {
        title: taskForm.title,
        description: taskForm.description,
        dueDate: taskForm.dueDate || null,
        priority: taskForm.priority,
        estimatedMinutes: taskForm.estimatedMinutes ? parseInt(taskForm.estimatedMinutes) : null,
        status: taskForm.status,
      });
      toast.success('Task created!');
      setShowTaskModal(false);
      resetTaskForm();
      fetchProject();
      appEvents.emit(EVENTS.PROJECTS_UPDATED); // Update sidebar task counts
    } catch {
      toast.error('Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  const handleEditTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTask) return;
    setSaving(true);
    try {
      await api.updateTask(editTask.id, {
        title: taskForm.title,
        description: taskForm.description,
        dueDate: taskForm.dueDate || null,
        priority: taskForm.priority,
        estimatedMinutes: taskForm.estimatedMinutes ? parseInt(taskForm.estimatedMinutes) : null,
        status: taskForm.status,
      });
      toast.success('Task updated!');
      setEditTask(null);
      resetTaskForm();
      fetchProject();
      appEvents.emit(EVENTS.PROJECTS_UPDATED); // Update sidebar task counts
    } catch {
      toast.error('Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTask) return;
    setDeleting(true);
    try {
      await api.deleteTask(deleteTask.id);
      toast.success('Task deleted');
      setDeleteTask(null);
      fetchProject();
      appEvents.emit(EVENTS.PROJECTS_UPDATED); // Update sidebar task counts
    } catch {
      toast.error('Failed to delete task');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleTask = async (task: Task) => {
    try {
      const updated = await api.toggleTaskStatus(task.id);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toast.success(updated.status === 'completed' ? 'Task completed!' : 'Task reopened');
      appEvents.emit(EVENTS.PROJECTS_UPDATED); // Update sidebar task counts
    } catch {
      toast.error('Failed to update task');
    }
  };

  const resetTaskForm = () => {
    setTaskForm({
      title: '',
      description: '',
      dueDate: '',
      priority: 'medium',
      estimatedMinutes: '',
      status: 'pending',
    });
  };

  const openEditTaskModal = (task: Task) => {
    setTaskForm({
      title: task.title,
      description: task.description,
      dueDate: task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : '',
      priority: task.priority,
      estimatedMinutes: task.estimatedMinutes?.toString() || '',
      status: task.status,
    });
    setEditTask(task);
    setTaskMenu(null);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-6 w-48" />
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-24 rounded-lg" />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <TaskSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/')}
          className="rounded-xl bg-white p-2 shadow-sm border border-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </motion.button>
        <div className="flex items-center gap-2">
          <div
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: project?.color }}
          />
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            {project?.name}
          </h1>
        </div>
      </div>

      {project?.description && (
        <p className="mb-6 text-sm text-gray-500">{project.description}</p>
      )}

      {/* Filter Tabs + Add Task */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-gray-100 p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`relative whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                activeTab === tab.value
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {tab.value !== 'all' && (
                <span className="ml-1.5 text-xs text-gray-400">
                  {tasks.filter((t) => t.status === tab.value).length}
                </span>
              )}
            </button>
          ))}
        </div>
        <Button
          icon={<Plus size={16} />}
          onClick={() => {
            resetTaskForm();
            setShowTaskModal(true);
          }}
          size="sm"
        >
          Add Task
        </Button>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          title={activeTab === 'all' ? 'No tasks yet' : `No ${activeTab.replace('_', ' ')} tasks`}
          description={
            activeTab === 'all'
              ? 'Add your first task to get started.'
              : 'Tasks with this status will appear here.'
          }
          action={
            activeTab === 'all' ? (
              <Button icon={<Plus size={16} />} onClick={() => { resetTaskForm(); setShowTaskModal(true); }}>
                Add Task
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {filteredTasks.map((task, i) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.03 }}
                layout
                className={`group relative flex items-center gap-3 rounded-xl border bg-white p-4 shadow-sm transition-all hover:shadow-md ${
                  task.status === 'completed' ? 'border-gray-100 opacity-70' : 'border-gray-100'
                }`}
              >
                {/* Checkbox */}
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  onClick={() => handleToggleTask(task)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                    task.status === 'completed'
                      ? 'border-green-500 bg-green-500 text-white'
                      : 'border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {task.status === 'completed' && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    >
                      <Check size={12} />
                    </motion.div>
                  )}
                </motion.button>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium ${
                      task.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-900'
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {task.dueDate && (
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Calendar size={11} />
                        {new Date(task.dueDate) < new Date() && task.status !== 'completed' ? (
                          <span className="text-red-500">
                            Overdue ({formatDistanceToNow(new Date(task.dueDate), { addSuffix: false })} ago)
                          </span>
                        ) : (
                          formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })
                        )}
                      </span>
                    )}
                    {task.estimatedMinutes && (
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock size={11} />
                        {task.estimatedMinutes}m
                      </span>
                    )}
                  </div>
                </div>

                {/* Priority Badge */}
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}
                >
                  {task.priority}
                </span>

                {/* AI Score */}
                {task.aiPriorityScore && (
                  <span className="hidden shrink-0 rounded-lg bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-600 sm:inline">
                    {task.aiPriorityScore.toFixed(1)}
                  </span>
                )}

                {/* Menu */}
                <div className="relative">
                  <button
                    onClick={() => setTaskMenu(taskMenu === task.id ? null : task.id)}
                    className="rounded-lg p-1 text-gray-400 opacity-0 transition-opacity hover:bg-gray-100 hover:text-gray-600 group-hover:opacity-100"
                  >
                    <MoreVertical size={16} />
                  </button>
                  {taskMenu === task.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute right-0 top-8 z-20 w-36 rounded-xl border border-gray-100 bg-white py-1 shadow-lg"
                    >
                      <button
                        onClick={() => openEditTaskModal(task)}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <Edit3 size={14} /> Edit
                      </button>
                      <button
                        onClick={() => {
                          setDeleteTask(task);
                          setTaskMenu(null);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create Task Modal */}
      <Modal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        title="Add Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <Input
            label="Title"
            value={taskForm.title}
            onChange={(e) => setTaskForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="What needs to be done?"
            required
          />
          <Textarea
            label="Description"
            value={taskForm.description}
            onChange={(e) => setTaskForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Add details..."
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Due Date"
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm((f) => ({ ...f, dueDate: e.target.value }))}
            />
            <Select
              label="Priority"
              value={taskForm.priority}
              onChange={(e) =>
                setTaskForm((f) => ({ ...f, priority: e.target.value as Task['priority'] }))
              }
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'urgent', label: 'Urgent' },
              ]}
            />
          </div>
          <Input
            label="Estimated Minutes"
            type="number"
            value={taskForm.estimatedMinutes}
            onChange={(e) => setTaskForm((f) => ({ ...f, estimatedMinutes: e.target.value }))}
            placeholder="60"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowTaskModal(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Add Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Task Modal */}
      <Modal
        isOpen={!!editTask}
        onClose={() => setEditTask(null)}
        title="Edit Task"
      >
        <form onSubmit={handleEditTask} className="space-y-4">
          <Input
            label="Title"
            value={taskForm.title}
            onChange={(e) => setTaskForm((f) => ({ ...f, title: e.target.value }))}
            required
          />
          <Textarea
            label="Description"
            value={taskForm.description}
            onChange={(e) => setTaskForm((f) => ({ ...f, description: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Due Date"
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm((f) => ({ ...f, dueDate: e.target.value }))}
            />
            <Select
              label="Priority"
              value={taskForm.priority}
              onChange={(e) =>
                setTaskForm((f) => ({ ...f, priority: e.target.value as Task['priority'] }))
              }
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'urgent', label: 'Urgent' },
              ]}
            />
          </div>
          <Select
            label="Status"
            value={taskForm.status}
            onChange={(e) =>
              setTaskForm((f) => ({ ...f, status: e.target.value as Task['status'] }))
            }
            options={[
              { value: 'pending', label: 'Pending' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'completed', label: 'Completed' },
            ]}
          />
          <Input
            label="Estimated Minutes"
            type="number"
            value={taskForm.estimatedMinutes}
            onChange={(e) => setTaskForm((f) => ({ ...f, estimatedMinutes: e.target.value }))}
            placeholder="60"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setEditTask(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Task Confirmation */}
      <Modal
        isOpen={!!deleteTask}
        onClose={() => setDeleteTask(null)}
        title="Delete Task"
        size="sm"
      >
        <p className="text-sm text-gray-600">
          Are you sure you want to delete &quot;{deleteTask?.title}&quot;? This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteTask(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteTask} isLoading={deleting}>
            Delete Task
          </Button>
        </div>
      </Modal>
    </motion.div>
  );
}
