'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getHomeForRole } from '@/utils/roles';
import styles from './Navbar.module.scss';

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();

  const hideOnDashboard =
    pathname?.startsWith('/seeker') ||
    pathname?.startsWith('/employer') ||
    pathname?.startsWith('/admin');

  if (hideOnDashboard) return null;

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          Next<span>Naukri</span>
        </Link>

        <nav className={styles.nav}>
          <Link href="/jobs">Jobs</Link>
          <Link href="/internships">Internships</Link>

          {isAuthenticated ? (
            <>
              <Link href={getHomeForRole(user.role)}>Dashboard</Link>
              <button type="button" onClick={logout} className={styles.ghostBtn}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register/seeker" className={styles.cta}>
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
