import { createContext, useContext, useState, type ReactNode } from 'react';
import { api } from '../lib/api';

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'technician';
}

interface AuthContextValue {
  user: CurrentUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(() => {
    const stored = localStorage.getItem('ai_bos_user');
    return stored ? JSON.parse(stored) : null;
  });

  async function login(email: string, password: string) {
    const { data } = await api.post('/api/v1/auth/login', { email, password });
    localStorage.setItem('ai_bos_token', data.accessToken);
    localStorage.setItem('ai_bos_user', JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem('ai_bos_token');
    localStorage.removeItem('ai_bos_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phai duoc dung ben trong AuthProvider');
  return ctx;
}
