export const mapInternshipForCard = (item = {}) => ({
  id: item.id,
  title: item.title || 'Untitled internship',
  company: item.employer?.employerProfile?.companyName || 'Company',
  logoUrl: item.employer?.employerProfile?.companyLogo || '',
  location: item.location || 'Flexible',
  stipendFrom: item.stipendFrom ?? null,
  stipendTo: item.stipendTo ?? null,
  duration: item.duration || 'Flexible',
  ppoAvailable: Boolean(item.ppoAvailable),
  skills: Array.isArray(item.requiredSkills) ? item.requiredSkills : [],
  description: item.description || '',
  createdAt: item.createdAt,
});

export const formatStipend = (from, to) => {
  if (from == null && to == null) return 'Stipend not disclosed';
  const fmt = (n) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(n) || 0);
  if (from != null && to != null) return `${fmt(from)} – ${fmt(to)} / mo`;
  if (from != null) return `From ${fmt(from)} / mo`;
  return `Up to ${fmt(to)} / mo`;
};
