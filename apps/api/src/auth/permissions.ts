import { Role } from '../generated/prisma/enums';

export type Permission = 'admin:access' | 'users:manage' | 'catalog:manage' | 'schedule:manage' | 'schedule:own' | 'classes:own';

const rolePermissions: Record<Role, readonly Permission[]> = {
  OWNER: ['admin:access', 'users:manage', 'catalog:manage', 'schedule:manage'],
  RECEPTIONIST: ['admin:access', 'catalog:manage', 'schedule:manage'],
  TEACHER: ['schedule:own'],
  STUDENT: ['classes:own'],
};

export function permissionsFor(role: Role): readonly Permission[] {
  return rolePermissions[role];
}
