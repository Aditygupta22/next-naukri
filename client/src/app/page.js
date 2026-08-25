'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';
import CompanyAvatar from '@/components/ui/CompanyAvatar';
import OpportunityPreviewCard from '@/components/home/OpportunityPreviewCard';
import { fetchJobs } from '@/services/jobService';
import { fetchInternships } from '@/services/internshipService';
import styles from '@/components/home/Home.module.scss';

const COMPANIES = [
  'Google',
  'Microsoft',
  'Amazon',
  'Adobe',
  'Infosys',
  'TCS',
  'Accenture',
  'Flipkart',
  'Swiggy',
  'Razorpay',
  'PhonePe',
  'Paytm',
];

const TESTIMONIALS = [
  {
    quote: 'I landed my first software engineering internship within two weeks using NextNaukri.',
    name: 'Aarav Mehta',
    role: 'Software Intern',
  },
  {
    quote: 'The application process is incredibly simple and the opportunities are genuine.',
    name: 'Priya Sharma',
    role: 'Product Designer',
  },
  {
    quote: 'As an employer, hiring interns has never been easier.',
    name: 'Rohit Kapoor',
    role: 'Talent Lead',
  },
];

export default function HomePage() {
  const [jobs, setJobs] = useState([]);
  const [internships, setInternships] = useState([]);

  useEffect(() => {
    fetchJobs()
      .then((data) => setJobs((data || []).slice(0, 6)))
      .catch(() => setJobs([]));
    fetchInternships()
      .then((data) => setInternships((data || []).slice(0, 6)))
      .catch(() => setInternships([]));
  }, []);

  const logos = [...COMPANIES, ...COMPANIES];

  return (
    <>
      <section className={styles.hero}>
        <div className={`nn-container ${styles.heroGrid}`}>
          <motion.div
            className={styles.heroCopy}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <h1>Find Your Dream Job. Build Your Future.</h1>
            <p>
              Explore thousands of verified jobs and internships from top companies across India.
              Apply with confidence and kickstart your career.
            </p>
            <div className={styles.heroActions}>
              <Link href="/jobs" className="nn-btn nn-btn-primary">
                Browse Jobs
              </Link>
              <Link href="/internships" className="nn-btn nn-btn-outline">
                Browse Internships
              </Link>
            </div>
          </motion.div>

          <motion.div
            className={styles.heroVisual}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
          >
            <div className={`${styles.floatCard} ${styles.float1}`}>
              <strong>10,000+</strong>
              <span>Active Jobs</span>
            </div>
            <div className={`${styles.floatCard} ${styles.float2}`}>
              <strong>500+</strong>
              <span>Companies</span>
            </div>
            <div className={`${styles.floatCard} ${styles.float3}`}>
              <strong>25,000+</strong>
              <span>Candidates</span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className={styles.section}>
        <div className="nn-container">
          <SectionHeader title="Trusted by Leading Companies" subtitle="Top employers hire on NextNaukri every week." />
          <div className={styles.logoTrackWrap}>
            <div className={styles.logoTrack}>
              {logos.map((name, index) => (
                <div key={`${name}-${index}`} className={styles.logoItem}>
                  {name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} style={{ background: '#fff' }}>
        <div className="nn-container">
          <SectionHeader
            eyebrow="Opportunities"
            title="Latest Jobs"
            subtitle="Explore the newest opportunities posted by top companies."
          />
          <div className={styles.cardsGrid}>
            {jobs.length === 0 ? (
              <div className={styles.emptyHint}>
                No published jobs yet. Employers can post roles from their dashboard.
              </div>
            ) : (
              jobs.map((job) => <OpportunityPreviewCard key={job.id} item={job} type="job" />)
            )}
          </div>
          <div className={styles.viewAll}>
            <Link href="/jobs" className="nn-btn nn-btn-primary">
              View All Jobs
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className="nn-container">
          <SectionHeader
            eyebrow="Early careers"
            title="Latest Internships"
            subtitle="Hands-on programs with stipends and PPO pathways."
          />
          <div className={styles.cardsGrid}>
            {internships.length === 0 ? (
              <div className={styles.emptyHint}>
                No published internships yet. Check back soon or explore jobs.
              </div>
            ) : (
              internships.map((item) => (
                <OpportunityPreviewCard key={item.id} item={item} type="internship" />
              ))
            )}
          </div>
          <div className={styles.viewAll}>
            <Link href="/internships" className="nn-btn nn-btn-primary">
              View All Internships
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.section} style={{ background: '#fff' }}>
        <div className="nn-container">
          <SectionHeader title="What Our Users Say" subtitle="Stories from seekers and hiring teams on NextNaukri." />
          <div className={styles.testimonials}>
            {TESTIMONIALS.map((item) => (
              <motion.article
                key={item.name}
                className={styles.testimonial}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
              >
                <Quote size={22} color="#2563EB" />
                <p>“{item.quote}”</p>
                <div className={styles.person}>
                  <CompanyAvatar name={item.name} size="sm" />
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.role}</span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
