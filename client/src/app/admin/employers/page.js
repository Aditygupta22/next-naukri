'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import EmployersTable from '@/components/admin/tables/EmployersTable';

function AdminEmployersContent() {
  return (
    <DashboardShell role="admin" title="Employers" subtitle="Companies registered on NextNaukri.">
      <EmployersTable />
    </DashboardShell>
  );
}

export default function AdminEmployersPage() {
  return (
    <ProtectedRoute roles={['admin']}>
      <AdminEmployersContent />
    </ProtectedRoute>
  );
}
