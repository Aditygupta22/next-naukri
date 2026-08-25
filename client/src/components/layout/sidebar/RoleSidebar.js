'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ROLE_LABEL, ROLE_NAV } from './sidebarConfig';
import NavIcon from './NavIcon';
import styles from './RoleSidebar.module.scss';

export default function RoleSidebar({ role, title, subtitle, children }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const links = ROLE_NAV[role] || [];
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('nn_sidebar_collapsed');
    if (stored === 'true') setCollapsed(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('nn_sidebar_collapsed', String(next));
      return next;
    });
  };

  const isActive = (href) => {
    if (href === '/jobs' || href === '/internships') return pathname.startsWith(href);
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className={`${styles.shell} ${collapsed ? styles.collapsed : ''}`}>
      {mobileOpen && <button type="button" className={styles.overlay} aria-label="Close menu" onClick={() => setMobileOpen(false)} />}

      <aside className={`${styles.sidebar} ${mobileOpen ? styles.mobileOpen : ''}`}>
        <div className={styles.brandRow}>
          <Link href="/" className={styles.brand}>
            Next<span>Naukri</span>
          </Link>
          <button type="button" className={styles.collapseBtn} onClick={toggleCollapse} aria-label="Collapse sidebar">
            {collapsed ? '»' : '«'}
          </button>
          <button type="button" className={styles.mobileClose} onClick={() => setMobileOpen(false)} aria-label="Close sidebar">
            ✕
          </button>
        </div>

        <p className={styles.role}>{ROLE_LABEL[role] || role}</p>

        <nav className={styles.nav}>
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.link} ${isActive(item.href) ? styles.active : ''}`}
              title={item.label}
            >
              <NavIcon name={item.icon} />
              <span className={styles.label}>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.footer}>
          <p className={styles.userBox}>{user?.email}</p>
          <button type="button" className={`nn-btn nn-btn-outline ${styles.logout}`} onClick={logout}>
            Logout
          </button>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <button type="button" className={styles.menuBtn} onClick={() => setMobileOpen(true)}>
            Menu
          </button>
          <div className={styles.topTitle}>
            {title && <h1>{title}</h1>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          <span />
        </header>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
