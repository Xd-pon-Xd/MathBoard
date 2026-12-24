import { useEffect } from "react";
import { FilePlus2, FolderOpen, Save, Undo2, Redo2, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { useBoardStore } from "../core/store";
import { openBoardFile, saveBoardFile } from "../services/fileService";

export default function TopMenu() {
  const { board, newBoard, loadBoard, markSaved, camera, setCamera, resetCamera } = useBoardStore();

  useEffect(() => {
    const handler = () => { void saveBoardFile(useBoardStore.getState().board).then(ok => {
      if (ok) useBoardStore.getState().markSaved();
    }).catch(e => alert(e instanceof Error ? e.message : "Ошибка сохранения.")); };
    document.addEventListener("math-board-save", handler);
    return () => document.removeEventListener("math-board-save", handler);
  }, []);

  const save = async () => {
    try { if (await saveBoardFile(board)) markSaved(); }
    catch (e) { alert(e instanceof Error ? e.message : "Ошибка сохранения."); }
  };
  const open = async () => {
    try { const file = await openBoardFile(); if (file) loadBoard(file); }
    catch (e) { alert(e instanceof Error ? e.message : "Ошибка открытия."); }
  };

  return <header className="topbar">
    <div className="brand"><div className="brand-mark">∑</div><span>Math Board</span></div>
    <div className="menu-actions">
      <button onClick={newBoard} title="Новая доска"><FilePlus2 size={16}/> <span>Новая</span></button>
      <button onClick={open} title="Открыть доску"><FolderOpen size={16}/> <span>Открыть</span></button>
      <button onClick={save} title="Сохранить (Ctrl+S)"><Save size={16}/> <span>Сохранить</span></button>
      <i />
      <button disabled title="Отменить (Ctrl+Z)"><Undo2 size={16}/></button>
      <button disabled title="Повторить (Ctrl+Y)"><Redo2 size={16}/></button>
    </div>
    <div className="document-title">{board.title}</div>
    <div className="view-actions">
      <button onClick={() => setCamera({ ...camera, zoom: Math.max(.2, camera.zoom / 1.2) })} title="Уменьшить"><ZoomOut size={16}/></button>
      <button onClick={resetCamera} title="Сбросить вид"><Maximize2 size={16}/></button>
      <button onClick={() => setCamera({ ...camera, zoom: Math.min(4, camera.zoom * 1.2) })} title="Увеличить"><ZoomIn size={16}/></button>
    </div>
  </header>;
}
