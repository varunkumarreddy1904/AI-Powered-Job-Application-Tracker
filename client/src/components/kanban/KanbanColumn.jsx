/**
 * KanbanColumn Component
 * 
 * A droppable column in the Kanban board.
 * Displays a header with the status name, count, and a colored accent.
 */

import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import KanbanCard from './KanbanCard';

// Color config for each status column
const COLUMN_COLORS = {
  Applied: { accent: '#3b82f6', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.25)' },
  Interview: { accent: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.25)' },
  Offer: { accent: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.25)' },
  Rejected: { accent: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.25)' },
};

const COLUMN_ICONS = {
  Applied: '📤',
  Interview: '🎤',
  Offer: '🎉',
  Rejected: '❌',
};

export default function KanbanColumn({ status, applications, onEdit }) {
  const colors = COLUMN_COLORS[status] || COLUMN_COLORS.Applied;

  return (
    <div className="kanban-column" style={{ flex: '1 1 280px', minWidth: 280 }}>
      {/* Column Header */}
      <div
        style={{
          padding: '1rem 1.25rem',
          borderBottom: `2px solid ${colors.accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.1rem' }}>{COLUMN_ICONS[status]}</span>
          <h3 style={{ fontSize: '0.925rem', fontWeight: 700, color: '#e2e8f0' }}>
            {status}
          </h3>
        </div>
        <span
          style={{
            background: colors.bg,
            border: `1px solid ${colors.border}`,
            color: colors.accent,
            padding: '0.15rem 0.6rem',
            borderRadius: 9999,
            fontSize: '0.75rem',
            fontWeight: 700,
          }}
        >
          {applications.length}
        </span>
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={snapshot.isDraggingOver ? 'kanban-column-dragging-over' : ''}
            style={{
              padding: '0.75rem',
              minHeight: 300,
              transition: 'background 0.2s ease',
            }}
          >
            {applications.map((app, index) => (
              <KanbanCard
                key={app.id}
                application={app}
                index={index}
                onEdit={onEdit}
              />
            ))}
            {provided.placeholder}

            {/* Empty state */}
            {applications.length === 0 && !snapshot.isDraggingOver && (
              <div
                style={{
                  padding: '2rem 1rem',
                  textAlign: 'center',
                  color: '#475569',
                  fontSize: '0.85rem',
                }}
              >
                <p>Drop cards here</p>
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}
