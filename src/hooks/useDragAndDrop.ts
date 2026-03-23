import { useEffect, useRef, useCallback } from 'react';
import { STATUSES } from '../types';
import type { Status } from '../types';

interface DragState {
  isDragging: boolean;
  taskId: string | null;
  sourceStatus: Status | null;
  ghost: HTMLElement | null;
  placeholder: HTMLElement | null;
  offsetX: number;
  offsetY: number;
}

export function useDragAndDrop(onDrop: (taskId: string, newStatus: Status) => void) {
  const dragState = useRef<DragState>({
    isDragging: false,
    taskId: null,
    sourceStatus: null,
    ghost: null,
    placeholder: null,
    offsetX: 0,
    offsetY: 0,
  });

  const handlePointerDown = useCallback((e: PointerEvent) => {
    const card = (e.target as HTMLElement).closest('[data-task-id]') as HTMLElement;
    if (!card) return;

    // Don't drag if clicking on interactive elements
    const target = e.target as HTMLElement;
    if (target.closest('button, a, select, input')) return;

    e.preventDefault();
    card.setPointerCapture(e.pointerId);

    const rect = card.getBoundingClientRect();
    const state = dragState.current;
    state.taskId = card.dataset.taskId || null;
    state.sourceStatus = (card.dataset.taskStatus as Status) || null;
    state.offsetX = e.clientX - rect.left;
    state.offsetY = e.clientY - rect.top;

    // Create ghost clone
    const ghost = card.cloneNode(true) as HTMLElement;
    ghost.style.position = 'fixed';
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    ghost.style.pointerEvents = 'none';
    ghost.style.zIndex = '1000';
    ghost.style.opacity = '0.9';
    ghost.style.transform = 'rotate(2deg) scale(1.02)';
    ghost.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
    ghost.style.transition = 'transform 0.1s ease';
    ghost.style.cursor = 'grabbing';
    document.body.appendChild(ghost);
    state.ghost = ghost;

    // Create placeholder
    const placeholder = document.createElement('div');
    placeholder.style.height = `${rect.height}px`;
    placeholder.style.borderRadius = '8px';
    placeholder.style.border = '2px dashed #93c5fd';
    placeholder.style.backgroundColor = 'rgba(59, 130, 246, 0.05)';
    placeholder.style.margin = card.style.margin || '0 0 8px 0';
    placeholder.style.marginBottom = '8px';
    placeholder.style.transition = 'all 0.2s ease';
    card.parentElement?.insertBefore(placeholder, card);
    state.placeholder = placeholder;

    // Hide original
    card.style.display = 'none';
    state.isDragging = true;
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  }, []);

  const handlePointerMove = useCallback((e: PointerEvent) => {
    const state = dragState.current;
    if (!state.isDragging || !state.ghost) return;

    const x = e.clientX - state.offsetX;
    const y = e.clientY - state.offsetY;
    state.ghost.style.left = `${x}px`;
    state.ghost.style.top = `${y}px`;

    // Detect drop target
    state.ghost.style.display = 'none';
    const elementBelow = document.elementFromPoint(e.clientX, e.clientY);
    state.ghost.style.display = '';

    // Remove all highlights
    document.querySelectorAll('[data-column-status]').forEach((col) => {
      col.classList.remove('drop-highlight');
    });

    // Add highlight to target column
    if (elementBelow) {
      const column = elementBelow.closest('[data-column-status]') as HTMLElement;
      if (column && column.dataset.columnStatus !== state.sourceStatus) {
        column.classList.add('drop-highlight');
      }
    }
  }, []);

  const handlePointerUp = useCallback((e: PointerEvent) => {
    const state = dragState.current;
    if (!state.isDragging) return;

    // Remove all highlights
    document.querySelectorAll('[data-column-status]').forEach((col) => {
      col.classList.remove('drop-highlight');
    });

    // Find drop target
    if (state.ghost) state.ghost.style.display = 'none';
    const elementBelow = document.elementFromPoint(e.clientX, e.clientY);
    if (state.ghost) state.ghost.style.display = '';

    let dropStatus: Status | null = null;
    if (elementBelow) {
      const column = elementBelow.closest('[data-column-status]') as HTMLElement;
      if (column) {
        dropStatus = column.dataset.columnStatus as Status;
      }
    }

    // If dropped on a valid different column, update
    if (dropStatus && state.taskId && STATUSES.includes(dropStatus)) {
      onDrop(state.taskId, dropStatus);
    }

    // Cleanup
    if (state.ghost) {
      state.ghost.remove();
      state.ghost = null;
    }
    if (state.placeholder) {
      state.placeholder.remove();
      state.placeholder = null;
    }

    // Show original card
    const original = document.querySelector(`[data-task-id="${state.taskId}"]`) as HTMLElement;
    if (original) {
      original.style.display = '';
    }

    state.isDragging = false;
    state.taskId = null;
    state.sourceStatus = null;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, [onDrop]);

  useEffect(() => {
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerup', handlePointerUp);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
    };
  }, [handlePointerDown, handlePointerMove, handlePointerUp]);
}
