import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AuthContext, type AuthContextValue, type AuthCredentials, type LocalUser } from './authContextValue';
import { API_URL } from '../config/api';


const isSuccessful = (status: number) => status >= 200 && status < 300;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [hydrating, setHydrating] = useState(true);

  const refreshUser = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        credentials: 'include',
      });

      if (!isSuccessful(response.status)) {
        setUser(null);
        return { success: false, error: 'Your session is no longer valid.' };
      }

      const result = await response.json() as { success?: boolean; message?: string; user?: LocalUser };
      const nextUser = result.user ?? null;
      setUser(nextUser);
      return { success: Boolean(nextUser), error: nextUser ? undefined : result.message };
    } catch {
      setUser(null);
      return { success: false, error: 'Unable to restore your session.' };
    }
  };

  useEffect(() => {
    void refreshUser().finally(() => setHydrating(false));
  }, []);

  const login = async (credentials: AuthCredentials): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(credentials),
      });

      const result = await response.json() as { success?: boolean; message?: string; user?: LocalUser };
      if (!isSuccessful(response.status) || !result.user) {
        return { success: false, error: result.message ?? 'Unable to log in.' };
      }

      setUser(result.user);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to contact the authentication service.' };
    }
  };

  const register = async (payload: Omit<LocalUser, 'id'>, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fullName: payload.fullName,
          email: payload.email,
          phone: payload.phone,
          role: payload.role,
          password,
        }),
      });

      const result = await response.json() as { success?: boolean; message?: string; user?: LocalUser };
      if (!isSuccessful(response.status) || !result.user) {
        return { success: false, error: result.message ?? 'Unable to create account.' };
      }

      setUser(result.user);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to create account.' };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      setUser(null);
    }
  };

  const updateProfile = async (updates: { fullName: string; phone?: string | null }): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(updates),
      });

      const result = await response.json() as { success?: boolean; message?: string; user?: LocalUser };
      if (!isSuccessful(response.status) || !result.user) {
        return { success: false, error: result.message ?? 'Unable to update profile.' };
      }

      setUser(result.user);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to update profile.' };
    }
  };

  const value = useMemo<AuthContextValue>(() => ({
    user,
    login,
    logout,
    updateProfile,
    refreshUser,
    register,
  }), [user]);

  return <AuthContext.Provider value={value}>{hydrating ? null : children}</AuthContext.Provider>;
};
