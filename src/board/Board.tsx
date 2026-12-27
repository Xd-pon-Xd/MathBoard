import { useRef, useState, useEffect } from "react";
import { useBoardStore } from "../core/store";
import TextBlock from "./TextBlock";
import SystemBlock from "./SystemBlock";

export default function Board() {
  const {
    board,
    camera,
    setCamera,
    tool,
    selectedId,
    editingId,
    select,
    setEditing,
    addText,
    addSystem,
    moveObject,
    removeSelected,
  } = useBoardStore();

  const host = useRef<HTMLDivElement>(null);
  const pan = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const drag = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [spaceDown, setSpaceDown] = useState(false);

  // Keyboard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when typing in inputs
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.code === "Space") {
        setSpaceDown(true);
        e.preventDefault();
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId && !editingId) {
        e.preventDefault();
        removeSelected();
      }
      if (e.key === "Escape") {
        setEditing(null);
        select(null);
      }
      // Tool shortcuts
      if (!editingId && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === "v" || e.key === "V") useBoardStore.getState().setTool("select");
        if (e.key === "t" || e.key === "T") useBoardStore.getState().setTool("text");
        if (e.key === "s" || e.key === "S") useBoardStore.getState().setTool("system");
        if (e.key === "u" || e.key === "U") useBoardStore.getState().setTool("union");
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpaceDown(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [selectedId, editingId]);

  const screenToWorld = (clientX: number, clientY: number) => {
    const rect = host.current!.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    return {
      x: (px - camera.x) / camera.zoom,
      y: (py - camera.y) / camera.zoom,
    };
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const rect = host.current!.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const factor = Math.exp(-e.deltaY * 0.0012);
    const zoom = Math.min(4, Math.max(0.2, camera.zoom * factor));
    const worldX = (px - camera.x) / camera.zoom;
    const worldY = (py - camera.y) / camera.zoom;
    setCamera({ zoom, x: px - worldX * zoom, y: py - worldY * zoom });
  };

  const onMouseDown = (e: React.MouseEvent) => {
    // Pan takes priority
    if (e.button === 1 || (e.button === 0 && spaceDown)) {
      e.preventDefault();
      pan.current = { x: e.clientX, y: e.clientY, cx: camera.x, cy: camera.y };
      return;
    }
    if (e.button !== 0) return;

    // If currently editing — don't create new objects / deselect on background click
    // (blur handler of the input will finish editing)
    if (editingId) {
      // Click on empty space will cause blur → finish
      return;
    }

    const world = screenToWorld(e.clientX, e.clientY);

    if (tool === "text") {
      addText(world.x, world.y);
      return;
    }
    if (tool === "system") {
      addSystem(world.x, world.y, "system");
      return;
    }
    if (tool === "union") {
      addSystem(world.x, world.y, "union");
      return;
    }

    // Select tool → deselect
    if (tool === "select") {
      select(null);
    }
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (pan.current) {
      setCamera({
        ...camera,
        x: pan.current.cx + e.clientX - pan.current.x,
        y: pan.current.cy + e.clientY - pan.current.y,
      });
      return;
    }
    if (drag.current && !editingId) {
      const dx = (e.clientX - drag.current.startX) / camera.zoom;
      const dy = (e.clientY - drag.current.startY) / camera.zoom;
      moveObject(drag.current.id, drag.current.origX + dx, drag.current.origY + dy);
    }
  };

  const onMouseUp = () => {
    pan.current = null;
    drag.current = null;
  };

  const startDrag = (id: string, e: React.MouseEvent) => {
    if (editingId) return;
    const obj = board.objects.find((o) => o.id === id);
    if (!obj) return;
    drag.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: obj.x,
      origY: obj.y,
    };
  };

  return (
    <div
      ref={host}
      className={`board board-${board.theme} grid-${board.grid} tool-${tool}`}
      onWheel={onWheel}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onContextMenu={(e) => e.preventDefault()}
      tabIndex={0}
    >
      <div
        className="board-world"
        style={{
          transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`,
        }}
      >
        {board.objects.length === 0 && (
          <div className="welcome-note">
            <div className="welcome-title">Математическая доска</div>
            <div>Выберите инструмент «Текст» или «Система» слева и кликните по доске.</div>
            <div className="welcome-hint">
              Колесо — масштаб · Средняя кнопка / Пробел + drag — перемещение · Delete — удалить
            </div>
          </div>
        )}

        {board.objects.map((obj) => {
          if (obj.type === "text") {
            return (
              <TextBlock
                key={obj.id}
                obj={obj}
                selected={selectedId === obj.id}
                editing={editingId === obj.id}
                onSelect={() => select(obj.id)}
                onStartEdit={() => setEditing(obj.id)}
                onDragStart={(e) => startDrag(obj.id, e)}
              />
            );
          }
          if (obj.type === "system" || obj.type === "union") {
            return (
              <SystemBlock
                key={obj.id}
                obj={obj}
                selected={selectedId === obj.id}
                editing={editingId === obj.id}
                onSelect={() => select(obj.id)}
                onStartEdit={() => setEditing(obj.id)}
                onDragStart={(e) => startDrag(obj.id, e)}
              />
            );
          }
          return null;
        })}
      </div>
      <div className="zoom-indicator">{Math.round(camera.zoom * 100)}%</div>
    </div>
  );
}
