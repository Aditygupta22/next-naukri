'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getHomeForRole } from '@/utils/roles';
import styles from './ProtectedRoute.module.scss';

export default function ProtectedRoute({ children, roles = [] }) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    if (!user.isEmailVerified) {
      router.replace(`/verify-email?email=${encodeURIComponent(user.email)}`);
      return;
    }

    if (roles.length && !roles.includes(user.role)) {
      router.replace(getHomeForRole(user.role));
    }
  }, [loading, isAuthenticated, user, roles, router]);

  if (loading || !isAuthenticated || !user?.isEmailVerified) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (roles.length && !roles.includes(user.role)) {
    return <div className={styles.loading}>Redirecting...</div>;
  }

  return children;
}
