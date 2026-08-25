'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, Pencil } from 'lucide-react';
import { toast } from 'react-toastify';
import DataTable from '@/components/ui/DataTable';
import SearchInput from '@/components/ui/SearchInput';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import * as jobsApi from '@/services/jobs';
import * as internshipsApi from '@/services/internships';
import styles from './EmployerTable.module.scss';

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

/**
 * Shared table for the employer's own jobs / internships list, mirroring
 * Qollabb's EmpJobTable/EmpInternshipTable: Date Posted, Title, Total
 * Applied/Shortlisted/Rejected, View Candidates, Status.
 */
export default function EmployerOpportunityTable({ type }) {
  const isJob = type === 'job';
  const api = isJob ? jobsApi : internshipsApi;
  const basePath = isJob ? '/employer/jobs' : '/employer/internships';
  const noun = isJob ? 'job' : 'internship';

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
      const listFn = isJob ? api.listMyJobs : api.listMyInternships;
      const { data } = await listFn({ q: debouncedSearch, status, limit, offset });
      setItems(data.data.items);
      setTotalCount(data.data.totalCount);
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to load ${noun}s`);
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

  const onStatusChange = async (item, value) => {
    try {
      const fn = isJob ? api.updateJobStatus : api.updateInternshipStatus;
      await fn(item.id, value);
      toast.success(`${isJob ? 'Job' : 'Internship'} status updated`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const onDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    try {
      const fn = isJob ? api.deleteJob : api.deleteInternship;
      await fn(item.id);
      toast.success(`${isJob ? 'Job' : 'Internship'} deleted`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    {
      Header: 'Role',
      accessor: 'title',
      width: '24%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <div className={styles.entityMeta}>
          <strong>{row.original.title}</strong>
          <span>{row.original.location || 'Location not set'}</span>
        </div>
      ),
    },
    {
      Header: 'Posted',
      accessor: 'createdAt',
      width: '13%',
      disableSortBy: true,
      Cell: ({ value }) => formatDate(value),
    },
    {
      Header: 'Applications',
      accessor: 'totalApplied',
      width: '20%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <div className={styles.metricStack}>
          <div className={styles.metric}>
            <strong>{row.original.totalApplied}</strong>
            <span>Applied</span>
          </div>
          <div className={styles.metric}>
            <strong>{row.original.shortlisted}</strong>
            <span>Shortlisted</span>
          </div>
          <div className={styles.metric}>
            <strong>{row.original.rejected}</strong>
            <span>Rejected</span>
          </div>
        </div>
      ),
    },
    {
      Header: 'View Candidates',
      accessor: 'view',
      width: '14%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <Link href={`${basePath}/${row.original.id}/applicants`} className={styles.viewBtn}>
          <Eye size={13} /> View
        </Link>
      ),
    },
    {
      Header: 'Status',
      accessor: 'status',
      width: '15%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <select
          className={styles.selectSm}
          value={row.original.status}
          onChange={(e) => onStatusChange(row.original, e.target.value)}
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="closed">Closed</option>
        </select>
      ),
    },
    {
      Header: 'Actions',
      accessor: 'actions',
      width: '14%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <div className={styles.actions}>
          <Link href={`${basePath}/${row.original.id}`} className={styles.iconBtn}>
            <Pencil size={13} /> Edit
          </Link>
          <button type="button" className={styles.dangerBtn} onClick={() => onDelete(row.original)}>
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <SearchInput value={search} onChange={setSearch} placeholder={`Search your ${noun}s…`} />
          <select className={styles.select} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <Link href={`${basePath}/new`} className="nn-btn nn-btn-primary">
          Post {isJob ? 'a job' : 'an internship'}
        </Link>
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
        emptyMessage={`You haven't posted any ${noun}s yet.`}
      />
    </div>
  );
}
