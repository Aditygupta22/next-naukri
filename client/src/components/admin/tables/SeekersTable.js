'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye } from 'lucide-react';
import { toast } from 'react-toastify';
import * as adminApi from '@/services/admin';
import DataTable from '@/components/ui/DataTable';
import SearchInput from '@/components/ui/SearchInput';
import CompanyAvatar from '@/components/ui/CompanyAvatar';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import styles from '../AdminTable.module.scss';

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function SeekersTable() {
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
      const { data } = await adminApi.listUsers({ q: debouncedSearch, status, limit, offset });
      setItems(data.data.items);
      setTotalCount(data.data.totalCount);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load seekers');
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

  const onStatusChange = async (user, value) => {
    try {
      await adminApi.updateUserStatus(user.id, value);
      toast.success('User status updated');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const columns = [
    {
      Header: 'Seeker',
      accessor: 'name',
      width: '26%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const profile = row.original.seekerProfile;
        const name = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Unnamed seeker';
        return (
          <div className={styles.entityCell}>
            <CompanyAvatar name={name} logoUrl={profile?.profilePicture} size="sm" />
            <div className={styles.entityMeta}>
              <strong>{name}</strong>
              <span>{profile?.phone || 'No phone on file'}</span>
            </div>
          </div>
        );
      },
    },
    {
      Header: 'Email',
      accessor: 'email',
      width: '22%',
      disableSortBy: true,
    },
    {
      Header: 'Joined',
      accessor: 'createdAt',
      width: '13%',
      disableSortBy: true,
      Cell: ({ value }) => formatDate(value),
    },
    {
      Header: 'Applications',
      accessor: 'applicationCount',
      width: '20%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <div className={styles.actions}>
          <div className={styles.metricStack}>
            <div className={styles.metric}>
              <strong>{row.original.jobApplicationCount}</strong>
              <span>Jobs</span>
            </div>
            <div className={styles.metric}>
              <strong>{row.original.internshipApplicationCount}</strong>
              <span>Internships</span>
            </div>
          </div>
          <Link href={`/admin/users/${row.original.id}/applications`} className={styles.viewBtn}>
            <Eye size={13} /> View
          </Link>
        </div>
      ),
    },
    {
      Header: 'Status',
      accessor: 'status',
      width: '14%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <select
          className={styles.selectSm}
          value={row.original.status}
          onChange={(e) => onStatusChange(row.original, e.target.value)}
        >
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="blocked">Blocked</option>
        </select>
      ),
    },
  ];

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name or email…" />
          <select className={styles.select} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="blocked">Blocked</option>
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
        emptyMessage="No seekers found."
      />
    </div>
  );
}
