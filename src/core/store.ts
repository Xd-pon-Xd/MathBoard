import { create } from "zustand";
import type {
  BoardDocument,
  BoardObject,
  Camera,
  GridType,
  SystemObject,
  TextObject,
  Theme,
  Tool,
} from "./types";

const emptyBoard = (): BoardDocument => ({
  format: "math-board",
  version: 1,
  title: "Новая доска",
  theme: "chalk",
  grid: "none",
  objects: [],
  updatedAt: new Date().toISOString(),
});

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

type State = {
  board: BoardDocument;
  camera: Camera;
  dirty: boolean;
  tool: Tool;
  selectedId: string | null;
  editingId: string | null;

  setTheme: (theme: Theme) => void;
  setGrid: (grid: GridType) => void;
  setCamera: (camera: Camera) => void;
  resetCamera: () => void;
  setTitle: (title: string) => void;
  newBoard: () => void;
  loadBoard: (board: BoardDocument) => void;
  markSaved: () => void;

  setTool: (tool: Tool) => void;
  select: (id: string | null) => void;
  setEditing: (id: string | null) => void;

  addText: (x: number, y: number) => string;
  addSystem: (x: number, y: number, kind: "system" | "union") => string;
  updateObject: (id: string, patch: Partial<BoardObject>) => void;
  updateTextRaw: (id: string, raw: string) => void;
  updateSystemRow: (id: string, rowIndex: number, raw: string) => void;
  addSystemRow: (id: string) => void;
  removeSystemRow: (id: string, rowIndex: number) => void;
  moveObject: (id: string, x: number, y: number) => void;
  removeSelected: () => void;
};

export const useBoardStore = create<State>((set, get) => ({
  board: emptyBoard(),
  camera: { x: 0, y: 0, zoom: 1 },
  dirty: false,
  tool: "select",
  selectedId: null,
  editingId: null,

  setTheme: (theme) => set((s) => ({ board: { ...s.board, theme }, dirty: true })),
  setGrid: (grid) => set((s) => ({ board: { ...s.board, grid }, dirty: true })),
  setCamera: (camera) => set({ camera }),
  resetCamera: () => set({ camera: { x: 0, y: 0, zoom: 1 } }),
  setTitle: (title) => set((s) => ({ board: { ...s.board, title }, dirty: true })),
  newBoard: () =>
    set({
      board: emptyBoard(),
      camera: { x: 0, y: 0, zoom: 1 },
      dirty: false,
      selectedId: null,
      editingId: null,
    }),
  loadBoard: (board) =>
    set({
      board,
      camera: { x: 0, y: 0, zoom: 1 },
      dirty: false,
      selectedId: null,
      editingId: null,
    }),
  markSaved: () =>
    set((s) => ({
      board: { ...s.board, updatedAt: new Date().toISOString() },
      dirty: false,
    })),

  setTool: (tool) => set({ tool, selectedId: null, editingId: null }),
  select: (id) => set({ selectedId: id, editingId: null }),
  setEditing: (id) => set({ editingId: id, selectedId: id }),

  addText: (x, y) => {
    const id = uid();
    const obj: TextObject = {
      id,
      type: "text",
      x,
      y,
      raw: "",
      fontSize: 22,
      color: "inherit",
      width: 280,
    };
    set((s) => ({
      board: { ...s.board, objects: [...s.board.objects, obj] },
      selectedId: id,
      editingId: id,
      dirty: true,
      tool: "select",
    }));
    return id;
  },

  addSystem: (x, y, kind) => {
    const id = uid();
    const obj: SystemObject = {
      id,
      type: kind,
      x,
      y,
      rows: ["", ""],
      fontSize: 20,
      color: "inherit",
    };
    set((s) => ({
      board: { ...s.board, objects: [...s.board.objects, obj] },
      selectedId: id,
      editingId: id,
      dirty: true,
      tool: "select",
    }));
    return id;
  },

  updateObject: (id, patch) =>
    set((s) => ({
      board: {
        ...s.board,
        objects: s.board.objects.map((o) =>
          o.id === id ? ({ ...o, ...patch } as BoardObject) : o
        ),
      },
      dirty: true,
    })),

  updateTextRaw: (id, raw) =>
    set((s) => ({
      board: {
        ...s.board,
        objects: s.board.objects.map((o) =>
          o.id === id && o.type === "text" ? { ...o, raw } : o
        ),
      },
      dirty: true,
    })),

  updateSystemRow: (id, rowIndex, raw) =>
    set((s) => ({
      board: {
        ...s.board,
        objects: s.board.objects.map((o) => {
          if (o.id !== id || (o.type !== "system" && o.type !== "union")) return o;
          const rows = [...o.rows];
          rows[rowIndex] = raw;
          return { ...o, rows };
        }),
      },
      dirty: true,
    })),

  addSystemRow: (id) =>
    set((s) => ({
      board: {
        ...s.board,
        objects: s.board.objects.map((o) => {
          if (o.id !== id || (o.type !== "system" && o.type !== "union")) return o;
          return { ...o, rows: [...o.rows, ""] };
        }),
      },
      dirty: true,
    })),

  removeSystemRow: (id, rowIndex) =>
    set((s) => ({
      board: {
        ...s.board,
        objects: s.board.objects.map((o) => {
          if (o.id !== id || (o.type !== "system" && o.type !== "union")) return o;
          if (o.rows.length <= 1) return o;
          const rows = o.rows.filter((_, i) => i !== rowIndex);
          return { ...o, rows };
        }),
      },
      dirty: true,
    })),

  moveObject: (id, x, y) =>
    set((s) => ({
      board: {
        ...s.board,
        objects: s.board.objects.map((o) => (o.id === id ? { ...o, x, y } : o)),
      },
      dirty: true,
    })),

  removeSelected: () => {
    const { selectedId, editingId } = get();
    if (!selectedId || editingId) return;
    set((s) => ({
      board: {
        ...s.board,
        objects: s.board.objects.filter((o) => o.id !== selectedId),
      },
      selectedId: null,
      dirty: true,
    }));
  },
}));
