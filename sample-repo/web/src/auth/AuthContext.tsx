import type { LoginRequest, LoginResponse } from '@orderdesk/shared';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { api } from '../api/client';

const STORAGE_KEY = 'orderdesk.session';

interface AuthState {
  session: LoginResponse | null;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

function loadSession(): LoginResponse | null {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored ? (JSON.parse(stored) as LoginResponse) : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<LoginResponse | null>(loadSession);

  const login = async (credentials: LoginRequest) => {
    const next = await api.login(credentials);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
  };

  const logout = async () => {
    if (session) await api.logout(session.token).catch(() => undefined);
    window.localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  };

  return <AuthContext.Provider value={{ session, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
