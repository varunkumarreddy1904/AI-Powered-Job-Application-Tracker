/**
 * useApplications Hook
 * 
 * Manages job application data: fetch, create, update, delete.
 * Provides loading and error states for UI feedback.
 */

import { useState, useCallback } from 'react';
import api from '../api/axios';

export function useApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetch all applications for the current user
   * @param {Object} params - Query params (status, search, sortBy, sortOrder)
   */
  const fetchApplications = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/applications', { params });
      setApplications(response.data.data);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch applications';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Create a new application
   * @param {Object} data - Application data
   * @returns {Promise<Object>} Created application
   */
  const createApplication = useCallback(async (data) => {
    const response = await api.post('/applications', data);
    const newApp = response.data.data;
    setApplications((prev) => [newApp, ...prev]);
    return newApp;
  }, []);

  /**
   * Update an existing application
   * @param {number} id - Application ID
   * @param {Object} data - Fields to update
   * @returns {Promise<Object>} Updated application
   */
  const updateApplication = useCallback(async (id, data) => {
    const response = await api.put(`/applications/${id}`, data);
    const updated = response.data.data;
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? updated : app))
    );
    return updated;
  }, []);

  /**
   * Delete an application
   * @param {number} id - Application ID to delete
   */
  const deleteApplication = useCallback(async (id) => {
    await api.delete(`/applications/${id}`);
    setApplications((prev) => prev.filter((app) => app.id !== id));
  }, []);

  return {
    applications,
    setApplications,
    loading,
    error,
    fetchApplications,
    createApplication,
    updateApplication,
    deleteApplication,
  };
}
