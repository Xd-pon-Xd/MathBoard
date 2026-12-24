import { useRef, useState } from "react";
import { useBoardStore } from "../core/store";

export default function Board() {
  const { board, camera, setCamera } = useBoardStore();
  const host = useRef<HTMLDivElement>(null);
  const pan = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const [spaceDown, setSpaceDown] = useState(false);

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

  const startPan = (e: React.MouseEvent) => {
    if (e.button !== 1 && !(e.button === 0 && spaceDown)) return;
    e.preventDefault();
    pan.current = { x: e.clientX, y: e.clientY, cx: camera.x, cy: camera.y };
  };
  const movePan = (e: React.MouseEvent) => {
    if (!pan.current) return;
    setCamera({
      ...camera,
      x: pan.current.cx + e.clientX - pan.current.x,
      y: pan.current.cy + e.clientY - pan.current.y
    });
  };
  const stopPan = () => { pan.current = null; };

  return (
    <div
      ref={host}
      className={`board board-${board.theme} grid-${board.grid}`}
      onWheel={onWheel}
      onMouseDown={startPan}
      onMouseMove={movePan}
      onMouseUp={stopPan}
      onMouseLeave={stopPan}
      onContextMenu={(e) => e.preventDefault()}
      tabIndex={0}
      onKeyDown={(e) => { if (e.code === "Space") setSpaceDown(true); }}
      onKeyUp={(e) => { if (e.code === "Space") setSpaceDown(false); }}
    >
      <div className="board-world" style={{
        transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`
      }}>
        <div className="welcome-note">
          <div className="welcome-title">Математическая доска</div>
          <div>Выберите инструмент слева, чтобы начать работу.</div>
          <div className="welcome-hint">Колесо мыши — масштаб · Средняя кнопка / Пробел + перетаскивание — перемещение</div>
        </div>
      </div>
      <div className="zoom-indicator">{Math.round(camera.zoom * 100)}%</div>
    </div>
  );
}
