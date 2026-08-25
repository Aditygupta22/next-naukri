'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as authApi from '@/services/auth';
import styles from '@/components/auth/AuthForm.module.scss';

export default function ForgotPasswordPage() {
  const [resetToken, setResetToken] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      const { data } = await authApi.forgotPassword(values);
      setResetToken(data.data?.resetToken || '');
      toast.success(data.message || 'Reset instructions generated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Request failed');
    }
  };

  return (
    <div className={styles.page}>
      <form className={`nn-card ${styles.card}`} onSubmit={handleSubmit(onSubmit)}>
        <p className={styles.brand}>
          Next<span>Naukri</span>
        </p>
        <h1 className={styles.title}>Forgot password</h1>
        <p className={styles.subtitle}>We&apos;ll generate a reset token (logged in backend console for Phase 1).</p>

        <div className="nn-field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" {...register('email', { required: 'Email is required' })} />
          {errors.email && <span className="error">{errors.email.message}</span>}
        </div>

        <button type="submit" className="nn-btn nn-btn-primary" disabled={isSubmitting} style={{ width: '100%' }}>
          {isSubmitting ? 'Sending...' : 'Generate reset token'}
        </button>

        {resetToken && (
          <p className={styles.hint}>
            Dev token: <code>{resetToken}</code>
            <br />
            <Link href={`/reset-password?token=${resetToken}`}>Continue to reset password</Link>
          </p>
        )}

        <p className={styles.footer}>
          <Link href="/login">Back to login</Link>
        </p>
      </form>
    </div>
  );
}
