/** Format score from 0-10 scale to percentage display */
export function scoreToPercent(score) {
  return Math.round((score / 10) * 100);
}

/** Format date string for display */
export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Truncate long text with ellipsis */
export function truncate(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}
