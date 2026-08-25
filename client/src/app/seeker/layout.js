'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function SeekerLayout({ children }) {
  return <ProtectedRoute roles={['seeker']}>{children}</ProtectedRoute>;
}
