import { createContext, useContext, useRef, useState, useCallback, type ReactNode } from "react";
import { API_BASE } from "@/config/api";

interface AuthState {
  token: string | null;
  connected: boolean;
}

interface AuthContextValue extends AuthState {
  /** Make an authenticated GET to the API. Returns null on failure. */
  apiFetch: <T>(endpoint: string) => Promise<T | null>;
  /** Make an authenticated POST to the API. Returns null on failure. */
  apiPost: <T>(endpoint: string, body?: unknown) => Promise<T | null>;
  /** Make an authenticated DELETE to the API. Returns null on failure. */
  apiDelete: <T>(endpoint: string) => Promise<T | null>;
  /** Download a file via authenticated fetch, triggers browser save. */
  apiDownload: (endpoint: string, filename: string) => Promise<void>;
  /** Re-authenticate as a different user/role (e.g. upgrade from view_only to ds). */
  loginAs: (name: string, role: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  token: null,
  connected: false,
  apiFetch: async () => null,
  apiPost: async () => null,
  apiDelete: async () => null,
  apiDownload: async () => {},
  loginAs: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const tokenRef = useRef<string | null>(null);
  const roleRef = useRef<{ name: string; role: string }>({ name: "Viewer", role: "view_only" });
  const [connected, setConnected] = useState(false);

  // Authenticate with the API. Stores token + role for later re-auth on 401.
  // No auto-login on mount — AccessGate handles all auth paths to avoid
  // a race where a view_only auto-login overwrites the ds token.
  const login = useCallback(async (name = "Viewer", role = "view_only") => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role }),
      });
      if (!res.ok) throw new Error(`Login failed: ${res.status}`);
      const data = await res.json();
      tokenRef.current = data.token;
      roleRef.current = { name, role };
      setConnected(true);
    } catch {
      tokenRef.current = null;
      setConnected(false);
    }
  }, []);

  // Re-authenticate with the last-used role (avoids defaulting to view_only on 401 retry).
  const reAuth = useCallback(async () => {
    const { name, role } = roleRef.current;
    await login(name, role);
  }, [login]);

  // Authenticated fetch helper. Re-authenticates once on 401.
  const apiFetch = useCallback(async <T,>(endpoint: string): Promise<T | null> => {
    const tryFetch = async (): Promise<T | null> => {
      if (!tokenRef.current) {
        await reAuth();
        if (!tokenRef.current) return null;
      }
      const res = await fetch(`${API_BASE}${endpoint}`, {
        headers: { Authorization: `Bearer ${tokenRef.current}` },
      });
      if (res.status === 401) {
        // Token expired — re-authenticate once with the current role
        await reAuth();
        if (!tokenRef.current) return null;
        const retry = await fetch(`${API_BASE}${endpoint}`, {
          headers: { Authorization: `Bearer ${tokenRef.current}` },
        });
        if (!retry.ok) return null;
        return retry.json();
      }
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}`) as Error & { httpError: true; status: number };
        err.httpError = true;
        err.status = res.status;
        throw err;
      }
      return res.json();
    };

    try {
      const result = await tryFetch();
      setConnected(result !== null);
      return result;
    } catch (err) {
      if (err && typeof err === 'object' && 'httpError' in err) {
        // API is reachable but returned a non-2xx — stay connected, let the error propagate
        setConnected(true);
        throw err;
      }
      setConnected(false);
      return null;
    }
  }, [reAuth]);

  // Authenticated POST helper. Same re-auth logic as apiFetch. Accepts optional JSON body.
  const apiPost = useCallback(async <T,>(endpoint: string, body?: unknown): Promise<T | null> => {
    const buildHeaders = () => {
      const h: Record<string, string> = { Authorization: `Bearer ${tokenRef.current}` };
      if (body !== undefined) h["Content-Type"] = "application/json";
      return h;
    };
    const bodyStr = body !== undefined ? JSON.stringify(body) : undefined;

    const tryPost = async (): Promise<T | null> => {
      if (!tokenRef.current) {
        await reAuth();
        if (!tokenRef.current) return null;
      }
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: buildHeaders(),
        body: bodyStr,
      });
      if (res.status === 401) {
        await reAuth();
        if (!tokenRef.current) return null;
        const retry = await fetch(`${API_BASE}${endpoint}`, {
          method: "POST",
          headers: buildHeaders(),
          body: bodyStr,
        });
        if (!retry.ok) return null;
        return retry.json();
      }
      if (!res.ok) return null;
      return res.json();
    };

    try {
      const result = await tryPost();
      setConnected(result !== null);
      return result;
    } catch {
      setConnected(false);
      return null;
    }
  }, [reAuth]);

  // Authenticated DELETE helper. Same re-auth logic as apiFetch.
  const apiDelete = useCallback(async <T,>(endpoint: string): Promise<T | null> => {
    const tryDelete = async (): Promise<T | null> => {
      if (!tokenRef.current) {
        await reAuth();
        if (!tokenRef.current) return null;
      }
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tokenRef.current}` },
      });
      if (res.status === 401) {
        await reAuth();
        if (!tokenRef.current) return null;
        const retry = await fetch(`${API_BASE}${endpoint}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${tokenRef.current}` },
        });
        if (!retry.ok) return null;
        return retry.json();
      }
      if (!res.ok) return null;
      return res.json();
    };

    try {
      const result = await tryDelete();
      setConnected(result !== null);
      return result;
    } catch {
      setConnected(false);
      return null;
    }
  }, [reAuth]);

  // Re-authenticate as a different user/role (e.g. upgrade from view_only to ds)
  const loginAs = useCallback(async (name: string, role: string) => {
    await login(name, role);
  }, [login]);

  // Authenticated file download — fetches as blob and triggers browser save dialog
  const apiDownload = useCallback(async (endpoint: string, filename: string): Promise<void> => {
    if (!tokenRef.current) {
      await reAuth();
      if (!tokenRef.current) return;
    }
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { Authorization: `Bearer ${tokenRef.current}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, [reAuth]);

  return (
    <AuthContext.Provider value={{ token: tokenRef.current, connected, apiFetch, apiPost, apiDelete, apiDownload, loginAs }}>
      {children}
    </AuthContext.Provider>
  );
}
