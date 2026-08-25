'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardShell from '@/components/dashboard/DashboardShell';
import * as employerApi from '@/services/employer';
import { useAuth } from '@/context/AuthContext';
import { resolveAssetUrl } from '@/utils/assets';
import styles from '@/components/profile/ProfileForm.module.scss';

const links = [
  { href: '/employer/dashboard', label: 'Dashboard' },
  { href: '/employer/company', label: 'Company Profile' },
  { href: '/employer/jobs', label: 'Jobs' },
  { href: '/employer/internships', label: 'Internships' },
];

function EmployerCompanyContent() {
  const { refreshUser } = useAuth();
  const [completion, setCompletion] = useState({ percent: 0, missing: [] });
  const [logoUrl, setLogoUrl] = useState('');
  const [approvalStatus, setApprovalStatus] = useState('pending');

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const loadProfile = async () => {
    try {
      const { data } = await employerApi.getProfile();
      const profile = data.data.profile;
      setCompletion(data.data.completion);
      setLogoUrl(profile.companyLogo || '');
      setApprovalStatus(profile.approvalStatus || 'pending');
      reset({
        companyName: profile.companyName || '',
        website: profile.website || '',
        industry: profile.industry || '',
        description: profile.description || '',
        headquarters: profile.headquarters || '',
        contactEmail: profile.contactEmail || '',
        contactPhone: profile.contactPhone || '',
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load company profile');
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const onSubmit = async (values) => {
    try {
      const { data } = await employerApi.updateProfile(values);
      setCompletion(data.data.completion);
      await refreshUser();
      toast.success('Company profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const onLogoChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const { data } = await employerApi.uploadLogo(file);
      setLogoUrl(data.data.profile.companyLogo);
      setCompletion(data.data.completion);
      await refreshUser();
      toast.success('Logo uploaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Logo upload failed');
    }
  };

  return (
    <DashboardShell
      title="Company profile"
      subtitle="Complete your company details before posting opportunities."
      role="employer"
    >
      <div className={styles.completion}>
        Profile completion: <strong>{completion.percent}%</strong> · Approval:{' '}
        <strong>{approvalStatus}</strong>
        {completion.missing?.length > 0 && <p>Still missing: {completion.missing.join(', ')}</p>}
      </div>

      <div className={styles.uploadRow}>
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={resolveAssetUrl(logoUrl)} alt="Company logo" className={styles.preview} />
        ) : null}
        <label className="nn-btn nn-btn-outline">
          Upload logo
          <input type="file" accept="image/*" hidden onChange={onLogoChange} />
        </label>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className={styles.grid}>
          <div className="nn-field">
            <label>Company name</label>
            <input {...register('companyName', { required: true })} />
          </div>
          <div className="nn-field">
            <label>Website</label>
            <input placeholder="https://" {...register('website')} />
          </div>
          <div className="nn-field">
            <label>Industry</label>
            <input {...register('industry')} />
          </div>
          <div className="nn-field">
            <label>Headquarters</label>
            <input {...register('headquarters')} />
          </div>
          <div className="nn-field">
            <label>Contact email</label>
            <input type="email" {...register('contactEmail')} />
          </div>
          <div className="nn-field">
            <label>Contact phone</label>
            <input {...register('contactPhone')} />
          </div>
          <div className={`nn-field ${styles.full}`}>
            <label>Company description</label>
            <textarea rows={5} {...register('description')} />
          </div>
        </div>

        <button type="submit" className="nn-btn nn-btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save company profile'}
        </button>
      </form>
    </DashboardShell>
  );
}

export default function EmployerCompanyPage() {
  return (
    <ProtectedRoute roles={['employer']}>
      <EmployerCompanyContent />
    </ProtectedRoute>
  );
}
