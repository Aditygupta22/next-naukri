'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function EmployerLayout({ children }) {
  return <ProtectedRoute roles={['employer']}>{children}</ProtectedRoute>;
}
