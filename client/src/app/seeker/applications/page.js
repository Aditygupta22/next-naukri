'use client';

import { useState } from 'react';
import DashboardShell from '@/components/dashboard/DashboardShell';
import MyApplicationsTable from '@/components/seeker/MyApplicationsTable';
import styles from '@/components/seeker/SeekerTable.module.scss';

const TABS = [
  { id: 'jobs', label: 'Jobs', type: 'job' },
  { id: 'internships', label: 'Internships', type: 'internship' },
];

export default function SeekerApplicationsPage() {
  const [activeTab, setActiveTab] = useState('jobs');
  const activeType = TABS.find((tab) => tab.id === activeTab)?.type || 'job';

  return (
    <DashboardShell role="seeker" title="My applications" subtitle="Track status across jobs and internships.">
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

      <MyApplicationsTable type={activeType} />
    </DashboardShell>
  );
}
