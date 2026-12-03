export type TaskPriority = 'High' | 'Medium' | 'Low';

export type TaskStatus = 'Pending' | 'Completed';

export type ScreenName = 'dashboard' | 'tasks' | 'form';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  dueDate: string; // YYYY-MM-DD
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface TaskFormData {
  title: string;
  description: string;
  category: string;
  dueDate: string;
  priority: TaskPriority;
  status?: TaskStatus;
}

export type StatusFilter = 'All' | 'Pending' | 'Completed';
export type PriorityFilter = 'All' | TaskPriority;
export type DueDateSort = 'asc' | 'desc';

export const DEFAULT_CATEGORIES = [
  'Assignments',
  'Exams',
  'Labs',
  'Projects',
  'Reading',
  'Personal',
] as const;
