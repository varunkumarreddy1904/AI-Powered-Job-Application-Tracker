/**
 * KanbanCard Component
 * 
 * A draggable card in the Kanban board showing application details.
 * Displays company name, role, applied date, and optional job link.
 */

import React from 'react';
import { Draggable } from '@hello-pangea/dnd';

/** Format a date string */
function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function KanbanCard({ application, index, onEdit }) {
  return (
    <Draggable draggableId={String(application.id)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`kanban-card ${snapshot.isDragging ? 'kanban-card-dragging' : ''}`}
          onClick={() => onEdit(application)}
          style={{
            ...provided.draggableProps.style,
            userSelect: 'none',
          }}
        >
          {/* Company Name */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '0.5rem',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))',
                border: '1px solid rgba(99,102,241,0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.7rem',
                color: '#a5b4fc',
                flexShrink: 0,
              }}
            >
              {application.company_name.charAt(0).toUpperCase()}
            </div>
            <span style={{ fontWeight: 600, fontSize: '0.875rem', color: '#e2e8f0' }}>
              {application.company_name}
            </span>
          </div>

          {/* Role */}
          <p style={{ fontSize: '0.825rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
            {application.role}
          </p>

          {/* Footer: Date + Link */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.75rem',
              color: '#64748b',
            }}
          >
            <span>📅 {formatDate(application.applied_date)}</span>
            {application.job_link && (
              <a
                href={application.job_link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{
                  color: '#818cf8',
                  textDecoration: 'none',
                  fontSize: '0.75rem',
                }}
              >
                Link ↗
              </a>
            )}
          </div>

          {/* Notes preview */}
          {application.notes && (
            <p
              style={{
                marginTop: '0.5rem',
                padding: '0.4rem 0.6rem',
                background: 'rgba(15, 23, 42, 0.4)',
                borderRadius: 6,
                fontSize: '0.75rem',
                color: '#64748b',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={application.notes}
            >
              {application.notes}
            </p>
          )}
        </div>
      )}
    </Draggable>
  );
}
