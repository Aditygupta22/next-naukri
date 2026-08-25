'use client';

import { useRouter } from 'next/navigation';
import { MapPin, Clock } from 'lucide-react';
import CompanyAvatar from '@/components/ui/CompanyAvatar';
import { mapInternshipForCard, formatStipend } from '@/utils/internshipMapper';
import styles from './InternshipCard.module.scss';

export default function InternshipCard({ item }) {
  const router = useRouter();
  const mapped = mapInternshipForCard(item);

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <CompanyAvatar name={mapped.company} logoUrl={mapped.logoUrl} />
        <div>
          <h3 className={styles.title}>{mapped.title}</h3>
          <p className={styles.company}>{mapped.company}</p>
        </div>
      </div>

      <div className={styles.meta}>
        <span className={styles.chip}>
          <MapPin size={12} style={{ marginRight: 4 }} />
          {mapped.location}
        </span>
        <span className={styles.chip}>
          <Clock size={12} style={{ marginRight: 4 }} />
          {mapped.duration}
        </span>
        {mapped.ppoAvailable && <span className={`${styles.chip} ${styles.ppo}`}>PPO Available</span>}
      </div>

      <div className={styles.footer}>
        <span className={styles.pay}>{formatStipend(mapped.stipendFrom, mapped.stipendTo)}</span>
        <button type="button" className={styles.apply} onClick={() => router.push(`/internships/${mapped.id}`)}>
          Apply
        </button>
      </div>
    </article>
  );
}
