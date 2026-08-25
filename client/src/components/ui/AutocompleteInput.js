'use client';

import { useEffect, useRef, useState } from 'react';
import { searchMasterData } from '@/services/masterDataService';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import styles from './AutocompleteInput.module.scss';

/**
 * Single-value typeahead backed by a master-data search endpoint, e.g.
 * `entity="cities"` -> GET /master-data/cities/search?q=. Mirrors Qollabb's
 * LocationAutoComplete/AutoCompleteInput pattern.
 */
export default function AutocompleteInput({
  entity,
  value,
  onChange,
  placeholder = 'Start typing…',
  className = '',
  disabled = false,
}) {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebouncedValue(query, 300);
  const containerRef = useRef(null);

  useEffect(() => {
    setQuery(value || '');
  }, [value]);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.trim().length < 2) {
      setSuggestions([]);
      return undefined;
    }
    let active = true;
    searchMasterData(entity, { q: debouncedQuery.trim() })
      .then(({ data }) => {
        if (active) setSuggestions(data.data || []);
      })
      .catch(() => {
        if (active) setSuggestions([]);
      });
    return () => {
      active = false;
    };
  }, [debouncedQuery, entity]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item) => {
    setQuery(item.name);
    onChange(item.name, item);
    setSuggestions([]);
    setOpen(false);
  };

  return (
    <div className={`${styles.wrap} ${className}`} ref={containerRef}>
      <input
        type="text"
        value={query}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        autoComplete="off"
      />
      {open && suggestions.length > 0 && (
        <ul className={styles.dropdown}>
          {suggestions.map((item) => (
            <li key={item.id} onMouseDown={() => handleSelect(item)}>
              {item.name}
              {item.state?.name ? <span className={styles.hint}>, {item.state.name}</span> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
