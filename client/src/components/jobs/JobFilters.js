'use client';

import styles from './JobFilters.module.scss';

const WORK_MODES = [
  { value: '', label: 'Any' },
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site' },
];

const SALARY_RANGES = [
  { value: '', label: 'Any salary' },
  { value: '0-300000', label: 'Under ₹3 LPA' },
  { value: '300000-600000', label: '₹3–6 LPA' },
  { value: '600000-1000000', label: '₹6–10 LPA' },
  { value: '1000000-2000000', label: '₹10–20 LPA' },
  { value: '2000000-', label: '₹20 LPA+' },
];

const EXPERIENCE_LEVELS = [
  { value: '', label: 'Any experience' },
  { value: 'fresher', label: 'Fresher / Intern' },
  { value: 'junior', label: '0–2 years' },
  { value: 'mid', label: '2–5 years' },
  { value: 'senior', label: '5+ years' },
];

const CATEGORIES = ['', 'Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'Operations', 'Data', 'HR', 'Finance'];

const EMPLOYMENT_TYPES = [
  { value: '', label: 'Any type' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
];

export default function JobFilters({ filters, onChange, open, onToggle }) {
  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <>
      <button type="button" className={`nn-btn nn-btn-outline ${styles.mobileToggle}`} onClick={onToggle}>
        {open ? 'Hide filters' : 'Show filters'}
      </button>

      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <div className={styles.header}>
          <h2>Filters</h2>
          <button
            type="button"
            className={styles.clear}
            onClick={() =>
              onChange({
                workMode: '',
                salaryRange: '',
                experience: '',
                category: '',
                employmentType: '',
                skills: '',
                locationFilter: '',
              })
            }
          >
            Clear Filters
          </button>
        </div>

        <div className={styles.section}>
          <h3>Job category</h3>
          <select className={styles.select} value={filters.category} onChange={(e) => update('category', e.target.value)}>
            {CATEGORIES.map((category) => (
              <option key={category || 'any'} value={category}>
                {category || 'Any category'}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.section}>
          <h3>Location</h3>
          <input
            className={styles.input}
            placeholder="City filter"
            value={filters.locationFilter || ''}
            onChange={(e) => update('locationFilter', e.target.value)}
          />
        </div>

        <div className={styles.section}>
          <h3>Experience</h3>
          <select className={styles.select} value={filters.experience} onChange={(e) => update('experience', e.target.value)}>
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level.value || 'any'} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.section}>
          <h3>Salary range</h3>
          <select className={styles.select} value={filters.salaryRange} onChange={(e) => update('salaryRange', e.target.value)}>
            {SALARY_RANGES.map((range) => (
              <option key={range.value || 'any'} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.section}>
          <h3>Work mode</h3>
          {WORK_MODES.map((mode) => (
            <label key={mode.value || 'any'} className={styles.option}>
              <input
                type="radio"
                name="workMode"
                checked={filters.workMode === mode.value}
                onChange={() => update('workMode', mode.value)}
              />
              {mode.label}
            </label>
          ))}
        </div>

        <div className={styles.section}>
          <h3>Employment type</h3>
          <select
            className={styles.select}
            value={filters.employmentType || ''}
            onChange={(e) => update('employmentType', e.target.value)}
          >
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type.value || 'any'} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.section}>
          <h3>Required skills</h3>
          <input
            className={styles.input}
            placeholder="e.g. React, SQL"
            value={filters.skills || ''}
            onChange={(e) => update('skills', e.target.value)}
          />
        </div>
      </aside>
    </>
  );
}
