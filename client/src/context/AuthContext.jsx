/**
 * Auth Context
 * 
 * Provides authentication state and methods to the entire app.
 * Stores JWT token and user info in localStorage for persistence.
 * Wraps the app so any component can access auth via useAuth().
 */

import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

/**
 * AuthProvider component — wraps the app to provide auth state
 */
export function AuthProvider({ children }) {
  // Initialize state from localStorage (persists across page reloads)
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('jat_user');
    return stored ? JSON.parse(stored) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('jat_token') || null;
  });

  /**
   * Register a new user account
   * @param {string} name
   * @param {string} email
   * @param {string} password
   * @returns {Promise<Object>} The registered user data
   */
  const register = useCallback(async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    const { user: userData, token: newToken } = response.data.data;

    // Persist auth data
    localStorage.setItem('jat_token', newToken);
    localStorage.setItem('jat_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);

    return userData;
  }, []);

  /**
   * Log in an existing user
   * @param {string} email
   * @param {string} password
   * @returns {Promise<Object>} The logged-in user data
   */
  const login = useCallback(async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { user: userData, token: newToken } = response.data.data;

    // Persist auth data
    localStorage.setItem('jat_token', newToken);
    localStorage.setItem('jat_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);

    return userData;
  }, []);

  /**
   * Log out the current user — clears all stored auth data
   */
  const logout = useCallback(() => {
    localStorage.removeItem('jat_token');
    localStorage.removeItem('jat_user');
    setToken(null);
    setUser(null);
  }, []);

  // Whether the user is currently authenticated
  const isAuthenticated = !!token && !!user;

  // Memoize the context value to avoid unnecessary re-renders
  const value = useMemo(
    () => ({ user, token, isAuthenticated, register, login, logout }),
    [user, token, isAuthenticated, register, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to access auth context from any component
 * @returns {{ user, token, isAuthenticated, register, login, logout }}
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
