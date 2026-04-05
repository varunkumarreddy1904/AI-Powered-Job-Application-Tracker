/**
 * DashboardPage
 * 
 * Main page showing all job applications in a table view.
 * Includes stats overview, filter/search/sort bar, add/edit modal, and delete confirmation.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useApplications } from '../hooks/useApplications';
import { useToast } from '../hooks/useToast';
import StatsOverview from '../components/dashboard/StatsOverview';
import FilterBar from '../components/dashboard/FilterBar';
import ApplicationTable from '../components/dashboard/ApplicationTable';
import ApplicationForm from '../components/forms/ApplicationForm';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toast from '../components/ui/Toast';

export default function DashboardPage() {
  const {
    applications,
    loading,
    fetchApplications,
    createApplication,
    updateApplication,
    deleteApplication,
  } = useApplications();

  const { toasts, addToast, removeToast } = useToast();

  // Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');

  // Modal state
  const [showForm, setShowForm] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Delete confirmation state
  const [deletingApp, setDeletingApp] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Fetch applications on mount and when filters change
  const loadApplications = useCallback(() => {
    fetchApplications({
      status: statusFilter || undefined,
      search: search || undefined,
      sortBy,
      sortOrder,
    }).catch(() => {
      addToast('Failed to load applications', 'error');
    });
  }, [fetchApplications, statusFilter, search, sortBy, sortOrder, addToast]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  // ─── Handlers ─────────────────────────────────────────────

  const handleAdd = () => {
    setEditingApp(null);
    setShowForm(true);
  };

  const handleEdit = (app) => {
    setEditingApp(app);
    setShowForm(true);
  };

  const handleFormSubmit = async (formData) => {
    setFormLoading(true);
    try {
      if (editingApp) {
        await updateApplication(editingApp.id, formData);
        addToast('Application updated successfully', 'success');
      } else {
        await createApplication(formData);
        addToast('Application added successfully', 'success');
      }
      setShowForm(false);
      setEditingApp(null);
    } catch (err) {
      addToast(err.response?.data?.message || 'Something went wrong', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteClick = (app) => {
    setDeletingApp(app);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingApp) return;
    setDeleteLoading(true);
    try {
      await deleteApplication(deletingApp.id);
      addToast('Application deleted', 'success');
      setDeletingApp(null);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '2rem 1.5rem',
      }}
    >
      {/* Page Header */}
      <div style={{ marginBottom: '1.5rem' }}>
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
          Dashboard
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.925rem' }}>
          Track and manage all your job applications in one place.
        </p>
      </div>

      {/* Stats Overview */}
      <StatsOverview applications={applications} />

      {/* Filter Bar */}
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        onAddClick={handleAdd}
      />

      {/* Applications Table */}
      {loading ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: '#94a3b8', fontSize: '1rem' }}>Loading applications...</p>
        </div>
      ) : (
        <ApplicationTable
          applications={applications}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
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

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingApp}
        onClose={() => setDeletingApp(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Application"
        message={`Are you sure you want to delete your application for "${deletingApp?.role}" at "${deletingApp?.company_name}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={deleteLoading}
      />

      {/* Toast Notifications */}
      <Toast toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
