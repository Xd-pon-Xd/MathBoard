import { useBoardStore } from "../core/store";
import type { TextObject, SystemObject } from "../core/types";

export default function Inspector() {
  const { board, selectedId, updateObject, addSystemRow, removeSystemRow } =
    useBoardStore();

  const obj = board.objects.find((o) => o.id === selectedId);

  if (!obj) {
    return (
      <aside className="inspector">
        <div className="panel-heading">Свойства</div>
        <div className="empty-inspector">
          <div className="empty-icon">◇</div>
          <strong>Ничего не выбрано</strong>
          <span>Выберите объект на доске, чтобы изменить его свойства.</span>
        </div>
      </aside>
    );
  }

  if (obj.type === "text") {
    const t = obj as TextObject;
    return (
      <aside className="inspector">
        <div className="panel-heading">Текст / формула</div>
        <div className="inspector-body">
          <label className="insp-label">Содержимое (сырое)</label>
          <textarea
            className="insp-textarea"
            value={t.raw}
            onChange={(e) => updateObject(t.id, { raw: e.target.value })}
            rows={4}
          />
          <label className="insp-label">Размер шрифта</label>
          <input
            type="range"
            min={14}
            max={48}
            value={t.fontSize}
            onChange={(e) =>
              updateObject(t.id, { fontSize: Number(e.target.value) })
            }
          />
          <div className="insp-value">{t.fontSize}px</div>

          <label className="insp-label">Подсказки синтаксиса</label>
          <div className="insp-hints">
            <code>sqrt(x)</code> → √x<br />
            <code>a/b</code> → дробь<br />
            <code>x^2</code> → степень<br />
            <code>x_1</code> → индекс<br />
            <code>pi</code> <code>inf</code> <code>&lt;=</code> <code>&gt;=</code>
          </div>
        </div>
      </aside>
    );
  }

  if (obj.type === "system" || obj.type === "union") {
    const s = obj as SystemObject;
    return (
      <aside className="inspector">
        <div className="panel-heading">
          {s.type === "system" ? "Система уравнений" : "Совокупность"}
        </div>
        <div className="inspector-body">
          <label className="insp-label">Строки</label>
          {s.rows.map((row, i) => (
            <div className="insp-row" key={i}>
              <input
                value={row}
                onChange={(e) => {
                  const rows = [...s.rows];
                  rows[i] = e.target.value;
                  updateObject(s.id, { rows });
                }}
              />
              {s.rows.length > 1 && (
                <button
                  className="insp-remove"
                  onClick={() => removeSystemRow(s.id, i)}
                  title="Удалить строку"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          <button className="insp-add" onClick={() => addSystemRow(s.id)}>
            + Добавить строку
          </button>

          <label className="insp-label">Размер шрифта</label>
          <input
            type="range"
            min={14}
            max={40}
            value={s.fontSize}
            onChange={(e) =>
              updateObject(s.id, { fontSize: Number(e.target.value) })
            }
          />
          <div className="insp-value">{s.fontSize}px</div>
        </div>
      </aside>
    );
  }

  return null;
}
