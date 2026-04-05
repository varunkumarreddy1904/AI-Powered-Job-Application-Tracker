/**
 * FilterBar Component
 * 
 * Search, filter by status, and sort controls for the application list.
 * Includes an "Add Application" button.
 */

import React from 'react';

const STATUSES = ['All', 'Applied', 'Interview', 'Offer', 'Rejected'];
const SORT_OPTIONS = [
  { value: 'created_at', label: 'Date Added' },
  { value: 'applied_date', label: 'Applied Date' },
  { value: 'company_name', label: 'Company Name' },
  { value: 'status', label: 'Status' },
];

export default function FilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
  sortOrder,
  onSortOrderChange,
  onAddClick,
}) {
  return (
    <div
      className="glass-card"
      style={{
        padding: '1rem 1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '0.75rem',
      }}
    >
      {/* Search */}
      <div style={{ flex: '1 1 220px', position: 'relative' }}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#64748b"
          strokeWidth="2"
          style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="form-input"
          placeholder="Search company or role..."
          style={{ paddingLeft: '2.5rem' }}
        />
      </div>

      {/* Status Filter */}
      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        className="form-input"
        style={{ width: 'auto', minWidth: 130, cursor: 'pointer' }}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s === 'All' ? '' : s}>
            {s === 'All' ? '🔍 All Statuses' : s}
          </option>
        ))}
      </select>

      {/* Sort By */}
      <select
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value)}
        className="form-input"
        style={{ width: 'auto', minWidth: 140, cursor: 'pointer' }}
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            ↕ {opt.label}
          </option>
        ))}
      </select>

      {/* Sort Order Toggle */}
      <button
        onClick={() => onSortOrderChange(sortOrder === 'desc' ? 'asc' : 'desc')}
        className="btn btn-secondary"
        style={{ padding: '0.65rem 0.85rem' }}
        title={sortOrder === 'desc' ? 'Descending' : 'Ascending'}
      >
        {sortOrder === 'desc' ? '↓ Desc' : '↑ Asc'}
      </button>

      {/* Add Button */}
      <button
        onClick={onAddClick}
        className="btn btn-primary"
        style={{ marginLeft: 'auto' }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Add Application
      </button>
    </div>
  );
}
