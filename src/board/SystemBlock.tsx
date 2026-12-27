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
  const setEditing = useBoardStore((s) => s.setEditing);

  const [localRows, setLocalRows] = useState<string[]>(obj.rows);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const finishing = useRef(false);

  useEffect(() => {
    if (editing) {
      setLocalRows([...obj.rows]);
      finishing.current = false;
      requestAnimationFrame(() => {
        inputRefs.current[0]?.focus();
      });
    }
  }, [editing]);

  useEffect(() => {
    if (!editing) setLocalRows([...obj.rows]);
  }, [obj.rows, editing]);

  const commitAndFinish = () => {
    if (finishing.current) return;
    finishing.current = true;
    let rows = [...localRows];
    while (rows.length > 1 && rows[rows.length - 1].trim() === "") {
      rows.pop();
    }
    useBoardStore.getState().updateObject(obj.id, { rows });
    setEditing(null);
  };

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

  const rowCount = editing ? localRows.length : obj.rows.length;
  // Scale brace so it visually covers all rows
  const braceScale = Math.max(1, rowCount * 0.72);

  return (
    <div
      ref={containerRef}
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
        e.preventDefault();
        onStartEdit();
      }}
    >
      {/* Stretchy left brace */}
      <div
        className="system-brace"
        style={{
          transform: `scaleY(${braceScale})`,
          fontSize: `${1.15 * Math.min(rowCount, 6)}em`,
        }}
        aria-hidden
      >
        {obj.type === "system" ? "{" : "["}
      </div>

      <div className="system-rows">
        {editing
          ? localRows.map((row, i) => (
              <div className="system-row edit" key={i}>
                <input
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  value={row}
                  onChange={(e) => {
                    const next = [...localRows];
                    next[i] = e.target.value;
                    setLocalRows(next);
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                  onKeyDown={(e) => {
                    e.stopPropagation();

                    if (e.key === "Enter") {
                      e.preventDefault();
                      const current = localRows[i];

                      if (current.trim() === "") {
                        if (i < localRows.length - 1) {
                          inputRefs.current[i + 1]?.focus();
                        }
                        return;
                      }

                      if (i === localRows.length - 1) {
                        const next = [...localRows, ""];
                        setLocalRows(next);
                        setTimeout(() => {
                          inputRefs.current[i + 1]?.focus();
                        }, 30);
                      } else {
                        inputRefs.current[i + 1]?.focus();
                      }
                      return;
                    }

                    if (e.key === "Backspace" && row === "" && localRows.length > 1) {
                      e.preventDefault();
                      const next = localRows.filter((_, idx) => idx !== i);
                      setLocalRows(next);
                      const newFocus = Math.max(0, i - 1);
                      setTimeout(() => {
                        inputRefs.current[newFocus]?.focus();
                      }, 30);
                      return;
                    }

                    if (e.key === "ArrowUp" && i > 0) {
                      e.preventDefault();
                      inputRefs.current[i - 1]?.focus();
                    }
                    if (e.key === "ArrowDown" && i < localRows.length - 1) {
                      e.preventDefault();
                      inputRefs.current[i + 1]?.focus();
                    }

                    if (e.key === "Escape") {
                      e.preventDefault();
                      commitAndFinish();
                    }
                  }}
                  onBlur={(e) => {
                    const related = e.relatedTarget as Node | null;
                    if (containerRef.current?.contains(related)) return;
                    setTimeout(() => {
                      if (
                        !finishing.current &&
                        !containerRef.current?.contains(document.activeElement)
                      ) {
                        commitAndFinish();
                      }
                    }, 150);
                  }}
                  placeholder="уравнение / условие"
                  spellCheck={false}
                />
                {localRows.length > 1 && (
                  <button
                    className="row-remove"
                    tabIndex={-1}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={() => {
                      setLocalRows(localRows.filter((_, idx) => idx !== i));
                    }}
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
              tabIndex={-1}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => {
                if (localRows[localRows.length - 1]?.trim() !== "") {
                  setLocalRows([...localRows, ""]);
                  setTimeout(() => {
                    inputRefs.current[localRows.length]?.focus();
                  }, 30);
                } else {
                  inputRefs.current[localRows.length - 1]?.focus();
                }
              }}
            >
              + строка
            </button>
            <button
              tabIndex={-1}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={commitAndFinish}
            >
              Готово ✓
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
