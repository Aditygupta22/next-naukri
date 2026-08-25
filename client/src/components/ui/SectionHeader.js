'use client';

import { motion } from 'framer-motion';
import styles from './SectionHeader.module.scss';

export default function SectionHeader({ eyebrow, title, subtitle, align = 'center' }) {
  return (
    <motion.div
      className={`${styles.wrap} ${align === 'left' ? styles.left : ''}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.45 }}
    >
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <h2 className={styles.title}>{title}</h2>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </motion.div>
  );
}
