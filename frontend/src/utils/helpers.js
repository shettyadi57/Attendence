import { format, formatDistanceToNow, parseISO } from 'date-fns';

export const formatDate = (date, fmt = 'MMM dd, yyyy') => {
  if (!date) return '-';
  try { return format(new Date(date), fmt); } catch { return '-'; }
};

export const formatDateTime = (date) => {
  if (!date) return '-';
  try { return format(new Date(date), 'MMM dd, yyyy HH:mm'); } catch { return '-'; }
};

export const timeAgo = (date) => {
  if (!date) return '';
  try { return formatDistanceToNow(new Date(date), { addSuffix: true }); } catch { return ''; }
};

export const getAttendanceColor = (pct) => {
  if (pct >= 75) return 'text-accent-green';
  if (pct >= 60) return 'text-accent-yellow';
  return 'text-accent-red';
};

export const getAttendanceBg = (pct) => {
  if (pct >= 75) return 'bg-accent-green';
  if (pct >= 60) return 'bg-accent-yellow';
  return 'bg-accent-red';
};

export const getStatusBadge = (status) => {
  const map = { present: 'badge-present', absent: 'badge-absent', late: 'badge-late', excused: 'badge-excused' };
  return map[status] || 'badge-absent';
};

export const capitalize = (str) => str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export const downloadCSV = (content, filename) => {
  const blob = new Blob([content], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};
