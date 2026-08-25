'use client';

import { Trash2 } from 'lucide-react';
import styles from './ProfileForm.module.scss';

/**
 * Single repeatable project entry card: title, description, tech stack, and
 * an optional live/repo link.
 */
export default function ProjectForm({ entry, index, onChange, onDelete }) {
  const update = (field, value) => onChange(index, { ...entry, [field]: value });

  return (
    <div className={styles.entryCard}>
      <div className={styles.entryHeader}>
        <h4>Project {index + 1}</h4>
        <button type="button" className={styles.deleteBtn} onClick={() => onDelete(index)} aria-label="Remove project">
          <Trash2 size={15} />
        </button>
      </div>

      <div className={styles.field}>
        <label>Project title</label>
        <input
          type="text"
          value={entry.title || ''}
          onChange={(e) => update('title', e.target.value)}
          placeholder="e.g. E-commerce Recommendation Engine"
        />
      </div>

      <div className={styles.field}>
        <label>Description</label>
        <textarea
          rows={3}
          value={entry.description || ''}
          onChange={(e) => update('description', e.target.value)}
          placeholder="What did you build and what was the impact?"
        />
      </div>

      <div className={styles.grid2}>
        <div className={styles.field}>
          <label>Tech stack</label>
          <input
            type="text"
            value={entry.techStack || ''}
            onChange={(e) => update('techStack', e.target.value)}
            placeholder="e.g. React, Node.js, PostgreSQL"
          />
        </div>
        <div className={styles.field}>
          <label>Project link</label>
          <input
            type="url"
            value={entry.link || ''}
            onChange={(e) => update('link', e.target.value)}
            placeholder="https://github.com/…"
          />
        </div>
      </div>
    </div>
  );
}
