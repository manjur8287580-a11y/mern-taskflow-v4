import React, { useEffect, useState } from 'react';

const STATUS_CYCLE = {
  Todo: 'In Progress',
  'In Progress': 'Done',
  Done: 'Todo',
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Dev');
  const [priority, setPriority] = useState('Medium');

  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [search, setSearch] = useState('');

  async function fetchHealth() {
    try {
      const res = await fetch('/api/health');
      if (res.ok) setHealth(await res.json());
    } catch {
      // ignore
    }
  }

  async function fetchTasks() {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (priorityFilter !== 'All') params.set('priority', priorityFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await fetch(`/api/tasks?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load tasks');
      setTasks(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHealth();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [statusFilter, priorityFilter, search]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setError('');
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category, priority }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create task');
      setTitle('');
      setDescription('');
      setTasks((prev) => [data, ...prev]);
      fetchHealth();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleStatus(task) {
    const nextStatus = STATUS_CYCLE[task.status] || 'Todo';
    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error('Update failed');
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t._id === task._id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setTasks((prev) => prev.filter((t) => t._id !== id));
      fetchHealth();
    } catch (err) {
      setError(err.message);
    }
  }

  const todoCount = tasks.filter((t) => t.status === 'Todo').length;
  const progressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const doneCount = tasks.filter((t) => t.status === 'Done').length;

  return (
    <div className="container">
      <header className="header">
        <div>
          <span className="badge">MERN Stack · v4.0</span>
          <h1>TaskFlow v4</h1>
          <p className="subtitle">
            MongoDB + Express + React + Node.js Full-Stack Task &amp; Project Tracker
          </p>
        </div>
        <div className="status-box">
          <div className="status-dot" />
          <div>
            <div className="status-title">API: {health ? 'Online' : 'Checking...'}</div>
            <div className="status-sub">{health?.database || 'Connecting to Express API...'}</div>
          </div>
        </div>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Visible Tasks</span>
          <strong className="stat-value">{tasks.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">To Do</span>
          <strong className="stat-value">{todoCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">In Progress</span>
          <strong className="stat-value">{progressCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Completed</span>
          <strong className="stat-value">{doneCount}</strong>
        </div>
      </section>

      <form className="card form-card" onSubmit={handleCreate}>
        <h2>Add New Task</h2>
        <div className="form-row">
          <input
            type="text"
            placeholder="Task title (e.g., Deploy MERN app to Vercel)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="Dev">Dev</option>
            <option value="Work">Work</option>
            <option value="Study">Study</option>
            <option value="Personal">Personal</option>
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>
        </div>
        <div className="form-row">
          <input
            type="text"
            placeholder="Short description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            + Add Task
          </button>
        </div>
      </form>

      <section className="card filters-card">
        <input
          type="text"
          placeholder="Search tasks by title, description, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="Done">Done</option>
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="All">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </section>

      {error && <div className="error-banner">{error}</div>}

      <section className="task-list">
        {loading ? (
          <div className="empty-state">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">No tasks match your filters. Add one above!</div>
        ) : (
          tasks.map((task) => (
            <article key={task._id} className={`task-card status-${task.status.replace(' ', '-').toLowerCase()}`}>
              <div className="task-main">
                <div className="task-tags">
                  <span className="pill">{task.category}</span>
                  <span className={`pill priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                  <span className="pill status-pill">{task.status}</span>
                </div>
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
              </div>
              <div className="task-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handleToggleStatus(task)}
                  title="Cycle status: Todo -> In Progress -> Done"
                >
                  Next Status →
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => handleDelete(task._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
