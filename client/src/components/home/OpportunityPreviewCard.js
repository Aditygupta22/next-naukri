'use client';

import { useRouter } from 'next/navigation';
import { MapPin, Briefcase, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import CompanyAvatar from '@/components/ui/CompanyAvatar';
import { formatSalary } from '@/utils/jobMapper';
import { formatStipend } from '@/utils/internshipMapper';
import styles from './OpportunityPreviewCard.module.scss';

function detectMode(location = '') {
  const value = location.toLowerCase();
  if (value.includes('remote')) return 'Remote';
  if (value.includes('hybrid')) return 'Hybrid';
  return 'On-site';
}

export default function OpportunityPreviewCard({ item, type = 'job' }) {
  const router = useRouter();
  const company = item.employer?.employerProfile?.companyName || 'Company';
  const logo = item.employer?.employerProfile?.companyLogo;
  const location = item.location || 'Flexible';
  const href = type === 'job' ? `/jobs/${item.id}` : `/internships/${item.id}`;
  const pay =
    type === 'job'
      ? formatSalary(item.salaryFrom, item.salaryTo)
      : formatStipend(item.stipendFrom, item.stipendTo);

  return (
    <motion.article
      className={styles.card}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35 }}
    >
      <div className={styles.top}>
        <CompanyAvatar name={company} logoUrl={logo} />
        <div>
          <h3 className={styles.title}>{item.title}</h3>
          <p className={styles.company}>{company}</p>
        </div>
      </div>

      <div className={styles.meta}>
        <span className={styles.chip}>
          <MapPin size={12} style={{ marginRight: 4 }} />
          {location}
        </span>
        <span className={`${styles.chip} ${styles.badge}`}>{detectMode(location)}</span>
        {type === 'internship' && item.duration && (
          <span className={styles.chip}>
            <Clock size={12} style={{ marginRight: 4 }} />
            {item.duration}
          </span>
        )}
        {type === 'job' && item.category && (
          <span className={styles.chip}>
            <Briefcase size={12} style={{ marginRight: 4 }} />
            {item.category}
          </span>
        )}
        {type === 'internship' && item.ppoAvailable && (
          <span className={`${styles.chip} ${styles.ppo}`}>PPO Available</span>
        )}
      </div>

      <div className={styles.footer}>
        <span className={styles.pay}>{pay}</span>
        <button type="button" className={styles.apply} onClick={() => router.push(href)}>
          Apply
        </button>
      </div>
    </motion.article>
  );
}
