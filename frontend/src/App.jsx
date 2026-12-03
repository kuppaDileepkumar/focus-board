import { useEffect, useState } from "react";
import "./index.css";
const API =
  import.meta.env.VITE_API_URL ?? "https://focus-board-zzyb.onrender.com/api/tasks";

const emptyForm = {
  title: "",
  description: "",
  category: "General",
  status: "Not started",
  priority: "Medium",
  dueDate: "",
};

async function request(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  return response.status === 204 ? null : response.json();
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const url = query.trim()
          ? `${API}/search?q=${encodeURIComponent(query.trim())}`
          : API;
        const data = await request(url, { signal: controller.signal });
        setTasks(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Could not load tasks.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, reload]);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function cancelEditing() {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  }

  function startEditing(task) {
    setEditingId(task.id);
    setForm({
      title: task.title ?? "",
      description: task.description ?? "",
      category: task.category ?? "General",
      status: task.status ?? "Not started",
      priority: task.priority ?? "Medium",
      dueDate: task.dueDate ?? "",
    });
    setIsFormOpen(true);
  }

  async function saveTask(event) {
    event.preventDefault();
    setError("");

    const payload = {
      ...form,
      title: form.title.trim(),
      category: form.category.trim() || "General",
    };

    try {
      await request(
        editingId ? `${API}/${encodeURIComponent(editingId)}` : API,
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      cancelEditing();
      setReload((value) => value + 1);
    } catch (err) {
      setError(err.message || "Could not save the task.");
    }
  }

  async function deleteTask(id) {
    setError("");

    try {
      await request(`${API}/${encodeURIComponent(id)}`, { method: "DELETE" });
      setReload((value) => value + 1);
    } catch (err) {
      setError(err.message || "Could not delete the task.");
    }
  }

  async function toggleComplete(task) {
    const payload = {
      title: task.title,
      description: task.description ?? "",
      category: task.category ?? "General",
      status: task.status === "Completed" ? "Not started" : "Completed",
      priority: task.priority ?? "Medium",
      dueDate: task.dueDate ?? "",
    };

    setError("");

    try {
      await request(`${API}/${encodeURIComponent(task.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setReload((value) => value + 1);
    } catch (err) {
      setError(err.message || "Could not update the task.");
    }
  }

  const completedCount = tasks.filter(
    (task) => task.status === "Completed",
  ).length;
  const inProgressCount = tasks.filter(
    (task) => task.status === "In progress",
  ).length;

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <span />
        <h1>FocusBoard</h1>
        <button
          className="add-task-button"
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm(emptyForm);
            setError("");
            setIsFormOpen(true);
          }}
        >
          + Add task
        </button>
      </header>

      <section className="stats-grid" aria-label="Task summary">
        <article className="stat-card">
          <span className="stat-label">Total tasks</span>
          <strong className="stat-number">{tasks.length}</strong>
        </article>
        <article className="stat-card progress-card">
          <span className="stat-label">In progress</span>
          <strong className="stat-number">{inProgressCount}</strong>
        </article>
        <article className="stat-card completed-card">
          <span className="stat-label">Completed</span>
          <strong className="stat-number">{completedCount}</strong>
        </article>
      </section>

      <section className="tasks-area">
        <div className="list-heading">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h2>Tasks</h2>
          </div>
          <input
            className="search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tasks..."
            aria-label="Search tasks"
          />
        </div>

        {error && !isFormOpen && <p className="error" role="alert">{error}</p>}

        {loading ? (
          <p className="empty-state">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="empty-state">
            {query ? "No matching tasks." : "No tasks yet. Select Add task to begin."}
          </p>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <article className="task-card" key={task.id}>
                <button
                  className={`check ${task.status === "Completed" ? "checked" : ""}`}
                  type="button"
                  onClick={() => toggleComplete(task)}
                  aria-label={
                    task.status === "Completed" ? "Mark incomplete" : "Mark complete"
                  }
                >
                  {task.status === "Completed" ? "✓" : ""}
                </button>

                <div className="task-content">
                  <div className="task-title-row">
                    <h3 className={task.status === "Completed" ? "done" : ""}>
                      {task.title}
                    </h3>
                    <span
                      className={`priority priority-${(task.priority || "medium").toLowerCase()}`}
                    >
                      {task.priority || "Medium"}
                    </span>
                  </div>

                  {task.description && (
                    <p className="description">{task.description}</p>
                  )}

                  <div className="task-meta">
                    <span>{task.category || "General"}</span>
                    <span>{task.status || "Not started"}</span>
                    {task.dueDate && <span>Due {task.dueDate}</span>}
                  </div>
                </div>

                <div className="card-actions">
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => startEditing(task)}
                  >
                    Edit
                  </button>
                  <button
                    className="text-button delete-button"
                    type="button"
                    onClick={() => deleteTask(task.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {isFormOpen && (
        <div className="modal-backdrop" onMouseDown={cancelEditing}>
          <section
            className="task-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">{editingId ? "UPDATE TASK" : "NEW TASK"}</p>
                <h2 id="task-modal-title">{editingId ? "Edit task" : "Add a task"}</h2>
              </div>
              <button
                className="text-button"
                type="button"
                onClick={cancelEditing}
                aria-label="Close"
              >
                Close
              </button>
            </div>

            {error && <p className="error" role="alert">{error}</p>}

            <form className="task-form" onSubmit={saveTask}>
              <label className="wide">
                Task title
                <input
                  name="title"
                  value={form.title}
                  onChange={updateForm}
                  placeholder="What needs your attention?"
                  required
                  maxLength={160}
                />
              </label>

              <label className="wide">
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateForm}
                  rows={3}
                />
              </label>

              <label>
                Category
                <input name="category" value={form.category} onChange={updateForm} />
              </label>

              <label>
                Due date
                <input
                  name="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={updateForm}
                />
              </label>

              <label>
                Priority
                <select name="priority" value={form.priority} onChange={updateForm}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>

              <label>
                Status
                <select name="status" value={form.status} onChange={updateForm}>
                  <option>Not started</option>
                  <option>In progress</option>
                  <option>Completed</option>
                </select>
              </label>

              <div className="wide form-actions">
                <button className="primary-button" type="submit">
                  {editingId ? "Save changes" : "Add task"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
