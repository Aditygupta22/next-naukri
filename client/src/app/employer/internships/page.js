'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import EmployerOpportunityTable from '@/components/employer/EmployerOpportunityTable';

function EmployerInternshipsContent() {
  return (
    <DashboardShell role="employer" title="Your internships" subtitle="Create and manage internship posts.">
      <EmployerOpportunityTable type="internship" />
    </DashboardShell>
  );
}

export default function EmployerInternshipsPage() {
  return (
    <ProtectedRoute roles={['employer']}>
      <EmployerInternshipsContent />
    </ProtectedRoute>
  );
}
