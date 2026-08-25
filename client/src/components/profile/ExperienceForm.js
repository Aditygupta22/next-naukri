'use client';

import { Trash2 } from 'lucide-react';
import styles from './ProfileForm.module.scss';

/**
 * Single repeatable experience entry card, mirroring Qollabb's
 * ExperienceForm.jsx: company, designation, description, start/end dates.
 */
export default function ExperienceForm({ entry, index, onChange, onDelete }) {
  const update = (field, value) => onChange(index, { ...entry, [field]: value });

  return (
    <div className={styles.entryCard}>
      <div className={styles.entryHeader}>
        <h4>Experience {index + 1}</h4>
        <button type="button" className={styles.deleteBtn} onClick={() => onDelete(index)} aria-label="Remove experience">
          <Trash2 size={15} />
        </button>
      </div>

      <div className={styles.grid2}>
        <div className={styles.field}>
          <label>Company name</label>
          <input
            type="text"
            value={entry.companyName || ''}
            onChange={(e) => update('companyName', e.target.value)}
            placeholder="e.g. Flipkart"
          />
        </div>
        <div className={styles.field}>
          <label>Designation</label>
          <input
            type="text"
            value={entry.designation || ''}
            onChange={(e) => update('designation', e.target.value)}
            placeholder="e.g. Software Engineer"
          />
        </div>
      </div>

      <div className={styles.field}>
        <label>Description</label>
        <textarea
          rows={3}
          value={entry.description || ''}
          onChange={(e) => update('description', e.target.value)}
          placeholder="Describe your role and responsibilities"
        />
      </div>

      <div className={styles.grid2}>
        <div className={styles.field}>
          <label>Start date</label>
          <input type="date" value={entry.startDate || ''} onChange={(e) => update('startDate', e.target.value)} />
        </div>
        <div className={styles.field}>
          <label>End date</label>
          <input type="date" value={entry.endDate || ''} onChange={(e) => update('endDate', e.target.value)} />
        </div>
      </div>
    </div>
  );
}
