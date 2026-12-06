import { useEffect, useState } from "react";
import * as api from "./api";
import { dateKey, calcStreak, toDate } from "./storage";

import Sidebar from "./components/Sidebar";
import StatCard from "./components/StatCard";
import TaskList from "./components/TaskList";
import HabitList from "./components/HabitList";
import WeeklyChart from "./components/WeeklyChart";
import RightPanel from "./components/RightPanel";
import AuthPage from "./components/AuthPage";

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default function App() {
  // undefined = проверяем сессию, null = не вошли, объект = пользователь
  const [user, setUser] = useState(undefined);
  const [tasks, setTasks] = useState([]);
  // у привычки хранятся её отметки: [{ id, completed_on }]
  const [habits, setHabits] = useState([]);
  const [error, setError] = useState("");
  const today = dateKey();

  /* ---------- Загрузка и сессия ---------- */
  async function loadAll() {
    const [taskList, habitList] = await Promise.all([api.getTasks(), api.getHabits()]);
    const withCompletions = await Promise.all(
      habitList.map(async (h) => ({ ...h, completions: await api.getCompletions(h.id) }))
    );
    setTasks(taskList);
    setHabits(withCompletions);
  }

  async function start() {
    try {
      setUser(await api.getMe());
    } catch {
      setUser(null);
      return;
    }
    try {
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (api.getTokens()) start();
    else setUser(null);
  }, []);

  function logout() {
    api.logout();
    setUser(null);
    setTasks([]);
    setHabits([]);
  }

  // Обёртка: ошибки показываем, а 401 после неудачного refresh = выход
  async function run(fn) {
    setError("");
    try {
      await fn();
    } catch (err) {
      if (err.status === 401) logout();
      else setError(err.message);
    }
  }

  /* ---------- Задачи ---------- */
  const addTask = (title, priority, dueDate) =>
    run(async () => {
      const task = await api.createTask(title, priority, dueDate);
      setTasks((prev) => [...prev, task]);
    });

  const toggleTask = (id) =>
    run(async () => {
      const current = tasks.find((t) => t.id === id);
      const updated = await api.setTaskCompleted(id, !current.is_completed);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });

  const removeTask = (id) =>
    run(async () => {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    });

  /* ---------- Привычки ---------- */
  const addHabit = (title, icon) =>
    run(async () => {
      const habit = await api.createHabit(title, icon);
      setHabits((prev) => [...prev, { ...habit, completions: [] }]);
    });

  const toggleHabit = (id) =>
    run(async () => {
      const habit = habits.find((h) => h.id === id);
      const existing = habit.completions.find((c) => c.completed_on === today);
      let completions;
      if (existing) {
        await api.deleteCompletion(id, existing.id);
        completions = habit.completions.filter((c) => c.id !== existing.id);
      } else {
        const created = await api.addCompletion(id, today);
        completions = [...habit.completions, created];
      }
      setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, completions } : h)));
    });

  const removeHabit = (id) =>
    run(async () => {
      await api.deleteHabit(id);
      setHabits((prev) => prev.filter((h) => h.id !== id));
    });

  /* ---------- Экраны загрузки и входа ---------- */
  if (user === undefined) return <div className="auth muted">Loading…</div>;
  if (user === null) return <AuthPage onAuth={start} />;

  /* ---------- Статистика ---------- */
  const habitsView = habits.map((h) => {
    const doneDates = h.completions.map((c) => c.completed_on);
    return { ...h, doneDates, done: doneDates.includes(today), streak: calcStreak(doneDates) };
  });

  const tasksDone = tasks.filter((t) => t.is_completed).length;
  const habitsDone = habitsView.filter((h) => h.done).length;
  const totalItems = tasks.length + habits.length;
  const progress = totalItems ? Math.round(((tasksDone + habitsDone) / totalItems) * 100) : 0;
  const pct = (a, b) => (b ? (a / b) * 100 : 0);

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = dateKey(d);
    return {
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      tasks: tasks.filter((t) => t.completed_at && dateKey(toDate(t.completed_at)) === key).length,
      habits: habitsView.filter((h) => h.doneDates.includes(key)).length,
    };
  });

  const upcoming = tasks
    .filter((t) => t.due_date && !t.is_completed)
    .sort((a, b) => toDate(a.due_date) - toDate(b.due_date))
    .slice(0, 4);

  return (
    <div className="app">
      <Sidebar active="Home" />

      <main className="main">
        <h1>{greeting()}, {user.username}! 🌿</h1>
        <p className="muted">
          {totalItems ? "Here's your progress for today." : "Let's set up your first day — add a task or a habit."}
        </p>

        {error && <div className="error">{error}</div>}

        <div className="stats">
          <StatCard label="Tasks Completed" value={tasksDone} total={tasks.length}
            percent={pct(tasksDone, tasks.length)} color="#3b82f6" />
          <StatCard label="Habits Done" value={habitsDone} total={habits.length}
            percent={pct(habitsDone, habits.length)} color="#10b981" />
          <StatCard label="Today's Progress" value={progress} percent={progress} color="#ec4899" />
        </div>

        <div className="two-col">
          <TaskList tasks={tasks} onToggle={toggleTask} onAdd={addTask} onDelete={removeTask} />
          <HabitList habits={habitsView} onToggle={toggleHabit} onAdd={addHabit} onDelete={removeHabit} />
        </div>

        <WeeklyChart data={week} />
      </main>

      <RightPanel user={user} upcoming={upcoming} onLogout={logout} />
    </div>
  );
}