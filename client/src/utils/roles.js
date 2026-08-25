export const ROLE_HOME = {
  seeker: '/seeker/dashboard',
  employer: '/employer/dashboard',
  admin: '/admin/dashboard',
};

export const getHomeForRole = (role) => ROLE_HOME[role] || '/login';
