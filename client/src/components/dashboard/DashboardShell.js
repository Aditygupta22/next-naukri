'use client';

import RoleSidebar from '@/components/layout/sidebar/RoleSidebar';
import { useAuth } from '@/context/AuthContext';

/**
 * Qollabb-inspired dashboard shell.
 * Uses role-based sidebar config for seeker / employer / admin.
 */
export default function DashboardShell({ title, subtitle, children, role: roleProp }) {
  const { user } = useAuth();
  const role = roleProp || user?.role;

  if (!role) return children;

  return (
    <RoleSidebar role={role} title={title} subtitle={subtitle}>
      {children}
    </RoleSidebar>
  );
}
