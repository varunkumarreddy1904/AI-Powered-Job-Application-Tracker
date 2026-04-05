/**
 * useToast Hook
 * 
 * Manages toast notification state. Supports success, error, and info types.
 * Toasts auto-dismiss after a configurable duration.
 */

import { useState, useCallback, useRef } from 'react';

let toastIdCounter = 0;

export function useToast() {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  /**
   * Add a toast notification
   * @param {string} message - Toast message
   * @param {'success'|'error'|'info'} type - Toast variant
   * @param {number} duration - Auto-dismiss time in ms (default 4000)
   */
  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++toastIdCounter;

    setToasts((prev) => [...prev, { id, message, type, exiting: false }]);

    // Set up auto-dismiss timer
    timersRef.current[id] = setTimeout(() => {
      // Start exit animation
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
      );
      // Remove after animation completes
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        delete timersRef.current[id];
      }, 300);
    }, duration);
  }, []);

  /**
   * Manually dismiss a toast
   * @param {number} id - Toast ID to dismiss
   */
  const removeToast = useCallback((id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 300);
  }, []);

  return { toasts, addToast, removeToast };
}
