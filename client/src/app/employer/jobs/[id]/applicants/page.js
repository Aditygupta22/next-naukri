'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import CandidatesTable from '@/components/employer/CandidatesTable';

function JobApplicantsContent() {
  return (
    <DashboardShell title="View candidates" role="employer">
      <CandidatesTable type="job" />
    </DashboardShell>
  );
}

export default function JobApplicantsPage() {
  return (
    <ProtectedRoute roles={['employer']}>
      <JobApplicantsContent />
    </ProtectedRoute>
  );
}
