/**
 * Normalize Sequelize camelCase payload (and legacy snake_case) for JobCard UI.
 */
export const mapJobForCard = (job = {}) => {
  const cities = job.job_city || job.jobCity || job.location;
  const cityList = Array.isArray(cities)
    ? cities.filter(Boolean)
    : cities
      ? [cities]
      : [];

  const skills = job.required_skills || job.requiredSkills || [];
  const skillList = Array.isArray(skills) ? skills : [];

  return {
    id: job.id,
    title: job.job_title || job.jobTitle || job.title || 'Untitled role',
    company: job.employer?.employerProfile?.companyName || job.company_name || 'Company',
    salaryFrom: job.ctc_from ?? job.ctcFrom ?? job.salaryFrom ?? null,
    salaryTo: job.ctc_to ?? job.ctcTo ?? job.salaryTo ?? null,
    cities: cityList,
    expectedStartDate: job.expected_start_date || job.expectedStartDate || job.expectedJoiningDate || null,
    skills: skillList,
    category: job.category || job.job_category || '',
    industry: job.industry || job.post_industry || '',
    description: job.description || '',
    vacancies: job.vacancies ?? 1,
  };
};

export const formatSalary = (from, to) => {
  if (from == null && to == null) return 'Salary not disclosed';
  const fmt = (n) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(n) || 0);
  if (from != null && to != null) return `${fmt(from)} – ${fmt(to)}`;
  if (from != null) return `From ${fmt(from)}`;
  return `Up to ${fmt(to)}`;
};

export const formatDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};
