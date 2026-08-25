'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import EmployerOpportunityTable from '@/components/employer/EmployerOpportunityTable';

function EmployerJobsContent() {
  return (
    <DashboardShell role="employer" title="Your jobs" subtitle="Create, publish, and manage job posts.">
      <EmployerOpportunityTable type="job" />
    </DashboardShell>
  );
}

export default function EmployerJobsPage() {
  return (
    <ProtectedRoute roles={['employer']}>
      <EmployerJobsContent />
    </ProtectedRoute>
  );
}
