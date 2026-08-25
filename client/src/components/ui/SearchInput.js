'use client';

import { Search } from 'lucide-react';
import styles from './SearchInput.module.scss';

export default function SearchInput({ value, onChange, placeholder = 'Search…', className = '' }) {
  return (
    <div className={`${styles.wrap} ${className}`}>
      <Search size={16} className={styles.icon} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
