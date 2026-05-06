import { format, isAfter, isBefore, parseISO } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  try {
    return format(typeof date === 'string' ? parseISO(date) : date, 'MMM dd, yyyy');
  } catch { return '—'; }
};

export const isOverdue = (task) => {
  if (!task.dueDate || task.status === 'done') return false;
  return isBefore(new Date(task.dueDate), new Date());
};

export const getPriorityColor = (priority) => {
  const map = { high: 'priority-high', medium: 'priority-medium', low: 'priority-low' };
  return map[priority] || 'priority-low';
};

export const getStatusLabel = (status) => {
  const map = { todo: 'Todo', inprogress: 'In Progress', done: 'Done' };
  return map[status] || status;
};

export const getInitials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const COLUMNS = [
  { id: 'todo', label: 'Todo', color: '#94a3b8', glow: 'rgba(148,163,184,0.3)' },
  { id: 'inprogress', label: 'In Progress', color: '#818cf8', glow: 'rgba(129,140,248,0.3)' },
  { id: 'done', label: 'Done', color: '#10b981', glow: 'rgba(16,185,129,0.3)' }
];
