import { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth(): AuthState {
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

  return {
    user,
    token,
    isLoading,
    isAuthenticated: !!token && !!user,
  };
}