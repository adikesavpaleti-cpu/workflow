import { Task } from '../types/task';

/**
 * Returns local calendar date string in YYYY-MM-DD format.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a YYYY-MM-DD string offset by `days` from today.
 */
export function getOffsetDateString(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return getLocalDateString(d);
}

/**
 * Parses a YYYY-MM-DD date string into a local Date at midnight.
 */
export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) {
    return new Date();
  }
  return new Date(year, month - 1, day);
}

/**
 * Checks whether a task is overdue (Pending and dueDate is strictly before today).
 */
export function isTaskOverdue(task: Pick<Task, 'status' | 'dueDate'>): boolean {
  if (task.status === 'Completed' || !task.dueDate) {
    return false;
  }
  return task.dueDate < getLocalDateString();
}

/**
 * Computes day difference between dueDate and today (negative = overdue, 0 = today, positive = upcoming).
 */
export function getDaysFromToday(dateStr: string): number {
  const today = parseLocalDate(getLocalDateString());
  const target = parseLocalDate(dateStr);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Formats a YYYY-MM-DD string for readable display, e.g. "Dec 4, 2026".
 */
export function formatDueDate(dateStr: string): string {
  if (!dateStr) return 'No due date';
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Produces an explicit human-readable due status label (never color-only).
 */
export function getDueRelativeLabel(dateStr: string, status: 'Pending' | 'Completed'): string {
  if (status === 'Completed') {
    return formatDueDate(dateStr);
  }
  const days = getDaysFromToday(dateStr);
  if (days < -1) return `Overdue by ${Math.abs(days)} days`;
  if (days === -1) return 'Overdue by 1 day';
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days <= 7) return `Due in ${days} days`;
  return formatDueDate(dateStr);
}

/**
 * Formats today's full readable date for the Dashboard header.
 */
export function formatTodayHeading(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
