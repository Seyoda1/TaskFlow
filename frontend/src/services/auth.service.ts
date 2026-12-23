
import { apiRequest } from "./api";

interface LoginData {
  email: string;
  password: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export const login = (userData: LoginData) => {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

export const register = (userData: RegisterData) => {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};
