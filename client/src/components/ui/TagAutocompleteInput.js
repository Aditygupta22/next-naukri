'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { searchMasterData } from '@/services/masterDataService';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import styles from './AutocompleteInput.module.scss';

/**
 * Multi-select tag input backed by a master-data search endpoint, used for
 * skills/interests pickers. Values are plain strings; typing a custom value
 * and pressing Enter/comma adds it even if it doesn't exist in master data.
 */
export default function TagAutocompleteInput({ entity, values = [], onChange, placeholder = 'Type to add…' }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebouncedValue(query, 300);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.trim().length < 1) {
      setSuggestions([]);
      return undefined;
    }
    let active = true;
    searchMasterData(entity, { q: debouncedQuery.trim() })
      .then(({ data }) => {
        if (!active) return;
        const lowerValues = values.map((v) => v.toLowerCase());
        setSuggestions((data.data || []).filter((item) => !lowerValues.includes(item.name.toLowerCase())));
      })
      .catch(() => {
        if (active) setSuggestions([]);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery, entity]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addValue = (name) => {
    const trimmed = name.trim();
    if (!trimmed || values.some((v) => v.toLowerCase() === trimmed.toLowerCase())) {
      setQuery('');
      return;
    }
    onChange([...values, trimmed]);
    setQuery('');
    setSuggestions([]);
    setOpen(false);
  };

  const removeValue = (name) => {
    onChange(values.filter((v) => v !== name));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addValue(query);
    } else if (e.key === 'Backspace' && !query && values.length) {
      removeValue(values[values.length - 1]);
    }
  };

  return (
    <div className={styles.tagWrap} ref={containerRef}>
      <div className={styles.tagField}>
        {values.map((v) => (
          <span key={v} className={styles.tag}>
            {v}
            <button type="button" onClick={() => removeValue(v)} aria-label={`Remove ${v}`}>
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={query}
          placeholder={values.length ? '' : placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(true)}
          autoComplete="off"
        />
      </div>
      {open && suggestions.length > 0 && (
        <ul className={styles.dropdown}>
          {suggestions.map((item) => (
            <li key={item.id} onMouseDown={() => addValue(item.name)}>
              {item.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
