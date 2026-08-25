export const getSeekerCompletion = (profile) => {
  if (!profile) {
    return { percent: 0, isComplete: false, missing: ['profile'] };
  }

  const checks = [
    { key: 'firstName', label: 'First name', ok: Boolean(profile.firstName) },
    { key: 'lastName', label: 'Last name', ok: Boolean(profile.lastName) },
    { key: 'phone', label: 'Phone', ok: Boolean(profile.phone) },
    { key: 'bio', label: 'Bio', ok: Boolean(profile.bio) },
    { key: 'skills', label: 'Skills', ok: Array.isArray(profile.skills) && profile.skills.length > 0 },
    { key: 'education', label: 'Education', ok: Array.isArray(profile.education) && profile.education.length > 0 },
    { key: 'resumeUrl', label: 'Resume', ok: Boolean(profile.resumeUrl) },
  ];

  const completed = checks.filter((c) => c.ok).length;
  const percent = Math.round((completed / checks.length) * 100);
  const missing = checks.filter((c) => !c.ok).map((c) => c.label);

  return {
    percent,
    isComplete: percent >= 70,
    missing,
  };
};

export const getEmployerCompletion = (profile) => {
  if (!profile) {
    return { percent: 0, isComplete: false, missing: ['company profile'] };
  }

  const checks = [
    { key: 'companyName', label: 'Company name', ok: Boolean(profile.companyName) },
    { key: 'industry', label: 'Industry', ok: Boolean(profile.industry) },
    { key: 'description', label: 'Description', ok: Boolean(profile.description) },
    { key: 'headquarters', label: 'Headquarters', ok: Boolean(profile.headquarters) },
    { key: 'contactEmail', label: 'Contact email', ok: Boolean(profile.contactEmail) },
  ];

  const completed = checks.filter((c) => c.ok).length;
  const percent = Math.round((completed / checks.length) * 100);
  const missing = checks.filter((c) => !c.ok).map((c) => c.label);

  return {
    percent,
    isComplete: percent >= 80,
    missing,
  };
};
