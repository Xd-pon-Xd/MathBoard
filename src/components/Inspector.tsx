export default function Inspector() {
  return <aside className="inspector">
    <div className="panel-heading">Свойства</div>
    <div className="empty-inspector">
      <div className="empty-icon">◇</div>
      <strong>Ничего не выбрано</strong>
      <span>Выберите объект на доске, чтобы изменить его свойства.</span>
    </div>
  </aside>;
}
