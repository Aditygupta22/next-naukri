'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import OpportunityForm from '@/components/opportunities/OpportunityForm';
import * as jobsApi from '@/services/jobs';

function EditJobContent() {
  const { id } = useParams();
  const router = useRouter();
  const [job, setJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    jobsApi
      .getManagedJob(id)
      .then(({ data }) => setJob(data.data))
      .catch((error) => toast.error(error.response?.data?.message || 'Failed to load job'));
  }, [id]);

  const handleSubmit = async (payload, validationError) => {
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setSubmitting(true);
    try {
      await jobsApi.updateJob(id, payload);
      toast.success('Job updated');
      router.push('/employer/jobs');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell title="Edit job" subtitle="Update details or change publish status." role="employer">
      {job && <OpportunityForm type="job" initialData={job} onSubmit={handleSubmit} submitting={submitting} />}
    </DashboardShell>
  );
}

export default function EditJobPage() {
  return (
    <ProtectedRoute roles={['employer']}>
      <EditJobContent />
    </ProtectedRoute>
  );
}
