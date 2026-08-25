'use client';

import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import AutocompleteInput from '@/components/ui/AutocompleteInput';
import TagAutocompleteInput from '@/components/ui/TagAutocompleteInput';
import styles from './OpportunityForm.module.scss';

const WORK_MODES = ['Remote', 'Office', 'Field'];

const emptyState = {
  title: '',
  description: '',
  rolesResponsibilities: '',
  category: 'Office',
  location: '',
  industry: '',
  vacancies: 1,
  expectedJoiningDate: '',
  salaryFrom: '',
  salaryTo: '',
  stipendFrom: '',
  stipendTo: '',
  duration: '',
  ppoAvailable: false,
  requiredSkills: [],
  screeningQuestions: [],
};

/**
 * Single reusable form for posting/editing a job or internship, mirroring
 * Qollabb's createJob.jsx layout: work-mode pills, autocomplete location &
 * industry, vacancies stepper, skills tag input, and dynamic screening
 * questions. `type` toggles job (salary) vs internship (stipend/duration/PPO)
 * fields.
 */
export default function OpportunityForm({ type = 'job', initialData, onSubmit, submitting = false }) {
  const isJob = type === 'job';
  const [form, setForm] = useState(emptyState);

  useEffect(() => {
    if (!initialData) return;
    setForm({
      ...emptyState,
      ...initialData,
      category: WORK_MODES.includes(initialData.category) ? initialData.category : 'Office',
      requiredSkills: initialData.requiredSkills || [],
      screeningQuestions: initialData.screeningQuestions?.length ? initialData.screeningQuestions : [],
      expectedJoiningDate: initialData.expectedJoiningDate
        ? String(initialData.expectedJoiningDate).slice(0, 10)
        : '',
    });
  }, [initialData]);

  const setField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const addScreeningQuestion = () =>
    setForm((prev) => ({ ...prev, screeningQuestions: [...prev.screeningQuestions, ''] }));

  const updateScreeningQuestion = (index, value) =>
    setForm((prev) => ({
      ...prev,
      screeningQuestions: prev.screeningQuestions.map((q, i) => (i === index ? value : q)),
    }));

  const removeScreeningQuestion = (index) =>
    setForm((prev) => ({
      ...prev,
      screeningQuestions: prev.screeningQuestions.filter((_, i) => i !== index),
    }));

  const buildPayload = (status) => ({
    title: form.title,
    description: form.description,
    rolesResponsibilities: form.rolesResponsibilities,
    category: form.category,
    location: form.location,
    industry: form.industry,
    vacancies: Number(form.vacancies) || 1,
    expectedJoiningDate: form.expectedJoiningDate || null,
    requiredSkills: form.requiredSkills,
    screeningQuestions: form.screeningQuestions.filter((q) => q.trim()),
    status,
    ...(isJob
      ? {
          salaryFrom: form.salaryFrom === '' ? null : Number(form.salaryFrom),
          salaryTo: form.salaryTo === '' ? null : Number(form.salaryTo),
        }
      : {
          stipendFrom: form.stipendFrom === '' ? null : Number(form.stipendFrom),
          stipendTo: form.stipendTo === '' ? null : Number(form.stipendTo),
          duration: form.duration,
          ppoAvailable: Boolean(form.ppoAvailable),
        }),
  });

  const validate = () => {
    if (!form.title.trim()) return 'Title is required';
    if (!form.description.trim()) return 'Description is required';
    if (form.category !== 'Remote' && !form.location.trim()) return 'Location is required';
    if (!form.expectedJoiningDate) return 'Expected start date is required';
    return null;
  };

  const handleSubmit = (e, status) => {
    e.preventDefault();
    const error = validate();
    if (error) {
      onSubmit?.(null, error);
      return;
    }
    onSubmit?.(buildPayload(status));
  };

  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Basic details</h3>

        <div className={styles.field}>
          <label>
            {isJob ? 'Job' : 'Internship'} title <span className={styles.required}>*</span>
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setField('title', e.target.value)}
            placeholder={isJob ? 'e.g. Frontend Developer' : 'e.g. Marketing Intern'}
          />
        </div>

        <div className={styles.field}>
          <label>
            Description <span className={styles.required}>*</span>
          </label>
          <textarea
            rows={5}
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Give candidates an overview of this role"
          />
        </div>

        <div className={styles.field}>
          <label>Roles & responsibilities</label>
          <textarea
            rows={4}
            value={form.rolesResponsibilities}
            onChange={(e) => setField('rolesResponsibilities', e.target.value)}
            placeholder="What will the candidate be doing day-to-day?"
          />
        </div>
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Work mode & location</h3>

        <div className={styles.field}>
          <label>How would you like to categorise this {isJob ? 'job' : 'internship'}?</label>
          <div className={styles.pillGroup}>
            {WORK_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                className={`${styles.pill} ${form.category === mode ? styles.pillActive : ''}`}
                onClick={() => setField('category', mode)}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.grid2}>
          <div className={styles.field}>
            <label>
              Location {form.category !== 'Remote' && <span className={styles.required}>*</span>}
            </label>
            <AutocompleteInput
              entity="cities"
              value={form.location}
              onChange={(value) => setField('location', value)}
              placeholder="Start typing a city…"
            />
          </div>
          <div className={styles.field}>
            <label>Industry</label>
            <AutocompleteInput
              entity="industries"
              value={form.industry}
              onChange={(value) => setField('industry', value)}
              placeholder="e.g. Information Technology"
            />
          </div>
        </div>
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Openings & timeline</h3>

        <div className={styles.grid2}>
          <div className={styles.field}>
            <label>Number of candidates needed</label>
            <div className={styles.stepper}>
              <button
                type="button"
                onClick={() => setField('vacancies', Math.max(1, Number(form.vacancies) - 1))}
                aria-label="Decrease vacancies"
              >
                <Minus size={14} />
              </button>
              <span>{form.vacancies}</span>
              <button
                type="button"
                onClick={() => setField('vacancies', Number(form.vacancies) + 1)}
                aria-label="Increase vacancies"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className={styles.field}>
            <label>
              Expected start date <span className={styles.required}>*</span>
            </label>
            <input
              type="date"
              value={form.expectedJoiningDate}
              onChange={(e) => setField('expectedJoiningDate', e.target.value)}
            />
          </div>
        </div>

        {!isJob && (
          <div className={styles.grid2}>
            <div className={styles.field}>
              <label>Duration</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setField('duration', e.target.value)}
                placeholder="e.g. 3 months"
              />
            </div>
            <div className={styles.field}>
              <label>Pre-placement offer (PPO)</label>
              <div className={styles.pillGroup}>
                <button
                  type="button"
                  className={`${styles.pill} ${!form.ppoAvailable ? styles.pillActive : ''}`}
                  onClick={() => setField('ppoAvailable', false)}
                >
                  No
                </button>
                <button
                  type="button"
                  className={`${styles.pill} ${form.ppoAvailable ? styles.pillActive : ''}`}
                  onClick={() => setField('ppoAvailable', true)}
                >
                  Yes
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>{isJob ? 'CTC' : 'Stipend'}</h3>
        <div className={styles.salaryRow}>
          <div className={styles.field}>
            <label>From</label>
            <input
              type="number"
              min="0"
              value={isJob ? form.salaryFrom : form.stipendFrom}
              onChange={(e) => setField(isJob ? 'salaryFrom' : 'stipendFrom', e.target.value)}
              placeholder="e.g. 300000"
            />
          </div>
          <div className={styles.field}>
            <label>To</label>
            <input
              type="number"
              min="0"
              value={isJob ? form.salaryTo : form.stipendTo}
              onChange={(e) => setField(isJob ? 'salaryTo' : 'stipendTo', e.target.value)}
              placeholder="e.g. 600000"
            />
          </div>
          <span className={styles.unit}>{isJob ? 'Per annum' : 'Per month'}</span>
        </div>
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Skills required</h3>
        <div className={styles.field}>
          <label>Search and add relevant skills</label>
          <TagAutocompleteInput
            entity="skills"
            values={form.requiredSkills}
            onChange={(values) => setField('requiredSkills', values)}
            placeholder="e.g. React.js, Node.js"
          />
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeaderRow}>
          <h3 className={styles.cardTitle}>Screening questions</h3>
          <button type="button" className={styles.addRowBtn} onClick={addScreeningQuestion}>
            <Plus size={14} /> Add question
          </button>
        </div>
        {form.screeningQuestions.length === 0 && (
          <p className={styles.hintText}>Optional — add questions candidates must answer when applying.</p>
        )}
        {form.screeningQuestions.map((question, index) => (
          <div key={index} className={styles.questionRow}>
            <input
              type="text"
              value={question}
              onChange={(e) => updateScreeningQuestion(index, e.target.value)}
              placeholder={`Question ${index + 1}`}
            />
            <button
              type="button"
              className={styles.removeRowBtn}
              onClick={() => removeScreeningQuestion(index)}
              aria-label="Remove question"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </section>

      <div className={styles.actions}>
        <button
          type="button"
          className="nn-btn nn-btn-outline"
          disabled={submitting}
          onClick={(e) => handleSubmit(e, 'draft')}
        >
          Save as draft
        </button>
        <button
          type="button"
          className="nn-btn nn-btn-primary"
          disabled={submitting}
          onClick={(e) => handleSubmit(e, 'published')}
        >
          {submitting ? 'Saving…' : 'Publish'}
        </button>
      </div>
    </form>
  );
}
