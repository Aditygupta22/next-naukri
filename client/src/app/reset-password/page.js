'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as authApi from '@/services/auth';
import styles from '@/components/auth/AuthForm.module.scss';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tokenFromQuery = searchParams.get('token') || '';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { token: tokenFromQuery, password: '' },
  });

  const onSubmit = async (values) => {
    try {
      await authApi.resetPassword(values);
      toast.success('Password reset successful');
      router.push('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <form className={`nn-card ${styles.card}`} onSubmit={handleSubmit(onSubmit)}>
      <p className={styles.brand}>
        Next<span>Naukri</span>
      </p>
      <h1 className={styles.title}>Reset password</h1>
      <p className={styles.subtitle}>Paste your reset token and choose a new password.</p>

      <div className="nn-field">
        <label htmlFor="token">Reset token</label>
        <input id="token" {...register('token', { required: 'Token is required' })} />
        {errors.token && <span className="error">{errors.token.message}</span>}
      </div>

      <div className="nn-field">
        <label htmlFor="password">New password</label>
        <input
          id="password"
          type="password"
          {...register('password', {
            required: 'Password is required',
            minLength: { value: 8, message: 'At least 8 characters' },
          })}
        />
        {errors.password && <span className="error">{errors.password.message}</span>}
      </div>

      <button type="submit" className="nn-btn nn-btn-primary" disabled={isSubmitting} style={{ width: '100%' }}>
        {isSubmitting ? 'Saving...' : 'Reset password'}
      </button>

      <p className={styles.footer}>
        <Link href="/login">Back to login</Link>
      </p>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className={styles.page}>
      <Suspense fallback={<div className="nn-card">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
