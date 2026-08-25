'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import OpportunityForm from '@/components/opportunities/OpportunityForm';
import * as internshipsApi from '@/services/internships';

function NewInternshipContent() {
  const router = useRouter();

  const handleSubmit = async (payload, validationError) => {
    if (validationError) {
      toast.error(validationError);
      return;
    }
    try {
      const { data } = await internshipsApi.createInternship(payload);
      toast.success(payload.status === 'published' ? 'Internship published' : 'Internship saved as draft');
      router.push(`/employer/internships/${data.data.id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not create internship');
    }
  };

  return (
    <DashboardShell title="Post an internship" subtitle="Add duration, stipend, and PPO details." role="employer">
      <OpportunityForm type="internship" onSubmit={handleSubmit} />
    </DashboardShell>
  );
}

export default function NewInternshipPage() {
  return (
    <ProtectedRoute roles={['employer']}>
      <NewInternshipContent />
    </ProtectedRoute>
  );
}
