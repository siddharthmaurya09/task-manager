import { useEffect, useMemo, useState } from 'react';
import {
  Check, Circle, ClipboardList, Plus, Search, Trash2, CalendarDays,
  CheckCheck, ListFilter, Sparkles, Pencil, X, Flag, RotateCcw
} from 'lucide-react';

const STORAGE_KEY = 'taskflow.tasks.v1';
const FILTERS = ['All tasks', 'Active', 'Completed'];

function safeLoadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((task) =>
      task && typeof task.id === 'string' &&
      typeof task.title === 'string' &&
      typeof task.completed === 'boolean'
    );
  } catch {
    return [];
  }
}

function makeId() {
  return globalThis.crypto?.randomUUID?.()
    ?? `task-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatDate(value) {
  if (!value) return 'No due date';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return 'No due date';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
}

function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${task.dueDate}T00:00:00`) < today;
}

export default function App() {
  const [tasks, setTasks] = useState(safeLoadTasks);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState('All tasks');
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [dueDate, setDueDate] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // The app remains usable if browser storage is unavailable or full.
    }
  }, [tasks]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks
      .filter((task) => {
        const matchesFilter =
          filter === 'All tasks' ||
          (filter === 'Active' && !task.completed) ||
          (filter === 'Completed' && task.completed);
        const matchesSearch = !query || task.title.toLowerCase().includes(query);
        return matchesFilter && matchesSearch;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
        const priorityRank = { High: 0, Normal: 1, Low: 2 };
        if (priorityRank[a.priority] !== priorityRank[b.priority]) {
          return (priorityRank[a.priority] ?? 1) - (priorityRank[b.priority] ?? 1);
        }
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }, [tasks, filter, search]);

  function addTask(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    if (cleanTitle.length > 120) return;
    const newTask = {
      id: makeId(),
      title: cleanTitle,
      completed: false,
      priority,
      dueDate,
      createdAt: Date.now(),
    };
    setTasks((current) => [newTask, ...current]);
    setTitle('');
    setPriority('Normal');
    setDueDate('');
  }

  function toggleTask(id) {
    setTasks((current) => current.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
    if (editingId === id) setEditingId(null);
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditValue(task.title);
  }

  function saveEdit(id) {
    const cleanTitle = editValue.trim();
    if (!cleanTitle) return;
    setTasks((current) => current.map((task) =>
      task.id === id ? { ...task, title: cleanTitle.slice(0, 120) } : task
    ));
    setEditingId(null);
    setEditValue('');
  }

  function clearCompleted() {
    setTasks((current) => current.filter((task) => !task.completed));
    setShowClearConfirm(false);
  }

  function markAllComplete() {
    setTasks((current) => current.map((task) => ({ ...task, completed: true })));
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="./" aria-label="Taskflow home">
          <span className="brand-mark"><Check size={20} strokeWidth={3} /></span>
          <span>taskflow<span className="brand-dot">.</span></span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>
        <button className="side-link active" onClick={() => setFilter('All tasks')}>
          <ClipboardList size={17} /> <span>My tasks</span><b>{tasks.length}</b>
        </button>
        <button className="side-link" onClick={() => setFilter('Active')}>
          <Circle size={16} /> <span>In progress</span><b>{activeCount}</b>
        </button>
        <button className="side-link" onClick={() => setFilter('Completed')}>
          <CheckCheck size={17} /> <span>Completed</span><b>{completedCount}</b>
        </button>

        <div className="sidebar-tip">
          <Sparkles size={17} />
          <strong>Make today count.</strong>
          <p>One focused step at a time. Keep moving forward.</p>
        </div>

        <div className="sidebar-footer">
          <span className="avatar">TF</span>
          <div><strong>Personal space</strong><small>Your tasks stay on this device</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <div>
            <div className="eyebrow"><CalendarDays size={14} /> YOUR PRODUCTIVITY SPACE</div>
            <h1>My tasks<span>.</span></h1>
            <p className="subtitle">A little progress each day adds up to big results.</p>
          </div>
          <div className="completion-card">
            <div className="completion-number">{progress}<small>%</small></div>
            <div className="completion-copy"><strong>Progress</strong><span>{completedCount} of {tasks.length} completed</span></div>
            <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
          </div>
        </header>

        <form className="create-card" onSubmit={addTask}>
          <div className="create-heading"><span className="plus-icon"><Plus size={18} /></span><strong>Add a task</strong></div>
          <label className="sr-only" htmlFor="new-task">Task title</label>
          <input
            id="new-task"
            className="task-input"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to get done?"
            maxLength={120}
            autoComplete="off"
          />
          <div className="create-options">
            <label className="select-wrap" aria-label="Task priority">
              <Flag size={14} />
              <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                <option>Normal</option><option>High</option><option>Low</option>
              </select>
            </label>
            <label className="date-wrap" aria-label="Due date">
              <CalendarDays size={14} />
              <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
            </label>
            <button className="add-button" type="submit" disabled={!title.trim()}>
              <Plus size={16} /> Add task
            </button>
          </div>
          <div className="input-hint">{title.length}/120 characters</div>
        </form>

        <section className="task-section" aria-label="Task list">
          <div className="list-toolbar">
            <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
              {FILTERS.map((item) => (
                <button
                  key={item}
                  role="tab"
                  aria-selected={filter === item}
                  className={filter === item ? 'filter-tab selected' : 'filter-tab'}
                  onClick={() => setFilter(item)}
                >{item}<span>{item === 'All tasks' ? tasks.length : item === 'Active' ? activeCount : completedCount}</span></button>
              ))}
            </div>
            <label className="search-box">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." />
              {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}><X size={14} /></button>}
            </label>
          </div>

          {visibleTasks.length > 0 ? (
            <div className="task-list">
              {visibleTasks.map((task) => (
                <article className={`task-row ${task.completed ? 'is-complete' : ''}`} key={task.id}>
                  <button className="complete-button" onClick={() => toggleTask(task.id)} aria-label={task.completed ? 'Mark as active' : 'Mark as completed'}>
                    {task.completed ? <Check size={15} /> : <span />}
                  </button>
                  <div className="task-details">
                    {editingId === task.id ? (
                      <form className="edit-form" onSubmit={(event) => { event.preventDefault(); saveEdit(task.id); }}>
                        <input autoFocus value={editValue} maxLength={120} onChange={(event) => setEditValue(event.target.value)} aria-label="Edit task title" />
                        <button type="submit" aria-label="Save edit"><Check size={16} /></button>
                        <button type="button" aria-label="Cancel edit" onClick={() => setEditingId(null)}><X size={16} /></button>
                      </form>
                    ) : (
                      <><strong>{task.title}</strong><div className="task-meta"><span className={`priority ${String(task.priority || 'Normal').toLowerCase()}`}><Flag size={11} /> {task.priority || 'Normal'}</span><span className={isOverdue(task) ? 'due overdue' : 'due'}><CalendarDays size={11} /> {isOverdue(task) ? 'Overdue · ' : ''}{formatDate(task.dueDate)}</span></div></>
                    )}
                  </div>
                  <div className="task-actions">
                    {editingId !== task.id && <button onClick={() => startEdit(task)} aria-label="Edit task"><Pencil size={15} /></button>}
                    <button onClick={() => deleteTask(task.id)} aria-label="Delete task"><Trash2 size={15} /></button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><ListFilter size={23} /></div>
              <strong>{search ? 'No matching tasks' : filter === 'Completed' ? 'No completed tasks yet' : filter === 'Active' ? 'You are all caught up' : 'Your task list is clear'}</strong>
              <p>{search ? 'Try a different search term.' : 'Add a task above to start building momentum.'}</p>
              {search && <button className="text-button" onClick={() => setSearch('')}>Clear search</button>}
            </div>
          )}

          <div className="list-footer">
            <span>{activeCount} task{activeCount === 1 ? '' : 's'} left to do</span>
            <div className="footer-actions">
              {activeCount > 0 && <button onClick={markAllComplete}><CheckCheck size={13} /> Complete all</button>}
              {completedCount > 0 && <button onClick={() => setShowClearConfirm(true)}><RotateCcw size={13} /> Clear completed</button>}
            </div>
          </div>
        </section>
        <footer className="app-footer">BUILT FOR FOCUS <span>✳</span> YOUR TASKS ARE SAVED LOCALLY IN THIS BROWSER</footer>
      </main>

      {showClearConfirm && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowClearConfirm(false); }}>
          <div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
            <h2 id="confirm-title">Clear completed tasks?</h2>
            <p>This will remove {completedCount} completed task{completedCount === 1 ? '' : 's'} from this browser.</p>
            <div><button className="cancel-button" onClick={() => setShowClearConfirm(false)}>Cancel</button><button className="danger-button" onClick={clearCompleted}>Clear tasks</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
