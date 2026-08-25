'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import DashboardShell from '@/components/dashboard/DashboardShell';
import { useAuth } from '@/context/AuthContext';
import * as dashboardApi from '@/services/dashboard';
import styles from '@/components/dashboard/Stats.module.scss';

export default function SeekerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const name = user?.seekerProfile?.firstName || 'Seeker';

  useEffect(() => {
    dashboardApi
      .getSeekerDashboard()
      .then((res) => setData(res.data.data))
      .catch((error) => toast.error(error.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  return (
    <DashboardShell
      role="seeker"
      title={`Welcome, ${name}`}
      subtitle="Track applications and keep your profile application-ready."
    >
      <div className={styles.grid}>
        <div className={styles.stat}>
          <span>Applied jobs</span>
          <strong>{data?.stats?.appliedJobs ?? '-'}</strong>
        </div>
        <div className={styles.stat}>
          <span>Applied internships</span>
          <strong>{data?.stats?.appliedInternships ?? '-'}</strong>
        </div>
        <div className={styles.stat}>
          <span>Profile completion</span>
          <strong>{data?.stats?.profileCompletion?.percent ?? 0}%</strong>
        </div>
      </div>

      {!data?.stats?.profileCompletion?.isComplete && (
        <p style={{ marginBottom: '1rem' }}>
          <Link href="/seeker/profile">Complete your profile</Link> to unlock applications.
        </p>
      )}

      <h3 style={{ marginBottom: '0.65rem' }}>Recent job applications</h3>
      <div className={styles.list}>
        {(data?.recentJobs || []).length === 0 && (
          <p style={{ color: 'var(--nn-muted)' }}>No recent job applications.</p>
        )}
        {(data?.recentJobs || []).map((app) => (
          <div key={app.id} className={styles.item}>
            <strong>{app.job?.title}</strong>
            <p>Status: {app.status}</p>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
