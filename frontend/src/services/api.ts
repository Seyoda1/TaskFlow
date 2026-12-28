
const API_URL = import.meta.env.VITE_API_URL;

type RequestOptions = RequestInit;

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const apiRequest = async <T = unknown>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> => {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (!response.ok) {
      throw new ApiError("Something went wrong", response.status);
    }
    throw error;
  }

  if (!response.ok) {
    throw new ApiError(data?.message || "Something went wrong", response.status);
  }

  return data as T;
};
