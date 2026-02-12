"use client";

import { useState, useEffect } from "react";
import type { KanbanCard } from "@/lib/kanban-types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface KanbanCardFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card?: KanbanCard | null;
  columnTitle?: string;
  onSave: (data: { title: string; description: string }) => void;
}

const KanbanCardForm = ({
  open,
  onOpenChange,
  card,
  columnTitle,
  onSave,
}: KanbanCardFormProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const isEditing = !!card;

  useEffect(() => {
    if (open) {
      setTitle(card?.title ?? "");
      setDescription(card?.description ?? "");
    }
  }, [open, card]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onSave({ title: trimmedTitle, description: description.trim() });
    onOpenChange(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onKeyDown={handleKeyDown}>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Card" : "New Card"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the card details below."
              : `Add a new card to "${columnTitle}".`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="card-title"
              className="text-sm font-medium text-foreground"
            >
              Title
            </label>
            <Input
              id="card-title"
              placeholder="Enter card title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              required
              aria-required="true"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="card-description"
              className="text-sm font-medium text-foreground"
            >
              Description
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <Textarea
              id="card-description"
              placeholder="Add a description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim()}>
              {isEditing ? "Save Changes" : "Add Card"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default KanbanCardForm;
