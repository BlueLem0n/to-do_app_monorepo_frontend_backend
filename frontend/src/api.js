const API = "/api/v1";
const TOKEN_KEY = "ff_tokens";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/* ---------- токены ---------- */
export function getTokens() {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_KEY));
  } catch {
    return null;
  }
}
const setTokens = (t) => localStorage.setItem(TOKEN_KEY, JSON.stringify(t));
const clearTokens = () => localStorage.removeItem(TOKEN_KEY);

// Обновление токенов. Один общий промис на все параллельные запросы:
// refresh-токен одноразовый, и второй вызов с тем же токеном бэкенд
// посчитает кражей и отзовёт все сессии пользователя.
let refreshPromise = null;

function refreshTokens() {
  const tokens = getTokens();
  if (!tokens?.refresh_token) return Promise.reject(new ApiError(401, "Нет сессии"));

  if (!refreshPromise) {
    refreshPromise = fetch(`${API}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: tokens.refresh_token }),
    })
      .then(async (res) => {
        if (!res.ok) throw new ApiError(401, "Сессия истекла");
        const data = await res.json();
        setTokens({ access_token: data.access_token, refresh_token: data.refresh_token });
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

/* ---------- базовый запрос ---------- */
async function request(path, { method = "GET", json, form, auth = true } = {}, retry = true) {
  const headers = {};
  let body;

  if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  } else if (form) {
    body = new URLSearchParams(form); // Content-Type проставится сам
  }

  if (auth) {
    const t = getTokens();
    if (t) headers.Authorization = `Bearer ${t.access_token}`;
  }

  const res = await fetch(`${API}${path}`, { method, headers, body });

  // access истёк: один раз обновляем пару и повторяем запрос
  if (res.status === 401 && auth && retry) {
    try {
      await refreshTokens();
    } catch {
      clearTokens();
      throw new ApiError(401, "Сессия истекла, войдите заново");
    }
    return request(path, { method, json, form, auth }, false);
  }

  if (!res.ok) {
    let message = `Ошибка ${res.status}`;
    try {
      const { detail } = await res.json();
      if (typeof detail === "string") message = detail;
      else if (Array.isArray(detail) && detail[0]?.msg) message = detail[0].msg;
    } catch {
      /* тела нет */
    }
    throw new ApiError(res.status, message);
  }
  return res.status === 204 ? null : res.json();
}

/* ---------- авторизация ---------- */
export const register = (username, email, password) =>
  request("/auth/register", { method: "POST", json: { username, email, password }, auth: false });

export async function login(email, password) {
  // логин принимает form-data, а в поле username передаётся email
  const data = await request("/auth/login", {
    method: "POST",
    form: { username: email, password },
    auth: false,
  });
  setTokens({ access_token: data.access_token, refresh_token: data.refresh_token });
}

export const logout = clearTokens;
export const getMe = () => request("/users/me");

/* ---------- задачи ---------- */
export const getTasks = () => request("/tasks/");

export const createTask = (title, priority = 2, dueDate) =>
  request("/tasks/", {
    method: "POST",
    // datetime-local даёт время без пояса, поэтому переводим в UTC
    json: { title, priority, due_date: dueDate ? new Date(dueDate).toISOString() : null },
  });

export const setTaskCompleted = (id, is_completed) =>
  request(`/tasks/${id}`, { method: "PATCH", json: { is_completed } });

export const deleteTask = (id) => request(`/tasks/${id}`, { method: "DELETE" });

/* ---------- привычки ---------- */
export const getHabits = () => request("/habits/");

export const createHabit = (title, icon) =>
  request("/habits/", { method: "POST", json: { title, icon } });

export const deleteHabit = (id) => request(`/habits/${id}`, { method: "DELETE" });

export const getCompletions = (habitId) => request(`/habits/${habitId}/completions`);

export const addCompletion = (habitId, day) =>
  request(`/habits/${habitId}/completions`, { method: "POST", json: { completed_on: day } });

export const deleteCompletion = (habitId, completionId) =>
  request(`/habits/${habitId}/completions/${completionId}`, { method: "DELETE" });