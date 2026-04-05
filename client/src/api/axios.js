/**
 * Axios Instance
 * 
 * Pre-configured axios client for API communication.
 * - Sets the base URL for all requests
 * - Automatically attaches JWT token from localStorage
 * - Handles 401 responses by clearing auth and redirecting to login
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor ────────────────────────────────────────
// Attaches the JWT Bearer token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jat_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ───────────────────────────────────────
// Handles 401 Unauthorized by clearing stale auth data
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear stored auth
      localStorage.removeItem('jat_token');
      localStorage.removeItem('jat_user');

      // Redirect to login page (avoid redirect loops)
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
