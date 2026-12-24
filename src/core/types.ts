export type Theme = "chalk" | "graphite" | "light";
export type GridType = "none" | "square" | "dots";

export interface BoardObject {
  id: string;
  type: "placeholder";
  x: number;
  y: number;
  text: string;
}

export interface BoardDocument {
  format: "math-board";
  version: 1;
  title: string;
  theme: Theme;
  grid: GridType;
  objects: BoardObject[];
  updatedAt: string;
}

export interface Camera {
  x: number;
  y: number;
  zoom: number;
}
