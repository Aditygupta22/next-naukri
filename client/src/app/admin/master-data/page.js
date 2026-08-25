'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import MasterDataManager from '@/components/admin/masterData/MasterDataManager';

function MasterDataContent() {
  return (
    <DashboardShell
      role="admin"
      title="Master Data"
      subtitle="Manage cities, states, skills, industries, streams, courses and interests used across the platform."
    >
      <MasterDataManager />
    </DashboardShell>
  );
}

export default function MasterDataPage() {
  return (
    <ProtectedRoute roles={['admin']}>
      <MasterDataContent />
    </ProtectedRoute>
  );
}
