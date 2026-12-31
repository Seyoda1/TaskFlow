import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../services/api";
import { createTask, deleteTask, getTasks, updateTask } from "../services/task.service";
import type { Task, TaskPriority, TaskStatus, UpdateTaskData } from "../services/task.service";
import TaskEditForm from "../components/TaskEditForm";

interface TaskDraft {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
  error?: string;
  uncertain?: boolean;
}

const statusLabels: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
};

const priorityLabels: Record<TaskPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
};

const statIcons = {
  total: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  completed: <><circle cx="12" cy="12" r="8" /><path d="m8 12 3 3 5-6" /></>,
  pending: <><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></>,
  overdue: <><path d="M12 4 3.5 19h17L12 4Z" /><path d="M12 9v4m0 3h.01" /></>,
};

function localDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function createDraftId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // getRandomValues also works in contexts where randomUUID is unavailable.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [today, setToday] = useState(() => localDateKey(new Date()));
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [drafts, setDrafts] = useState<TaskDraft[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Task | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const titleInput = useRef<HTMLInputElement>(null);
  const createButton = useRef<HTMLButtonElement>(null);
  const wasFormOpen = useRef(false);

  useEffect(() => {
    if (formOpen) titleInput.current?.focus();
    else if (wasFormOpen.current) createButton.current?.focus();
    wasFormOpen.current = formOpen;
  }, [formOpen]);

  useEffect(() => {
    const controller = new AbortController();

    getTasks(controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(response?.tasks)) throw new Error("Invalid task response");
        setTasks(response.tasks);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          cause instanceof ApiError && cause.status === 401
            ? "Your session could not be verified. Please sign in again."
            : "Unable to load your tasks. Please try again."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const scheduleMidnight = () => {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(() => {
        setToday(localDateKey(new Date()));
        scheduleMidnight();
      }, midnight.getTime() - now.getTime());
    };
    scheduleMidnight();
    return () => clearTimeout(timer);
  }, []);

  const retry = () => {
    setLoading(true);
    setError(null);
    setAttempt((value) => value + 1);
  };

  const resetDraftFields = () => {
    setTitle("");
    setDescription("");
    setPriority("MEDIUM");
    setDueDate("");
    setCreateError(null);
  };

  const closeForm = () => {
    setFormOpen(false);
    setDrafts([]);
    resetDraftFields();
  };

  const hasCurrentDraft = () => !!(title.trim() || description || priority !== "MEDIUM" || dueDate);

  const makeDraft = (): TaskDraft => ({
    id: createDraftId(),
    title: title.trim(),
    description,
    priority,
    dueDate,
  });

  const addDraft = () => {
    if (submitting.current) return;
    if (!title.trim()) {
      setCreateError("Task title is required.");
      return;
    }
    const draft = makeDraft();
    setDrafts((current) => [...current, draft]);
    resetDraftFields();
    titleInput.current?.focus();
  };

  const refreshAfterMutation = async (message: string) => {
    setNotice(message);
    try {
      const response = await getTasks();
      if (!Array.isArray(response?.tasks)) throw new Error("Invalid task response");
      setTasks(response.tasks);
    } catch {
      setNotice(`${message} The task list could not be refreshed. Please reload to verify it.`);
    }
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current) return;
    if ((hasCurrentDraft() || drafts.length === 0) && !title.trim()) {
      setCreateError("Task title is required.");
      return;
    }

    const prepared = title.trim() ? [...drafts, makeDraft()] : drafts;
    const ready = prepared.filter((draft) => !draft.uncertain);
    if (!ready.length) {
      setCreateError("Check the task list before allowing retries for unconfirmed tasks.");
      return;
    }
    setDrafts(prepared);
    resetDraftFields();
    submitting.current = true;
    setCreating(true);
    setBusy(true);
    setCreateError(null);
    setNotice(null);
    let saved = 0;
    let uncertain = false;
    try {
      for (const draft of ready) {
        try {
          const task = await createTask({
            id: draft.id,
            title: draft.title,
            ...(draft.description && { description: draft.description }),
            priority: draft.priority,
            ...(draft.dueDate && { dueDate: draft.dueDate }),
          });
          saved++;
          setTasks((current) => [task, ...current.filter((item) => item.id !== task.id)]);
          setDrafts((current) => current.filter((item) => item.id !== draft.id));
        } catch (cause) {
          const rejected = cause instanceof ApiError && cause.status >= 400 && cause.status < 500 && cause.status !== 408;
          if (!rejected) uncertain = true;
          const message = rejected ? cause.message : "Save could not be confirmed. Check the task list before retrying.";
          setDrafts((current) => current.map((item) => item.id === draft.id
            ? { ...item, error: message, uncertain: !rejected } : item));
        }
      }
      if (saved === prepared.length) closeForm();
      if (saved || uncertain) {
        await refreshAfterMutation(saved
          ? `Created ${saved} ${saved === 1 ? "task" : "tasks"}.`
          : "Some task saves could not be confirmed.");
      }
      if (saved < prepared.length) setCreateError("Some tasks remain in the draft list. Review them before submitting again.");
    } finally {
      submitting.current = false;
      setCreating(false);
      setBusy(false);
    }
  };

  const handleEdit = async (data: UpdateTaskData) => {
    if (!editingTask || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const updated = await updateTask(editingTask.id, data);
      setTasks((current) => current.map((task) => task.id === updated.id
        ? { ...task, ...updated, category: updated.categoryId === task.categoryId ? task.category : null }
        : task));
      setEditingTask(null);
      await refreshAfterMutation("Task updated.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setDeleteError(null);
    setNotice(null);
    try {
      await deleteTask(confirmDelete.id);
      setTasks((current) => current.filter((task) => task.id !== confirmDelete.id));
      setConfirmDelete(null);
      await refreshAfterMutation("Task deleted.");
    } catch (cause) {
      setDeleteError(cause instanceof ApiError && cause.status < 500
        ? cause.message : "Deletion could not be confirmed. Refresh and check the task before retrying.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const completed = tasks.filter((task) => task.status === "DONE").length;
  const pending = tasks.filter(
    (task) => task.status === "TODO" || task.status === "IN_PROGRESS"
  ).length;
  // Prisma serializes dates as ISO strings. Compare their date portion to the local day.
  const overdue = tasks.filter(
    (task) => task.status !== "DONE" && task.dueDate !== null && task.dueDate.slice(0, 10) < today
  ).length;

  return (
    <>
      <section className="dashboard-intro">
        <div>
          <h2>Welcome to TaskFlow</h2>
          <p>Organize your tasks, priorities, and progress in one workspace.</p>
        </div>
        <button
          ref={createButton}
          type="button"
          className="dashboard-create-button"
          aria-expanded={formOpen}
          aria-controls="create-task-form"
          disabled={loading || !!error || formOpen || !!editingTask || !!confirmDelete || busy}
          onClick={() => setFormOpen(true)}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Create Task
        </button>
      </section>
        <form id="create-task-form" className="dashboard-task-form" onSubmit={handleCreate} hidden={!formOpen} inert={!formOpen}>
          <h2>Create Tasks</h2>
          {drafts.length > 0 && (
            <ul className="dashboard-draft-list" aria-label="Prepared tasks">
              {drafts.map((draft) => (
                <li className="dashboard-draft" key={draft.id}>
                  <div>
                    <strong>{draft.title}</strong>
                    <span>{priorityLabels[draft.priority]}{draft.dueDate ? ` · ${draft.dueDate}` : ""}</span>
                    {draft.error && <p className="dashboard-form-error" role="alert">{draft.error}</p>}
                  </div>
                  <div className="dashboard-form-actions">
                    {draft.uncertain && (
                      <button type="button" className="dashboard-retry" disabled={creating}
                        onClick={() => setDrafts((current) => current.map((item) => item.id === draft.id
                          ? { ...item, uncertain: false, error: undefined } : item))}>
                        Allow retry
                      </button>
                    )}
                    <button type="button" className="dashboard-retry" disabled={creating}
                      aria-label={`Remove draft ${draft.title}`}
                      onClick={() => setDrafts((current) => current.filter((item) => item.id !== draft.id))}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <label htmlFor="task-title">Title</label>
          <input ref={titleInput} id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} required={drafts.length === 0} disabled={creating} />
          <label htmlFor="task-description">Description (optional)</label>
          <textarea id="task-description" value={description} onChange={(e) => setDescription(e.target.value)} disabled={creating} rows={3} />
          <label htmlFor="task-priority">Priority</label>
          <select id="task-priority" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} disabled={creating}>
            <option value="LOW">{priorityLabels.LOW}</option>
            <option value="MEDIUM">{priorityLabels.MEDIUM}</option>
            <option value="HIGH">{priorityLabels.HIGH}</option>
          </select>
          <label htmlFor="task-due-date">Due date (optional)</label>
          <input id="task-due-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} disabled={creating} />
          {createError && <p className="dashboard-form-error" role="alert">{createError}</p>}
          <p className="dashboard-draft-count" role="status">
            {drafts.length + (title.trim() ? 1 : 0)} prepared
            {title.trim() ? " (including current task)" : ""}
          </p>
          <div className="dashboard-form-actions">
            <button type="button" className="dashboard-retry" onClick={addDraft} disabled={creating}>
              Add Another Task
            </button>
            <button type="submit" className="dashboard-create-button" disabled={creating}>
              {creating ? "Creating..." : "Submit Tasks"}
            </button>
            <button type="button" className="dashboard-retry" onClick={closeForm} disabled={creating}>Cancel</button>
          </div>
        </form>
      {notice && <p className="dashboard-notice" role="status">{notice}</p>}
      {loading ? (
        <p className="dashboard-state" role="status">Loading your tasks...</p>
      ) : error ? (
        <section className="dashboard-empty" aria-label="Task loading error">
          <p role="alert">{error}</p>
          <button type="button" className="dashboard-retry" onClick={retry}>Retry</button>
        </section>
      ) : tasks.length === 0 ? (
        <section className="dashboard-empty" aria-labelledby="dashboard-empty-title">
          <h2 id="dashboard-empty-title">Your tasks</h2>
          <p>You have no tasks yet.</p>
        </section>
      ) : (
        <>
          <section className="dashboard-overview" aria-labelledby="dashboard-overview-title">
            <div className="dashboard-section-heading">
              <h2 id="dashboard-overview-title">Overview</h2>
              <div className="dashboard-completion">
                <label htmlFor="task-completion">Completion</label>
                <progress id="task-completion" value={completed} max={tasks.length} />
                <span aria-hidden="true">{Math.round((completed / tasks.length) * 100)}%</span>
              </div>
            </div>
            <div className="dashboard-stats" aria-label="Task statistics">
            {([
              ["Total Tasks", tasks.length, "total"],
              ["Completed Tasks", completed, "completed"],
              ["Pending Tasks", pending, "pending"],
              ["Overdue Tasks", overdue, "overdue"],
            ] as const).map(([label, count, icon]) => (
              <div className="dashboard-stat" key={label}>
                <div className="dashboard-stat-heading">
                  <h3>{label}</h3>
                  <span className={`dashboard-stat-icon stat-icon-${icon}`} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      {statIcons[icon]}
                    </svg>
                  </span>
                </div>
                <p>{count}</p>
              </div>
            ))}
            </div>
          </section>
          <section className="dashboard-tasks" aria-labelledby="dashboard-tasks-title">
            <div className="dashboard-section-heading">
              <h2 id="dashboard-tasks-title">Your tasks</h2>
              <span className="dashboard-task-count">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span>
            </div>
            {editingTask && (
              <TaskEditForm key={editingTask.id} task={editingTask} busy={busy}
                onSave={handleEdit} onCancel={() => setEditingTask(null)} />
            )}
            <ul className="dashboard-task-list">
              {tasks.map((task) => (
                <li className="dashboard-task" key={task.id}>
                  <h3>{task.title}</h3>
                  {task.description && <p className="dashboard-task-description">{task.description}</p>}
                  <div className="dashboard-task-meta">
                    <div className="dashboard-task-badges">
                      <span className={`dashboard-badge status-${task.status.toLowerCase()}`}>
                        Status: {statusLabels[task.status]}
                      </span>
                      <span className={`dashboard-badge priority-${task.priority.toLowerCase()}`}>
                        Priority: {priorityLabels[task.priority]}
                      </span>
                    </div>
                    {(task.dueDate || task.category?.name) && (
                      <div className="dashboard-task-details">
                        {task.dueDate && (
                          <span>
                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
                              <rect x="4" y="6" width="16" height="15" rx="3" />
                              <path d="M8 3v6m8-6v6M4 11h16" />
                            </svg>
                            Due: <time dateTime={task.dueDate.slice(0, 10)}>{task.dueDate.slice(0, 10)}</time>
                          </span>
                        )}
                        {task.category?.name && (
                          <span>
                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
                              <path d="M4 6h6l2 2h8v11H4z" />
                            </svg>
                            Category: {task.category.name}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  {confirmDelete?.id === task.id ? (
                    <div className="dashboard-delete-confirm">
                      <p>Delete this task? This cannot be undone.</p>
                      {deleteError && <p className="dashboard-form-error" role="alert">{deleteError}</p>}
                      <div className="dashboard-form-actions">
                        <button type="button" className="dashboard-retry dashboard-delete-button"
                          disabled={busy} onClick={handleDelete}>{busy ? "Deleting..." : "Confirm Delete"}</button>
                        <button type="button" className="dashboard-retry" disabled={busy} autoFocus
                          onClick={() => { setConfirmDelete(null); setDeleteError(null); }}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="dashboard-task-actions">
                      <button type="button" className="dashboard-retry dashboard-edit-button"
                        aria-label={`Edit ${task.title}`}
                        disabled={busy || formOpen || !!editingTask || !!confirmDelete}
                        onClick={() => { setEditingTask(task); setNotice(null); }}>Edit</button>
                      <button type="button" className="dashboard-retry dashboard-delete-button"
                        aria-label={`Delete ${task.title}`}
                        disabled={busy || formOpen || !!editingTask || !!confirmDelete}
                        onClick={() => { setConfirmDelete(task); setDeleteError(null); setNotice(null); }}>Delete</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}

export default Dashboard;
