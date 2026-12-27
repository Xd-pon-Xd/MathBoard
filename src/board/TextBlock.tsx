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
  const updateObject = useBoardStore((s) => s.updateObject);
  const setEditing = useBoardStore((s) => s.setEditing);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [local, setLocal] = useState(obj.raw);
  const finishing = useRef(false);

  // Sync when entering edit mode
  useEffect(() => {
    if (editing) {
      setLocal(obj.raw);
      finishing.current = false;
      // Focus after render
      requestAnimationFrame(() => {
        const el = textareaRef.current;
        if (el) {
          el.focus();
          // Place cursor at end
          el.selectionStart = el.selectionEnd = el.value.length;
        }
      });
    }
  }, [editing]);

  // Keep local in sync if obj.raw changes from outside (Inspector)
  useEffect(() => {
    if (!editing) setLocal(obj.raw);
  }, [obj.raw, editing]);

  const finish = () => {
    if (finishing.current) return;
    finishing.current = true;
    updateTextRaw(obj.id, local);
    setEditing(null);
  };

  const html = (() => {
    try {
      if (!obj.raw.trim()) {
        return `<span class="placeholder">Текст / формула</span>`;
      }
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
      ref={containerRef}
      className={`board-object text-block ${selected ? "selected" : ""} ${editing ? "editing" : ""}`}
      style={{
        left: obj.x,
        top: obj.y,
        fontSize: obj.fontSize,
        color: obj.color === "inherit" ? undefined : obj.color,
        width: obj.width,
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
        onSelect(e);
        // Only start drag if not editing
        if (!editing && e.button === 0) {
          onDragStart(e);
        }
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        onStartEdit();
      }}
    >
      {editing ? (
        <textarea
          ref={textareaRef}
          className="text-edit"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onMouseDown={(e) => {
            // Prevent board from receiving the event and cancelling edit
            e.stopPropagation();
          }}
          onBlur={(e) => {
            // Only finish if focus left the whole object, not just moved inside
            const related = e.relatedTarget as Node | null;
            if (containerRef.current?.contains(related)) return;
            // Small delay to allow click on resize handle / buttons
            setTimeout(() => {
              if (!finishing.current && document.activeElement !== textareaRef.current) {
                finish();
              }
            }, 120);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Escape") {
              e.preventDefault();
              finish();
            }
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              finish();
            }
          }}
          rows={Math.max(2, local.split("\n").length + 1)}
          style={{ fontSize: obj.fontSize }}
          placeholder="Введите текст или формулу…"
        />
      ) : (
        <div
          className="text-render"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}

      {/* Resize handle (only when selected & not editing) */}
      {selected && !editing && (
        <div
          className="resize-handle"
          onMouseDown={(e) => {
            e.stopPropagation();
            e.preventDefault();
            const startX = e.clientX;
            const startW = obj.width;
            const zoom = useBoardStore.getState().camera.zoom;

            const onMove = (ev: MouseEvent) => {
              const dx = (ev.clientX - startX) / zoom;
              const newW = Math.max(120, startW + dx);
              updateObject(obj.id, { width: newW });
            };
            const onUp = () => {
              window.removeEventListener("mousemove", onMove);
              window.removeEventListener("mouseup", onUp);
            };
            window.addEventListener("mousemove", onMove);
            window.addEventListener("mouseup", onUp);
          }}
        />
      )}
    </div>
  );
}
