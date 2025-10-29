/**
 * User interface based on our Prisma schema
 */
export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}
