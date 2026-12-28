import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { ApiError } from "../services/api";
import { getCurrentUser, login as loginRequest } from "../services/auth.service";
import type { CurrentUserResponse, LoginData } from "../services/auth.service";

const TOKEN_KEY = "taskflow.auth.token";

export interface SessionUser {
  id: string;
  name?: string;
  email?: string;
}

interface AuthContextValue {
  user: SessionUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginData) => Promise<void>;
  logout: () => void;
  retrySession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);
  const verification = useRef<{
    token: string;
    promise: Promise<CurrentUserResponse>;
  } | null>(null);

  const retrySession = useCallback(async () => {
    const current = ++generation.current;
    setIsLoading(true);
    setUser(null);
    setError(null);

    let token: string | null;
    try {
      token = sessionStorage.getItem(TOKEN_KEY);
      if (!token || !token.trim()) {
        if (token !== null) sessionStorage.removeItem(TOKEN_KEY);
        setIsLoading(false);
        return;
      }
    } catch {
      setError("Session storage is unavailable. Please sign in again.");
      setIsLoading(false);
      return;
    }

    // Reuse an in-flight check when Strict Mode repeats the effect.
    if (!verification.current || verification.current.token !== token) {
      verification.current = { token, promise: getCurrentUser(token) };
    }
    const pending = verification.current;

    try {
      const response = await pending.promise;
      if (current !== generation.current) return;
      if (typeof response?.user?.userId !== "string" || !response.user.userId.trim()) {
        throw new Error("Invalid session response");
      }
      setUser({ id: response.user.userId });
    } catch (cause) {
      if (current !== generation.current) return;
      if (cause instanceof ApiError && cause.status === 401) {
        try {
          sessionStorage.removeItem(TOKEN_KEY);
          setError("Your session has expired. Please sign in again.");
        } catch {
          setError("Unable to clear the stored session. Check browser storage settings.");
        }
      } else {
        setError(
          "Unable to verify your session. Check your connection and retry."
        );
      }
    } finally {
      if (verification.current === pending) verification.current = null;
      if (current === generation.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void retrySession();
    return () => {
      generation.current++;
    };
  }, [retrySession]);

  const login = useCallback(async (credentials: LoginData) => {
    const current = ++generation.current;
    setIsLoading(true);
    setError(null);
    setUser(null);
    try {
      const response = await loginRequest(credentials);
      if (current !== generation.current) throw new Error("Login was cancelled.");
      if (
        typeof response?.token !== "string" ||
        !response.token.trim() ||
        typeof response.user?.id !== "string" ||
        !response.user.id.trim()
      ) {
        throw new Error("Invalid login response.");
      }
      try {
        sessionStorage.setItem(TOKEN_KEY, response.token);
      } catch {
        throw new Error("Unable to store the session. Check browser storage settings.");
      }
      setUser(response.user);
    } catch (cause) {
      if (current === generation.current) {
        setError(cause instanceof Error ? cause.message : "Login failed.");
      }
      throw cause;
    } finally {
      if (current === generation.current) setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    generation.current++;
    verification.current = null;
    setUser(null);
    setIsLoading(false);
    setError(null);
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      setError("Unable to clear the stored session. Check browser storage settings.");
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        error,
        login,
        logout,
        retrySession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
