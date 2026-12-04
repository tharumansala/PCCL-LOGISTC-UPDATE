export type UserRole = 'ADMIN' | 'VIEW_ONLY';

export interface AuthUser {
  username: string;
  role: UserRole;
}
