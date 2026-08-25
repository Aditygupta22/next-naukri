'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { useAuth } from '@/context/AuthContext';
import * as jobsApi from '@/services/jobs';
import * as applicationsApi from '@/services/applications';
import styles from '@/components/opportunities/Detail.module.scss';

export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [job, setJob] = useState(null);
  const [answers, setAnswers] = useState({});
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!id) return;
    jobsApi
      .getPublicJob(id)
      .then(({ data }) => setJob(data.data))
      .catch((error) => toast.error(error.response?.data?.message || 'Failed to load job'));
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

    const screeningAnswers = (job.screeningQuestions || []).map((question) => ({
      question,
      answer: answers[question] || '',
    }));

    try {
      setApplying(true);
      await applicationsApi.applyToJob(id, { screeningAnswers });
      toast.success('Application submitted');
      router.push('/seeker/applications');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not apply');
    } finally {
      setApplying(false);
    }
  };

  if (!job) {
    return (
      <section className={`nn-container ${styles.page}`}>
        <p>Loading job...</p>
      </section>
    );
  }

  const company = job.employer?.employerProfile?.companyName || 'Company';

  return (
    <section className={`nn-container ${styles.page}`}>
      <article className={styles.card}>
        <h1 className={styles.title}>{job.title}</h1>
        <p className={styles.company}>{company}</p>
        <div className={styles.meta}>
          <span className={styles.chip}>{job.location || 'Flexible'}</span>
          <span className={styles.chip}>
            ₹{job.salaryFrom || 0} - ₹{job.salaryTo || 0}
          </span>
          {job.category && <span className={styles.chip}>{job.category}</span>}
          {job.industry && <span className={styles.chip}>{job.industry}</span>}
        </div>

        <div className={styles.section}>
          <h2>Description</h2>
          <p>{job.description}</p>
        </div>

        {job.rolesResponsibilities && (
          <div className={styles.section}>
            <h2>Roles & responsibilities</h2>
            <p>{job.rolesResponsibilities}</p>
          </div>
        )}

        {!!job.requiredSkills?.length && (
          <div className={styles.section}>
            <h2>Required skills</h2>
            <ul>
              {job.requiredSkills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>
        )}

        {!!job.screeningQuestions?.length && (
          <div className={styles.section}>
            <h2>Screening questions</h2>
            {job.screeningQuestions.map((question) => (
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
          <Link href="/jobs" className="nn-btn nn-btn-outline">
            Back to jobs
          </Link>
        </div>
      </article>
    </section>
  );
}
