import { useEffect } from "react";
import Board from "../board/Board";
import Toolbar from "../components/Toolbar";
import Inspector from "../components/Inspector";
import TopMenu from "../components/TopMenu";
import { useBoardStore } from "../core/store";
import type { GridType, Theme } from "../core/types";

export default function App() {
  const { board, setTheme, setGrid, loadBoard, dirty } = useBoardStore();

  useEffect(() => {
    const saved = localStorage.getItem("math-board-autosave");
    if (saved) {
      try {
        loadBoard(JSON.parse(saved));
      } catch {
        /* ignore damaged autosave */
      }
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      localStorage.setItem("math-board-autosave", JSON.stringify(board));
    }, 500);
    return () => window.clearTimeout(id);
  }, [board]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent("math-board-save"));
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const themes: { id: Theme; label: string }[] = [
    { id: "chalk", label: "Зелёная" },
    { id: "graphite", label: "Графит" },
    { id: "light", label: "Светлая" },
  ];
  const grids: { id: GridType; label: string }[] = [
    { id: "none", label: "Нет" },
    { id: "square", label: "Клетка" },
    { id: "dots", label: "Точки" },
  ];

  return (
    <main className="app-shell">
      <TopMenu />
      <div className="workspace">
        <Toolbar />
        <section className="canvas-area">
          <Board />
        </section>
        <Inspector />
      </div>
      <footer className="statusbar">
        <div className="status-left">
          <span className="status-dot" />{" "}
          {dirty ? "Есть несохранённые изменения" : "Все изменения сохранены локально"}
        </div>
        <div className="status-controls">
          <label>Тема</label>
          <select
            value={board.theme}
            onChange={(e) => setTheme(e.target.value as Theme)}
          >
            {themes.map((t) => (
              <option value={t.id} key={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <label>Подложка</label>
          <select
            value={board.grid}
            onChange={(e) => setGrid(e.target.value as GridType)}
          >
            {grids.map((g) => (
              <option value={g.id} key={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </div>
        <div className="status-right">Math Board 0.2.0 · Шаг 2</div>
      </footer>
    </main>
  );
}
