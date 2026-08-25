export const SEEKER_NAV = [
  { label: 'Dashboard', href: '/seeker/dashboard', icon: 'home' },
  { label: 'My Profile', href: '/seeker/profile', icon: 'user' },
  { label: 'Explore Jobs', href: '/jobs', icon: 'briefcase' },
  { label: 'Internships', href: '/internships', icon: 'graduation' },
  { label: 'My Applications', href: '/seeker/applications', icon: 'apps' },
];

export const EMPLOYER_NAV = [
  { label: 'Dashboard', href: '/employer/dashboard', icon: 'home' },
  { label: 'Company Profile', href: '/employer/company', icon: 'building' },
  { label: 'Jobs', href: '/employer/jobs', icon: 'briefcase' },
  { label: 'Internships', href: '/employer/internships', icon: 'graduation' },
];

export const ADMIN_NAV = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: 'home' },
  { label: 'Users', href: '/admin/users', icon: 'users' },
  { label: 'Employers', href: '/admin/employers', icon: 'building' },
  { label: 'Jobs', href: '/admin/jobs', icon: 'briefcase' },
  { label: 'Internships', href: '/admin/internships', icon: 'graduation' },
  { label: 'Master Data', href: '/admin/master-data', icon: 'database' },
];

export const ROLE_NAV = {
  seeker: SEEKER_NAV,
  employer: EMPLOYER_NAV,
  admin: ADMIN_NAV,
};

export const ROLE_LABEL = {
  seeker: 'Job Seeker',
  employer: 'Employer',
  admin: 'Administrator',
};
