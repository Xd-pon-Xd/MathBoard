import { open, save } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import type { BoardDocument } from "../core/types";

const isTauri = () => "__TAURI_INTERNALS__" in window;

export async function saveBoardFile(board: BoardDocument): Promise<boolean> {
  const payload = JSON.stringify({ ...board, updatedAt: new Date().toISOString() }, null, 2);
  if (!isTauri()) {
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeName(board.title)}.mboard`;
    a.click();
    URL.revokeObjectURL(url);
    return true;
  }
  const path = await save({
    title: "Сохранить доску",
    defaultPath: `${safeName(board.title)}.mboard`,
    filters: [{ name: "Math Board", extensions: ["mboard", "json"] }]
  });
  if (!path) return false;
  await writeTextFile(path, payload);
  return true;
}

export async function openBoardFile(): Promise<BoardDocument | null> {
  if (!isTauri()) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".mboard,.json,application/json";
    return new Promise((resolve) => {
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return resolve(null);
        try { resolve(validateBoard(JSON.parse(await file.text()))); }
        catch { alert("Не удалось прочитать файл доски."); resolve(null); }
      };
      input.click();
    });
  }
  const selected = await open({
    multiple: false,
    title: "Открыть доску",
    filters: [{ name: "Math Board", extensions: ["mboard", "json"] }]
  });
  if (!selected || Array.isArray(selected)) return null;
  try { return validateBoard(JSON.parse(await readTextFile(selected))); }
  catch { throw new Error("Файл не является корректной доской Math Board."); }
}

function validateBoard(value: unknown): BoardDocument {
  if (!value || typeof value !== "object") throw new Error("Некорректный файл.");
  const v = value as Partial<BoardDocument>;
  if (v.format !== "math-board" || v.version !== 1 || !Array.isArray(v.objects)) {
    throw new Error("Неподдерживаемый формат файла.");
  }
  return {
    format: "math-board", version: 1,
    title: typeof v.title === "string" ? v.title : "Открытая доска",
    theme: v.theme === "graphite" || v.theme === "light" ? v.theme : "chalk",
    grid: v.grid === "square" || v.grid === "dots" ? v.grid : "none",
    objects: v.objects,
    updatedAt: typeof v.updatedAt === "string" ? v.updatedAt : new Date().toISOString()
  };
}

function safeName(name: string) {
  return (name || "board").replace(/[<>:"/\\|?*]/g, "_").slice(0, 80);
}
