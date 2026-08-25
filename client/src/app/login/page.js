'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useAuth } from '@/context/AuthContext';
import styles from '@/components/auth/AuthForm.module.scss';

export default function LoginPage() {
  const { login } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      await login(values);
      toast.success('Welcome back');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className={styles.page}>
      <form className={`nn-card ${styles.card}`} onSubmit={handleSubmit(onSubmit)}>
        <p className={styles.brand}>
          Next<span>Naukri</span>
        </p>
        <h1 className={styles.title}>Sign in</h1>
        <p className={styles.subtitle}>Access your seeker, employer, or admin account.</p>

        <div className="nn-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            {...register('email', { required: 'Email is required' })}
          />
          {errors.email && <span className="error">{errors.email.message}</span>}
        </div>

        <div className="nn-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Your password"
            {...register('password', { required: 'Password is required' })}
          />
          {errors.password && <span className="error">{errors.password.message}</span>}
        </div>

        <button type="submit" className="nn-btn nn-btn-primary" disabled={isSubmitting} style={{ width: '100%' }}>
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>

        <p className={styles.footer}>
          <Link href="/forgot-password">Forgot password?</Link>
        </p>
        <p className={styles.footer}>
          New here? <Link href="/register/seeker">Create seeker account</Link> or{' '}
          <Link href="/register/employer">employer account</Link>
        </p>
      </form>
    </div>
  );
}
