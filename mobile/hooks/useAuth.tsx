import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { storage } from '../services/storage';
import { User } from '../types';
import { authAPI } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, fullName: string, role: 'company' | 'client') => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [savedToken, savedUser] = await Promise.all([
          storage.getToken(),
          storage.getUser(),
        ]);
        setToken(savedToken);
        setUser(savedUser);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  async function login(email: string, password: string): Promise<User> {
    const res = await authAPI.login(email, password);
    await storage.saveToken(res.token);
    await storage.saveUser(res.user);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }
  
  async function register(
    email: string,
    password: string,
    fullName: string,
    role: 'company' | 'client'
  ): Promise<User> {
    const res = await authAPI.register(email, password, fullName, role);
    await storage.saveToken(res.token);
    await storage.saveUser(res.user);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }
  
  async function logout(): Promise<void> {
    setToken(null);
    setUser(null);
    await storage.clear();
  }

  return (
    <AuthContext.Provider value={{
      user, token, isLoading,
      isAuthenticated: !!token && !!user,
      login, register, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}