export const STATUSES = ['To do', 'Doing', 'Done'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const validTitle = (t) => t.trim().length >= 3 && t.trim().length <= 120;

export const fmtDue = (d) => {
  if (!d) return 'No due date';
  const dt = new Date(d);
  const day = String(dt.getUTCDate()).padStart(2, '0');
  const mon = dt.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
  return `Due ${day}-${mon}`;
};

// dd-mm-yyyy <-> ISO
export const parseDMY = (s) => {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const [, d, mo, y] = m.map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt.toISOString();
};
export const toDMY = (iso) => {
  if (!iso) return '';
  const dt = new Date(iso);
  return `${String(dt.getUTCDate()).padStart(2, '0')}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${dt.getUTCFullYear()}`;
};

export const fmtSize = (b) =>
  b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;

export const timeAgo = (iso) => {
  const s = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
};
