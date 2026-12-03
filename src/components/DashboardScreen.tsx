import { ArrowRight, Check, Pencil, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { StatusFilter, Task } from '../types/task';
import {
  formatDueDate,
  formatTodayHeading,
  getDueRelativeLabel,
  isTaskOverdue,
} from '../utils/dateUtils';
import { TaskFlowLogo } from './TaskFlowLogo';

interface DashboardScreenProps {
  tasks: Task[];
  onAddNewTask: () => void;
  onEditTask: (task: Task) => void;
  onToggleTaskStatus: (id: string) => void;
  onNavigateToTasks: (presetFilter?: StatusFilter) => void;
}

function getPriorityColorClass(priority: Task['priority']): string {
  switch (priority) {
    case 'High':
      return 'text-red-700 font-medium';
    case 'Medium':
      return 'text-amber-700 font-medium';
    case 'Low':
      return 'text-slate-600';
  }
}

export function DashboardScreen({
  tasks,
  onAddNewTask,
  onEditTask,
  onToggleTaskStatus,
  onNavigateToTasks,
}: DashboardScreenProps) {
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const pending = total - completed;
    const overdue = tasks.filter((t) => isTaskOverdue(t)).length;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
    const highPriorityPending = tasks.filter(
      (t) => t.status === 'Pending' && t.priority === 'High'
    ).length;

    return {
      total,
      completed,
      pending,
      overdue,
      completionRate,
      highPriorityPending,
    };
  }, [tasks]);

  const upcomingDeadlines = useMemo(() => {
    return tasks
      .filter((t) => t.status === 'Pending')
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  const recentlyAddedTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);
  }, [tasks]);

  const todayLabel = useMemo(() => formatTodayHeading(), []);

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <section className="border-b border-slate-200 pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3 lg:hidden">
            <TaskFlowLogo size="sm" />
          </div>
          <p className="text-sm text-slate-500">{todayLabel}</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Welcome to TaskFlow!
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            {stats.total === 0
              ? 'Organize your coursework, track assignment deadlines, and keep every week on schedule.'
              : stats.overdue > 0
                ? `You have ${stats.pending} pending ${stats.pending === 1 ? 'task' : 'tasks'} and ${stats.overdue} overdue ${stats.overdue === 1 ? 'deadline' : 'deadlines'} requiring attention.`
                : stats.pending === 0
                  ? 'All tasks are complete. Add upcoming assignments or study goals whenever you are ready.'
                  : `You have ${stats.pending} pending ${stats.pending === 1 ? 'task' : 'tasks'} ahead and zero overdue deadlines.`}
          </p>
        </div>
      </section>

      {/* 4-Column Statistics Grid */}
      <section aria-label="Task statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigateToTasks('All')}
            className="group text-left rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <p className="text-sm font-medium text-slate-600">Total Tasks</p>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {stats.total}
            </p>
            <p className="mt-2 text-xs text-slate-500 group-hover:text-blue-700 transition-colors">
              View all tasks
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToTasks('Completed')}
            className="group text-left rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <p className="text-sm font-medium text-slate-600">Completed Tasks</p>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-emerald-700 tabular-nums">
              {stats.completed}
            </p>
            <p className="mt-2 text-xs text-slate-500 group-hover:text-blue-700 transition-colors">
              {stats.completionRate}% of total finished
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToTasks('Pending')}
            className="group text-left rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <p className="text-sm font-medium text-slate-600">Pending Tasks</p>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {stats.pending}
            </p>
            <p className="mt-2 text-xs text-slate-500 group-hover:text-blue-700 transition-colors">
              {stats.highPriorityPending} high priority open
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToTasks('Pending')}
            className="group text-left rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <p className="text-sm font-medium text-slate-600">Overdue Tasks</p>
            <p
              className={`mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums ${
                stats.overdue > 0 ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {stats.overdue}
            </p>
            <p className="mt-2 text-xs text-slate-500 group-hover:text-blue-700 transition-colors">
              {stats.overdue > 0 ? 'Past due date' : 'All deadlines on track'}
            </p>
          </button>
        </div>
      </section>

      {/* Task Completion Progress Indicator */}
      <section
        aria-label="Task completion progress"
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Task Completion Progress
            </h2>
            <p className="text-sm text-slate-600">
              Track how much of your current workload is finished.
            </p>
          </div>
          <div className="flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-slate-900">
              {stats.completionRate}%
            </span>
            <span className="text-xs text-slate-500">
              ({stats.completed} of {stats.total} completed)
            </span>
          </div>
        </div>

        <div
          className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={stats.completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion percentage"
        >
          <div
            className="h-full w-full origin-left rounded-full bg-blue-700 transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${stats.completionRate / 100})` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 tabular-nums">
          <span>{stats.completed} Completed</span>
          <span aria-hidden="true">·</span>
          <span>{stats.pending} Pending</span>
          <span aria-hidden="true">·</span>
          <span className={stats.overdue > 0 ? 'text-red-700 font-medium' : ''}>
            {stats.overdue} Overdue
          </span>
        </div>
      </section>

      {/* Two-Column Balanced Grid: Upcoming Deadlines & Recently Added Tasks */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Upcoming Deadlines */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming Deadlines
              </h2>
              <p className="text-xs text-slate-500">
                Pending tasks ordered by earliest due date
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToTasks('Pending')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View pending</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-900">
                No pending deadlines
              </p>
              <p className="mt-1 text-xs text-slate-500 max-w-xs">
                All current tasks are completed or you haven’t added any deadlines yet.
              </p>
              <button
                type="button"
                onClick={onAddNewTask}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add New Task</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 flex-1">
              {upcomingDeadlines.map((task) => {
                const overdue = isTaskOverdue(task);
                const relativeDue = getDueRelativeLabel(task.dueDate, task.status);

                return (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-3 px-6 py-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleTaskStatus(task.id)}
                        aria-label={`Mark "${task.title}" as completed`}
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 bg-white text-transparent hover:border-blue-700 transition-colors cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {task.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span>{task.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className={getPriorityColorClass(task.priority)}>
                            {task.priority} priority
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-mono tabular-nums ${
                              overdue ? 'text-red-700 font-medium' : 'text-slate-600'
                            }`}
                          >
                            {relativeDue} ({formatDueDate(task.dueDate)})
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit "${task.title}"`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Recently Added Tasks */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recently Added Tasks
              </h2>
              <p className="text-xs text-slate-500">
                Latest tasks saved to your workspace
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToTasks('All')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentlyAddedTasks.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-900">
                No tasks recorded yet
              </p>
              <p className="mt-1 text-xs text-slate-500 max-w-xs">
                Create your first assignment, exam study goal, or daily task to get started.
              </p>
              <button
                type="button"
                onClick={onAddNewTask}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Create First Task</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 flex-1">
              {recentlyAddedTasks.map((task) => {
                const isCompleted = task.status === 'Completed';

                return (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-3 px-6 py-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleTaskStatus(task.id)}
                        aria-label={
                          isCompleted
                            ? `Mark "${task.title}" as pending`
                            : `Mark "${task.title}" as completed`
                        }
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                          isCompleted
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-slate-300 bg-white text-transparent hover:border-blue-700'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            isCompleted
                              ? 'text-slate-400 line-through'
                              : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span>{task.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            Due {formatDueDate(task.dueDate)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={getPriorityColorClass(task.priority)}>
                            {task.priority}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              isCompleted
                                ? 'text-emerald-700 font-medium'
                                : 'text-slate-600'
                            }
                          >
                            {task.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit "${task.title}"`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
