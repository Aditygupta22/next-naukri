'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, FileText } from 'lucide-react';
import { toast } from 'react-toastify';
import DataTable from '@/components/ui/DataTable';
import SearchInput from '@/components/ui/SearchInput';
import CompanyAvatar from '@/components/ui/CompanyAvatar';
import * as applicationsApi from '@/services/applications';
import { resolveAssetUrl } from '@/utils/assets';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import styles from './EmployerTable.module.scss';

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const STATUS_TABS = [
  { id: '', label: 'All' },
  { id: 'applied', label: 'Applied' },
  { id: 'shortlisted', label: 'Shortlisted' },
  { id: 'interview_scheduled', label: 'Interview' },
  { id: 'hired', label: 'Hired' },
  { id: 'rejected', label: 'Rejected' },
];

/**
 * Shared "View Candidates" page for an employer's job/internship, mirroring
 * Qollabb's enrollment detail view: opportunity header + status pipeline +
 * paginated candidate table.
 */
export default function CandidatesTable({ type }) {
  const isJob = type === 'job';
  const { id } = useParams();
  const basePath = isJob ? '/employer/jobs' : '/employer/internships';

  const [opportunity, setOpportunity] = useState(null);
  const [statusCounts, setStatusCounts] = useState({ total: 0, shortlisted: 0, rejected: 0 });
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const debouncedSearch = useDebouncedValue(search, 400);

  const load = async () => {
    setLoading(true);
    try {
      const fn = isJob ? applicationsApi.getJobApplicants : applicationsApi.getInternshipApplicants;
      const { data } = await fn(id, { q: debouncedSearch, status, limit, offset });
      setOpportunity(isJob ? data.data.job : data.data.internship);
      setItems(data.data.items);
      setTotalCount(data.data.totalCount);
      setStatusCounts(data.data.statusCounts || { total: 0, shortlisted: 0, rejected: 0 });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, debouncedSearch, status, limit, offset, type]);

  useEffect(() => {
    setOffset(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, status]);

  const onStatusChange = async (applicationId, value) => {
    try {
      const fn = isJob ? applicationsApi.updateJobApplicationStatus : applicationsApi.updateInternshipApplicationStatus;
      await fn(applicationId, { status: value });
      toast.success('Application status updated');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const columns = [
    {
      Header: 'Candidate',
      accessor: 'seeker',
      width: '26%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const profile = row.original.seeker?.seekerProfile;
        const name = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Candidate';
        return (
          <div className={styles.entityCell}>
            <CompanyAvatar name={name} logoUrl={profile?.profilePicture} size="sm" />
            <div className={styles.entityMeta}>
              <strong>{name}</strong>
              <span>{row.original.seeker?.email}</span>
            </div>
          </div>
        );
      },
    },
    {
      Header: 'Skills',
      accessor: 'skills',
      width: '22%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const skills = row.original.seeker?.seekerProfile?.skills || [];
        if (!skills.length) return '—';
        return skills.slice(0, 3).join(', ') + (skills.length > 3 ? ` +${skills.length - 3}` : '');
      },
    },
    {
      Header: 'Applied',
      accessor: 'createdAt',
      width: '13%',
      disableSortBy: true,
      Cell: ({ value }) => formatDate(value),
    },
    {
      Header: 'Resume',
      accessor: 'resume',
      width: '12%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const resumeUrl = row.original.seeker?.seekerProfile?.resumeUrl;
        if (!resumeUrl) return '—';
        return (
          <a href={resolveAssetUrl(resumeUrl)} target="_blank" rel="noreferrer" className={styles.iconBtn}>
            <FileText size={13} /> View
          </a>
        );
      },
    },
    {
      Header: 'Status',
      accessor: 'status',
      width: '17%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <select
          className={styles.selectSm}
          value={row.original.status}
          onChange={(e) => onStatusChange(row.original.id, e.target.value)}
        >
          {applicationsApi.APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <div>
      <Link href={basePath} className={styles.breadcrumbBack}>
        <ArrowLeft size={16} /> Back to {isJob ? 'Jobs' : 'Internships'}
      </Link>

      <div className={styles.detailHeader}>
        <div className={styles.detailTitle}>
          <h2>{opportunity?.title || 'Loading…'}</h2>
          <p>{opportunity?.location || 'Location not set'}</p>
        </div>
        <div className={styles.pillGroup}>
          <div className={styles.pillStat}>
            <strong>{statusCounts.total}</strong>
            <span>Total Applied</span>
          </div>
          <div className={styles.pillStat}>
            <strong>{statusCounts.shortlisted}</strong>
            <span>Shortlisted</span>
          </div>
          <div className={styles.pillStat}>
            <strong>{statusCounts.rejected}</strong>
            <span>Rejected</span>
          </div>
        </div>
      </div>

      <div className={styles.tabs}>
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${styles.tabBtn} ${status === tab.id ? styles.tabBtnActive : ''}`}
            onClick={() => setStatus(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search by candidate name or email…" />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={items}
        limit={limit}
        setLimit={setLimit}
        offset={offset}
        setOffset={setOffset}
        totalCount={totalCount}
        loading={loading}
        emptyMessage="No candidates yet."
      />
    </div>
  );
}
