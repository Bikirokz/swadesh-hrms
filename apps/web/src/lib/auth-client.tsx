'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { getBrowserCookie } from './format';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001/api/v1';

export type UserRole = 'EMPLOYEE' | 'MANAGER' | 'HR' | 'ADMIN';

export interface AuthSessionUser {
  id: string;
  employeeCode: string;
  name: string;
  role: UserRole;
}

export class ApiError extends Error {
  status: number;
  code: string;
  details: Record<string, unknown>;

  constructor(
    status: number,
    code: string,
    message: string,
    details: Record<string, unknown> = {},
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface LoginPayload {
  accessToken: string;
  csrfToken?: string;
  mustChangePassword: boolean;
  locationConsentRequired: boolean;
  user: AuthSessionUser;
}

interface AuthContextValue {
  user: AuthSessionUser | null;
  mustChangePassword: boolean;
  locationConsentRequired: boolean;
  loading: boolean;
  login: (employeeCode: string, password: string) => Promise<LoginPayload>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<LoginPayload | null>;
  clearConsentFlag: () => void;
  apiFetch: <T>(path: string, init?: RequestInit) => Promise<T>;
  apiFetchBlob: (path: string) => Promise<Blob>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function parseErrorResponse(res: Response): Promise<ApiError> {
  try {
    const body = (await res.json()) as {
      code?: string;
      message?: string;
      details?: Record<string, unknown>;
    };
    return new ApiError(
      res.status,
      body.code ?? 'API_ERROR',
      body.message ?? `Request failed (${res.status})`,
      body.details ?? {},
    );
  } catch {
    return new ApiError(res.status, 'API_ERROR', `Request failed (${res.status})`);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [locationConsentRequired, setLocationConsentRequired] = useState(false);
  const [loading, setLoading] = useState(true);

  const accessTokenRef = useRef<string | null>(null);
  const csrfTokenRef = useRef<string | null>(null);
  const refreshPromiseRef = useRef<Promise<LoginPayload | null> | null>(null);

  const applySession = useCallback((data: LoginPayload | null) => {
    if (!data) {
      accessTokenRef.current = null;
      csrfTokenRef.current = null;
      setUser(null);
      setMustChangePassword(false);
      setLocationConsentRequired(false);
      return;
    }
    accessTokenRef.current = data.accessToken;
    csrfTokenRef.current = data.csrfToken ?? getBrowserCookie('hrms_csrf_token');
    setUser(data.user);
    setMustChangePassword(Boolean(data.mustChangePassword));
    setLocationConsentRequired(Boolean(data.locationConsentRequired));
  }, []);

  const refreshSession = useCallback(async (): Promise<LoginPayload | null> => {
    if (refreshPromiseRef.current) return refreshPromiseRef.current;

    const promise = (async () => {
      const csrf = csrfTokenRef.current ?? getBrowserCookie('hrms_csrf_token');
      if (!csrf) {
        applySession(null);
        return null;
      }
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Client-Type': 'web',
            'X-CSRF-Token': csrf,
          },
          body: JSON.stringify({ client: 'web' }),
        });
        if (!res.ok) {
          applySession(null);
          return null;
        }
        const data = (await res.json()) as LoginPayload;
        applySession(data);
        return data;
      } catch {
        applySession(null);
        return null;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = promise;
    return promise;
  }, [applySession]);

  useEffect(() => {
    let active = true;
    void (async () => {
      await refreshSession();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshSession]);

  const login = useCallback(
    async (employeeCode: string, password: string): Promise<LoginPayload> => {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Type': 'web',
        },
        body: JSON.stringify({
          employee_code: employeeCode.trim().toUpperCase(),
          password,
          client: 'web',
        }),
      });
      if (!res.ok) throw await parseErrorResponse(res);
      const data = (await res.json()) as LoginPayload;
      applySession(data);
      return data;
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    const csrf = csrfTokenRef.current ?? getBrowserCookie('hrms_csrf_token') ?? '';
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Type': 'web',
        ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
      },
      body: JSON.stringify({}),
    }).catch(() => undefined);
    applySession(null);
  }, [applySession]);

  const apiFetch = useCallback(
    async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
      const doFetch = async (token: string | null) => {
        const headers = new Headers(init.headers);
        headers.set('X-Client-Type', 'web');
        if (token) headers.set('Authorization', `Bearer ${token}`);
        if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
          headers.set('Content-Type', 'application/json');
        }
        return fetch(`${API_BASE_URL}${path}`, {
          ...init,
          credentials: 'include',
          headers,
        });
      };

      let res = await doFetch(accessTokenRef.current);
      if (res.status === 401 && !path.startsWith('/auth/')) {
        const refreshed = await refreshSession();
        if (refreshed?.accessToken) {
          res = await doFetch(refreshed.accessToken);
        }
      }
      if (!res.ok) throw await parseErrorResponse(res);
      const contentType = res.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        return (await res.json()) as T;
      }
      return (await res.text()) as unknown as T;
    },
    [refreshSession],
  );

  const apiFetchBlob = useCallback(
    async (path: string): Promise<Blob> => {
      const doFetch = async (token: string | null) => {
        const headers = new Headers();
        headers.set('X-Client-Type', 'web');
        if (token) headers.set('Authorization', `Bearer ${token}`);
        return fetch(`${API_BASE_URL}${path}`, {
          credentials: 'include',
          headers,
        });
      };
      let res = await doFetch(accessTokenRef.current);
      if (res.status === 401 && !path.startsWith('/auth/')) {
        const refreshed = await refreshSession();
        if (refreshed?.accessToken) {
          res = await doFetch(refreshed.accessToken);
        }
      }
      if (!res.ok) throw await parseErrorResponse(res);
      return res.blob();
    },
    [refreshSession],
  );

  const clearConsentFlag = useCallback(() => {
    setLocationConsentRequired(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        mustChangePassword,
        locationConsentRequired,
        loading,
        login,
        logout,
        refreshSession,
        clearConsentFlag,
        apiFetch,
        apiFetchBlob,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
