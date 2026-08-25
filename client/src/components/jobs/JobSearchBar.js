'use client';

import styles from './JobSearchBar.module.scss';

export default function JobSearchBar({
  values,
  onChange,
  onSubmit,
  title = 'Find your next role',
  subtitle = 'Search live openings on NextNaukri by keyword and location.',
  keywordPlaceholder = 'Job title, skills, or company',
}) {
  return (
    <section className={styles.wrap}>
      <div className={styles.heading}>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className={styles.field}>
          <label htmlFor="job-keyword">Keywords</label>
          <input
            id="job-keyword"
            placeholder={keywordPlaceholder}
            value={values.q}
            onChange={(e) => onChange({ ...values, q: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="job-location">Location</label>
          <input
            id="job-location"
            placeholder="City or remote"
            value={values.location}
            onChange={(e) => onChange({ ...values, location: e.target.value })}
          />
        </div>
        <button type="submit" className={styles.searchBtn}>
          Search
        </button>
      </form>
    </section>
  );
}
