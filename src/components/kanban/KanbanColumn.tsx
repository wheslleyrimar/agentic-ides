"use client";

import { useMemo } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import type {
  KanbanColumn as KanbanColumnType,
  KanbanCard as KanbanCardType,
} from "@/lib/kanban-types";
import KanbanCardComponent from "./KanbanCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface KanbanColumnProps {
  column: KanbanColumnType;
  cards: KanbanCardType[];
  onAddCard: (columnId: string) => void;
  onEditCard: (card: KanbanCardType) => void;
  onDeleteCard: (cardId: string) => void;
}

const KanbanColumn = ({
  column,
  cards,
  onAddCard,
  onEditCard,
  onDeleteCard,
}: KanbanColumnProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "column",
      column,
    },
  });

  const cardIds = useMemo(() => cards.map((card) => card.id), [cards]);

  const handleAddCard = () => {
    onAddCard(column.id);
  };

  return (
    <section
      className="flex h-full w-80 shrink-0 flex-col rounded-xl bg-muted/50"
      aria-label={`Column: ${column.title}`}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-3 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            {column.title}
          </h2>
          <Badge variant="secondary" className="text-xs tabular-nums">
            {cards.length}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={handleAddCard}
          aria-label={`Add card to ${column.title}`}
          tabIndex={0}
        >
          <Plus className="size-4" />
        </Button>
      </div>

      {/* Card list (droppable area) */}
      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cn(
            "flex flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2 transition-colors",
            isOver && "bg-primary/5 rounded-lg"
          )}
          role="list"
          aria-label={`Cards in ${column.title}`}
        >
          {cards.map((card) => (
            <div key={card.id} role="listitem">
              <KanbanCardComponent
                card={card}
                onEdit={onEditCard}
                onDelete={onDeleteCard}
              />
            </div>
          ))}

          {cards.length === 0 && (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-muted-foreground/25 py-8">
              <p className="text-xs text-muted-foreground">
                No cards yet
              </p>
            </div>
          )}
        </div>
      </SortableContext>

      {/* Bottom add button */}
      <div className="px-2 pb-2">
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
          size="sm"
          onClick={handleAddCard}
          aria-label={`Add card to ${column.title}`}
          tabIndex={0}
        >
          <Plus className="size-4" />
          Add a card
        </Button>
      </div>
    </section>
  );
};

export default KanbanColumn;
