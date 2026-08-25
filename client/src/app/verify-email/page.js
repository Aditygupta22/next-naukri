'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useAuth } from '@/context/AuthContext';
import * as authApi from '@/services/auth';
import styles from '@/components/auth/AuthForm.module.scss';

function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const emailFromQuery = searchParams.get('email') || '';
  const { verifyEmail } = useAuth();
  const [resending, setResending] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: emailFromQuery, otp: '' },
  });

  const onSubmit = async (values) => {
    try {
      await verifyEmail(values);
      toast.success('Email verified');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Verification failed');
    }
  };

  const handleResend = async () => {
    const email = getValues('email');
    if (!email) {
      toast.error('Enter your email first');
      return;
    }

    try {
      setResending(true);
      await authApi.resendOtp({ email });
      toast.success('OTP resent. Check the backend console.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <form className={`nn-card ${styles.card}`} onSubmit={handleSubmit(onSubmit)}>
      <p className={styles.brand}>
        Next<span>Naukri</span>
      </p>
      <h1 className={styles.title}>Verify email</h1>
      <p className={styles.subtitle}>Enter the 6-digit OTP from the backend console.</p>

      <div className="nn-field">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" {...register('email', { required: 'Email is required' })} />
        {errors.email && <span className="error">{errors.email.message}</span>}
      </div>

      <div className="nn-field">
        <label htmlFor="otp">OTP</label>
        <input
          id="otp"
          maxLength={6}
          placeholder="123456"
          {...register('otp', {
            required: 'OTP is required',
            minLength: { value: 6, message: 'Enter 6 digits' },
          })}
        />
        {errors.otp && <span className="error">{errors.otp.message}</span>}
      </div>

      <button type="submit" className="nn-btn nn-btn-primary" disabled={isSubmitting} style={{ width: '100%' }}>
        {isSubmitting ? 'Verifying...' : 'Verify email'}
      </button>

      <button
        type="button"
        className="nn-btn nn-btn-outline"
        onClick={handleResend}
        disabled={resending}
        style={{ width: '100%', marginTop: '0.75rem' }}
      >
        {resending ? 'Resending...' : 'Resend OTP'}
      </button>

      <p className={styles.hint}>Dev tip: OTP is printed in the backend terminal as [NextNaukri OTP].</p>
    </form>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className={styles.page}>
      <Suspense fallback={<div className="nn-card">Loading...</div>}>
        <VerifyEmailForm />
      </Suspense>
    </div>
  );
}
