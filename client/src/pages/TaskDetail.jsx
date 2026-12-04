import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  askDocs, deleteAttachment, deleteTask, getTask, summarise, updateTask, uploadAttachment,
} from '../services/taskService';
import { errMsg } from '../services/api';
import { StatusBadge, PriorityBadge } from '../components/Badge';
import { PRIORITIES, STATUSES, fmtDue, fmtSize } from '../utils';

const MAX = 5 * 1024 * 1024;
const OK_TYPES = ['image/png', 'image/jpeg'];

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [summary, setSummary] = useState('');
  const [sumBusy, setSumBusy] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(null);
  const [askBusy, setAskBusy] = useState(false);

  useEffect(() => {
    getTask(id).then(setTask).catch((e) => setError(errMsg(e, 'Could not load task')));
  }, [id]);

  const patch = async (body) => {
    try { setTask(await updateTask(id, body)); }
    catch (e) { alert(errMsg(e, 'Update failed')); }
  };

  const remove = async () => {
    if (!window.confirm('Delete this task and its attachments?')) return;
    try { await deleteTask(id); navigate('/tasks'); }
    catch (e) { alert(errMsg(e, 'Delete failed')); }
  };

  const handleFiles = async (fileList) => {
    for (const f of Array.from(fileList)) {
      if (!OK_TYPES.includes(f.type)) { alert(`"${f.name}" rejected: only PNG / JPG files are allowed.`); continue; }
      if (f.size > MAX) { alert(`"${f.name}" rejected: file exceeds 5 MB.`); continue; }
      setUploading(true);
      try { setTask(await uploadAttachment(id, f)); }
      catch (e) { alert(errMsg(e, 'Upload failed')); }
      finally { setUploading(false); }
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeAtt = async (attId) => {
    try { setTask(await deleteAttachment(id, attId)); }
    catch (e) { alert(errMsg(e, 'Could not remove file')); }
  };

  const runSummary = async () => {
    setSumBusy(true);
    try {
      const [text] = await Promise.all([summarise(id), new Promise((r) => setTimeout(r, 900))]);
      setSummary(text);
    } catch (e) { setSummary(errMsg(e, 'Could not summarise')); }
    finally { setSumBusy(false); }
  };

  const runAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAskBusy(true);
    try { setAnswer(await askDocs(id, question)); }
    catch (err) { setAnswer({ answer: errMsg(err, 'Could not answer'), sources: [] }); }
    finally { setAskBusy(false); }
  };

  if (error) return <div className="error-banner">{error}</div>;
  if (!task) return <p className="muted">Loading…</p>;

  return (
    <div className="detail-layout">
      <section className="detail-main">
        <button className="link-btn" onClick={() => navigate('/tasks')}>← Back to tasks</button>
        <h2 className="detail-title">{task.title}</h2>
        <div className="pill-row">
          <StatusBadge value={task.status} />
          <PriorityBadge value={task.priority} />
          <span className="due">{fmtDue(task.dueDate)}</span>
        </div>

        <div className="detail-controls">
          <select value={task.status} onChange={(e) => patch({ status: e.target.value })} aria-label="Change status">
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={task.priority} onChange={(e) => patch({ priority: e.target.value })} aria-label="Change priority">
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
          <button className="btn danger" onClick={remove}>Delete task</button>
        </div>

        <div className="description">
          {task.description || <span className="muted">No description provided.</span>}
        </div>

        <h4>Attachments</h4>
        <ul className="file-list">
          {task.attachments.length === 0 && <li className="muted">No files attached.</li>}
          {task.attachments.map((a) => (
            <li key={a._id}>
              <a href={`/uploads/${a.filename}`} target="_blank" rel="noreferrer">{a.originalName}</a>
              <span className="muted">{fmtSize(a.size)}</span>
              <button className="x-btn" onClick={() => removeAtt(a._id)} aria-label={`Remove ${a.originalName}`}>x</button>
            </li>
          ))}
        </ul>

        <div
          className={`dropzone ${drag ? 'drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        >
          {uploading ? 'Uploading…' : 'Drop PNG / JPG here (max 5 MB)'}
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/png,image/jpeg"
            hidden
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      </section>

      <aside className="detail-side">
        <div className="side-card">
          <h4>AI summary</h4>
          <button className="btn primary" onClick={runSummary} disabled={sumBusy}>
            {sumBusy ? 'Summarising…' : 'Summarise'}
          </button>
          <div className="summary-box">
            {summary || <span className="muted">Click Summarise to generate an overview of this task.</span>}
          </div>
        </div>

        <div className="side-card">
          <h4>Ask your documents</h4>
          <form onSubmit={runAsk} className="ask-form">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about this task…"
            />
            <button className="btn primary" disabled={askBusy}>{askBusy ? '…' : 'Ask'}</button>
          </form>
          {answer && (
            <div className="answer">
              <p>{answer.answer}</p>
              <small className="muted">
                Sources: {answer.sources?.length ? answer.sources.join(', ') : 'none'}
              </small>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
