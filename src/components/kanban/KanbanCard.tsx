"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import type { KanbanCard as KanbanCardType } from "@/lib/kanban-types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface KanbanCardProps {
  card: KanbanCardType;
  onEdit: (card: KanbanCardType) => void;
  onDelete: (cardId: string) => void;
}

const KanbanCardComponent = ({ card, onEdit, onDelete }: KanbanCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: "card",
      card,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleEdit = () => {
    onEdit(card);
  };

  const handleDelete = () => {
    onDelete(card.id);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleEdit();
    }
  };

  const handleDeleteKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleDelete();
    }
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        "group cursor-default gap-0 py-0 shadow-sm transition-shadow hover:shadow-md",
        isDragging && "z-50 opacity-50 shadow-lg ring-2 ring-primary/20"
      )}
    >
      <CardHeader className="flex flex-row items-start gap-2 space-y-0 px-3 pb-0 pt-3">
        <button
          className="mt-0.5 shrink-0 cursor-grab touch-none rounded text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
          aria-label="Drag to reorder card"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        <CardTitle className="flex-1 text-sm font-medium leading-snug">
          {card.title}
        </CardTitle>
        <div className="flex shrink-0 gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleEdit}
            onKeyDown={handleEditKeyDown}
            aria-label={`Edit card: ${card.title}`}
            tabIndex={0}
          >
            <Pencil className="size-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleDelete}
            onKeyDown={handleDeleteKeyDown}
            aria-label={`Delete card: ${card.title}`}
            tabIndex={0}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3" />
          </Button>
        </div>
      </CardHeader>
      {card.description && (
        <CardContent className="px-3 pb-3 pt-1.5 pl-9">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {card.description}
          </p>
        </CardContent>
      )}
      {!card.description && <div className="pb-3" />}
    </Card>
  );
};

export default KanbanCardComponent;
