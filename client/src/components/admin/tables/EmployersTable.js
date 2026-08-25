'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import * as adminApi from '@/services/admin';
import DataTable from '@/components/ui/DataTable';
import SearchInput from '@/components/ui/SearchInput';
import CompanyAvatar from '@/components/ui/CompanyAvatar';
import StatusBadge from '@/components/ui/StatusBadge';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import styles from '../AdminTable.module.scss';

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function EmployersTable() {
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [approvalStatus, setApprovalStatus] = useState('');
  const debouncedSearch = useDebouncedValue(search, 400);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.listEmployers({ q: debouncedSearch, approvalStatus, limit, offset });
      setItems(data.data.items);
      setTotalCount(data.data.totalCount);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load employers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, approvalStatus, limit, offset]);

  useEffect(() => {
    setOffset(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, approvalStatus]);

  const onApproval = async (user, value) => {
    try {
      await adminApi.updateEmployerApproval(user.id, value);
      toast.success('Employer approval updated');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const columns = [
    {
      Header: 'Company',
      accessor: 'companyName',
      width: '28%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const profile = row.original.employerProfile;
        return (
          <div className={styles.entityCell}>
            <CompanyAvatar name={profile?.companyName || 'Company'} logoUrl={profile?.companyLogo} size="sm" />
            <div className={styles.entityMeta}>
              <strong>{profile?.companyName || 'Unnamed company'}</strong>
              <span>{profile?.industry || 'Industry not set'}</span>
            </div>
          </div>
        );
      },
    },
    {
      Header: 'Email',
      accessor: 'email',
      width: '20%',
      disableSortBy: true,
    },
    {
      Header: 'Postings',
      accessor: 'jobCount',
      width: '16%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <div className={styles.metricStack}>
          <div className={styles.metric}>
            <strong>{row.original.jobCount}</strong>
            <span>Jobs</span>
          </div>
          <div className={styles.metric}>
            <strong>{row.original.internshipCount}</strong>
            <span>Internships</span>
          </div>
        </div>
      ),
    },
    {
      Header: 'Joined',
      accessor: 'createdAt',
      width: '13%',
      disableSortBy: true,
      Cell: ({ value }) => formatDate(value),
    },
    {
      Header: 'Approval',
      accessor: 'approvalStatus',
      width: '13%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <select
          className={styles.selectSm}
          value={row.original.employerProfile?.approvalStatus || 'pending'}
          onChange={(e) => onApproval(row.original, e.target.value)}
        >
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      ),
    },
    {
      Header: 'Status',
      accessor: 'status',
      width: '10%',
      disableSortBy: true,
      Cell: ({ value }) => <StatusBadge status={value} />,
    },
  ];

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search by company or email…" />
          <select
            className={styles.select}
            value={approvalStatus}
            onChange={(e) => setApprovalStatus(e.target.value)}
          >
            <option value="">All approvals</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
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
        emptyMessage="No employers found."
      />
    </div>
  );
}
