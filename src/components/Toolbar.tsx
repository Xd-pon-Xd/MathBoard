import { MousePointer2, Type, PenLine, Minus, Circle, Triangle, FunctionSquare } from "lucide-react";

const tools = [
  [MousePointer2, "Выбор", "V"],
  [Type, "Текст / формула", "T"],
  [PenLine, "Ручка", "P"],
  [Minus, "Отрезок", "L"],
  [Circle, "Окружность", "C"],
  [Triangle, "Многоугольник", "G"],
  [FunctionSquare, "График", "F"]
] as const;

export default function Toolbar() {
  return <aside className="toolbar">
    <div className="tool-group">
      {tools.map(([Icon, label, key]) => (
        <button className="tool-button" key={key} title={`${label} (${key})`} aria-label={label}>
          <Icon size={19} />
        </button>
      ))}
    </div>
    <div className="toolbar-bottom">
      <span className="toolbar-caption">ИНСТРУМЕНТЫ</span>
    </div>
  </aside>;
}
