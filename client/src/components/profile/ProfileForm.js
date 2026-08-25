'use client';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import AutocompleteInput from '@/components/ui/AutocompleteInput';
import TagAutocompleteInput from '@/components/ui/TagAutocompleteInput';
import EducationForm from './EducationForm';
import ExperienceForm from './ExperienceForm';
import ProjectForm from './ProjectForm';
import styles from './ProfileForm.module.scss';

const emptyState = {
  firstName: '',
  lastName: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
  bio: '',
  location: '',
  institute: '',
  linkedIn: '',
  github: '',
  portfolio: '',
  skills: [],
  education: [],
  experience: [],
  projects: [],
};

/**
 * Qollabb-style seeker profile form: personal info, social links, skills tag
 * input, and repeatable Education / Experience / Project sections with
 * add/remove cards.
 */
export default function ProfileForm({ initialProfile, onSave, saving = false }) {
  const [form, setForm] = useState(emptyState);

  useEffect(() => {
    if (!initialProfile) return;
    setForm({
      ...emptyState,
      ...initialProfile,
      dateOfBirth: initialProfile.dateOfBirth ? String(initialProfile.dateOfBirth).slice(0, 10) : '',
      skills: initialProfile.skills || [],
      education: initialProfile.education || [],
      experience: initialProfile.experience || [],
      projects: initialProfile.projects || [],
    });
  }, [initialProfile]);

  const setField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const addEntry = (field, empty) => setForm((prev) => ({ ...prev, [field]: [...prev[field], empty] }));
  const updateEntry = (field, index, value) =>
    setForm((prev) => ({ ...prev, [field]: prev[field].map((item, i) => (i === index ? value : item)) }));
  const removeEntry = (field, index) =>
    setForm((prev) => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave?.(form);
  };

  return (
    <form className={styles.wrap} onSubmit={handleSubmit}>
      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Personal details</h3>
        <div className={styles.grid2}>
          <div className={styles.field}>
            <label>First name *</label>
            <input type="text" value={form.firstName} onChange={(e) => setField('firstName', e.target.value)} />
          </div>
          <div className={styles.field}>
            <label>Last name *</label>
            <input type="text" value={form.lastName} onChange={(e) => setField('lastName', e.target.value)} />
          </div>
          <div className={styles.field}>
            <label>Phone</label>
            <input type="tel" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
          </div>
          <div className={styles.field}>
            <label>Date of birth</label>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => setField('dateOfBirth', e.target.value)}
            />
          </div>
          <div className={styles.field}>
            <label>Gender</label>
            <select value={form.gender} onChange={(e) => setField('gender', e.target.value)}>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>
          <div className={styles.field}>
            <label>Location</label>
            <AutocompleteInput
              entity="cities"
              value={form.location}
              onChange={(value) => setField('location', value)}
              placeholder="Start typing a city…"
            />
          </div>
          <div className={styles.field}>
            <label>Current institute / college</label>
            <input
              type="text"
              value={form.institute}
              onChange={(e) => setField('institute', e.target.value)}
              placeholder="e.g. IIT Delhi"
            />
          </div>
        </div>
        <div className={styles.field}>
          <label>Bio</label>
          <textarea rows={4} value={form.bio} onChange={(e) => setField('bio', e.target.value)} placeholder="Tell employers about yourself" />
        </div>
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Social & portfolio links</h3>
        <div className={styles.grid2}>
          <div className={styles.field}>
            <label>LinkedIn</label>
            <input type="url" value={form.linkedIn} onChange={(e) => setField('linkedIn', e.target.value)} placeholder="https://linkedin.com/in/…" />
          </div>
          <div className={styles.field}>
            <label>GitHub</label>
            <input type="url" value={form.github} onChange={(e) => setField('github', e.target.value)} placeholder="https://github.com/…" />
          </div>
          <div className={styles.field}>
            <label>Portfolio website</label>
            <input type="url" value={form.portfolio} onChange={(e) => setField('portfolio', e.target.value)} placeholder="https://…" />
          </div>
        </div>
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Skills</h3>
        <div className={styles.field}>
          <label>Search and add your skills</label>
          <TagAutocompleteInput entity="skills" values={form.skills} onChange={(values) => setField('skills', values)} placeholder="e.g. React.js, SQL" />
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeaderRow}>
          <h3 className={styles.cardTitle}>Education</h3>
          <button
            type="button"
            className={styles.addRowBtn}
            onClick={() =>
              addEntry('education', { educationType: '', institution: '', courseName: '', stream: '', percentage: '', year: '' })
            }
          >
            <Plus size={14} /> Add education
          </button>
        </div>
        {form.education.length === 0 && <p className={styles.emptyState}>No education added yet.</p>}
        {form.education.map((entry, index) => (
          <EducationForm
            key={index}
            entry={entry}
            index={index}
            onChange={(i, value) => updateEntry('education', i, value)}
            onDelete={(i) => removeEntry('education', i)}
          />
        ))}
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeaderRow}>
          <h3 className={styles.cardTitle}>Experience</h3>
          <button
            type="button"
            className={styles.addRowBtn}
            onClick={() =>
              addEntry('experience', { companyName: '', designation: '', description: '', startDate: '', endDate: '' })
            }
          >
            <Plus size={14} /> Add experience
          </button>
        </div>
        {form.experience.length === 0 && <p className={styles.emptyState}>No experience added yet.</p>}
        {form.experience.map((entry, index) => (
          <ExperienceForm
            key={index}
            entry={entry}
            index={index}
            onChange={(i, value) => updateEntry('experience', i, value)}
            onDelete={(i) => removeEntry('experience', i)}
          />
        ))}
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeaderRow}>
          <h3 className={styles.cardTitle}>Projects</h3>
          <button
            type="button"
            className={styles.addRowBtn}
            onClick={() => addEntry('projects', { title: '', description: '', techStack: '', link: '' })}
          >
            <Plus size={14} /> Add project
          </button>
        </div>
        {form.projects.length === 0 && <p className={styles.emptyState}>No projects added yet.</p>}
        {form.projects.map((entry, index) => (
          <ProjectForm
            key={index}
            entry={entry}
            index={index}
            onChange={(i, value) => updateEntry('projects', i, value)}
            onDelete={(i) => removeEntry('projects', i)}
          />
        ))}
      </section>

      <div className={styles.saveBar}>
        <button type="submit" className="nn-btn nn-btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save profile'}
        </button>
      </div>
    </form>
  );
}
