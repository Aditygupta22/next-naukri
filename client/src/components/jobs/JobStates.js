'use client';

import styles from './JobStates.module.scss';

export function JobSkeleton({ count = 4 }) {
  return (
    <div className={styles.feed} aria-busy="true" aria-label="Loading jobs">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className={styles.skeletonCard}>
          <div className={`${styles.line} ${styles.lg}`} />
          <div className={`${styles.line} ${styles.md}`} />
          <div className={`${styles.line} ${styles.sm}`} />
          <div className={`${styles.line} ${styles.sm}`} />
        </div>
      ))}
    </div>
  );
}

export function JobsError({ message, onRetry }) {
  return (
    <div className={`${styles.stateCard} ${styles.errorCard}`}>
      <h3>Failed to load jobs</h3>
      <p>{message || 'Something went wrong. Please try again.'}</p>
      <button type="button" className="nn-btn nn-btn-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export function JobsEmpty({
  title = 'No jobs found matching your criteria',
  message = 'Try adjusting your search keywords or clearing sidebar filters.',
}) {
  return (
    <div className={styles.stateCard}>
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}
