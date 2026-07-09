const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "clh_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = "GET", body } = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body, e.g. some error responses */
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  signup: (payload) => request("/auth/signup", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  me: () => request("/auth/me"),

  books: {
    list: () => request("/books"),
    create: (book) => request("/books", { method: "POST", body: book }),
    update: (id, book) => request(`/books/${id}`, { method: "PUT", body: book }),
    remove: (id) => request(`/books/${id}`, { method: "DELETE" }),
  },

  members: {
    list: () => request("/members"),
    mine: () => request("/members/me"),
    create: (member) => request("/members", { method: "POST", body: member }),
    remove: (id) => request(`/members/${id}`, { method: "DELETE" }),
  },

  checkouts: {
    list: () => request("/checkouts"),
    mine: () => request("/checkouts/mine"),
    create: (payload) => request("/checkouts", { method: "POST", body: payload }),
    return: (id) => request(`/checkouts/${id}/return`, { method: "POST" }),
  },
};
