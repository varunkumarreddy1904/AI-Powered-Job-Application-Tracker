/**
 * KanbanPage
 * 
 * Full Kanban board page with drag-and-drop status management.
 * Includes the add/edit modal for card interactions.
 */

import React, { useEffect, useState } from 'react';
import { useApplications } from '../hooks/useApplications';
import { useToast } from '../hooks/useToast';
import KanbanBoard from '../components/kanban/KanbanBoard';
import ApplicationForm from '../components/forms/ApplicationForm';
import Modal from '../components/ui/Modal';
import Toast from '../components/ui/Toast';

export default function KanbanPage() {
  const {
    applications,
    setApplications,
    loading,
    fetchApplications,
    createApplication,
    updateApplication,
  } = useApplications();

  const { toasts, addToast, removeToast } = useToast();

  // Modal state
  const [showForm, setShowForm] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Fetch all applications on mount
  useEffect(() => {
    fetchApplications().catch(() => {
      addToast('Failed to load applications', 'error');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Handle status change from Kanban drag-and-drop.
   * Called after optimistic local update — syncs with the backend.
   */
  const handleStatusChange = async (appId, newStatus) => {
    try {
      await updateApplication(appId, { status: newStatus });
      addToast(`Moved to ${newStatus}`, 'success');
    } catch (err) {
      // Revert on failure by re-fetching
      addToast('Failed to update status. Reverting...', 'error');
      fetchApplications();
    }
  };

  const handleEdit = (app) => {
    setEditingApp(app);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditingApp(null);
    setShowForm(true);
  };

  const handleFormSubmit = async (formData) => {
    setFormLoading(true);
    try {
      if (editingApp) {
        await updateApplication(editingApp.id, formData);
        addToast('Application updated', 'success');
      } else {
        await createApplication(formData);
        addToast('Application added', 'success');
      }
      setShowForm(false);
      setEditingApp(null);
    } catch (err) {
      addToast(err.response?.data?.message || 'Something went wrong', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: 1400,
        margin: '0 auto',
        padding: '2rem 1.5rem',
      }}
    >
      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              background: 'linear-gradient(135deg, #e2e8f0, #a5b4fc)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '0.35rem',
            }}
          >
            Kanban Board
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.925rem' }}>
            Drag and drop cards to update application status.
          </p>
        </div>
        <button onClick={handleAdd} className="btn btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Application
        </button>
      </div>

      {/* Kanban Board */}
      {loading ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: '#94a3b8' }}>Loading board...</p>
        </div>
      ) : (
        <KanbanBoard
          applications={applications}
          setApplications={setApplications}
          onStatusChange={handleStatusChange}
          onEdit={handleEdit}
        />
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingApp(null); }}
        title={editingApp ? 'Edit Application' : 'Add New Application'}
      >
        <ApplicationForm
          initialData={editingApp}
          onSubmit={handleFormSubmit}
          loading={formLoading}
        />
      </Modal>

      {/* Toast Notifications */}
      <Toast toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
