import { useEffect, useState } from "react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import TodoItem from "../components/TodoItem.jsx";

export default function Dashboard() {
  const { user } = useAuth();

  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [adding, setAdding] = useState(false);

  // Load the user's todos once on mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get("/todos");
        if (!cancelled) setTodos(data);
      } catch {
        if (!cancelled) setError("Could not load your todos.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;

    setAdding(true);
    setError("");
    try {
      const { data } = await api.post("/todos", { title });
      setTodos((prev) => [data, ...prev]); // newest first
      setNewTitle("");
    } catch (err) {
      setError(err.response?.data?.error || "Could not add that todo.");
    } finally {
      setAdding(false);
    }
  }

  async function handleToggle(todo) {
    // Optimistic update, rolled back if the request fails.
    const previous = todos;
    setTodos((prev) =>
      prev.map((t) => (t.id === todo.id ? { ...t, completed: !t.completed } : t))
    );
    try {
      await api.patch(`/todos/${todo.id}`, { completed: !todo.completed });
    } catch {
      setTodos(previous);
      setError("Could not update that todo.");
    }
  }

  async function handleDelete(todo) {
    const previous = todos;
    setTodos((prev) => prev.filter((t) => t.id !== todo.id));
    try {
      await api.delete(`/todos/${todo.id}`);
    } catch {
      setTodos(previous);
      setError("Could not delete that todo.");
    }
  }

  const remaining = todos.filter((t) => !t.completed).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Your todos</h1>
        <p className="mt-1 text-sm text-slate-500">
          Signed in as {user?.email}. {remaining} item{remaining === 1 ? "" : "s"} left.
        </p>
      </div>

      <form onSubmit={handleAdd} className="mb-6 flex gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <button
          type="submit"
          disabled={adding || !newTitle.trim()}
          className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Add
        </button>
      </form>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : todos.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
          <p className="text-sm text-slate-500">
            No todos yet. Add your first one above!
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
