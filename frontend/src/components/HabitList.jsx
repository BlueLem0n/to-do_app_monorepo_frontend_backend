import { useState } from "react";

const ICONS = ["💧", "🧘", "📖", "🏃", "🥗", "😴", "✍️", "🎯"];

export default function HabitList({ habits, onToggle, onAdd, onDelete }) {
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState(ICONS[0]);
  const [adding, setAdding] = useState(false);
  const done = habits.filter((h) => h.done).length;

  function submit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), icon);
    setTitle("");
    setAdding(false);
  }

  return (
    <div className="card">
      <div className="card-head">
        <h3>Today's Habits</h3>
        {habits.length > 0 && <span className="green">{done} of {habits.length} done</span>}
      </div>

      {habits.length === 0 && !adding && (
        <div className="empty">
          <div className="empty-icon">🌱</div>
          <p>No habits yet.<br />Start small — one habit is enough.</p>
        </div>
      )}

      {habits.map((h) => (
        <div key={h.id} className={`habit ${h.done ? "habit-done" : ""}`}>
          <div className="habit-icon">{h.icon}</div>
          <div className="habit-info">
            <div className="habit-title">{h.title}</div>
            <div className="habit-streak">🔥 {h.streak} day streak</div>
          </div>
          <button className="icon-btn" onClick={() => onDelete(h.id)} title="Delete">✕</button>
          <button className="check" onClick={() => onToggle(h.id)}>{h.done ? "✓" : ""}</button>
        </div>
      ))}

      {adding ? (
        <form onSubmit={submit} className="form">
          <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Habit name" />
          <div className="icon-picker">
            {ICONS.map((i) => (
              <button type="button" key={i} className={i === icon ? "picked" : ""} onClick={() => setIcon(i)}>
                {i}
              </button>
            ))}
          </div>
          <div className="form-row">
            <button type="submit" className="primary">Add</button>
            <button type="button" className="ghost" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <button className="add-btn" onClick={() => setAdding(true)}>+ Add habit</button>
      )}
    </div>
  );
}
