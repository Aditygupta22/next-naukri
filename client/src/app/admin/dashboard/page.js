'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardShell from '@/components/dashboard/DashboardShell';
import * as adminApi from '@/services/admin';
import JobsTable from '@/components/admin/tables/JobsTable';
import InternshipsTable from '@/components/admin/tables/InternshipsTable';
import SeekersTable from '@/components/admin/tables/SeekersTable';
import EmployersTable from '@/components/admin/tables/EmployersTable';
import statsStyles from '@/components/dashboard/Stats.module.scss';
import tableStyles from '@/components/admin/AdminTable.module.scss';

const TABS = [
  { id: 'jobs', label: 'Jobs', Component: JobsTable },
  { id: 'internships', label: 'Internships', Component: InternshipsTable },
  { id: 'seekers', label: 'Seekers', Component: SeekersTable },
  { id: 'employers', label: 'Employers', Component: EmployersTable },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('jobs');

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setStats(res.data.data.stats))
      .catch((error) => toast.error(error.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  const ActiveComponent = TABS.find((tab) => tab.id === activeTab)?.Component;

  return (
    <DashboardShell role="admin" title="Admin dashboard" subtitle="Platform-wide activity and moderation.">
      <div className={statsStyles.grid}>
        <div className={statsStyles.stat}>
          <span>Seekers</span>
          <strong>{stats?.totalUsers ?? '-'}</strong>
        </div>
        <div className={statsStyles.stat}>
          <span>Employers</span>
          <strong>{stats?.totalEmployers ?? '-'}</strong>
        </div>
        <div className={statsStyles.stat}>
          <span>Jobs</span>
          <strong>{stats?.totalJobs ?? '-'}</strong>
        </div>
        <div className={statsStyles.stat}>
          <span>Internships</span>
          <strong>{stats?.totalInternships ?? '-'}</strong>
        </div>
        <div className={statsStyles.stat}>
          <span>Applications</span>
          <strong>{stats?.totalApplications ?? '-'}</strong>
        </div>
        <div className={statsStyles.stat}>
          <span>Pending employers</span>
          <strong>{stats?.pendingEmployers ?? '-'}</strong>
        </div>
      </div>

      <div className={tableStyles.tabs}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${tableStyles.tabBtn} ${activeTab === tab.id ? tableStyles.tabBtnActive : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {ActiveComponent && <ActiveComponent />}
    </DashboardShell>
  );
}
