import styles from './StatusBadge.module.scss';

const TONE_MAP = {
  // generic
  active: 'success',
  published: 'success',
  approved: 'success',
  hired: 'success',
  shortlisted: 'success',
  interview_scheduled: 'info',
  under_review: 'info',
  seen: 'info',
  applied: 'info',
  pending: 'warning',
  draft: 'warning',
  blocked: 'danger',
  rejected: 'danger',
  closed: 'neutral',
  inactive: 'neutral',
};

const LABEL_OVERRIDES = {
  interview_scheduled: 'Interview Scheduled',
  under_review: 'Under Review',
};

function formatLabel(value) {
  if (LABEL_OVERRIDES[value]) return LABEL_OVERRIDES[value];
  return String(value || '')
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function StatusBadge({ status, tone }) {
  const resolvedTone = tone || TONE_MAP[status] || 'neutral';
  return <span className={`${styles.badge} ${styles[resolvedTone]}`}>{formatLabel(status)}</span>;
}
