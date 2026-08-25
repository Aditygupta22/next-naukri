'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import JobsTable from '@/components/admin/tables/JobsTable';

function AdminJobsContent() {
  return (
    <DashboardShell role="admin" title="Jobs" subtitle="All jobs posted by employers across NextNaukri.">
      <JobsTable />
    </DashboardShell>
  );
}

export default function AdminJobsPage() {
  return (
    <ProtectedRoute roles={['admin']}>
      <AdminJobsContent />
    </ProtectedRoute>
  );
}
