// Одна карточка со статистикой: заголовок, число и полоска прогресса.
export default function StatCard({ label, value, total, percent, color }) {
  return (
    <div className="card stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">
        {value}
        {total !== undefined && <span className="stat-total"> / {total}</span>}
        {total === undefined && "%"}
      </div>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${percent}%`, background: color }} />
      </div>
    </div>
  );
}
