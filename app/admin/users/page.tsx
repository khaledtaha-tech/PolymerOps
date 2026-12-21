import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';
import { AdminUsers } from '@/components/admin-users';

export default async function AdminUsersPage() {
  if (!(await isAdmin())) redirect('/admin/login');
  return <AdminUsers />;
}
