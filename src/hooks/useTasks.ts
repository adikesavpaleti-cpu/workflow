import { useCallback, useEffect, useState } from 'react';
import { Task, TaskFormData } from '../types/task';
import { getOffsetDateString } from '../utils/dateUtils';

const STORAGE_KEY = 'taskflow_tasks_v1';

function createInitialSeedTasks(): Task[] {
  const now = Date.now();
  return [
    {
      id: 'seed-1',
      title: 'Submit Operating Systems Lab 4 Report',
      description:
        'Finalize CPU scheduling benchmark charts, attach Round-Robin vs. SJF throughput tables, and upload PDF to the course portal.',
      category: 'Labs',
      dueDate: getOffsetDateString(-2),
      priority: 'High',
      status: 'Pending',
      createdAt: new Date(now - 1000 * 60 * 60 * 52).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 52).toISOString(),
    },
    {
      id: 'seed-2',
      title: 'Complete Data Structures AVL Tree Implementation',
      description:
        'Implement left-right and right-left rotations with unit tests verifying balance factors across 1,000 random insertions.',
      category: 'Assignments',
      dueDate: getOffsetDateString(1),
      priority: 'High',
      status: 'Pending',
      createdAt: new Date(now - 1000 * 60 * 60 * 8).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 8).toISOString(),
    },
    {
      id: 'seed-3',
      title: 'Prepare Calculus III Final Review Sheet',
      description:
        'Summarize line integrals, Green’s theorem, and Stokes’ theorem with two worked practice problems per topic.',
      category: 'Exams',
      dueDate: getOffsetDateString(3),
      priority: 'Medium',
      status: 'Pending',
      createdAt: new Date(now - 1000 * 60 * 60 * 18).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 18).toISOString(),
    },
    {
      id: 'seed-4',
      title: 'Read Software Engineering Chapter 8: Verification & Testing',
      description:
        'Take notes on boundary-value analysis, regression suites, and code coverage metrics ahead of Thursday seminar.',
      category: 'Reading',
      dueDate: getOffsetDateString(5),
      priority: 'Low',
      status: 'Pending',
      createdAt: new Date(now - 1000 * 60 * 60 * 2).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 2).toISOString(),
    },
    {
      id: 'seed-5',
      title: 'Draft Database Management ER Diagram',
      description:
        'Normalize university course enrollment schema to 3NF and verify foreign key constraints with project partner.',
      category: 'Projects',
      dueDate: getOffsetDateString(-1),
      priority: 'Medium',
      status: 'Completed',
      createdAt: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 12).toISOString(),
    },
    {
      id: 'seed-6',
      title: 'Confirm Spring Semester Advising Appointment',
      description:
        'Review remaining computer science elective requirements and email degree audit checklist to faculty advisor.',
      category: 'Personal',
      dueDate: getOffsetDateString(0),
      priority: 'Low',
      status: 'Completed',
      createdAt: new Date(now - 1000 * 60 * 60 * 96).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
    },
  ];
}

function loadTasksFromStorage(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seed = createInitialSeedTasks();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return createInitialSeedTasks();
    }
    return parsed as Task[];
  } catch {
    return createInitialSeedTasks();
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [tasks]);

  const addTask = useCallback((data: TaskFormData): Task => {
    const timestamp = new Date().toISOString();
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const newTask: Task = {
      id,
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category.trim() || 'Assignments',
      dueDate: data.dueDate,
      priority: data.priority,
      status: data.status ?? 'Pending',
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, data: TaskFormData) => {
    const timestamp = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              title: data.title.trim(),
              description: data.description.trim(),
              category: data.category.trim() || task.category,
              dueDate: data.dueDate,
              priority: data.priority,
              status: data.status ?? task.status,
              updatedAt: timestamp,
            }
          : task
      )
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const toggleTaskStatus = useCallback((id: string) => {
    const timestamp = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              status: task.status === 'Completed' ? 'Pending' : 'Completed',
              updatedAt: timestamp,
            }
          : task
      )
    );
  }, []);

  const clearCompletedTasks = useCallback(() => {
    setTasks((prev) => prev.filter((task) => task.status !== 'Completed'));
  }, []);

  const resetSampleTasks = useCallback(() => {
    const seed = createInitialSeedTasks();
    setTasks(seed);
  }, []);

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    clearCompletedTasks,
    resetSampleTasks,
  };
}
