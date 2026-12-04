import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTask } from '../services/taskService';
import { errMsg } from '../services/api';
import { PRIORITIES, STATUSES, validTitle } from '../utils';

export default function CreateTask() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [titleErr, setTitleErr] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('To do');
  const [priority, setPriority] = useState('Medium');
  const [due, setDue] = useState('');
  const [apiErr, setApiErr] = useState('');
  const [busy, setBusy] = useState(false);

  const checkTitle = () => {
    const ok = validTitle(title);
    setTitleErr(ok ? '' : 'Title must be 3-120 characters');
    return ok;
  };

  const submit = async (e) => {
    e.preventDefault();
    setApiErr('');
    const okTitle = checkTitle();
    if (!okTitle) return;
    // <input type="date"> gives yyyy-mm-dd; store it as UTC midnight
    const dueIso = due ? new Date(`${due}T00:00:00.000Z`).toISOString() : null;

    setBusy(true);
    try {
      await createTask({ title: title.trim(), description, status, priority, dueDate: dueIso });
      navigate('/tasks');
    } catch (err) {
      setApiErr(errMsg(err, 'Could not save task'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-card">
      <form onSubmit={submit} noValidate>
        <h2>New Task</h2>
        {apiErr && <div className="error-banner">{apiErr}</div>}

        <label htmlFor="title">Title</label>
        <input
          id="title"
          value={title}
          className={titleErr ? 'invalid' : ''}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={checkTitle}
          placeholder="e.g. Prepare Q4 report"
          autoFocus
        />
        {titleErr && <p className="field-error">{titleErr}</p>}

        <label htmlFor="desc">Description</label>
        <textarea id="desc" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} />

        <div className="meta-grid">
          <div>
            <label htmlFor="status">Status</label>
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="priority">Priority</label>
            <select id="priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="due">Due date</label>
            <input
              id="due"
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              onClick={(e) => e.target.showPicker?.()}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn secondary" onClick={() => navigate('/tasks')}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save task'}</button>
        </div>
      </form>
    </div>
  );
}