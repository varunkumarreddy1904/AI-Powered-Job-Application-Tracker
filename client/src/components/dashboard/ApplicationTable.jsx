/**
 * ApplicationTable Component
 * 
 * Displays applications in a styled table with status badges
 * and action buttons (edit, delete, open link).
 */

import React from 'react';

/** Returns the CSS class for a status badge */
function getBadgeClass(status) {
  const map = {
    Applied: 'badge-applied',
    Interview: 'badge-interview',
    Offer: 'badge-offer',
    Rejected: 'badge-rejected',
  };
  return `badge ${map[status] || 'badge-applied'}`;
}

/** Format a date string to human-readable format */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function ApplicationTable({ applications, onEdit, onDelete }) {
  if (applications.length === 0) {
    return (
      <div
        className="glass-card"
        style={{
          padding: '3rem',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
        <h3 style={{ color: '#e2e8f0', fontWeight: 600, marginBottom: '0.5rem' }}>
          No Applications Yet
        </h3>
        <p style={{ color: '#94a3b8', fontSize: '0.925rem' }}>
          Click &ldquo;Add Application&rdquo; to start tracking your job search.
        </p>
      </div>
    );
  }

  const thStyle = {
    padding: '0.85rem 1rem',
    textAlign: 'left',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
  };

  const tdStyle = {
    padding: '0.85rem 1rem',
    fontSize: '0.9rem',
    color: '#e2e8f0',
    borderBottom: '1px solid rgba(148, 163, 184, 0.05)',
  };

  return (
    <div
      className="glass-card"
      style={{ overflow: 'hidden' }}
    >
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={thStyle}>Company</th>
              <th style={thStyle}>Role</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Applied</th>
              <th style={thStyle}>Notes</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app, index) => (
              <tr
                key={app.id}
                style={{
                  transition: 'background 0.2s',
                  animation: `fadeIn 0.3s ease-out ${index * 0.05}s both`,
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(99, 102, 241, 0.03)')}
                onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                {/* Company */}
                <td style={tdStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))',
                        border: '1px solid rgba(99,102,241,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        color: '#a5b4fc',
                        flexShrink: 0,
                      }}
                    >
                      {app.company_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{app.company_name}</div>
                      {app.job_link && (
                        <a
                          href={app.job_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: '0.75rem', color: '#818cf8', textDecoration: 'none' }}
                        >
                          View Posting ↗
                        </a>
                      )}
                    </div>
                  </div>
                </td>

                {/* Role */}
                <td style={tdStyle}>{app.role}</td>

                {/* Status */}
                <td style={tdStyle}>
                  <span className={getBadgeClass(app.status)}>{app.status}</span>
                </td>

                {/* Applied Date */}
                <td style={{ ...tdStyle, color: '#94a3b8' }}>{formatDate(app.applied_date)}</td>

                {/* Notes */}
                <td
                  style={{
                    ...tdStyle,
                    color: '#94a3b8',
                    maxWidth: 200,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={app.notes || ''}
                >
                  {app.notes || '—'}
                </td>

                {/* Actions */}
                <td style={{ ...tdStyle, textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem' }}>
                    <button
                      onClick={() => onEdit(app)}
                      style={{
                        background: 'rgba(99, 102, 241, 0.1)',
                        border: '1px solid rgba(99, 102, 241, 0.2)',
                        borderRadius: 8,
                        color: '#a5b4fc',
                        cursor: 'pointer',
                        padding: '6px 8px',
                        transition: 'all 0.2s',
                      }}
                      title="Edit"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    <button
                      onClick={() => onDelete(app)}
                      style={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        borderRadius: 8,
                        color: '#f87171',
                        cursor: 'pointer',
                        padding: '6px 8px',
                        transition: 'all 0.2s',
                      }}
                      title="Delete"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6l-2 14a2 2 0 01-2 2H9a2 2 0 01-2-2L5 6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
