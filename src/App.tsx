import {
  CheckSquare,
  FolderOpen,
  LayoutDashboard,
  Menu,
  Plus,
  PlusCircle,
  RotateCcw,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DashboardScreen } from './components/DashboardScreen';
import { MyTasksScreen } from './components/MyTasksScreen';
import { TaskFlowLogo } from './components/TaskFlowLogo';
import { TaskFormScreen } from './components/TaskFormScreen';
import { useTasks } from './hooks/useTasks';
import { ScreenName, StatusFilter, Task, TaskFormData } from './types/task';

export default function App() {
  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    clearCompletedTasks,
    resetSampleTasks,
  } = useTasks();

  const [activeScreen, setActiveScreen] = useState<ScreenName>('dashboard');
  const [previousScreen, setPreviousScreen] = useState<'dashboard' | 'tasks'>('dashboard');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const showFeedback = useCallback((message: string) => {
    setFeedbackMessage(message);
  }, []);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = window.setTimeout(() => {
      setFeedbackMessage(null);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  const editingTask = useMemo(
    () => (editingTaskId ? tasks.find((t) => t.id === editingTaskId) ?? null : null),
    [editingTaskId, tasks]
  );

  const pendingCount = useMemo(
    () => tasks.filter((t) => t.status === 'Pending').length,
    [tasks]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const task of tasks) {
      map.set(task.category, (map.get(task.category) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [tasks]);

  const openDashboard = () => {
    setActiveScreen('dashboard');
    setEditingTaskId(null);
    setMobileMenuOpen(false);
  };

  const openMyTasks = (presetStatus?: StatusFilter, presetCategory?: string) => {
    if (presetStatus) {
      setStatusFilter(presetStatus);
    }
    if (presetCategory !== undefined) {
      setCategoryFilter(presetCategory);
    }
    setActiveScreen('tasks');
    setEditingTaskId(null);
    setMobileMenuOpen(false);
  };

  const openAddTask = () => {
    if (activeScreen === 'dashboard' || activeScreen === 'tasks') {
      setPreviousScreen(activeScreen);
    }
    setEditingTaskId(null);
    setActiveScreen('form');
    setMobileMenuOpen(false);
  };

  const openEditTask = (task: Task) => {
    if (activeScreen === 'dashboard' || activeScreen === 'tasks') {
      setPreviousScreen(activeScreen);
    }
    setEditingTaskId(task.id);
    setActiveScreen('form');
    setMobileMenuOpen(false);
  };

  const handleSaveTask = (data: TaskFormData) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
      showFeedback('Task updated.');
    } else {
      addTask(data);
      showFeedback('New task added.');
    }
    setEditingTaskId(null);
    setActiveScreen('tasks');
  };

  const handleDeleteTask = (id: string) => {
    deleteTask(id);
    showFeedback('Task deleted.');
  };

  const handleToggleStatus = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    toggleTaskStatus(id);
    if (target) {
      showFeedback(
        target.status === 'Completed'
          ? 'Task marked as pending.'
          : 'Task marked as completed.'
      );
    }
  };

  const handleClearCompleted = () => {
    clearCompletedTasks();
    showFeedback('Completed tasks cleared.');
  };

  const handleLoadSampleTasks = () => {
    resetSampleTasks();
    setStatusFilter('All');
    setCategoryFilter('All');
    showFeedback('Sample student tasks loaded.');
    setMobileMenuOpen(false);
  };

  const currentBreadcrumb =
    activeScreen === 'dashboard'
      ? 'Dashboard'
      : activeScreen === 'tasks'
        ? 'My Tasks'
        : editingTask
          ? 'Edit Task'
          : 'Add Task';

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div className="p-5 space-y-7">
        {/* Brand Header */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={openDashboard}
            className="text-left cursor-pointer rounded-md"
          >
            <TaskFlowLogo />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Main Screen Links */}
        <nav aria-label="Primary navigation" className="space-y-1">
          <button
            type="button"
            onClick={openDashboard}
            aria-current={activeScreen === 'dashboard' ? 'page' : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[42px] ${
              activeScreen === 'dashboard'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => openMyTasks('All', 'All')}
            aria-current={activeScreen === 'tasks' ? 'page' : undefined}
            className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[42px] ${
              activeScreen === 'tasks'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="inline-flex items-center gap-3">
              <CheckSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>My Tasks</span>
            </span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {pendingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={openAddTask}
            aria-current={activeScreen === 'form' ? 'page' : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[42px] ${
              activeScreen === 'form'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{editingTask ? 'Edit Task' : 'Add Task'}</span>
          </button>
        </nav>

        {/* Categories Filter Section */}
        {categoryCounts.length > 0 && (
          <div className="border-t border-slate-200 pt-5 space-y-2">
            <p className="px-3 text-xs font-medium text-slate-500">Categories</p>
            <ul className="space-y-0.5">
              {categoryCounts.map(([category, count]) => {
                const isSelected =
                  activeScreen === 'tasks' && categoryFilter === category;
                return (
                  <li key={category}>
                    <button
                      type="button"
                      onClick={() => openMyTasks('All', category)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer min-h-[36px] ${
                        isSelected
                          ? 'bg-blue-50 text-blue-800'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 truncate">
                        <FolderOpen
                          className="h-3.5 w-3.5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        <span className="truncate">{category}</span>
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums shrink-0">
                        {count}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Quiet Storage Footer */}
      <div className="border-t border-slate-200 p-5 space-y-3">
        <p className="text-xs text-slate-500 leading-relaxed">
          All tasks are automatically saved to your browser’s local storage.
        </p>
        {tasks.length === 0 && (
          <button
            type="button"
            onClick={handleLoadSampleTasks}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Load Sample Tasks</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:border-r lg:border-slate-200 lg:bg-white lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full border-r border-slate-200 bg-white overflow-y-auto">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb on Left, Single Primary Action on Right */}
        <header className="sticky top-0 z-30 flex h-14 sm:h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer shrink-0"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={openDashboard}
                className="font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                TaskFlow
              </button>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {currentBreadcrumb}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeScreen !== 'form' && (
              <button
                type="button"
                onClick={openAddTask}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add New Task</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Screen Viewport */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          {activeScreen === 'dashboard' && (
            <DashboardScreen
              tasks={tasks}
              onAddNewTask={openAddTask}
              onEditTask={openEditTask}
              onToggleTaskStatus={handleToggleStatus}
              onNavigateToTasks={(preset) => openMyTasks(preset ?? 'All', 'All')}
            />
          )}

          {activeScreen === 'tasks' && (
            <MyTasksScreen
              tasks={tasks}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              categoryFilter={categoryFilter}
              onCategoryFilterChange={setCategoryFilter}
              onAddNewTask={openAddTask}
              onEditTask={openEditTask}
              onDeleteTask={handleDeleteTask}
              onToggleTaskStatus={handleToggleStatus}
              onClearCompleted={handleClearCompleted}
            />
          )}

          {activeScreen === 'form' && (
            <TaskFormScreen
              key={editingTask ? editingTask.id : 'new-task'}
              editingTask={editingTask}
              existingTasks={tasks}
              onSubmit={handleSaveTask}
              onCancel={() => {
                setEditingTaskId(null);
                setActiveScreen(previousScreen);
              }}
            />
          )}
        </main>
      </div>

      {/* Subtle Action Feedback Toast */}
      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-md"
        >
          <span>{feedbackMessage}</span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
