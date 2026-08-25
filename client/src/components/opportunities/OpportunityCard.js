import Link from 'next/link';
import styles from './OpportunityCard.module.scss';

export default function OpportunityCard({ item, href, type = 'job' }) {
  const company = item.employer?.employerProfile?.companyName || 'Company';
  const payLabel =
    type === 'job'
      ? item.salaryFrom || item.salaryTo
        ? `₹${item.salaryFrom || 0} - ₹${item.salaryTo || 0}`
        : 'Salary not disclosed'
      : item.stipendFrom || item.stipendTo
        ? `₹${item.stipendFrom || 0} - ₹${item.stipendTo || 0}`
        : 'Stipend not disclosed';

  return (
    <Link href={href} className={styles.card}>
      <div className={styles.top}>
        <h3 className={styles.title}>{item.title}</h3>
        {item.status && item.status !== 'published' && <span className={styles.badge}>{item.status}</span>}
      </div>
      <p className={styles.company}>{company}</p>
      <div className={styles.meta}>
        <span className={styles.chip}>{item.location || 'Remote / Flexible'}</span>
        <span className={styles.chip}>{payLabel}</span>
        {type === 'internship' && item.duration && <span className={styles.chip}>{item.duration}</span>}
      </div>
    </Link>
  );
}
