export default function WeeklyChart({ data }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.tasks, d.habits]));
  const empty = data.every((d) => d.tasks === 0 && d.habits === 0);

  return (
    <div className="card">
      <div className="card-head">
        <h3>Weekly Productivity</h3>
        <div className="legend">
          <span><i style={{ background: "#3b82f6" }} /> Tasks</span>
          <span><i style={{ background: "#10b981" }} /> Habits</span>
        </div>
      </div>

      <div className="chart">
        {data.map((d) => (
          <div key={d.day + d.tasks + d.habits} className="chart-col">
            <div className="chart-bars">
              <div className="chart-bar" style={{ height: `${(d.tasks / max) * 100}%`, background: "#3b82f6" }} />
              <div className="chart-bar" style={{ height: `${(d.habits / max) * 100}%`, background: "#10b981" }} />
            </div>
            <div className="chart-day">{d.day}</div>
          </div>
        ))}
      </div>
      {empty && <p className="chart-hint">Complete tasks and habits — your week will show up here.</p>}
    </div>
  );
}
