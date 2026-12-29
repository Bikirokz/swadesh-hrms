import type { Role } from '@prisma/client';

export interface AuthUser {
  id: string;
  employeeCode: string;
  role: Role;
}
