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

function renderLines(raw: string): string {
  if (!raw.trim()) {
    return `<span class="placeholder">Текст / формула</span>`;
  }
  return raw
    .split("\n")
    .map((line) => {
      if (line === "") {
        return `<div class="katex-line katex-empty-line">&nbsp;</div>`;
      }
      try {
        const html = katex.renderToString(toKatex(line), {
          throwOnError: false,
          displayMode: false,
          output: "html",
        });
        return `<div class="katex-line">${html}</div>`;
      } catch {
        return `<div class="katex-line">${line
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")}</div>`;
      }
    })
    .join("");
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
  const addText = useBoardStore((s) => s.addText);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [local, setLocal] = useState(obj.raw);
  const finishing = useRef(false);

  useEffect(() => {
    if (editing) {
      setLocal(obj.raw);
      finishing.current = false;
      requestAnimationFrame(() => {
        const el = textareaRef.current;
        if (el) {
          el.focus();
          el.selectionStart = el.selectionEnd = el.value.length;
        }
      });
    }
  }, [editing]);

  useEffect(() => {
    if (!editing) setLocal(obj.raw);
  }, [obj.raw, editing]);

  const finish = (createNext = false) => {
    if (finishing.current) return;
    finishing.current = true;

    const value = local.replace(/\n+$/, "");
    updateTextRaw(obj.id, value);

    if (createNext) {
      const gap = obj.fontSize * 1.6 + 12;
      const newId = addText(obj.x, obj.y + gap);
      setTimeout(() => {
        useBoardStore.getState().setEditing(newId);
      }, 0);
    } else {
      setEditing(null);
    }
  };

  const lineCount = Math.max(1, local.replace(/\n+$/, "").split("\n").length);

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
        if (!editing && e.button === 0) onDragStart(e);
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
          onMouseDown={(e) => e.stopPropagation()}
          onBlur={(e) => {
            const related = e.relatedTarget as Node | null;
            if (containerRef.current?.contains(related)) return;
            setTimeout(() => {
              if (!finishing.current && document.activeElement !== textareaRef.current) {
                finish(false);
              }
            }, 120);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              finish(true);
              return;
            }
            if (e.key === "Escape") {
              e.preventDefault();
              finish(false);
            }
          }}
          rows={lineCount}
          style={{ fontSize: obj.fontSize }}
          placeholder={"Текст или формула…\nShift+Enter — новая строка\nEnter — следующий блок"}
          spellCheck={false}
        />
      ) : (
        <div
          className="text-render"
          dangerouslySetInnerHTML={{ __html: renderLines(obj.raw) }}
        />
      )}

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
              updateObject(obj.id, { width: Math.max(120, startW + dx) });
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
