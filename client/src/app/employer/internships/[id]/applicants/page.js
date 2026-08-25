'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import CandidatesTable from '@/components/employer/CandidatesTable';

function InternshipApplicantsContent() {
  return (
    <DashboardShell title="View candidates" role="employer">
      <CandidatesTable type="internship" />
    </DashboardShell>
  );
}

export default function InternshipApplicantsPage() {
  return (
    <ProtectedRoute roles={['employer']}>
      <InternshipApplicantsContent />
    </ProtectedRoute>
  );
}
