export type ColumnId = string;
export type CardId = string;

export interface KanbanColumn {
  id: ColumnId;
  title: string;
  order: number;
}

export interface KanbanCard {
  id: CardId;
  columnId: ColumnId;
  title: string;
  description: string;
  order: number;
}

export interface KanbanState {
  columns: KanbanColumn[];
  cards: KanbanCard[];
}

export type KanbanAction =
  | { type: "ADD_CARD"; payload: { columnId: ColumnId; title: string; description: string } }
  | { type: "UPDATE_CARD"; payload: { id: CardId; title: string; description: string } }
  | { type: "DELETE_CARD"; payload: { id: CardId } }
  | { type: "MOVE_CARD"; payload: { cardId: CardId; targetColumnId: ColumnId; targetIndex: number } }
  | { type: "REORDER_CARD"; payload: { columnId: ColumnId; activeIndex: number; overIndex: number } };
