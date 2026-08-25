'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import DataTable from '@/components/ui/DataTable';
import SearchInput from '@/components/ui/SearchInput';
import StatusBadge from '@/components/ui/StatusBadge';
import CompanyAvatar from '@/components/ui/CompanyAvatar';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import * as applicationsApi from '@/services/applications';
import styles from './SeekerTable.module.scss';

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const formatRange = (from, to) => {
  const fmt = (n) => (n || n === 0 ? `₹${Number(n).toLocaleString('en-IN')}` : null);
  const a = fmt(from);
  const b = fmt(to);
  if (a && b) return `${a} - ${b}`;
  return a || b || 'Not disclosed';
};

/**
 * Seeker's "My Applications" table for a single opportunity type, mirroring
 * Qollabb's JobList.jsx: Company & Role, Location, Salary/Stipend, Applied
 * Date, Status.
 */
export default function MyApplicationsTable({ type }) {
  const isJob = type === 'job';
  const noun = isJob ? 'job' : 'internship';
  const detailPath = isJob ? '/jobs' : '/internships';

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
      const listFn = isJob ? applicationsApi.getMyJobApplications : applicationsApi.getMyInternshipApplications;
      const { data } = await listFn({ q: debouncedSearch, status, limit, offset });
      setItems(data.data.items);
      setTotalCount(data.data.totalCount);
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to load ${noun} applications`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, status, limit, offset, type]);

  useEffect(() => {
    setOffset(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, status, type]);

  const columns = [
    {
      Header: 'Company & Role',
      accessor: 'title',
      width: '30%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const opportunity = isJob ? row.original.job : row.original.internship;
        const company = opportunity?.employer?.employerProfile;
        return (
          <div className={styles.entityCell}>
            <CompanyAvatar name={company?.companyName || 'Company'} logoUrl={company?.companyLogo} size="sm" />
            <div className={styles.entityMeta}>
              <strong>{opportunity?.title || 'Untitled'}</strong>
              <span>{company?.companyName || 'Company'}</span>
            </div>
          </div>
        );
      },
    },
    {
      Header: 'Location',
      accessor: 'location',
      width: '18%',
      disableSortBy: true,
      Cell: ({ row }) => (isJob ? row.original.job?.location : row.original.internship?.location) || 'Remote',
    },
    {
      Header: isJob ? 'Salary range' : 'Stipend range',
      accessor: 'salary',
      width: '20%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const opportunity = isJob ? row.original.job : row.original.internship;
        return isJob
          ? formatRange(opportunity?.salaryFrom, opportunity?.salaryTo)
          : formatRange(opportunity?.stipendFrom, opportunity?.stipendTo);
      },
    },
    {
      Header: 'Applied on',
      accessor: 'createdAt',
      width: '14%',
      disableSortBy: true,
      Cell: ({ value }) => formatDate(value),
    },
    {
      Header: 'Status',
      accessor: 'status',
      width: '18%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const opportunityId = isJob ? row.original.jobId : row.original.internshipId;
        return (
          <div className={styles.entityMeta}>
            <StatusBadge status={row.original.status} />
            <Link href={`${detailPath}/${opportunityId}`} className={styles.link}>
              View {noun}
            </Link>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <SearchInput value={search} onChange={setSearch} placeholder={`Search ${noun} applications…`} />
          <select className={styles.select} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {applicationsApi.APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s
                  .split('_')
                  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                  .join(' ')}
              </option>
            ))}
          </select>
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
        emptyMessage={`You haven't applied to any ${noun}s yet.`}
      />
    </div>
  );
}
