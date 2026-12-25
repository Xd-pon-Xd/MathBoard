export type Theme = "chalk" | "graphite" | "light";
export type GridType = "none" | "square" | "dots";

export type Tool =
  | "select"
  | "text"
  | "system"
  | "union"
  | "pen"
  | "line"
  | "circle"
  | "polygon"
  | "graph";

/** Single text / formula block */
export interface TextObject {
  id: string;
  type: "text";
  x: number;
  y: number;
  /** Raw user input (what was typed) */
  raw: string;
  /** Font size in world units */
  fontSize: number;
  color: string;
  /** Width of the block (for wrapping / layout) */
  width: number;
}

/** System of equations (curly brace) or union (square bracket) */
export interface SystemObject {
  id: string;
  type: "system" | "union";
  x: number;
  y: number;
  /** Each row is a raw math string */
  rows: string[];
  fontSize: number;
  color: string;
}

export type BoardObject = TextObject | SystemObject;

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
