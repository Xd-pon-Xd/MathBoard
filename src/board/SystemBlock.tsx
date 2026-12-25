import { useEffect, useRef, useState } from "react";
import katex from "katex";
import { useBoardStore } from "../core/store";
import { toKatex } from "../core/mathParser";
import type { SystemObject } from "../core/types";
import "katex/dist/katex.min.css";

interface Props {
  obj: SystemObject;
  selected: boolean;
  editing: boolean;
  onSelect: (e: React.MouseEvent) => void;
  onStartEdit: () => void;
  onDragStart: (e: React.MouseEvent) => void;
}

export default function SystemBlock({
  obj,
  selected,
  editing,
  onSelect,
  onStartEdit,
  onDragStart,
}: Props) {
  const updateSystemRow = useBoardStore((s) => s.updateSystemRow);
  const addSystemRow = useBoardStore((s) => s.addSystemRow);
  const removeSystemRow = useBoardStore((s) => s.removeSystemRow);
  const setEditing = useBoardStore((s) => s.setEditing);

  const [localRows, setLocalRows] = useState(obj.rows);
  const firstInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      setLocalRows([...obj.rows]);
      setTimeout(() => firstInput.current?.focus(), 20);
    }
  }, [editing]);

  const finish = () => {
    localRows.forEach((r, i) => updateSystemRow(obj.id, i, r));
    setEditing(null);
  };

  const brace = obj.type === "system" ? "{" : "[";
  const braceClose = obj.type === "system" ? "}" : "]";

  const renderRow = (raw: string) => {
    try {
      if (!raw.trim()) return `<span class="placeholder">…</span>`;
      return katex.renderToString(toKatex(raw), {
        throwOnError: false,
        displayMode: false,
        output: "html",
      });
    } catch {
      return raw;
    }
  };

  return (
    <div
      className={`board-object system-block ${selected ? "selected" : ""} ${editing ? "editing" : ""}`}
      style={{
        left: obj.x,
        top: obj.y,
        fontSize: obj.fontSize,
        color: obj.color === "inherit" ? undefined : obj.color,
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
        onSelect(e);
        if (!editing && e.button === 0) onDragStart(e);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onStartEdit();
      }}
    >
      <div className="system-brace">{brace}</div>
      <div className="system-rows">
        {editing
          ? localRows.map((row, i) => (
              <div className="system-row edit" key={i}>
                <input
                  ref={i === 0 ? firstInput : undefined}
                  value={row}
                  onChange={(e) => {
                    const next = [...localRows];
                    next[i] = e.target.value;
                    setLocalRows(next);
                  }}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const next = [...localRows];
                      next.splice(i + 1, 0, "");
                      setLocalRows(next);
                      // focus will be lost; user can click
                    }
                    if (e.key === "Backspace" && row === "" && localRows.length > 1) {
                      e.preventDefault();
                      setLocalRows(localRows.filter((_, idx) => idx !== i));
                    }
                    if (e.key === "Escape") finish();
                  }}
                  placeholder="уравнение"
                />
                {localRows.length > 1 && (
                  <button
                    className="row-remove"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setLocalRows(localRows.filter((_, idx) => idx !== i))}
                    title="Удалить строку"
                  >
                    ×
                  </button>
                )}
              </div>
            ))
          : obj.rows.map((row, i) => (
              <div
                className="system-row"
                key={i}
                dangerouslySetInnerHTML={{ __html: renderRow(row) }}
              />
            ))}
        {editing && (
          <div className="system-actions">
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setLocalRows([...localRows, ""])}
            >
              + строка
            </button>
            <button onMouseDown={(e) => e.preventDefault()} onClick={finish}>
              Готово
            </button>
          </div>
        )}
      </div>
      <div className="system-brace close">{braceClose}</div>
    </div>
  );
}
