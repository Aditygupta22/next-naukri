'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import JobSearchBar from '@/components/jobs/JobSearchBar';
import JobFilters from '@/components/jobs/JobFilters';
import JobCard from '@/components/jobs/JobCard';
import { JobSkeleton, JobsError, JobsEmpty } from '@/components/jobs/JobStates';
import Pagination from '@/components/ui/Pagination';
import { fetchJobs } from '@/services/jobService';
import styles from '@/components/jobs/JobsPage.module.scss';

const PAGE_SIZE = 6;

const INITIAL_SEARCH = { q: '', location: '' };
const INITIAL_FILTERS = {
  workMode: '',
  salaryRange: '',
  experience: '',
  category: '',
  employmentType: '',
  skills: '',
  locationFilter: '',
};

const parseSalaryRange = (range) => {
  if (!range) return {};
  const [min, max] = range.split('-');
  return {
    salaryMin: min || undefined,
    salaryMax: max || undefined,
  };
};

const matchesExperience = (job, experience) => {
  if (!experience) return true;
  const haystack = `${job.category || ''} ${job.description || ''} ${(job.requiredSkills || []).join(' ')}`.toLowerCase();
  if (experience === 'fresher') return /fresher|intern|entry|graduate|0\s*-\s*1|0\s*year/.test(haystack);
  if (experience === 'junior') return /junior|0\s*-\s*2|1\s*-\s*2|associate/.test(haystack);
  if (experience === 'mid') return /mid|2\s*-\s*5|3\s*-\s*5/.test(haystack);
  if (experience === 'senior') return /senior|5\+|lead|principal/.test(haystack);
  return true;
};

const matchesSkills = (job, skillsText) => {
  if (!skillsText) return true;
  const needed = skillsText
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (!needed.length) return true;
  const have = (job.requiredSkills || []).map((s) => String(s).toLowerCase());
  return needed.every((skill) => have.some((h) => h.includes(skill)));
};

const matchesEmployment = (job, type) => {
  if (!type) return true;
  const haystack = `${job.category || ''} ${job.description || ''}`.toLowerCase();
  return haystack.includes(type.replace('-', ' ')) || haystack.includes(type);
};

export default function JobsPage() {
  const [search, setSearch] = useState(INITIAL_SEARCH);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('latest');
  const [page, setPage] = useState(1);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const salary = parseSalaryRange(filters.salaryRange);
      const data = await fetchJobs({
        q: search.q || undefined,
        location: search.location || filters.locationFilter || undefined,
        category: filters.category || undefined,
        workMode: filters.workMode || undefined,
        ...salary,
      });
      setJobs(Array.isArray(data) ? data : []);
      setPage(1);
    } catch (err) {
      setJobs([]);
      setError(err.response?.data?.message || 'Failed to load jobs. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [search.q, search.location, filters.category, filters.workMode, filters.salaryRange, filters.locationFilter]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const visibleJobs = useMemo(() => {
    let list = jobs.filter(
      (job) =>
        matchesExperience(job, filters.experience) &&
        matchesSkills(job, filters.skills) &&
        matchesEmployment(job, filters.employmentType)
    );

    if (sortBy === 'salary') {
      list = [...list].sort((a, b) => (b.salaryTo || b.salaryFrom || 0) - (a.salaryTo || a.salaryFrom || 0));
    } else if (sortBy === 'relevance' && search.q) {
      const q = search.q.toLowerCase();
      list = [...list].sort((a, b) => {
        const score = (job) =>
          (job.title || '').toLowerCase().includes(q) * 2 + (job.description || '').toLowerCase().includes(q);
        return score(b) - score(a);
      });
    } else {
      list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return list;
  }, [jobs, filters.experience, filters.skills, filters.employmentType, sortBy, search.q]);

  const totalPages = Math.max(1, Math.ceil(visibleJobs.length / PAGE_SIZE));
  const pageJobs = visibleJobs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section className={`nn-container ${styles.page}`}>
      <JobSearchBar values={search} onChange={setSearch} onSubmit={loadJobs} />

      <div className={styles.layout}>
        <JobFilters
          filters={filters}
          onChange={(next) => {
            setFilters(next);
            setPage(1);
          }}
          open={filtersOpen}
          onToggle={() => setFiltersOpen((prev) => !prev)}
        />

        <div>
          {!loading && !error && (
            <div className={styles.resultsMeta}>
              <span className={styles.count}>
                Showing {visibleJobs.length} Job{visibleJobs.length === 1 ? '' : 's'}
              </span>
              <label className={styles.sort}>
                Sort By
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="latest">Latest</option>
                  <option value="newest">Newest</option>
                  <option value="relevance">Relevance</option>
                  <option value="salary">Salary</option>
                </select>
              </label>
            </div>
          )}

          {loading && <JobSkeleton />}
          {!loading && error && <JobsError message={error} onRetry={loadJobs} />}
          {!loading && !error && visibleJobs.length === 0 && <JobsEmpty />}
          {!loading && !error && pageJobs.length > 0 && (
            <>
              <div className={styles.feed}>
                {pageJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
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
