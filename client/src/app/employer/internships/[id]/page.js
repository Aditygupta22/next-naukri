'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import OpportunityForm from '@/components/opportunities/OpportunityForm';
import * as internshipsApi from '@/services/internships';

function EditInternshipContent() {
  const { id } = useParams();
  const router = useRouter();
  const [internship, setInternship] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    internshipsApi
      .getManagedInternship(id)
      .then(({ data }) => setInternship(data.data))
      .catch((error) => toast.error(error.response?.data?.message || 'Failed to load internship'));
  }, [id]);

  const handleSubmit = async (payload, validationError) => {
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setSubmitting(true);
    try {
      await internshipsApi.updateInternship(id, payload);
      toast.success('Internship updated');
      router.push('/employer/internships');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell title="Edit internship" subtitle="Update stipend, duration, and status." role="employer">
      {internship && (
        <OpportunityForm type="internship" initialData={internship} onSubmit={handleSubmit} submitting={submitting} />
      )}
    </DashboardShell>
  );
}

export default function EditInternshipPage() {
  return (
    <ProtectedRoute roles={['employer']}>
      <EditInternshipContent />
    </ProtectedRoute>
  );
}
