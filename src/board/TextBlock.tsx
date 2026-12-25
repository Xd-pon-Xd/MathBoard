import { useEffect, useRef, useState } from "react";
import katex from "katex";
import { useBoardStore } from "../core/store";
import { toKatex } from "../core/mathParser";
import type { TextObject } from "../core/types";
import "katex/dist/katex.min.css";

interface Props {
  obj: TextObject;
  selected: boolean;
  editing: boolean;
  onSelect: (e: React.MouseEvent) => void;
  onStartEdit: () => void;
  onDragStart: (e: React.MouseEvent) => void;
}

export default function TextBlock({
  obj,
  selected,
  editing,
  onSelect,
  onStartEdit,
  onDragStart,
}: Props) {
  const updateTextRaw = useBoardStore((s) => s.updateTextRaw);
  const setEditing = useBoardStore((s) => s.setEditing);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [local, setLocal] = useState(obj.raw);

  useEffect(() => {
    if (editing) {
      setLocal(obj.raw);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [editing]);

  const finish = () => {
    updateTextRaw(obj.id, local);
    setEditing(null);
  };

  const html = (() => {
    try {
      if (!obj.raw.trim()) return `<span class="placeholder">Текст / формула</span>`;
      return katex.renderToString(toKatex(obj.raw), {
        throwOnError: false,
        displayMode: false,
        output: "html",
      });
    } catch {
      return obj.raw;
    }
  })();

  return (
    <div
      className={`board-object text-block ${selected ? "selected" : ""} ${editing ? "editing" : ""}`}
      style={{
        left: obj.x,
        top: obj.y,
        fontSize: obj.fontSize,
        color: obj.color === "inherit" ? undefined : obj.color,
        minWidth: obj.width,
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
      {editing ? (
        <textarea
          ref={inputRef}
          className="text-edit"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={finish}
          onKeyDown={(e) => {
            if (e.key === "Escape") finish();
            // Ctrl+Enter also finishes
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              finish();
            }
            e.stopPropagation();
          }}
          rows={Math.max(1, local.split("\n").length)}
          style={{ fontSize: obj.fontSize }}
        />
      ) : (
        <div
          className="text-render"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </div>
  );
}
