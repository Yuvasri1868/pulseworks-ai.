import { useEffect, useState } from 'react';
import { getUsers } from '../services/taskService';
import { errMsg } from '../services/api';

export default function Admin() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    getUsers(page).then(setData).catch((e) => setError(errMsg(e, 'Could not load users')));
  }, [page]);

  if (error) return <div className="error-banner">{error}</div>;
  if (!data) return <p className="muted">Loading users…</p>;

  return (
    <div>
      <div className="page-head"><h2>Admin: users</h2><span className="muted">{data.total} total</span></div>
      <table className="table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
        <tbody>
          {data.users.map((u) => (
            <tr key={u._id}>
              <td>{u.name}</td><td>{u.email}</td>
              <td><span className="role-tag">{u.role}</span></td>
              <td>{new Date(u.createdAt).toLocaleDateString('en-GB')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
        <button className="btn secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span className="muted">Page {data.page} of {data.pages || 1}</span>
        <button className="btn secondary" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}
