import { apiRequest } from "./api";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface TaskCategory {
  id: string;
  name: string;
  color: string;
  createdAt: string;
  userId: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  categoryId: string | null;
  category: TaskCategory | null;
}

interface TasksResponse {
  message: string;
  tasks: Task[];
}

export interface CreateTaskData {
  id?: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate?: string;
}

export interface UpdateTaskData {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  categoryId?: string | null;
}

export const getTaskCategories = async (signal?: AbortSignal) => {
  return apiRequest<{ message: string; categories: TaskCategory[] }>("/api/categories", {
    method: "GET",
    headers: getAuthHeaders(),
    signal,
  });
};

function getAuthHeaders() {
  const token = sessionStorage.getItem("taskflow.auth.token");
  if (!token?.trim()) {
    throw new Error("Please sign in to view your tasks.");
  }
  return { Authorization: `Bearer ${token}` };
}

export const getTasks = async (signal?: AbortSignal) => {
  return apiRequest<TasksResponse>("/api/tasks", {
    method: "GET",
    headers: getAuthHeaders(),
    signal,
  });
};

export const createTask = async (data: CreateTaskData) => {
  const response = await apiRequest<{ message: string; task: Omit<Task, "category"> }>("/api/tasks", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!response?.task?.id) throw new Error("Invalid task response.");
  // The create response contains the task fields without the included category relation.
  return { ...response.task, category: null };
};

export const updateTask = async (id: string, data: UpdateTaskData) => {
  const response = await apiRequest<{ message: string; task: Omit<Task, "category"> }>(
    `/api/tasks/${encodeURIComponent(id)}`,
    { method: "PATCH", headers: getAuthHeaders(), body: JSON.stringify(data) }
  );
  if (!response?.task?.id) throw new Error("Invalid task response.");
  return response.task;
};

export const deleteTask = (id: string) => {
  return apiRequest<{ message: string }>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
};
