'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as authApi from '@/services/auth';
import { getHomeForRole } from '@/utils/roles';

const AuthContext = createContext(null);

const readStoredUser = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('nn_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('nn_token', nextToken);
    localStorage.setItem('nn_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('nn_token');
    localStorage.removeItem('nn_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      const storedToken = localStorage.getItem('nn_token');
      const storedUser = readStoredUser();

      if (!storedToken) {
        setLoading(false);
        return;
      }

      setToken(storedToken);
      setUser(storedUser);

      try {
        const { data } = await authApi.getMe();
        setUser(data.data);
        localStorage.setItem('nn_user', JSON.stringify(data.data));
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, [clearSession]);

  const handleAuthSuccess = useCallback(
    (payload, { redirect = true } = {}) => {
      persistSession(payload.token, payload.user);

      if (!payload.user.isEmailVerified) {
        router.push(`/verify-email?email=${encodeURIComponent(payload.user.email)}`);
        return payload;
      }

      if (redirect) {
        router.push(getHomeForRole(payload.user.role));
      }

      return payload;
    },
    [persistSession, router]
  );

  const register = useCallback(
    async (formData) => {
      const { data } = await authApi.register(formData);
      return handleAuthSuccess(data.data);
    },
    [handleAuthSuccess]
  );

  const login = useCallback(
    async (formData) => {
      const { data } = await authApi.login(formData);
      return handleAuthSuccess(data.data);
    },
    [handleAuthSuccess]
  );

  const verifyEmail = useCallback(
    async (formData) => {
      const { data } = await authApi.verifyOtp(formData);
      return handleAuthSuccess(data.data);
    },
    [handleAuthSuccess]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore network errors on logout
    } finally {
      clearSession();
      router.push('/login');
    }
  }, [clearSession, router]);

  const refreshUser = useCallback(async () => {
    const { data } = await authApi.getMe();
    setUser(data.data);
    localStorage.setItem('nn_user', JSON.stringify(data.data));
    return data.data;
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      register,
      login,
      verifyEmail,
      logout,
      refreshUser,
      clearSession,
    }),
    [user, token, loading, register, login, verifyEmail, logout, refreshUser, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
