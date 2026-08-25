'use client';

import { Trash2 } from 'lucide-react';
import AutocompleteInput from '@/components/ui/AutocompleteInput';
import styles from './ProfileForm.module.scss';

const EDUCATION_TYPES = [
  'High School (10th)',
  'Higher Secondary (10+2)',
  "Bachelor's Degree",
  "Master's Degree",
  'Diploma',
  'Ph.D.',
];

/**
 * Single repeatable education entry card, mirroring Qollabb's
 * EducationForm.jsx: type, institution, course/stream (master-data backed),
 * percentage, and year of passing.
 */
export default function EducationForm({ entry, index, onChange, onDelete }) {
  const update = (field, value) => onChange(index, { ...entry, [field]: value });
  const isSchoolLevel = entry.educationType === 'High School (10th)' || entry.educationType === 'Higher Secondary (10+2)';

  return (
    <div className={styles.entryCard}>
      <div className={styles.entryHeader}>
        <h4>Education {index + 1}</h4>
        <button type="button" className={styles.deleteBtn} onClick={() => onDelete(index)} aria-label="Remove education">
          <Trash2 size={15} />
        </button>
      </div>

      <div className={styles.grid2}>
        <div className={styles.field}>
          <label>Education type</label>
          <select value={entry.educationType || ''} onChange={(e) => update('educationType', e.target.value)}>
            <option value="">Select type</option>
            {EDUCATION_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label>Institution / Board / University</label>
          <input
            type="text"
            value={entry.institution || ''}
            onChange={(e) => update('institution', e.target.value)}
            placeholder="e.g. Delhi University"
          />
        </div>
        <div className={styles.field}>
          <label>Course name{!isSchoolLevel && ' *'}</label>
          <AutocompleteInput
            entity="courses"
            value={entry.courseName || ''}
            onChange={(value) => update('courseName', value)}
            placeholder={isSchoolLevel ? 'Not applicable' : 'e.g. B.Tech Computer Science'}
            disabled={isSchoolLevel}
          />
        </div>
        <div className={styles.field}>
          <label>Stream</label>
          <AutocompleteInput
            entity="streams"
            value={entry.stream || ''}
            onChange={(value) => update('stream', value)}
            placeholder="e.g. Computer Science"
            disabled={entry.educationType === 'High School (10th)'}
          />
        </div>
        <div className={styles.field}>
          <label>Percentage / CGPA</label>
          <input
            type="number"
            min="0"
            max="100"
            value={entry.percentage || ''}
            onChange={(e) => update('percentage', e.target.value)}
            placeholder="e.g. 82"
          />
        </div>
        <div className={styles.field}>
          <label>Year of passing</label>
          <input
            type="number"
            min="1980"
            max="2100"
            value={entry.year || ''}
            onChange={(e) => update('year', e.target.value)}
            placeholder="e.g. 2024"
          />
        </div>
      </div>
    </div>
  );
}
