
const API_URL = import.meta.env.VITE_API_URL;

type RequestOptions = RequestInit;

export const apiRequest = async (
  endpoint: string,
  options: RequestOptions = {}
) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};
