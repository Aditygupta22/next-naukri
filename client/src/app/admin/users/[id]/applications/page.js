'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import DataTable from '@/components/ui/DataTable';
import CompanyAvatar from '@/components/ui/CompanyAvatar';
import StatusBadge from '@/components/ui/StatusBadge';
import * as adminApi from '@/services/admin';
import styles from '@/components/admin/AdminTable.module.scss';

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const formatRange = (from, to, unit) => {
  if (!from && !to) return 'Not disclosed';
  if (from && to) return `₹${Number(from).toLocaleString('en-IN')} - ₹${Number(to).toLocaleString('en-IN')}${unit}`;
  return `₹${Number(from || to).toLocaleString('en-IN')}${unit}`;
};

const TABS = [
  { id: 'job', label: 'Jobs' },
  { id: 'internship', label: 'Internships' },
];

function SeekerApplicationsContent() {
  const { id } = useParams();
  const [seeker, setSeeker] = useState(null);
  const [activeTab, setActiveTab] = useState('job');
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.getSeekerApplications(id, { type: activeTab, limit, offset });
      setSeeker(data.data.seeker);
      setItems(data.data.items);
      setTotalCount(data.data.totalCount);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, activeTab, limit, offset]);

  useEffect(() => {
    setOffset(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const profile = seeker?.seekerProfile;
  const seekerName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Seeker';

  const columns = [
    {
      Header: 'Company & Role',
      accessor: 'title',
      width: '34%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const opportunity = activeTab === 'job' ? row.original.job : row.original.internship;
        const company = opportunity?.employer?.employerProfile;
        return (
          <div className={styles.entityCell}>
            <CompanyAvatar name={company?.companyName || 'Company'} logoUrl={company?.companyLogo} size="sm" />
            <div className={styles.entityMeta}>
              <strong>{opportunity?.title || 'Untitled'}</strong>
              <span>{company?.companyName || 'Unknown company'}</span>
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
      Cell: ({ row }) => {
        const opportunity = activeTab === 'job' ? row.original.job : row.original.internship;
        return opportunity?.location || '—';
      },
    },
    {
      Header: activeTab === 'job' ? 'Salary Range' : 'Stipend Range',
      accessor: 'range',
      width: '22%',
      disableSortBy: true,
      Cell: ({ row }) => {
        const opportunity = activeTab === 'job' ? row.original.job : row.original.internship;
        return activeTab === 'job'
          ? formatRange(opportunity?.salaryFrom, opportunity?.salaryTo, ' / yr')
          : formatRange(opportunity?.stipendFrom, opportunity?.stipendTo, ' / mo');
      },
    },
    {
      Header: 'Applied Date',
      accessor: 'createdAt',
      width: '14%',
      disableSortBy: true,
      Cell: ({ value }) => formatDate(value),
    },
    {
      Header: 'Status',
      accessor: 'status',
      width: '12%',
      disableSortBy: true,
      Cell: ({ value }) => <StatusBadge status={value} />,
    },
  ];

  return (
    <DashboardShell role="admin" title="Seeker applications" subtitle="Every job and internship this seeker has applied to.">
      <Link href="/admin/users" className={styles.breadcrumbBack}>
        <ArrowLeft size={16} /> Back to Seekers
      </Link>

      <div className={styles.detailHeader}>
        <div className={styles.entityCell}>
          <CompanyAvatar name={seekerName} logoUrl={profile?.profilePicture} size="lg" />
          <div className={styles.detailTitle}>
            <h2>{seekerName}</h2>
            <p>{seeker?.email || '—'}</p>
          </div>
        </div>
      </div>

      <div className={styles.tabs}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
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
        emptyMessage={`No ${activeTab} applications yet.`}
      />
    </DashboardShell>
  );
}

export default function SeekerApplicationsPage() {
  return (
    <ProtectedRoute roles={['admin']}>
      <SeekerApplicationsContent />
    </ProtectedRoute>
  );
}
