import { useEffect, useState } from "react";
import { auth } from "./lib/api";
import { todos } from "./lib/api";

type Todo = {
  _id: string;
  text: string;
  done: boolean;
  createdAt: string;
};

function getErrMsg(e) {
  if (!e) return "Something went wrong";
  if (typeof e === "string") return e;
  if (e.error) {
    if (typeof e.error === "string") return e.error;
    try { return JSON.stringify(e.error); } catch { return "Request failed"; }
  }
  return "Request failed";
}

export default function App() {
  // ---------- Auth state ----------
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // ---------- Todos state ----------
  const [items, setItems] = useState<Todo[]>([]);
  const [text, setText] = useState("");

  // Load todos when token changes
  useEffect(() => {
    if (!token) { setItems([]); setMe(null); return; }
    auth.me(token).then(r => setMe(r.userId)).catch(() => setMe(null));
    todos.list(token).then(setItems).catch(() => {});
  }, [token]);

  // ---------- Auth actions ----------
  async function doRegister() {
    setErr(null);
    try {
      const { token } = await auth.register(email, password);
      setToken(token);
    } catch (e: any) {
      setErr(getErrMsg(e));
    }
  }

  async function doLogin() {
    setErr(null);
    try {
      const { token } = await auth.login(email, password);
      setToken(token);
    } catch (e: any) {
      setErr(getErrMsg(e));
    }
  }

  async function checkMe() {
    if (!token) return;
    try {
      const r = await auth.me(token);
      setMe(r.userId);
    } catch (e: any) {
      setErr(getErrMsg(e));
    }
  }

  // ---------- Todos actions ----------
  async function addTodo() {
    if (!token || !text.trim()) return;
    try {
      const t = await todos.create(token, text.trim());
      setItems([t as Todo, ...items]);
      setText("");
    } catch (e: any) {
      setErr(getErrMsg(e));
    }
  }

  async function toggleDone(id: string, done: boolean) {
    if (!token) return;
    try {
      const t = await todos.patch(token, id, { done: !done });
      setItems(items.map(i => (i._id === id ? (t as Todo) : i)));
    } catch (e: any) {
      setErr(getErrMsg(e));
    }
  }

  async function removeTodo(id: string) {
    if (!token) return;
    try {
      await todos.remove(token, id);
      setItems(items.filter(i => i._id !== id));
    } catch (e: any) {
      setErr(getErrMsg(e));
    }
  }

  return (
    <div className="min-h-screen flex items-start md:items-center justify-center bg-gray-100 py-10">
      <div className="bg-white shadow-xl rounded-xl p-8 w-full max-w-xl">
        {/* ---------- Auth Card ---------- */}
        <h1 className="text-3xl font-bold text-center mb-6 text-blue-700">
          Auth Demo
        </h1>

        <div className="grid gap-3 mb-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            placeholder="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={doRegister}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white rounded-lg py-2"
          >
            Register
          </button>
          <button
            onClick={doLogin}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg py-2"
          >
            Login
          </button>
          <button
            onClick={checkMe}
            disabled={!token}
            className={`flex-1 rounded-lg py-2 ${
              token
                ? "bg-gray-600 hover:bg-gray-700 text-white"
                : "bg-gray-300 text-gray-600 cursor-not-allowed"
            }`}
          >
            /me
          </button>
        </div>

        {token && (
          <p className="mt-3 text-sm text-gray-700 break-all">
            <b>Token:</b> {token}
          </p>
        )}
        {me && (
          <p className="mt-2 text-green-700 font-semibold">User ID: {me}</p>
        )}
        {err && (
          <p className="mt-2 text-red-600 font-semibold">Error: {err}</p>
        )}

        {/* ---------- Todos ---------- */}
        {token && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-3">Todos</h2>

            <div className="flex gap-2 mb-4">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="New todo..."
                className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={addTodo}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 rounded-lg"
              >
                Add
              </button>
            </div>

            <ul className="space-y-2">
              {items.map((t) => (
                <li
                  key={t._id}
                  className="flex items-center justify-between bg-gray-50 border rounded-lg p-2"
                >
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={t.done}
                      onChange={() => toggleDone(t._id, t.done)}
                    />
                    <span className={t.done ? "line-through text-gray-500" : ""}>
                      {t.text}
                    </span>
                  </label>
                  <button
                    onClick={() => removeTodo(t._id)}
                    className="text-red-600 hover:underline"
                  >
                    delete
                  </button>
                </li>
              ))}
              {items.length === 0 && (
                <li className="text-sm text-gray-500">No todos yet.</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
