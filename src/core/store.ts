import { create } from "zustand";
import type { BoardDocument, Camera, GridType, Theme } from "./types";

const emptyBoard = (): BoardDocument => ({
  format: "math-board",
  version: 1,
  title: "Новая доска",
  theme: "chalk",
  grid: "none",
  objects: [],
  updatedAt: new Date().toISOString()
});

type State = {
  board: BoardDocument;
  camera: Camera;
  dirty: boolean;
  setTheme: (theme: Theme) => void;
  setGrid: (grid: GridType) => void;
  setCamera: (camera: Camera) => void;
  resetCamera: () => void;
  setTitle: (title: string) => void;
  newBoard: () => void;
  loadBoard: (board: BoardDocument) => void;
  markSaved: () => void;
};

export const useBoardStore = create<State>((set) => ({
  board: emptyBoard(),
  camera: { x: 0, y: 0, zoom: 1 },
  dirty: false,
  setTheme: (theme) => set((s) => ({ board: { ...s.board, theme }, dirty: true })),
  setGrid: (grid) => set((s) => ({ board: { ...s.board, grid }, dirty: true })),
  setCamera: (camera) => set({ camera }),
  resetCamera: () => set({ camera: { x: 0, y: 0, zoom: 1 } }),
  setTitle: (title) => set((s) => ({ board: { ...s.board, title }, dirty: true })),
  newBoard: () => set({ board: emptyBoard(), camera: { x: 0, y: 0, zoom: 1 }, dirty: false }),
  loadBoard: (board) => set({ board, camera: { x: 0, y: 0, zoom: 1 }, dirty: false }),
  markSaved: () => set((s) => ({ board: { ...s.board, updatedAt: new Date().toISOString() }, dirty: false }))
}));
