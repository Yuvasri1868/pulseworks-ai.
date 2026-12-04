import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getTasks } from '../services/taskService';
import { errMsg } from '../services/api';
import { StatusBadge, PriorityBadge } from '../components/Badge';
import { fmtDue, timeAgo } from '../utils';

const TABS = ['All', 'To do', 'Doing', 'Done'];

export default function Tasks() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const search = (params.get('q') || '').toLowerCase();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getTasks()
      .then(setTasks)
      .catch((e) => setError(errMsg(e, 'Could not load tasks')))
      .finally(() => setLoading(false));
  }, []);

  // Client-side filtering: no reloads when switching tabs
  const visible = useMemo(
    () =>
      tasks.filter(
        (t) =>
          (filter === 'All' || t.status === filter) &&
          (!search || t.title.toLowerCase().includes(search))
      ),
    [tasks, filter, search]
  );

  const activity = useMemo(
    () =>
      [...tasks]
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 8)
        .map((t) => ({
          id: t._id,
          text:
            t.createdAt === t.updatedAt
              ? `Task "${t.title}" created`
              : `Task "${t.title}" → ${t.status}`,
          at: t.updatedAt,
        })),
    [tasks]
  );

  return (
    <div className="tasks-layout">
      <section className="tasks-main">
        <div className="page-head">
          <h2>Tasks</h2>
          <button className="btn primary" onClick={() => navigate('/tasks/new')}>+ New Task</button>
        </div>

        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={filter === t}
              className={`tab ${filter === t ? 'active' : ''}`}
              onClick={() => setFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {error && <div className="error-banner">{error}</div>}
        {loading ? (
          <p className="muted">Loading tasks…</p>
        ) : visible.length === 0 ? (
          <div className="empty">
            <p>No tasks here yet.</p>
            <button className="btn primary" onClick={() => navigate('/tasks/new')}>Create your first task</button>
          </div>
        ) : (
          <div className="task-grid">
            {visible.map((t) => (
              <article
                key={t._id}
                className="task-card"
                tabIndex={0}
                onClick={() => navigate(`/tasks/${t._id}`)}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/tasks/${t._id}`)}
              >
                <h3 className="task-title" title={t.title}>{t.title}</h3>
                <div className="pill-row">
                  <StatusBadge value={t.status} />
                  <PriorityBadge value={t.priority} />
                </div>
                <p className="due">{fmtDue(t.dueDate)}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <aside className="activity">
        <h4>Activity feed</h4>
        {activity.length === 0 && <p className="muted">No activity yet.</p>}
        <ul>
          {activity.map((a) => (
            <li key={a.id + a.at}>
              <span className="dot" />
              <div>
                <p>{a.text}</p>
                <small>{timeAgo(a.at)}</small>
              </div>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
