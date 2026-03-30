"use client";

import { useState, useEffect, useRef } from "react";

type Task = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

type Filter = "all" | "active" | "completed";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [isDark, setIsDark] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // localStorageからロード
  useEffect(() => {
    const saved = localStorage.getItem("todo-tasks");
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch {
        // ignore
      }
    }
    const savedTheme = localStorage.getItem("todo-theme");
    const dark = savedTheme === "dark";
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  // localStorageへ保存
  useEffect(() => {
    localStorage.setItem("todo-tasks", JSON.stringify(tasks));
  }, [tasks]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("todo-theme", next ? "dark" : "light");
  };

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    const newTask: Task = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
    setInput("");
    inputRef.current?.focus();
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const removeTask = (id: string) => {
    setRemovingIds((prev) => new Set(prev).add(id));
    setTimeout(() => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 200);
  };

  const clearCompleted = () => {
    const completedIds = tasks.filter((t) => t.completed).map((t) => t.id);
    completedIds.forEach((id) => {
      setRemovingIds((prev) => new Set(prev).add(id));
    });
    setTimeout(() => {
      setTasks((prev) => prev.filter((t) => !t.completed));
      setRemovingIds(new Set());
    }, 200);
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-16">
      {/* Theme toggle */}
      <div className="fixed top-4 right-4">
        <button
          onClick={toggleTheme}
          className="w-10 h-10 rounded-xl flex items-center justify-center
            bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400
            hover:bg-stone-200 dark:hover:bg-stone-700 transition-all duration-200 active:scale-90"
          aria-label="テーマ切り替え"
        >
          {isDark ? (
            // Sun icon
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="5" />
              <path strokeLinecap="round" d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          ) : (
            // Moon icon
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          )}
        </button>
      </div>

      {/* Header */}
      <div className="w-full max-w-lg mb-10 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-stone-800 dark:text-stone-100 mb-1">
          やること
        </h1>
        <p className="text-sm text-stone-400 dark:text-stone-500">
          {activeCount > 0
            ? `残り ${activeCount} 件`
            : tasks.length > 0
            ? "すべて完了！"
            : "タスクを追加してはじめましょう"}
        </p>
      </div>

      {/* Input */}
      <div className="w-full max-w-lg mb-6">
        <div className="flex gap-2 bg-white dark:bg-stone-800 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-700 p-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            placeholder="新しいタスクを入力..."
            className="flex-1 px-4 py-2 text-stone-800 dark:text-stone-100 placeholder-stone-300 dark:placeholder-stone-600 bg-transparent outline-none text-sm"
          />
          <button
            onClick={addTask}
            disabled={!input.trim()}
            className="px-5 py-2 bg-stone-800 dark:bg-stone-200 text-white dark:text-stone-900 rounded-xl text-sm font-medium
              hover:bg-stone-700 dark:hover:bg-stone-300 active:scale-95 transition-all duration-150
              disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            追加
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      {tasks.length > 0 && (
        <div className="w-full max-w-lg mb-4">
          <div className="flex gap-1 bg-stone-100 dark:bg-stone-800 rounded-xl p-1 w-fit mx-auto">
            {(
              [
                { key: "all", label: "すべて" },
                { key: "active", label: "未完了" },
                { key: "completed", label: "完了済み" },
              ] as const
            ).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                  filter === key
                    ? "bg-white dark:bg-stone-700 text-stone-800 dark:text-stone-100 shadow-sm"
                    : "text-stone-400 dark:text-stone-500 hover:text-stone-600 dark:hover:text-stone-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Task list */}
      <div className="w-full max-w-lg flex flex-col gap-2">
        {filteredTasks.length === 0 && tasks.length > 0 && (
          <div className="text-center py-12 text-stone-300 dark:text-stone-600 text-sm">
            {filter === "active" ? "未完了のタスクはありません" : "完了済みのタスクはありません"}
          </div>
        )}

        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className={`group flex items-center gap-3 bg-white dark:bg-stone-800 rounded-2xl px-4 py-3.5
              border border-stone-100 dark:border-stone-700 shadow-sm transition-all duration-200
              ${removingIds.has(task.id) ? "task-exit" : "task-enter"}
              ${task.completed ? "opacity-60" : "hover:shadow-md hover:border-stone-200 dark:hover:border-stone-600"}`}
          >
            {/* Checkbox */}
            <button
              onClick={() => toggleTask(task.id)}
              className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center
                transition-all duration-200 active:scale-90
                ${task.completed
                  ? "bg-emerald-500 border-emerald-500"
                  : "border-stone-300 dark:border-stone-600 hover:border-stone-500 dark:hover:border-stone-400"
                }`}
            >
              {task.completed && (
                <svg
                  className="w-2.5 h-2.5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>

            {/* Text */}
            <span
              className={`flex-1 text-sm leading-relaxed break-all transition-all duration-200
                ${task.completed ? "line-through text-stone-400 dark:text-stone-600" : "text-stone-700 dark:text-stone-200"}`}
            >
              {task.text}
            </span>

            {/* Delete button */}
            <button
              onClick={() => removeTask(task.id)}
              className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center
                text-stone-300 dark:text-stone-600 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950
                opacity-0 group-hover:opacity-100 transition-all duration-150 active:scale-90"
              aria-label="削除"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Clear completed */}
      {completedCount > 0 && (
        <div className="w-full max-w-lg mt-6 text-center">
          <button
            onClick={clearCompleted}
            className="text-xs text-stone-400 dark:text-stone-600 hover:text-red-400 transition-colors duration-150 underline underline-offset-2"
          >
            完了済みを一括削除（{completedCount}件）
          </button>
        </div>
      )}
    </main>
  );
}
