import type { KanbanState, KanbanAction } from "./kanban-types";

let nextId = 100;
const generateId = (): string => {
  nextId += 1;
  return `card-${nextId}`;
};

export const initialState: KanbanState = {
  columns: [
    { id: "col-todo", title: "To Do", order: 0 },
    { id: "col-progress", title: "In Progress", order: 1 },
    { id: "col-done", title: "Done", order: 2 },
  ],
  cards: [
    {
      id: "card-1",
      columnId: "col-todo",
      title: "Research competitors",
      description: "Analyze top 5 competitors and summarize findings.",
      order: 0,
    },
    {
      id: "card-2",
      columnId: "col-todo",
      title: "Define color palette",
      description: "Choose primary, secondary, and accent colors for the brand.",
      order: 1,
    },
    {
      id: "card-3",
      columnId: "col-todo",
      title: "Write user stories",
      description: "Draft user stories for the MVP launch.",
      order: 2,
    },
    {
      id: "card-4",
      columnId: "col-progress",
      title: "Build landing page",
      description: "Implement hero section, features grid, and footer.",
      order: 0,
    },
    {
      id: "card-5",
      columnId: "col-progress",
      title: "Setup CI/CD pipeline",
      description: "Configure GitHub Actions for automated testing and deploy.",
      order: 1,
    },
    {
      id: "card-6",
      columnId: "col-done",
      title: "Create project repository",
      description: "Initialize repo with README, license, and .gitignore.",
      order: 0,
    },
  ],
};

export const kanbanReducer = (state: KanbanState, action: KanbanAction): KanbanState => {
  switch (action.type) {
    case "ADD_CARD": {
      const { columnId, title, description } = action.payload;
      const columnCards = state.cards.filter((c) => c.columnId === columnId);
      const newCard = {
        id: generateId(),
        columnId,
        title,
        description,
        order: columnCards.length,
      };
      return { ...state, cards: [...state.cards, newCard] };
    }

    case "UPDATE_CARD": {
      const { id, title, description } = action.payload;
      return {
        ...state,
        cards: state.cards.map((card) =>
          card.id === id ? { ...card, title, description } : card
        ),
      };
    }

    case "DELETE_CARD": {
      const { id } = action.payload;
      const card = state.cards.find((c) => c.id === id);
      if (!card) return state;

      const remaining = state.cards.filter((c) => c.id !== id);
      // Re-order cards in the same column
      const reordered = remaining.map((c) => {
        if (c.columnId === card.columnId && c.order > card.order) {
          return { ...c, order: c.order - 1 };
        }
        return c;
      });
      return { ...state, cards: reordered };
    }

    case "MOVE_CARD": {
      const { cardId, targetColumnId, targetIndex } = action.payload;
      const card = state.cards.find((c) => c.id === cardId);
      if (!card) return state;

      const sourceColumnId = card.columnId;

      // Remove card from source column and re-order
      let updatedCards = state.cards.map((c) => {
        if (c.id === cardId) {
          return { ...c, columnId: targetColumnId, order: -1 };
        }
        if (c.columnId === sourceColumnId && c.order > card.order) {
          return { ...c, order: c.order - 1 };
        }
        return c;
      });

      // Make space at target index and insert
      updatedCards = updatedCards.map((c) => {
        if (c.id === cardId) return c;
        if (c.columnId === targetColumnId && c.order >= targetIndex) {
          return { ...c, order: c.order + 1 };
        }
        return c;
      });

      // Set the moved card's order
      updatedCards = updatedCards.map((c) =>
        c.id === cardId ? { ...c, order: targetIndex } : c
      );

      return { ...state, cards: updatedCards };
    }

    case "REORDER_CARD": {
      const { columnId, activeIndex, overIndex } = action.payload;
      const columnCards = state.cards
        .filter((c) => c.columnId === columnId)
        .sort((a, b) => a.order - b.order);

      const reordered = [...columnCards];
      const [moved] = reordered.splice(activeIndex, 1);
      reordered.splice(overIndex, 0, moved);

      const reorderedIds = new Map(reordered.map((c, i) => [c.id, i]));

      return {
        ...state,
        cards: state.cards.map((c) => {
          const newOrder = reorderedIds.get(c.id);
          if (newOrder !== undefined) {
            return { ...c, order: newOrder };
          }
          return c;
        }),
      };
    }

    default:
      return state;
  }
};

export const getColumnCards = (state: KanbanState, columnId: string): KanbanState["cards"] => {
  return state.cards
    .filter((c) => c.columnId === columnId)
    .sort((a, b) => a.order - b.order);
};
