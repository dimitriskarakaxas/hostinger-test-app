"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type Todo = {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
};

type Filter = "all" | "active" | "completed";

const STORAGE_KEY = "todos.v1";

function loadTodos(): Todo[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is Todo =>
        t &&
        typeof t.id === "string" &&
        typeof t.text === "string" &&
        typeof t.done === "boolean" &&
        typeof t.createdAt === "number",
    );
  } catch {
    return [];
  }
}

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    setTodos(loadTodos());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos, hydrated]);

  const remaining = useMemo(() => todos.filter((t) => !t.done).length, [todos]);

  const visible = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.done);
    if (filter === "completed") return todos.filter((t) => t.done);
    return todos;
  }, [todos, filter]);

  function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const todo: Todo = {
      id: crypto.randomUUID(),
      text,
      done: false,
      createdAt: Date.now(),
    };
    setTodos((prev) => [todo, ...prev]);
    setDraft("");
  }

  function toggle(id: string) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  }

  function remove(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((t) => !t.done));
  }

  return (
    <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm">
      <form onSubmit={handleAdd} className="flex gap-2 p-4 border-b border-neutral-200 dark:border-neutral-800">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="What needs doing?"
          className="flex-1 rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-900 dark:focus:border-neutral-100"
          aria-label="New to-do"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="rounded-md bg-neutral-900 dark:bg-neutral-100 text-neutral-50 dark:text-neutral-900 px-4 py-2 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90"
        >
          Add
        </button>
      </form>

      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {visible.length === 0 ? (
          <li className="p-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
            {!hydrated
              ? "Loading…"
              : todos.length === 0
                ? "No tasks yet. Add one above."
                : `No ${filter} tasks.`}
          </li>
        ) : (
          visible.map((t) => (
            <li key={t.id} className="flex items-center gap-3 p-3 group">
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggle(t.id)}
                className="size-4 accent-neutral-900 dark:accent-neutral-100 cursor-pointer"
                aria-label={t.done ? "Mark as not done" : "Mark as done"}
              />
              <span
                className={
                  "flex-1 text-sm " +
                  (t.done
                    ? "line-through text-neutral-400 dark:text-neutral-500"
                    : "text-neutral-800 dark:text-neutral-100")
                }
              >
                {t.text}
              </span>
              <button
                onClick={() => remove(t.id)}
                className="text-xs text-neutral-400 hover:text-red-600 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                aria-label={`Delete "${t.text}"`}
              >
                Delete
              </button>
            </li>
          ))
        )}
      </ul>

      <footer className="flex items-center justify-between gap-2 p-3 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
        <span>
          {remaining} {remaining === 1 ? "item" : "items"} left
        </span>
        <div className="flex gap-1">
          {(["all", "active", "completed"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={
                "px-2 py-1 rounded-md capitalize " +
                (filter === f
                  ? "bg-neutral-900 dark:bg-neutral-100 text-neutral-50 dark:text-neutral-900"
                  : "hover:bg-neutral-100 dark:hover:bg-neutral-800")
              }
            >
              {f}
            </button>
          ))}
        </div>
        <button
          onClick={clearCompleted}
          disabled={todos.every((t) => !t.done)}
          className="px-2 py-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          Clear completed
        </button>
      </footer>
    </section>
  );
}
