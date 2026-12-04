const STATUS_CLASS = { 'To do': 'b-todo', Doing: 'b-doing', Done: 'b-done' };
const PRIORITY_CLASS = { Low: 'p-low', Medium: 'p-medium', High: 'p-high', Urgent: 'p-urgent' };

export const StatusBadge = ({ value }) => (
  <span className={`badge ${STATUS_CLASS[value] || ''}`}>{value}</span>
);
export const PriorityBadge = ({ value }) => (
  <span className={`badge ${PRIORITY_CLASS[value] || ''}`}>{value}</span>
);
