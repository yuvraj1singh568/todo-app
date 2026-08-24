export default function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo)}
        className="h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        aria-label={todo.completed ? "Mark as not done" : "Mark as done"}
      />

      <span
        className={
          "flex-1 break-words text-sm " +
          (todo.completed ? "text-slate-400 line-through" : "text-slate-800")
        }
      >
        {todo.title}
      </span>

      <button
        onClick={() => onDelete(todo)}
        className="shrink-0 rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
        aria-label="Delete todo"
        title="Delete"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4"
        >
          <path
            fillRule="evenodd"
            d="M8.75 1a1 1 0 0 0-.96.72L7.4 3H4a1 1 0 0 0 0 2h.1l.82 11.02A2 2 0 0 0 6.92 18h6.16a2 2 0 0 0 2-1.98L15.9 5H16a1 1 0 1 0 0-2h-3.4l-.39-1.28A1 1 0 0 0 11.25 1h-2.5ZM9 7a.75.75 0 0 1 .75.75v6a.75.75 0 0 1-1.5 0v-6A.75.75 0 0 1 9 7Zm2.75.75a.75.75 0 0 0-1.5 0v6a.75.75 0 0 0 1.5 0v-6Z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </li>
  );
}
