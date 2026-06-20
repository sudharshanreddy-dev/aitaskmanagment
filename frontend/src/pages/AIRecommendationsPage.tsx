import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Lightbulb,
  Clock,
  AlertCircle,
  RefreshCw,
  ListOrdered,
  CalendarClock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { api } from '@/lib/api-service';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import type { AIRecommendation } from '@/types';

export default function AIRecommendationsPage() {
  const [data, setData] = useState<AIRecommendation | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'priority' | 'schedule'>('priority');

  const generate = async () => {
    setLoading(true);
    try {
      const result = await api.getRecommendations();
      setData(result);
      if (!result.cached) {
        toast.success('Fresh recommendations generated!');
      }
    } catch {
      toast.error('Failed to generate recommendations');
    } finally {
      setLoading(false);
    }
  };

  const PRIORITY_COLORS: Record<string, string> = {
    urgent: 'bg-red-100 text-red-700',
    high: 'bg-orange-100 text-orange-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-green-100 text-green-700',
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-purple-200">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">AI Assistant</h1>
            <p className="text-sm text-gray-500">
              Get smart prioritization and daily schedule suggestions
            </p>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <div className="mb-8">
        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
          <Button
            onClick={generate}
            isLoading={loading}
            icon={
              <motion.div
                animate={loading ? { rotate: 360 } : {}}
                transition={loading ? { duration: 1, repeat: Infinity, ease: 'linear' } : {}}
              >
                {data ? <RefreshCw size={18} /> : <Sparkles size={18} />}
              </motion.div>
            }
            size="lg"
            className="w-full bg-gradient-to-r from-violet-600 to-purple-600 shadow-lg shadow-purple-200 hover:from-violet-700 hover:to-purple-700 sm:w-auto"
          >
            {loading
              ? 'Analyzing your tasks...'
              : data
              ? 'Regenerate Recommendations'
              : 'Generate Recommendations'}
          </Button>
        </motion.div>

        {data && (
          <div className="mt-3 flex items-center gap-4">
            {data.cached && data.cachedAt && (
              <span className="flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1 text-xs text-gray-500">
                <Clock size={12} />
                Cached • {format(new Date(data.cachedAt), 'h:mm a')}
              </span>
            )}
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <AlertCircle size={12} />
              {data.remainingRequests} requests remaining today
            </span>
          </div>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading && !data && (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full rounded-xl" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !data && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50">
            <Sparkles size={36} className="text-purple-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Ready to analyze</h3>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Click the button above to let AI analyze your tasks and generate smart recommendations.
          </p>
        </motion.div>
      )}

      {/* Results */}
      {data && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Insight */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-xl border border-purple-100 bg-gradient-to-r from-purple-50 to-violet-50 p-4"
          >
            <div className="flex items-start gap-3">
              <Lightbulb size={20} className="mt-0.5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-purple-900">AI Insight</p>
                <p className="mt-0.5 text-sm text-purple-700">{data.insight}</p>
              </div>
            </div>
          </motion.div>

          {/* Tabs */}
          <div className="mb-6 flex gap-1 rounded-xl bg-gray-100 p-1">
            <button
              onClick={() => setActiveTab('priority')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                activeTab === 'priority'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <ListOrdered size={16} />
              Priority List
            </button>
            <button
              onClick={() => setActiveTab('schedule')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                activeTab === 'schedule'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <CalendarClock size={16} />
              Daily Schedule
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'priority' ? (
              <motion.div
                key="priority"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-3"
              >
                {data.prioritizedTasks.map((task, i) => (
                  <motion.div
                    key={task.taskId}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-start gap-3">
                      {/* Score */}
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${
                          task.priorityScore >= 8
                            ? 'bg-gradient-to-br from-red-500 to-orange-500'
                            : task.priorityScore >= 6
                            ? 'bg-gradient-to-br from-yellow-500 to-amber-500'
                            : 'bg-gradient-to-br from-green-500 to-emerald-500'
                        }`}
                      >
                        {task.priorityScore.toFixed(1)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-gray-900">{task.title}</h4>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                              PRIORITY_COLORS[task.originalPriority]
                            }`}
                          >
                            {task.originalPriority}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-gray-500">{task.projectName}</p>
                        <p className="mt-1 text-sm text-gray-600">{task.reason}</p>
                        {task.dueDate && (
                          <p className="mt-1 text-xs text-gray-400">
                            Due {format(new Date(task.dueDate), 'MMM d, yyyy')}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="schedule"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
              >
                {/* Timeline */}
                <div className="relative pl-8">
                  <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-200 via-blue-200 to-green-200" />
                  {data.dailySchedule.map((block, i) => (
                    <motion.div
                      key={block.taskId}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="relative mb-6"
                    >
                      {/* Dot */}
                      <div className="absolute -left-5 top-4 flex h-4 w-4 items-center justify-center">
                        <div className="h-3 w-3 rounded-full bg-white border-2 border-blue-400 shadow-sm" />
                      </div>
                      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-blue-600">
                            {format(new Date(block.startTime), 'h:mm a')} –{' '}
                            {format(new Date(block.endTime), 'h:mm a')}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Clock size={12} />
                            {block.estimatedMinutes}m
                          </span>
                        </div>
                        <h4 className="mt-1 font-medium text-gray-900">{block.title}</h4>
                        <p className="text-xs text-gray-500">{block.projectName}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
}
