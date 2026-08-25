'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useAuth } from '@/context/AuthContext';
import styles from '@/components/auth/AuthForm.module.scss';

export default function RegisterEmployerPage() {
  const { register: registerUser } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      await registerUser({ ...values, role: 'employer' });
      toast.success('Account created. Check the backend console for your OTP.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className={styles.page}>
      <form className={`nn-card ${styles.card}`} onSubmit={handleSubmit(onSubmit)}>
        <p className={styles.brand}>
          Next<span>Naukri</span>
        </p>
        <h1 className={styles.title}>Create employer account</h1>
        <p className={styles.subtitle}>Post jobs and manage applicants.</p>

        <div className="nn-field">
          <label htmlFor="companyName">Company name</label>
          <input id="companyName" {...register('companyName', { required: 'Company name is required' })} />
          {errors.companyName && <span className="error">{errors.companyName.message}</span>}
        </div>

        <div className="nn-field">
          <label htmlFor="email">Work email</label>
          <input id="email" type="email" {...register('email', { required: 'Email is required' })} />
          {errors.email && <span className="error">{errors.email.message}</span>}
        </div>

        <div className="nn-field">
          <label htmlFor="password">Password</label>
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
          {isSubmitting ? 'Creating...' : 'Create account'}
        </button>

        <p className={styles.footer}>
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
