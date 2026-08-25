'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe, Share2, MessageCircle, AtSign } from 'lucide-react';
import styles from './Footer.module.scss';

export default function Footer() {
  const pathname = usePathname();
  const hide =
    pathname?.startsWith('/seeker') ||
    pathname?.startsWith('/employer') ||
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/login') ||
    pathname?.startsWith('/register') ||
    pathname?.startsWith('/verify-email') ||
    pathname?.startsWith('/forgot-password') ||
    pathname?.startsWith('/reset-password');

  if (hide) return null;

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div>
            <p className={styles.brand}>
              Next<span>Naukri</span>
            </p>
            <p className={styles.blurb}>
              A modern job portal connecting ambitious talent with verified employers across India.
            </p>
            <div className={styles.socials}>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <Globe size={16} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                <Share2 size={16} />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <AtSign size={16} />
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub">
                <MessageCircle size={16} />
              </a>
            </div>
          </div>

          <div className={styles.col}>
            <h4>Company</h4>
            <Link href="/about">About</Link>
            <Link href="/contact">Careers</Link>
            <Link href="/contact">Contact</Link>
          </div>

          <div className={styles.col}>
            <h4>Job Seekers</h4>
            <Link href="/jobs">Browse Jobs</Link>
            <Link href="/internships">Browse Internships</Link>
            <Link href="/register/seeker">Create Account</Link>
          </div>

          <div className={styles.col}>
            <h4>Employers</h4>
            <Link href="/register/employer">Post a Job</Link>
            <Link href="/register/employer">Hire Talent</Link>
            <Link href="/login">Employer Login</Link>
          </div>

          <div className={styles.col}>
            <h4>Support</h4>
            <Link href="/contact">Help Center</Link>
            <Link href="/about">Privacy Policy</Link>
            <Link href="/about">Terms & Conditions</Link>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>© 2026 NextNaukri. All Rights Reserved.</span>
          <span>Built for modern careers.</span>
        </div>
      </div>
    </footer>
  );
}
