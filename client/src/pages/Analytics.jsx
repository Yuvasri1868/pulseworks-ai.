import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTasks } from '../services/taskService';
import { errMsg } from '../services/api';
import { PRIORITIES, STATUSES, fmtDue } from '../utils';

const STATUS_COLOR = { 'To do': 'var(--grey)', Doing: 'var(--blue)', Done: 'var(--green)' };
const PRIORITY_COLOR = { Low: 'var(--teal)', Medium: 'var(--amber)', High: 'var(--orange)', Urgent: 'var(--red)' };

function Bars({ rows, total, colors }) {
  return rows.map(([label, count]) => (
    <div className="bar-row" key={label}>
      <span>{label}</span>
      <div className="bar-track">
        <div
          className="bar-fill"
          style={{ width: total ? `${(count / total) * 100}%` : '0%', background: colors[label] }}
        />
      </div>
      <b>{count}</b>
    </div>
  ));
}

export default function Analytics() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getTasks().then(setTasks).catch((e) => setError(errMsg(e, 'Could not load analytics')));
  }, []);

  const data = useMemo(() => {
    if (!tasks) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const done = tasks.filter((t) => t.status === 'Done').length;
    const overdue = tasks.filter((t) => t.status !== 'Done' && t.dueDate && new Date(t.dueDate) < today);
    const byStatus = STATUSES.map((s) => [s, tasks.filter((t) => t.status === s).length]);
    const byPriority = PRIORITIES.map((p) => [p, tasks.filter((t) => t.priority === p).length]);
    const upcoming = tasks
      .filter((t) => t.status !== 'Done' && t.dueDate)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
    return {
      total: tasks.length,
      done,
      rate: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
      overdue: overdue.length,
      inProgress: tasks.filter((t) => t.status === 'Doing').length,
      byStatus, byPriority, upcoming,
    };
  }, [tasks]);

  if (error) return <div className="error-banner">{error}</div>;
  if (!data) return <p className="muted">Loading analytics…</p>;

  return (
    <div>
      <div className="page-head"><h2>Analytics</h2></div>

      <div className="stat-grid">
        <div className="stat-card"><span>Total tasks</span><strong>{data.total}</strong></div>
        <div className="stat-card"><span>In progress</span><strong>{data.inProgress}</strong></div>
        <div className="stat-card"><span>Completion rate</span><strong>{data.rate}%</strong></div>
        <div className={`stat-card ${data.overdue ? 'warn' : ''}`}><span>Overdue</span><strong>{data.overdue}</strong></div>
      </div>

      <div className="chart-grid">
        <div className="panel">
          <h4>Tasks by status</h4>
          <Bars rows={data.byStatus} total={data.total} colors={STATUS_COLOR} />
        </div>
        <div className="panel">
          <h4>Tasks by priority</h4>
          <Bars rows={data.byPriority} total={data.total} colors={PRIORITY_COLOR} />
        </div>
      </div>

      <div className="panel">
        <h4>Upcoming deadlines</h4>
        {data.upcoming.length === 0 ? (
          <p className="muted">No upcoming deadlines. Add due dates to your tasks to see them here.</p>
        ) : (
          <ul className="upcoming">
            {data.upcoming.map((t) => (
              <li key={t._id} onClick={() => navigate(`/tasks/${t._id}`)}>
                <span>{t.title}</span>
                <span className="muted">{fmtDue(t.dueDate)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}