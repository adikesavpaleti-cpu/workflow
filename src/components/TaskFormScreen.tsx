import { ArrowLeft, Calendar, Check } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import {
  DEFAULT_CATEGORIES,
  Task,
  TaskFormData,
  TaskPriority,
  TaskStatus,
} from '../types/task';
import {
  formatDueDate,
  getDueRelativeLabel,
  getLocalDateString,
  getOffsetDateString,
} from '../utils/dateUtils';

interface TaskFormScreenProps {
  editingTask: Task | null;
  existingTasks: Task[];
  onSubmit: (data: TaskFormData) => void;
  onCancel: () => void;
}

const PRIORITY_OPTIONS: { value: TaskPriority; label: string; hint: string }[] = [
  { value: 'Low', label: 'Low', hint: 'Flexible timeline' },
  { value: 'Medium', label: 'Medium', hint: 'Standard coursework' },
  { value: 'High', label: 'High', hint: 'Urgent deadline' },
];

export function TaskFormScreen({
  editingTask,
  existingTasks,
  onSubmit,
  onCancel,
}: TaskFormScreenProps) {
  const isEditing = editingTask !== null;

  const isPresetCategory = (cat: string) =>
    (DEFAULT_CATEGORIES as readonly string[]).includes(cat);

  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [description, setDescription] = useState(editingTask?.description ?? '');
  const [selectedCategory, setSelectedCategory] = useState(
    editingTask
      ? isPresetCategory(editingTask.category)
        ? editingTask.category
        : 'Custom'
      : 'Assignments'
  );
  const [customCategory, setCustomCategory] = useState(
    editingTask && !isPresetCategory(editingTask.category)
      ? editingTask.category
      : ''
  );
  const [dueDate, setDueDate] = useState(
    editingTask?.dueDate ?? getOffsetDateString(1)
  );
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? 'Medium'
  );
  const [status, setStatus] = useState<TaskStatus>(
    editingTask?.status ?? 'Pending'
  );
  const [errors, setErrors] = useState<{
    title?: string;
    dueDate?: string;
    category?: string;
  }>({});

  const resolvedCategory =
    selectedCategory === 'Custom' ? customCategory.trim() : selectedCategory;

  const tasksOnSameDueDate = useMemo(() => {
    if (!dueDate) return [];
    return existingTasks.filter(
      (t) =>
        t.dueDate === dueDate &&
        t.status === 'Pending' &&
        t.id !== editingTask?.id
    );
  }, [existingTasks, dueDate, editingTask]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { title?: string; dueDate?: string; category?: string } = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter a task title.';
    }
    if (!dueDate) {
      nextErrors.dueDate = 'Please select a due date.';
    }
    if (selectedCategory === 'Custom' && !customCategory.trim()) {
      nextErrors.category = 'Please enter a custom category name.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      category: resolvedCategory || 'Assignments',
      dueDate,
      priority,
      status: isEditing ? status : 'Pending',
    });
  };

  const quickDates = [
    { label: 'Today', value: getLocalDateString() },
    { label: 'Tomorrow', value: getOffsetDateString(1) },
    { label: 'In 3 Days', value: getOffsetDateString(3) },
    { label: 'Next Week', value: getOffsetDateString(7) },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="border-b border-slate-200 pb-6">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </button>
        <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          {isEditing ? 'Edit Task' : 'Add New Task'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isEditing
            ? 'Update the details, deadline, or priority level for this task.'
            : 'Record an assignment, exam milestone, or daily activity with a clear deadline.'}
        </p>
      </section>

      {/* 12-Column Form + Live Preview Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleFormSubmit}
          noValidate
          className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
        >
          {/* Task Title */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-medium text-slate-900"
            >
              Task Title <span className="text-red-700">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., Complete Algorithms Problem Set 5"
              maxLength={120}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 min-h-[42px] ${
                errors.title
                  ? 'border-red-500 focus:border-red-600'
                  : 'border-slate-300 focus:border-blue-700'
              }`}
            />
            {errors.title && (
              <p id="task-title-error" className="mt-1.5 text-xs text-red-700">
                {errors.title}
              </p>
            )}
          </div>

          {/* Task Description */}
          <div>
            <label
              htmlFor="task-description"
              className="block text-sm font-medium text-slate-900"
            >
              Task Description
            </label>
            <textarea
              id="task-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add reading pages, submission format, rubric criteria, or study notes..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 resize-y"
            />
          </div>

          {/* Category + Due Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="task-category"
                className="block text-sm font-medium text-slate-900"
              >
                Category
              </label>
              <select
                id="task-category"
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  if (errors.category) {
                    setErrors((prev) => ({ ...prev, category: undefined }));
                  }
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 min-h-[42px] cursor-pointer"
              >
                {DEFAULT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
                <option value="Custom">Custom Category...</option>
              </select>

              {selectedCategory === 'Custom' && (
                <div className="mt-2.5">
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => {
                      setCustomCategory(e.target.value);
                      if (errors.category) {
                        setErrors((prev) => ({ ...prev, category: undefined }));
                      }
                    }}
                    placeholder="Enter course or category name"
                    aria-label="Custom category name"
                    className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 min-h-[40px] ${
                      errors.category
                        ? 'border-red-500'
                        : 'border-slate-300 focus:border-blue-700'
                    }`}
                  />
                  {errors.category && (
                    <p className="mt-1 text-xs text-red-700">{errors.category}</p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="task-due-date"
                className="block text-sm font-medium text-slate-900"
              >
                Due Date <span className="text-red-700">*</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (errors.dueDate) {
                    setErrors((prev) => ({ ...prev, dueDate: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.dueDate)}
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm font-mono text-slate-900 tabular-nums min-h-[42px] ${
                  errors.dueDate
                    ? 'border-red-500'
                    : 'border-slate-300 focus:border-blue-700'
                }`}
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs text-red-700">{errors.dueDate}</p>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {quickDates.map((qd) => (
                  <button
                    key={qd.label}
                    type="button"
                    onClick={() => {
                      setDueDate(qd.value);
                      if (errors.dueDate) {
                        setErrors((prev) => ({ ...prev, dueDate: undefined }));
                      }
                    }}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      dueDate === qd.value
                        ? 'border-blue-700 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {qd.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Priority Selection */}
          <fieldset>
            <legend className="text-sm font-medium text-slate-900">
              Priority Level
            </legend>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PRIORITY_OPTIONS.map((option) => {
                const isSelected = priority === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPriority(option.value)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-blue-700 bg-blue-50/60 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex w-full items-center justify-between text-sm font-semibold">
                      <span
                        className={
                          option.value === 'High'
                            ? 'text-red-700'
                            : option.value === 'Medium'
                              ? 'text-amber-700'
                              : 'text-slate-700'
                        }
                      >
                        {option.label}
                      </span>
                      {isSelected && (
                        <Check
                          className="h-4 w-4 text-blue-700"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="mt-1 text-xs text-slate-500">
                      {option.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Status Selector (when editing) */}
          {isEditing && (
            <fieldset>
              <legend className="text-sm font-medium text-slate-900">
                Task Status
              </legend>
              <div className="mt-2 inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {(['Pending', 'Completed'] as TaskStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                      status === s
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {/* Form Submit Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
            >
              {isEditing ? 'Save Changes' : 'Save Task'}
            </button>
          </div>
        </form>

        {/* Right Companion Column: Live Preview & Deadline Load Check */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Task Summary Preview
            </h2>

            <div className="border-t border-slate-100 pt-4 space-y-2">
              <p className="text-base font-semibold text-slate-900 break-words">
                {title.trim() || 'Untitled task'}
              </p>
              <p className="text-sm text-slate-600 break-words">
                {description.trim() ||
                  'Add a short description so you know the exact deliverables when you start working.'}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <span className="font-medium text-slate-700">
                  {resolvedCategory || 'Assignments'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {dueDate ? formatDueDate(dueDate) : 'No date'}
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    priority === 'High'
                      ? 'text-red-700 font-medium'
                      : priority === 'Medium'
                        ? 'text-amber-700 font-medium'
                        : 'text-slate-600'
                  }
                >
                  {priority} priority
                </span>
                <span aria-hidden="true">·</span>
                <span>{isEditing ? status : 'Pending'}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Calendar className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Deadline Check</span>
            </div>

            {dueDate ? (
              <div className="space-y-2 text-sm text-slate-600">
                <p className="font-mono text-xs text-slate-700 tabular-nums">
                  {formatDueDate(dueDate)} —{' '}
                  {getDueRelativeLabel(dueDate, isEditing ? status : 'Pending')}
                </p>
                {tasksOnSameDueDate.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No other pending tasks are currently due on this date.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-amber-700">
                      {tasksOnSameDueDate.length} other pending{' '}
                      {tasksOnSameDueDate.length === 1 ? 'task is' : 'tasks are'}{' '}
                      also due on {formatDueDate(dueDate)}:
                    </p>
                    <ul className="space-y-1 text-xs text-slate-600">
                      {tasksOnSameDueDate.slice(0, 3).map((t) => (
                        <li key={t.id} className="truncate">
                          — {t.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Choose a due date to check your workload for that day.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
