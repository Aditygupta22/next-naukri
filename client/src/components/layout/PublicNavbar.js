'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getHomeForRole } from '@/utils/roles';
import styles from './PublicNavbar.module.scss';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/jobs', label: 'Jobs' },
  { href: '/internships', label: 'Internships' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact Us' },
];

export default function PublicNavbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const hide =
    pathname?.startsWith('/seeker') ||
    pathname?.startsWith('/employer') ||
    pathname?.startsWith('/admin');

  if (hide) return null;

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname?.startsWith(href));

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} onClick={() => setOpen(false)}>
          Next<span>Naukri</span>
        </Link>

        <nav className={styles.nav}>
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={isActive(link.href) ? styles.active : ''}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          {isAuthenticated ? (
            <>
              <Link href={getHomeForRole(user.role)} className={styles.login}>
                Dashboard
              </Link>
              <button type="button" className={styles.signup} onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.login}>
                Login
              </Link>
              <Link href="/register/seeker" className={styles.signup}>
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button type="button" className={styles.menuBtn} onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className={styles.mobileDrawer}>
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isActive(link.href) ? styles.active : ''}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className={styles.mobileActions}>
            {isAuthenticated ? (
              <>
                <Link href={getHomeForRole(user.role)} className="nn-btn nn-btn-outline" onClick={() => setOpen(false)}>
                  Dashboard
                </Link>
                <button type="button" className="nn-btn nn-btn-primary" onClick={logout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="nn-btn nn-btn-outline" onClick={() => setOpen(false)}>
                  Login
                </Link>
                <Link href="/register/seeker" className="nn-btn nn-btn-primary" onClick={() => setOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
