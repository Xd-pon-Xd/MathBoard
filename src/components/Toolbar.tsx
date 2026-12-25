import {
  MousePointer2,
  Type,
  Braces,
  Square,
  PenLine,
  Minus,
  Circle,
  Triangle,
  FunctionSquare,
} from "lucide-react";
import { useBoardStore } from "../core/store";
import type { Tool } from "../core/types";

const tools: { id: Tool; icon: any; label: string; key: string }[] = [
  { id: "select", icon: MousePointer2, label: "Выбор", key: "V" },
  { id: "text", icon: Type, label: "Текст / формула", key: "T" },
  { id: "system", icon: Braces, label: "Система уравнений", key: "S" },
  { id: "union", icon: Square, label: "Совокупность", key: "U" },
  { id: "pen", icon: PenLine, label: "Ручка (скоро)", key: "P" },
  { id: "line", icon: Minus, label: "Отрезок (скоро)", key: "L" },
  { id: "circle", icon: Circle, label: "Окружность (скоро)", key: "C" },
  { id: "polygon", icon: Triangle, label: "Многоугольник (скоро)", key: "G" },
  { id: "graph", icon: FunctionSquare, label: "График (скоро)", key: "F" },
];

export default function Toolbar() {
  const tool = useBoardStore((s) => s.tool);
  const setTool = useBoardStore((s) => s.setTool);

  return (
    <aside className="toolbar">
      <div className="tool-group">
        {tools.map(({ id, icon: Icon, label, key }) => {
          const disabled = ["pen", "line", "circle", "polygon", "graph"].includes(id);
          return (
            <button
              key={id}
              className={`tool-button ${tool === id ? "active" : ""}`}
              title={`${label} (${key})`}
              aria-label={label}
              disabled={disabled}
              onClick={() => !disabled && setTool(id)}
            >
              <Icon size={19} />
            </button>
          );
        })}
      </div>
      <div className="toolbar-bottom">
        <span className="toolbar-caption">ИНСТРУМЕНТЫ</span>
      </div>
    </aside>
  );
}
