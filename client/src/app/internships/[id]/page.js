'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { useAuth } from '@/context/AuthContext';
import * as internshipsApi from '@/services/internships';
import * as applicationsApi from '@/services/applications';
import styles from '@/components/opportunities/Detail.module.scss';

export default function InternshipDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [item, setItem] = useState(null);
  const [answers, setAnswers] = useState({});
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!id) return;
    internshipsApi
      .getPublicInternship(id)
      .then(({ data }) => setItem(data.data))
      .catch((error) => toast.error(error.response?.data?.message || 'Failed to load internship'));
  }, [id]);

  const onApply = async () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (user?.role !== 'seeker') {
      toast.error('Only seekers can apply');
      return;
    }

    const screeningAnswers = (item.screeningQuestions || []).map((question) => ({
      question,
      answer: answers[question] || '',
    }));

    try {
      setApplying(true);
      await applicationsApi.applyToInternship(id, { screeningAnswers });
      toast.success('Application submitted');
      router.push('/seeker/applications');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not apply');
    } finally {
      setApplying(false);
    }
  };

  if (!item) {
    return (
      <section className={`nn-container ${styles.page}`}>
        <p>Loading internship...</p>
      </section>
    );
  }

  const company = item.employer?.employerProfile?.companyName || 'Company';

  return (
    <section className={`nn-container ${styles.page}`}>
      <article className={styles.card}>
        <h1 className={styles.title}>{item.title}</h1>
        <p className={styles.company}>{company}</p>
        <div className={styles.meta}>
          <span className={styles.chip}>{item.location || 'Flexible'}</span>
          <span className={styles.chip}>
            ₹{item.stipendFrom || 0} - ₹{item.stipendTo || 0}
          </span>
          {item.duration && <span className={styles.chip}>{item.duration}</span>}
          {item.ppoAvailable && <span className={styles.chip}>PPO available</span>}
        </div>

        <div className={styles.section}>
          <h2>Description</h2>
          <p>{item.description}</p>
        </div>

        {item.rolesResponsibilities && (
          <div className={styles.section}>
            <h2>Roles & responsibilities</h2>
            <p>{item.rolesResponsibilities}</p>
          </div>
        )}

        {!!item.requiredSkills?.length && (
          <div className={styles.section}>
            <h2>Required skills</h2>
            <ul>
              {item.requiredSkills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>
        )}

        {!!item.screeningQuestions?.length && (
          <div className={styles.section}>
            <h2>Screening questions</h2>
            {item.screeningQuestions.map((question) => (
              <div className="nn-field" key={question}>
                <label>{question}</label>
                <textarea
                  rows={2}
                  value={answers[question] || ''}
                  onChange={(e) => setAnswers({ ...answers, [question]: e.target.value })}
                />
              </div>
            ))}
          </div>
        )}

        <div className={styles.actions}>
          <button type="button" className="nn-btn nn-btn-primary" onClick={onApply} disabled={applying}>
            {applying ? 'Applying...' : 'Apply now'}
          </button>
          <Link href="/internships" className="nn-btn nn-btn-outline">
            Back to internships
          </Link>
        </div>
      </article>
    </section>
  );
}
