import { useState, useCallback } from 'react';
import { loginUser, registerUser } from '../api/authApi';
import {
  getAuthToken,
  getStoredUser,
  setAuthToken,
  setStoredUser,
  clearAuthStorage,
} from '../utils/storage';

export function useAuth() {
  const [token, setToken] = useState(() => getAuthToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [authLoading, setAuthLoading] = useState(false);

  const isAuthenticated = Boolean(token && user);

  const persistSession = useCallback((nextToken, nextUser) => {
    setAuthToken(nextToken);
    setStoredUser(nextUser);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      setAuthLoading(true);
      try {
        const data = await loginUser({ email, password });
        persistSession(data.token, data.user);
        return data;
      } finally {
        setAuthLoading(false);
      }
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      setAuthLoading(true);
      try {
        const data = await registerUser({ name, email, password });
        persistSession(data.token, data.user);
        return data;
      } finally {
        setAuthLoading(false);
      }
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    clearAuthStorage();
    setToken('');
    setUser(null);
  }, []);

  return {
    token,
    user,
    isAuthenticated,
    authLoading,
    login,
    register,
    logout,
  };
}
