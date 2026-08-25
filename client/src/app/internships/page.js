'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import JobSearchBar from '@/components/jobs/JobSearchBar';
import InternshipCard from '@/components/internships/InternshipCard';
import { JobSkeleton, JobsError, JobsEmpty } from '@/components/jobs/JobStates';
import Pagination from '@/components/ui/Pagination';
import { fetchInternships } from '@/services/internshipService';
import styles from '@/components/jobs/JobsPage.module.scss';
import filterStyles from '@/components/jobs/JobFilters.module.scss';

const PAGE_SIZE = 6;

export default function InternshipsPage() {
  const [search, setSearch] = useState({ q: '', location: '' });
  const [filters, setFilters] = useState({
    duration: '',
    stipendRange: '',
    workMode: '',
    ppo: '',
    skills: '',
  });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState('latest');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let stipendMin;
      let stipendMax;
      if (filters.stipendRange) {
        const [min, max] = filters.stipendRange.split('-');
        stipendMin = min || undefined;
        stipendMax = max || undefined;
      }

      const data = await fetchInternships({
        q: search.q || undefined,
        location: search.location || undefined,
        duration: filters.duration || undefined,
        workMode: filters.workMode || undefined,
        ppo: filters.ppo || undefined,
        stipendMin,
        stipendMax,
      });
      setItems(Array.isArray(data) ? data : []);
      setPage(1);
    } catch (err) {
      setItems([]);
      setError(err.response?.data?.message || 'Failed to load internships. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [search, filters.duration, filters.workMode, filters.ppo, filters.stipendRange]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    let list = items;
    if (filters.skills) {
      const needed = filters.skills
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      list = list.filter((item) => {
        const have = (item.requiredSkills || []).map((s) => String(s).toLowerCase());
        return needed.every((skill) => have.some((h) => h.includes(skill)));
      });
    }

    if (sortBy === 'stipend') {
      list = [...list].sort(
        (a, b) => (b.stipendTo || b.stipendFrom || 0) - (a.stipendTo || a.stipendFrom || 0)
      );
    } else {
      list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [items, filters.skills, sortBy]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const pageItems = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section className={`nn-container ${styles.page}`}>
      <JobSearchBar
        values={search}
        onChange={setSearch}
        onSubmit={load}
        title="Find internships that grow your career"
        subtitle="Filter by stipend, duration, PPO availability, and work mode."
        keywordPlaceholder="Internship title, skills, or company"
      />

      <div className={styles.layout}>
        <div>
          <button
            type="button"
            className={`nn-btn nn-btn-outline ${filterStyles.mobileToggle}`}
            onClick={() => setFiltersOpen((v) => !v)}
          >
            {filtersOpen ? 'Hide filters' : 'Show filters'}
          </button>
          <aside className={`${filterStyles.sidebar} ${filtersOpen ? filterStyles.open : ''}`}>
            <div className={filterStyles.header}>
              <h2>Filters</h2>
              <button
                type="button"
                className={filterStyles.clear}
                onClick={() =>
                  setFilters({ duration: '', stipendRange: '', workMode: '', ppo: '', skills: '' })
                }
              >
                Clear Filters
              </button>
            </div>

            <div className={filterStyles.section}>
              <h3>Duration</h3>
              <select
                className={filterStyles.select}
                value={filters.duration}
                onChange={(e) => setFilters({ ...filters, duration: e.target.value })}
              >
                <option value="">Any</option>
                <option value="1">1 month</option>
                <option value="2">2 months</option>
                <option value="3">3 months</option>
                <option value="6">6 months</option>
              </select>
            </div>

            <div className={filterStyles.section}>
              <h3>Stipend</h3>
              <select
                className={filterStyles.select}
                value={filters.stipendRange}
                onChange={(e) => setFilters({ ...filters, stipendRange: e.target.value })}
              >
                <option value="">Any stipend</option>
                <option value="0-10000">Under ₹10k</option>
                <option value="10000-25000">₹10k–25k</option>
                <option value="25000-50000">₹25k–50k</option>
                <option value="50000-">₹50k+</option>
              </select>
            </div>

            <div className={filterStyles.section}>
              <h3>Work mode</h3>
              <select
                className={filterStyles.select}
                value={filters.workMode}
                onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}
              >
                <option value="">Any</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
              </select>
            </div>

            <div className={filterStyles.section}>
              <h3>PPO Available</h3>
              <select
                className={filterStyles.select}
                value={filters.ppo}
                onChange={(e) => setFilters({ ...filters, ppo: e.target.value })}
              >
                <option value="">Any</option>
                <option value="true">Yes</option>
              </select>
            </div>

            <div className={filterStyles.section}>
              <h3>Skills</h3>
              <input
                className={filterStyles.input}
                placeholder="e.g. Python, Figma"
                value={filters.skills}
                onChange={(e) => setFilters({ ...filters, skills: e.target.value })}
              />
            </div>
          </aside>
        </div>

        <div>
          {!loading && !error && (
            <div className={styles.resultsMeta}>
              <span className={styles.count}>
                Showing {visible.length} Internship{visible.length === 1 ? '' : 's'}
              </span>
              <label className={styles.sort}>
                Sort By
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="latest">Latest</option>
                  <option value="stipend">Stipend</option>
                </select>
              </label>
            </div>
          )}

          {loading && <JobSkeleton />}
          {!loading && error && (
            <JobsError message={error} onRetry={load} />
          )}
          {!loading && !error && visible.length === 0 && (
            <JobsEmpty
              title="No internships found matching your criteria"
              message="Try adjusting filters or clearing the search."
            />
          )}
          {!loading && !error && pageItems.length > 0 && (
            <>
              <div className={styles.feed}>
                {pageItems.map((item) => (
                  <InternshipCard key={item.id} item={item} />
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
