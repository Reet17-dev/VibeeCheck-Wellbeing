import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '@/types';
import { storage } from '@/lib/storage';

interface AuthContextValue {
  user: User | null;
  login: (email: string, name?: string) => void;
  logout: () => void;
  updateProfile: (name: string, email: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => storage.getUser());

  useEffect(() => {
    if (user) storage.saveUser(user);
    else storage.clearUser();
  }, [user]);

  const login = (email: string, name?: string) => {
    const displayName = name || email.split('@')[0].replace(/[._]/g, ' ');
    setUser({ email, name: displayName });
  };

  const logout = () => setUser(null);

  const updateProfile = (name: string, email: string) => {
    setUser({ name, email });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
