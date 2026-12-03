import {
  ArrowUpDown,
  Check,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DueDateSort,
  PriorityFilter,
  StatusFilter,
  Task,
} from '../types/task';
import {
  formatDueDate,
  getDueRelativeLabel,
  isTaskOverdue,
} from '../utils/dateUtils';

interface MyTasksScreenProps {
  tasks: Task[];
  statusFilter: StatusFilter;
  onStatusFilterChange: (filter: StatusFilter) => void;
  categoryFilter: string;
  onCategoryFilterChange: (category: string) => void;
  onAddNewTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onToggleTaskStatus: (id: string) => void;
  onClearCompleted: () => void;
}

const STATUS_OPTIONS: StatusFilter[] = ['All', 'Pending', 'Completed'];
const PRIORITY_OPTIONS: PriorityFilter[] = ['All', 'High', 'Medium', 'Low'];

function getPriorityTextClass(priority: Task['priority']): string {
  switch (priority) {
    case 'High':
      return 'text-red-700 font-medium';
    case 'Medium':
      return 'text-amber-700 font-medium';
    case 'Low':
      return 'text-slate-600';
  }
}

export function MyTasksScreen({
  tasks,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  onAddNewTask,
  onEditTask,
  onDeleteTask,
  onToggleTaskStatus,
  onClearCompleted,
}: MyTasksScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [dueDateSort, setDueDateSort] = useState<DueDateSort>('asc');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    return {
      All: tasks.length,
      Pending: tasks.length - completed,
      Completed: completed,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (statusFilter !== 'All' && task.status !== statusFilter) {
          return false;
        }
        if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
          return false;
        }
        if (categoryFilter !== 'All' && task.category !== categoryFilter) {
          return false;
        }
        if (query) {
          const matchesTitle = task.title.toLowerCase().includes(query);
          const matchesDescription = task.description.toLowerCase().includes(query);
          const matchesCategory = task.category.toLowerCase().includes(query);
          if (!matchesTitle && !matchesDescription && !matchesCategory) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = a.dueDate.localeCompare(b.dueDate);
        if (cmp !== 0) {
          return dueDateSort === 'asc' ? cmp : -cmp;
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [tasks, statusFilter, priorityFilter, categoryFilter, searchQuery, dueDateSort]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    categoryFilter !== 'All';

  const handleResetFilters = () => {
    setSearchQuery('');
    onStatusFilterChange('All');
    setPriorityFilter('All');
    onCategoryFilterChange('All');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            Showing {filteredTasks.length} of {tasks.length}{' '}
            {tasks.length === 1 ? 'task' : 'tasks'}
            {categoryFilter !== 'All' ? ` in ${categoryFilter}` : ''}
          </p>
        </div>

        {counts.Completed > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onClearCompleted}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              Clear Completed ({counts.Completed})
            </button>
          </div>
        )}
      </section>

      {/* Search, Filter, and Sort Toolbar */}
      <section
        aria-label="Filter and search tasks"
        className="rounded-xl border border-slate-200 bg-white p-4 space-y-4"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, description, or category..."
              aria-label="Search tasks"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 min-h-[40px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Segmented Status Filter */}
          <div
            role="group"
            aria-label="Filter by status"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start lg:self-auto"
          >
            {STATUS_OPTIONS.map((option) => {
              const isActive = statusFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onStatusFilterChange(option)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums min-h-[34px] ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option} ({counts[option]})
                </button>
              );
            })}
          </div>
        </div>

        {/* Second Row: Priority Filter, Sort by Due Date, Category indicator */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="priority-filter"
                className="text-xs font-medium text-slate-600 whitespace-nowrap"
              >
                Priority
              </label>
              <select
                id="priority-filter"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-slate-400 cursor-pointer min-h-[36px]"
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p === 'All' ? 'All Priorities' : `${p} Priority`}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() =>
                setDueDateSort((prev) => (prev === 'asc' ? 'desc' : 'asc'))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>
                Due Date: {dueDateSort === 'asc' ? 'Soonest first' : 'Latest first'}
              </span>
            </button>

            {categoryFilter !== 'All' && (
              <button
                type="button"
                onClick={() => onCategoryFilterChange('All')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-800 hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
              >
                <span>Category: {categoryFilter}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      </section>

      {/* Task List */}
      <section aria-label="Task list">
        {tasks.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              Your task list is empty
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
              Add your upcoming assignments, lab reports, exams, or personal errands to keep track of every deadline in one place.
            </p>
            <button
              type="button"
              onClick={onAddNewTask}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Your First Task</span>
            </button>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              No tasks match your filters
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
              Try clearing your search term or switching back to all statuses and priorities.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
            {filteredTasks.map((task) => {
              const isCompleted = task.status === 'Completed';
              const overdue = isTaskOverdue(task);
              const relativeDue = getDueRelativeLabel(task.dueDate, task.status);
              const isConfirmingDelete = confirmDeleteId === task.id;

              return (
                <article
                  key={task.id}
                  className={`p-5 sm:px-6 transition-colors ${
                    isCompleted ? 'bg-slate-50/60' : 'bg-white hover:bg-slate-50/40'
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    {/* Left: Checkbox + Task Details */}
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onToggleTaskStatus(task.id)}
                        aria-label={
                          isCompleted
                            ? `Mark "${task.title}" as pending`
                            : `Mark "${task.title}" as completed`
                        }
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                          isCompleted
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-slate-300 bg-white text-transparent hover:border-blue-700'
                        }`}
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <h3
                          className={`text-base font-semibold leading-snug ${
                            isCompleted
                              ? 'text-slate-400 line-through'
                              : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </h3>

                        {task.description && (
                          <p
                            className={`text-sm leading-relaxed max-w-3xl ${
                              isCompleted ? 'text-slate-400' : 'text-slate-600'
                            }`}
                          >
                            {task.description}
                          </p>
                        )}

                        {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                        <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                          <span className="font-medium text-slate-700">
                            {task.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-mono tabular-nums ${
                              overdue
                                ? 'text-red-700 font-medium'
                                : isCompleted
                                  ? 'text-slate-400'
                                  : 'text-slate-600'
                            }`}
                          >
                            Due {formatDueDate(task.dueDate)}
                            {!isCompleted && ` (${relativeDue})`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={getPriorityTextClass(task.priority)}>
                            {task.priority} priority
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              isCompleted
                                ? 'text-emerald-700 font-medium'
                                : 'text-slate-700'
                            }
                          >
                            {task.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Functional Action Controls */}
                    <div className="flex flex-wrap items-center gap-2 pl-9 lg:pl-0 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleTaskStatus(task.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                          isCompleted
                            ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                            : 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/70'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {isCompleted ? 'Mark Pending' : 'Mark as Completed'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      {isConfirmingDelete ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTask(task.id);
                              setConfirmDeleteId(null);
                            }}
                            className="inline-flex items-center rounded-lg bg-red-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(task.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:border-red-200 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
