/**
 * ApplicationForm Component
 * 
 * Form for creating or editing a job application.
 * Used inside a Modal. Handles validation and submits to parent via onSubmit.
 */

import React, { useState, useEffect } from 'react';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function ApplicationForm({ initialData, onSubmit, loading }) {
  const isEditing = !!initialData;

  const [formData, setFormData] = useState({
    company_name: '',
    role: '',
    job_link: '',
    status: 'Applied',
    applied_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const [errors, setErrors] = useState({});

  // Populate form when editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        company_name: initialData.company_name || '',
        role: initialData.role || '',
        job_link: initialData.job_link || '',
        status: initialData.status || 'Applied',
        applied_date: initialData.applied_date
          ? new Date(initialData.applied_date).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        notes: initialData.notes || '',
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.company_name.trim()) newErrors.company_name = 'Company name is required';
    if (!formData.role.trim()) newErrors.role = 'Role is required';
    if (!formData.applied_date) newErrors.applied_date = 'Applied date is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(formData);
  };

  const fieldStyle = {
    marginBottom: '1.25rem',
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '0.5rem',
    color: '#cbd5e1',
    fontSize: '0.875rem',
    fontWeight: 500,
  };

  const errorStyle = {
    color: '#f87171',
    fontSize: '0.8rem',
    marginTop: '0.35rem',
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Company Name */}
      <div style={fieldStyle}>
        <label htmlFor="app-company" style={labelStyle}>Company Name *</label>
        <input
          id="app-company"
          type="text"
          name="company_name"
          value={formData.company_name}
          onChange={handleChange}
          className="form-input"
          placeholder="e.g. Google, Microsoft"
        />
        {errors.company_name && <p style={errorStyle}>{errors.company_name}</p>}
      </div>

      {/* Role */}
      <div style={fieldStyle}>
        <label htmlFor="app-role" style={labelStyle}>Role / Position *</label>
        <input
          id="app-role"
          type="text"
          name="role"
          value={formData.role}
          onChange={handleChange}
          className="form-input"
          placeholder="e.g. Frontend Developer"
        />
        {errors.role && <p style={errorStyle}>{errors.role}</p>}
      </div>

      {/* Two-column row: Status + Date */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', ...fieldStyle }}>
        <div>
          <label htmlFor="app-status" style={labelStyle}>Status</label>
          <select
            id="app-status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="form-input"
            style={{ cursor: 'pointer' }}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="app-date" style={labelStyle}>Applied Date *</label>
          <input
            id="app-date"
            type="date"
            name="applied_date"
            value={formData.applied_date}
            onChange={handleChange}
            className="form-input"
          />
          {errors.applied_date && <p style={errorStyle}>{errors.applied_date}</p>}
        </div>
      </div>

      {/* Job Link */}
      <div style={fieldStyle}>
        <label htmlFor="app-link" style={labelStyle}>Job Link</label>
        <input
          id="app-link"
          type="url"
          name="job_link"
          value={formData.job_link}
          onChange={handleChange}
          className="form-input"
          placeholder="https://careers.example.com/..."
        />
      </div>

      {/* Notes */}
      <div style={fieldStyle}>
        <label htmlFor="app-notes" style={labelStyle}>Notes</label>
        <textarea
          id="app-notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          className="form-input"
          placeholder="Any additional notes about this application..."
          rows={3}
          style={{ resize: 'vertical', minHeight: 80 }}
        />
      </div>

      {/* Submit Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading
            ? (isEditing ? 'Saving...' : 'Adding...')
            : (isEditing ? 'Save Changes' : 'Add Application')
          }
        </button>
      </div>
    </form>
  );
}
