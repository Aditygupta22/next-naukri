'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardShell from '@/components/dashboard/DashboardShell';
import ProfileForm from '@/components/profile/ProfileForm';
import * as seekerApi from '@/services/seeker';
import { useAuth } from '@/context/AuthContext';
import { resolveAssetUrl } from '@/utils/assets';
import styles from '@/components/profile/ProfileForm.module.scss';

export default function SeekerProfilePage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [completion, setCompletion] = useState({ percent: 0, missing: [] });
  const [resumeUrl, setResumeUrl] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProfile = async () => {
    try {
      const { data } = await seekerApi.getProfile();
      setProfile(data.data.profile);
      setCompletion(data.data.completion);
      setResumeUrl(data.data.profile.resumeUrl || '');
      setAvatarUrl(data.data.profile.profilePicture || '');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load profile');
    }
  };

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSave = async (values) => {
    setSaving(true);
    try {
      const { data } = await seekerApi.updateProfile(values);
      setProfile(data.data.profile);
      setCompletion(data.data.completion);
      await refreshUser();
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const onResumeChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const { data } = await seekerApi.uploadResume(file);
      setResumeUrl(data.data.profile.resumeUrl);
      setCompletion(data.data.completion);
      await refreshUser();
      toast.success('Resume uploaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Resume upload failed');
    }
  };

  const onAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const { data } = await seekerApi.uploadAvatar(file);
      setAvatarUrl(data.data.profile.profilePicture);
      setCompletion(data.data.completion);
      await refreshUser();
      toast.success('Profile picture uploaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Avatar upload failed');
    }
  };

  return (
    <DashboardShell
      role="seeker"
      title="Seeker profile"
      subtitle="Complete your profile before applying to opportunities."
    >
      <div className={styles.wrap}>
        <div className={styles.completion}>
          Profile completion: <strong>{completion.percent}%</strong>
          {completion.missing?.length > 0 && <p>Still missing: {completion.missing.join(', ')}</p>}
        </div>

        <div className={styles.uploadCard}>
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={resolveAssetUrl(avatarUrl)} alt="Avatar" className={styles.preview} />
          ) : (
            <div className={styles.avatarPlaceholder}>
              {(profile?.firstName?.[0] || '') + (profile?.lastName?.[0] || '') || 'NN'}
            </div>
          )}
          <div className={styles.uploadActions}>
            <label className="nn-btn nn-btn-outline">
              Upload photo
              <input type="file" accept="image/*" hidden onChange={onAvatarChange} />
            </label>
            <label className="nn-btn nn-btn-outline">
              Upload resume
              <input type="file" accept=".pdf,.doc,.docx" hidden onChange={onResumeChange} />
            </label>
            {resumeUrl && (
              <span className={styles.fileMeta}>
                <a href={resolveAssetUrl(resumeUrl)} target="_blank" rel="noreferrer">
                  View current resume
                </a>
              </span>
            )}
          </div>
        </div>
      </div>

      {profile && <ProfileForm initialProfile={profile} onSave={onSave} saving={saving} />}
    </DashboardShell>
  );
}
