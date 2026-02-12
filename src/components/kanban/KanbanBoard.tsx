"use client";

import { useReducer, useState, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import type { KanbanCard as KanbanCardType } from "@/lib/kanban-types";
import { kanbanReducer, initialState, getColumnCards } from "@/lib/kanban-store";
import KanbanColumn from "./KanbanColumn";
import KanbanCardComponent from "./KanbanCard";
import KanbanCardForm from "./KanbanCardForm";

const KanbanBoard = () => {
  const [state, dispatch] = useReducer(kanbanReducer, initialState);
  const [activeCard, setActiveCard] = useState<KanbanCardType | null>(null);

  // Form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<KanbanCardType | null>(null);
  const [targetColumnId, setTargetColumnId] = useState<string | null>(null);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // --- Drag handlers ---

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event;
      const card = state.cards.find((c) => c.id === active.id);
      if (card) {
        setActiveCard(card);
      }
    },
    [state.cards]
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeData = active.data.current;
      const overData = over.data.current;

      if (!activeData || activeData.type !== "card") return;

      const activeCardData = activeData.card as KanbanCardType;

      // Determine target column
      let targetColumnId: string;
      if (overData?.type === "column") {
        targetColumnId = over.id as string;
      } else if (overData?.type === "card") {
        const overCard = overData.card as KanbanCardType;
        targetColumnId = overCard.columnId;
      } else {
        // over.id could be a column id (from useDroppable)
        const isColumn = state.columns.some((col) => col.id === over.id);
        if (isColumn) {
          targetColumnId = over.id as string;
        } else {
          return;
        }
      }

      // If card is moving to a different column, move it
      if (activeCardData.columnId !== targetColumnId) {
        const overCard = overData?.type === "card" ? (overData.card as KanbanCardType) : null;
        const targetCards = getColumnCards(state, targetColumnId);
        const targetIndex = overCard
          ? targetCards.findIndex((c) => c.id === overCard.id)
          : targetCards.length;

        dispatch({
          type: "MOVE_CARD",
          payload: {
            cardId: activeCardData.id,
            targetColumnId,
            targetIndex: targetIndex >= 0 ? targetIndex : targetCards.length,
          },
        });
      }
    },
    [state]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveCard(null);

      if (!over || active.id === over.id) return;

      const activeData = active.data.current;
      const overData = over.data.current;

      if (!activeData || activeData.type !== "card") return;

      const activeCard = state.cards.find((c) => c.id === active.id);
      if (!activeCard) return;

      // Reorder within same column
      if (overData?.type === "card") {
        const overCard = overData.card as KanbanCardType;
        if (activeCard.columnId === overCard.columnId) {
          const columnCards = getColumnCards(state, activeCard.columnId);
          const activeIndex = columnCards.findIndex((c) => c.id === active.id);
          const overIndex = columnCards.findIndex((c) => c.id === over.id);

          if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
            dispatch({
              type: "REORDER_CARD",
              payload: {
                columnId: activeCard.columnId,
                activeIndex,
                overIndex,
              },
            });
          }
        }
      }
    },
    [state]
  );

  // --- Card CRUD handlers ---

  const handleAddCard = useCallback((columnId: string) => {
    setEditingCard(null);
    setTargetColumnId(columnId);
    setFormOpen(true);
  }, []);

  const handleEditCard = useCallback((card: KanbanCardType) => {
    setEditingCard(card);
    setTargetColumnId(card.columnId);
    setFormOpen(true);
  }, []);

  const handleDeleteCard = useCallback((cardId: string) => {
    dispatch({ type: "DELETE_CARD", payload: { id: cardId } });
  }, []);

  const handleSaveCard = useCallback(
    (data: { title: string; description: string }) => {
      if (editingCard) {
        dispatch({
          type: "UPDATE_CARD",
          payload: { id: editingCard.id, ...data },
        });
      } else if (targetColumnId) {
        dispatch({
          type: "ADD_CARD",
          payload: { columnId: targetColumnId, ...data },
        });
      }
    },
    [editingCard, targetColumnId]
  );

  const targetColumn = state.columns.find((c) => c.id === targetColumnId);

  return (
    <div className="flex h-full flex-col">
      {/* Board header */}
      <header className="flex shrink-0 items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Kanban Board
          </h1>
          <p className="text-sm text-muted-foreground">
            Drag and drop cards to organize your tasks.
          </p>
        </div>
      </header>

      {/* Board content */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex flex-1 gap-4 overflow-x-auto p-6" role="region" aria-label="Kanban board">
          {state.columns
            .sort((a, b) => a.order - b.order)
            .map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                cards={getColumnCards(state, column.id)}
                onAddCard={handleAddCard}
                onEditCard={handleEditCard}
                onDeleteCard={handleDeleteCard}
              />
            ))}
        </div>

        {/* Drag overlay for visual feedback */}
        <DragOverlay dropAnimation={null}>
          {activeCard ? (
            <div className="w-80 rotate-3 opacity-90">
              <KanbanCardComponent
                card={activeCard}
                onEdit={() => {}}
                onDelete={() => {}}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Card form dialog */}
      <KanbanCardForm
        open={formOpen}
        onOpenChange={setFormOpen}
        card={editingCard}
        columnTitle={targetColumn?.title}
        onSave={handleSaveCard}
      />
    </div>
  );
};

export default KanbanBoard;
