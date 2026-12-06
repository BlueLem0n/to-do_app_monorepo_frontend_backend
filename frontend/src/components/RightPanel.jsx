import { toDate } from "../storage";

function fmt(iso) {
  return toDate(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function RightPanel({ user, upcoming, onLogout }) {
  return (
    <aside className="right">
      <div className="profile">
        <div className="avatar">{user.username[0].toUpperCase()}</div>
        <div>
          <div className="profile-name">{user.username}</div>
          <div className="profile-plan">{user.email}</div>
        </div>
      </div>

      <div className="upcoming">
        <div className="upcoming-title">UPCOMING</div>
        {upcoming.length === 0 && <p className="event-when">Nothing scheduled. Set a deadline when adding a task.</p>}
        {upcoming.map((t) => (
          <div key={t.id} className="event" style={{ borderLeftColor: t.priority >= 3 ? "#f59e0b" : "#a855f7" }}>
            <div className="event-title">{t.title}</div>
            <div className="event-when">{fmt(t.due_date)}</div>
          </div>
        ))}
      </div>

      <button className="ghost logout" onClick={onLogout}>Log out</button>
    </aside>
  );
}