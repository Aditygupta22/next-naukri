'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { MapPin, Mail, Phone, Clock, Globe, Share2, AtSign } from 'lucide-react';
import { motion } from 'framer-motion';
import styles from '@/components/contact/Contact.module.scss';

export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async () => {
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    setSubmitting(false);
    toast.success('Message sent! Our team will get back to you soon.');
    reset();
  };

  return (
    <>
      <section className={styles.hero}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <h1>We&apos;d Love to Hear From You</h1>
          <p>Have questions or feedback? We&apos;re here to help.</p>
        </motion.div>
      </section>

      <section className={`nn-container ${styles.main}`}>
        <div className={styles.grid}>
          <aside className={styles.infoCard}>
            <h2>Contact Information</h2>

            <div className={styles.row}>
              <div className={styles.iconWrap}>
                <MapPin size={18} />
              </div>
              <div>
                <strong>Address</strong>
                NextNaukri Headquarters
                <br />
                Noida, Uttar Pradesh
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.iconWrap}>
                <Mail size={18} />
              </div>
              <div>
                <strong>Email</strong>
                <a href="mailto:support@nextnaukri.com">support@nextnaukri.com</a>
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.iconWrap}>
                <Phone size={18} />
              </div>
              <div>
                <strong>Phone</strong>
                +91 9876543210
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.iconWrap}>
                <Clock size={18} />
              </div>
              <div>
                <strong>Business Hours</strong>
                Monday–Friday
                <br />
                9:00 AM – 6:00 PM
              </div>
            </div>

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
            </div>
          </aside>

          <form className={styles.formCard} onSubmit={handleSubmit(onSubmit)}>
            <h2>Send a Message</h2>

            <div className="nn-field">
              <label htmlFor="name">Name</label>
              <input id="name" {...register('name', { required: 'Name is required' })} />
              {errors.name && <span className="error">{errors.name.message}</span>}
            </div>

            <div className="nn-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                {...register('email', { required: 'Email is required' })}
              />
              {errors.email && <span className="error">{errors.email.message}</span>}
            </div>

            <div className="nn-field">
              <label htmlFor="subject">Subject</label>
              <select id="subject" {...register('subject', { required: 'Select a subject' })}>
                <option value="">Choose a topic</option>
                <option value="employer">Employer Inquiry</option>
                <option value="seeker">Job Seeker Support</option>
                <option value="general">General Question</option>
                <option value="partnership">Partnership</option>
              </select>
              {errors.subject && <span className="error">{errors.subject.message}</span>}
            </div>

            <div className="nn-field">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                rows={6}
                {...register('message', { required: 'Message is required', minLength: { value: 10, message: 'Please write a bit more' } })}
              />
              {errors.message && <span className="error">{errors.message.message}</span>}
            </div>

            <button type="submit" className="nn-btn nn-btn-primary" disabled={submitting}>
              {submitting ? 'Sending...' : 'Submit Message'}
            </button>
          </form>
        </div>

        <div className={styles.map}>Google Map Placeholder · Noida, Uttar Pradesh</div>
      </section>
    </>
  );
}
