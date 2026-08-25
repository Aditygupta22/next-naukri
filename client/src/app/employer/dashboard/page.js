'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardShell from '@/components/dashboard/DashboardShell';
import { useAuth } from '@/context/AuthContext';
import * as dashboardApi from '@/services/dashboard';
import styles from '@/components/dashboard/Stats.module.scss';

export default function EmployerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const company = user?.employerProfile?.companyName || 'Employer';

  useEffect(() => {
    dashboardApi
      .getEmployerDashboard()
      .then((res) => setData(res.data.data))
      .catch((error) => toast.error(error.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  return (
    <DashboardShell role="employer" title={`${company} dashboard`} subtitle="Hiring overview at a glance.">
      <div className={styles.grid}>
        <div className={styles.stat}>
          <span>Active jobs</span>
          <strong>{data?.stats?.activeJobs ?? '-'}</strong>
        </div>
        <div className={styles.stat}>
          <span>Active internships</span>
          <strong>{data?.stats?.activeInternships ?? '-'}</strong>
        </div>
        <div className={styles.stat}>
          <span>Total applicants</span>
          <strong>{data?.stats?.totalApplicants ?? '-'}</strong>
        </div>
        <div className={styles.stat}>
          <span>Hired</span>
          <strong>{data?.stats?.hiredCandidates ?? '-'}</strong>
        </div>
      </div>

      <h3 style={{ marginBottom: '0.65rem' }}>Recent applications</h3>
      <div className={styles.list}>
        {(data?.recentApplications || []).length === 0 && (
          <p style={{ color: 'var(--nn-muted)' }}>No recent applications.</p>
        )}
        {(data?.recentApplications || []).map((app) => (
          <div key={app.id} className={styles.item}>
            <strong>
              {app.seeker?.seekerProfile?.firstName} {app.seeker?.seekerProfile?.lastName}
            </strong>
            <p>
              {app.job?.title} · {app.status}
            </p>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
