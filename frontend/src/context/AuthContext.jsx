import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('inventio_auth_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('inventio_auth_token'));
  const [isLoading, setIsLoading] = useState(true);

  // Initialize and verify authentication state
  useEffect(() => {
    async function verifyAuth() {
      if (token) {
        try {
          const res = await authService.getMe();
          setUser(res.data);
          localStorage.setItem('inventio_auth_user', JSON.stringify(res.data));
        } catch {
          // Token expired or invalid
          logout();
        }
      }
      setIsLoading(false);
    }
    verifyAuth();
  }, [token]);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const res = await authService.login({ email, password });
      const authToken = res.data.token;
      const authUser = res.data.user;

      setToken(authToken);
      setUser(authUser);
      localStorage.setItem('inventio_auth_token', authToken);
      localStorage.setItem('inventio_auth_user', JSON.stringify(authUser));
      return { success: true, user: authUser };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Invalid credentials',
        errors: err.response?.data?.errors,
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = useCallback(async () => {
    try {
      if (token) {
        await authService.logout();
      }
    } catch {
      // Ignore logout request errors
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem('inventio_auth_token');
      localStorage.removeItem('inventio_auth_user');
    }
  }, [token]);

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('inventio_auth_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'admin',
    isStaff: user?.role === 'staff',
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
