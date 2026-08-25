'use client';

import { useRouter } from 'next/navigation';
import { MapPin, Briefcase } from 'lucide-react';
import CompanyAvatar from '@/components/ui/CompanyAvatar';
import { mapJobForCard, formatSalary, formatDate } from '@/utils/jobMapper';
import styles from './JobCard.module.scss';

function detectMode(cities = []) {
  const value = cities.join(' ').toLowerCase();
  if (value.includes('remote')) return 'Remote';
  if (value.includes('hybrid')) return 'Hybrid';
  return 'On-site';
}

function postedLabel(createdAt) {
  if (!createdAt) return 'Recently posted';
  const days = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 86400000));
  if (days === 0) return 'Posted today';
  if (days === 1) return 'Posted 1 day ago';
  return `Posted ${days} days ago`;
}

export default function JobCard({ job }) {
  const router = useRouter();
  const mapped = mapJobForCard(job);
  const mode = detectMode(mapped.cities);
  const startDate = formatDate(mapped.expectedStartDate);

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <CompanyAvatar name={mapped.company} logoUrl={job.employer?.employerProfile?.companyLogo} />
        <div className={styles.titleBlock}>
          <h3 className={styles.title}>{mapped.title}</h3>
          <p className={styles.company}>{mapped.company}</p>
        </div>
        <span className={styles.salary}>{formatSalary(mapped.salaryFrom, mapped.salaryTo)}</span>
      </div>

      <div className={styles.meta}>
        {mapped.cities.length > 0 ? (
          mapped.cities.map((city) => (
            <span key={city} className={styles.chip}>
              <MapPin size={12} /> {city}
            </span>
          ))
        ) : (
          <span className={styles.chip}>
            <MapPin size={12} /> Flexible
          </span>
        )}
        <span className={`${styles.chip} ${styles.mode}`}>{mode}</span>
        {mapped.category && (
          <span className={styles.chip}>
            <Briefcase size={12} /> {mapped.category}
          </span>
        )}
      </div>

      {mapped.description && <p className={styles.desc}>{mapped.description}</p>}

      {mapped.skills.length > 0 && (
        <div className={styles.skills}>
          {mapped.skills.slice(0, 5).map((skill) => (
            <span key={skill} className={styles.skill}>
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className={styles.footer}>
        <span className={styles.date}>
          {postedLabel(job.createdAt)}
          {startDate ? ` · Joining ${startDate}` : ''}
        </span>
        <button type="button" className={styles.apply} onClick={() => router.push(`/jobs/${mapped.id}`)}>
          Apply Now
        </button>
      </div>
    </article>
  );
}
