import { useState } from "react";
import * as api from "../api";

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "register") await api.register(username, email, password);
      await api.login(email, password);
      await onAuth();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <form className="card form auth-card" onSubmit={submit}>
        <h1>🟣 FocusFlow</h1>
        <p className="muted">{mode === "login" ? "Sign in to continue" : "Create your account"}</p>

        {error && <div className="error">{error}</div>}

        {mode === "register" && (
          <input value={username} onChange={(e) => setUsername(e.target.value)}
            placeholder="Username (3+ characters)" required minLength={3} maxLength={50} />
        )}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="Email" required />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (8+ characters)" required minLength={8} maxLength={72} />

        <button type="submit" className="primary" disabled={busy}>
          {mode === "login" ? "Sign in" : "Sign up"}
        </button>
        <button type="button" className="ghost"
          onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          {mode === "login" ? "No account? Sign up" : "Have an account? Sign in"}
        </button>
      </form>
    </div>
  );
}