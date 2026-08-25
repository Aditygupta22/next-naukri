'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import OpportunityForm from '@/components/opportunities/OpportunityForm';
import * as jobsApi from '@/services/jobs';

function NewJobContent() {
  const router = useRouter();

  const handleSubmit = async (payload, validationError) => {
    if (validationError) {
      toast.error(validationError);
      return;
    }
    try {
      const { data } = await jobsApi.createJob(payload);
      toast.success(payload.status === 'published' ? 'Job published' : 'Job saved as draft');
      router.push(`/employer/jobs/${data.data.id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not create job');
    }
  };

  return (
    <DashboardShell title="Post a job" subtitle="Fill in the details below to reach the right candidates." role="employer">
      <OpportunityForm type="job" onSubmit={handleSubmit} />
    </DashboardShell>
  );
}

export default function NewJobPage() {
  return (
    <ProtectedRoute roles={['employer']}>
      <NewJobContent />
    </ProtectedRoute>
  );
}
