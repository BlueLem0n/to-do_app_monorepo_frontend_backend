import { useState } from "react";

const isHigh = (p) => p >= 3;

export default function TaskList({ tasks, onToggle, onAdd, onDelete }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState(2);
  const [due, setDue] = useState("");
  const [adding, setAdding] = useState(false);
  const done = tasks.filter((t) => t.is_completed).length;

  function submit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), priority, due);
    setTitle("");
    setDue("");
    setPriority(2);
    setAdding(false);
  }

  return (
    <div className="card">
      <div className="card-head">
        <h3>Today's Tasks</h3>
        {tasks.length > 0 && <span className="muted-blue">{done} of {tasks.length} done</span>}
      </div>

      {tasks.length === 0 && !adding && (
        <div className="empty">
          <div className="empty-icon">📝</div>
          <p>No tasks yet.<br />Add your first one to get started.</p>
        </div>
      )}

      <ul className="list">
        {tasks.map((t) => (
          <li key={t.id} className="task">
            <input type="checkbox" checked={t.is_completed} onChange={() => onToggle(t.id)} />
            <span className={t.is_completed ? "task-title done" : "task-title"}>{t.title}</span>
            <span className={`badge ${isHigh(t.priority) ? "high" : "normal"}`}>
              {isHigh(t.priority) ? "HIGH" : "NORMAL"}
            </span>
            <button className="icon-btn" onClick={() => onDelete(t.id)} title="Delete">✕</button>
          </li>
        ))}
      </ul>

      {adding ? (
        <form onSubmit={submit} className="form">
          <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task name" />
          <div className="form-row">
            <select value={priority} onChange={(e) => setPriority(Number(e.target.value))}>
              <option value={2}>Normal</option>
              <option value={3}>High</option>
            </select>
            <input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} title="Deadline (optional)" />
          </div>
          <div className="form-row">
            <button type="submit" className="primary">Add</button>
            <button type="button" className="ghost" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <button className="add-btn" onClick={() => setAdding(true)}>+ Add task</button>
      )}
    </div>
  );
}
