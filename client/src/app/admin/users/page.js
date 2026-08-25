'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import SeekersTable from '@/components/admin/tables/SeekersTable';

function AdminUsersContent() {
  return (
    <DashboardShell role="admin" title="Seekers" subtitle="Job seekers registered on NextNaukri.">
      <SeekersTable />
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return (
    <ProtectedRoute roles={['admin']}>
      <AdminUsersContent />
    </ProtectedRoute>
  );
}
