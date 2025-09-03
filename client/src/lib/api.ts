const BASE = "http://localhost:3030";

async function api<T>(path: string, opts: RequestInit = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });
  if (!res.ok) throw await res.json();
  return (await res.json()) as T;
}

export const auth = {
  register: (email: string, password: string) =>
    api<{ token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  login: (email: string, password: string) =>
    api<{ token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: (token: string) =>
    api<{ userId: string }>("/me", {
      headers: { Authorization: `Bearer ${token}` },
    }),
};

export const todos = {
    list: (token: string) =>
      api<any[]>("/todos", { headers: { Authorization: `Bearer ${token}` } }),
    create: (token: string, text: string) =>
      api("/todos", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text }),
      }),
    patch: (token: string, id: string, data: any) =>
      api(`/todos/${id}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      }),
    remove: (token: string, id: string) =>
      api(`/todos/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }),
  };