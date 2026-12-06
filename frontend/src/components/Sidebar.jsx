const items = [
  { icon: "🏠", label: "Home" },
  { icon: "✅", label: "Tasks" },
  { icon: "🔁", label: "Habits" },
  { icon: "📊", label: "Statistics" },
  { icon: "⚙️", label: "Settings" },
];

export default function Sidebar({ active = "Home" }) {
  return (
    <aside className="sidebar">
      <div className="logo">🟣 FocusFlow</div>
      <nav>
        {items.map((it) => (
          <a key={it.label} className={`nav-item ${it.label === active ? "active" : ""}`}>
            <span>{it.icon}</span> {it.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
