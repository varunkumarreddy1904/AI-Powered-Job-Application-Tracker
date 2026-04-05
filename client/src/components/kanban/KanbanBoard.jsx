/**
 * KanbanBoard Component
 * 
 * The main drag-and-drop board using @hello-pangea/dnd.
 * Displays four columns (Applied, Interview, Offer, Rejected).
 * On drop, optimistically updates local state and syncs with the backend.
 */

import React from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import KanbanColumn from './KanbanColumn';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function KanbanBoard({ applications, setApplications, onStatusChange, onEdit }) {
  /**
   * Called when a card is dropped. Updates local state optimistically
   * and calls the parent to sync with the backend.
   */
  const handleDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    // Dropped outside a droppable area — do nothing
    if (!destination) return;

    // Dropped in the same position — do nothing
    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const appId = parseInt(draggableId, 10);
    const newStatus = destination.droppableId;

    // Optimistic update — immediately move the card in local state
    setApplications((prev) =>
      prev.map((app) =>
        app.id === appId ? { ...app, status: newStatus } : app
      )
    );

    // Only call the API if the status actually changed
    if (source.droppableId !== destination.droppableId) {
      onStatusChange(appId, newStatus);
    }
  };

  // Group applications by status
  const columns = STATUSES.reduce((acc, status) => {
    acc[status] = applications.filter((app) => app.status === status);
    return acc;
  }, {});

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          overflowX: 'auto',
          paddingBottom: '1rem',
        }}
      >
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            applications={columns[status]}
            onEdit={onEdit}
          />
        ))}
      </div>
    </DragDropContext>
  );
}
