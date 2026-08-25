'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import InternshipsTable from '@/components/admin/tables/InternshipsTable';

function AdminInternshipsContent() {
  return (
    <DashboardShell role="admin" title="Internships" subtitle="All internships posted by employers across NextNaukri.">
      <InternshipsTable />
    </DashboardShell>
  );
}

export default function AdminInternshipsPage() {
  return (
    <ProtectedRoute roles={['admin']}>
      <AdminInternshipsContent />
    </ProtectedRoute>
  );
}
