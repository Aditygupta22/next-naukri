'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import * as adminApi from '@/services/admin';
import DataTable from '@/components/ui/DataTable';
import SearchInput from '@/components/ui/SearchInput';
import CompanyAvatar from '@/components/ui/CompanyAvatar';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import styles from '../AdminTable.module.scss';

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function InternshipsTable() {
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
      const { data } = await adminApi.listInternships({ q: debouncedSearch, status, limit, offset });
      setItems(data.data.items);
      setTotalCount(data.data.totalCount);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load internships');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, status, limit, offset]);

  useEffect(() => {
    setOffset(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, status]);

  const onStatusChange = async (internship, value) => {
    try {
      await adminApi.updateInternshipStatus(internship.id, value);
      toast.success('Internship status updated');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const onRemove = async (internship) => {
    if (!window.confirm(`Remove "${internship.title}"? This cannot be undone.`)) return;
    try {
      await adminApi.deleteInternship(internship.id);
      toast.success('Internship removed');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Remove failed');
    }
  };

  const columns = [
    {
      Header: 'Company & Role',
      accessor: 'title',
      width: '28%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const internship = row.original;
        const company = internship.employer?.employerProfile;
        return (
          <div className={styles.entityCell}>
            <CompanyAvatar name={company?.companyName || 'Company'} logoUrl={company?.companyLogo} size="sm" />
            <div className={styles.entityMeta}>
              <strong>{internship.title}</strong>
              <span>{company?.companyName || 'Unknown company'}</span>
            </div>
          </div>
        );
      },
    },
    {
      Header: 'Duration',
      accessor: 'duration',
      width: '12%',
      disableSortBy: true,
      Cell: ({ value }) => value || '—',
    },
    {
      Header: 'Posted',
      accessor: 'createdAt',
      width: '14%',
      disableSortBy: true,
      Cell: ({ value }) => formatDate(value),
    },
    {
      Header: 'Applied',
      accessor: 'totalApplied',
      width: '10%',
      align: 'center',
      disableSortBy: true,
      Cell: ({ value }) => <strong>{value}</strong>,
    },
    {
      Header: 'Status',
      accessor: 'status',
      width: '16%',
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
      width: '10%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <button type="button" className={styles.dangerBtn} onClick={() => onRemove(row.original)}>
          Remove
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search by title or location…" />
          <select className={styles.select} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="closed">Closed</option>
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
        emptyMessage="No internships found."
      />
    </div>
  );
}
