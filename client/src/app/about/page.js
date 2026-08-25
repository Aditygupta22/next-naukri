'use client';

import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Briefcase, MousePointerClick, Lock, Sparkles, TrendingUp, Eye } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';
import styles from '@/components/about/About.module.scss';

function Counter({ value, label }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    const duration = 1200;
    const start = performance.now();
    let frame;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setCount(Math.floor(value * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return (
    <div className={styles.stat} ref={ref}>
      <strong>{count.toLocaleString('en-IN')}+</strong>
      <span>{label}</span>
    </div>
  );
}

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Verified Employers',
    desc: 'Every company is reviewed so candidates apply with confidence.',
  },
  {
    icon: Briefcase,
    title: 'Thousands of Opportunities',
    desc: 'Discover roles across engineering, design, marketing, and more.',
  },
  {
    icon: MousePointerClick,
    title: 'Easy One-Click Apply',
    desc: 'Complete your profile once and apply to openings in minutes.',
  },
  {
    icon: Lock,
    title: 'Secure Platform',
    desc: 'Your data stays protected with role-based access and encrypted auth.',
  },
];

const VALUES = [
  {
    icon: Eye,
    title: 'Transparency',
    desc: 'We believe every opportunity should be genuine and trustworthy.',
  },
  {
    icon: Sparkles,
    title: 'Innovation',
    desc: 'We continuously improve the hiring experience for everyone.',
  },
  {
    icon: TrendingUp,
    title: 'Career Growth',
    desc: 'We empower candidates to build successful, long-term careers.',
  },
];

export default function AboutPage() {
  return (
    <>
      <section className={styles.banner}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1>Connecting Talent with Opportunity</h1>
          <p>
            NextNaukri is dedicated to helping students and professionals discover meaningful career
            opportunities while enabling companies to find the right talent.
          </p>
        </motion.div>
      </section>

      <section className={styles.section}>
        <div className={`nn-container ${styles.mission}`}>
          <div className={styles.missionVisual} />
          <div className={styles.missionCopy}>
            <h2>Our Mission</h2>
            <p>
              Our mission is to simplify the hiring process by creating a platform where job seekers and
              employers can connect effortlessly. We focus on verified opportunities, transparency, and
              providing a seamless experience for both candidates and recruiters.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.section} style={{ background: '#fff' }}>
        <div className="nn-container">
          <SectionHeader title="Why Choose NextNaukri" subtitle="Built for modern hiring on both sides of the table." />
          <div className={styles.features}>
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className={styles.card}>
                  <div className={styles.icon}>
                    <Icon size={20} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className="nn-container">
          <SectionHeader title="Platform Statistics" subtitle="Growing with India’s next generation of talent." />
          <div className={styles.stats}>
            <Counter value={10000} label="Active Candidates" />
            <Counter value={500} label="Verified Companies" />
            <Counter value={5000} label="Successful Placements" />
            <Counter value={2000} label="Internships" />
          </div>
        </div>
      </section>

      <section className={styles.section} style={{ background: '#fff' }}>
        <div className="nn-container">
          <SectionHeader title="Core Values" />
          <div className={styles.values}>
            {VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <article key={value.title} className={styles.card}>
                  <div className={styles.icon}>
                    <Icon size={20} />
                  </div>
                  <h3>{value.title}</h3>
                  <p>{value.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
