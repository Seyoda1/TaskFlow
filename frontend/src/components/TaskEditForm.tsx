import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../services/api";
import { getTaskCategories } from "../services/task.service";
import type { Task, TaskCategory, TaskPriority, TaskStatus, UpdateTaskData } from "../services/task.service";

interface TaskEditFormProps {
  task: Task;
  busy: boolean;
  onSave: (data: UpdateTaskData) => Promise<void>;
  onCancel: () => void;
}

function TaskEditForm({ task, busy, onSave, onCancel }: TaskEditFormProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate?.slice(0, 10) ?? "");
  const [categoryId, setCategoryId] = useState(task.categoryId ?? "");
  const [categories, setCategories] = useState<TaskCategory[] | null>(null);
  const [categoryError, setCategoryError] = useState(false);
  const [categoryAttempt, setCategoryAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    getTaskCategories(controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(response?.categories)) throw new Error("Invalid category response");
        setCategories(response.categories);
      })
      .catch(() => {
        if (!controller.signal.aborted) setCategoryError(true);
      });
    return () => controller.abort();
  }, [categoryAttempt]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current || busy) return;
    if (!title.trim()) {
      setError("Task title is required.");
      return;
    }
    const changes: UpdateTaskData = {};
    if (title.trim() !== task.title.trim()) changes.title = title.trim();
    if (description !== (task.description ?? "")) changes.description = description || null;
    if (status !== task.status) changes.status = status;
    if (priority !== task.priority) changes.priority = priority;
    if (dueDate !== (task.dueDate?.slice(0, 10) ?? "")) changes.dueDate = dueDate || null;
    if (categoryId !== (task.categoryId ?? "")) changes.categoryId = categoryId || null;

    if (Object.keys(changes).length === 0) {
      onCancel();
      return;
    }

    submitting.current = true;
    setError(null);
    try {
      await onSave(changes);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Unable to confirm the update. Refresh and check the task before retrying.");
    } finally {
      submitting.current = false;
    }
  };

  return (
    <form className="dashboard-task-form dashboard-edit-form" onSubmit={submit} aria-label="Edit task">
      <h2>Edit Task</h2>
      <label htmlFor="edit-task-title">Title</label>
      <input id="edit-task-title" value={title} onChange={(e) => setTitle(e.target.value)} required disabled={busy} autoFocus />
      <label htmlFor="edit-task-description">Description (optional)</label>
      <textarea id="edit-task-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} disabled={busy} />
      <label htmlFor="edit-task-status">Status</label>
      <select id="edit-task-status" value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)} disabled={busy}>
        <option value="TODO">To Do</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="DONE">Done</option>
      </select>
      <label htmlFor="edit-task-priority">Priority</label>
      <select id="edit-task-priority" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} disabled={busy}>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
      </select>
      <label htmlFor="edit-task-due-date">Due date (optional)</label>
      <input id="edit-task-due-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} disabled={busy} />
      <label htmlFor="edit-task-category">Category (optional)</label>
      <select id="edit-task-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
        disabled={busy || !categories}>
        <option value="">No category</option>
        {categories ? categories.map((category) => (
          <option key={category.id} value={category.id}>{category.name}</option>
        )) : task.category && <option value={task.category.id}>{task.category.name}</option>}
      </select>
      {categoryError && (
        <div>
          <p className="dashboard-form-error" role="alert">Unable to load categories. The current category will be preserved.</p>
          <button type="button" className="dashboard-retry" onClick={() => {
            setCategoryError(false);
            setCategoryAttempt((value) => value + 1);
          }}>Retry categories</button>
        </div>
      )}
      {error && <p className="dashboard-form-error" role="alert">{error}</p>}
      <div className="dashboard-form-actions">
        <button type="submit" className="dashboard-create-button" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button>
        <button type="button" className="dashboard-retry" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

export default TaskEditForm;
