export type UserRole = 'customer' | 'artisan';

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
}