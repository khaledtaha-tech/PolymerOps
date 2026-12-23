import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';
import { AdminGateway } from '@/components/admin-gateway';

export default async function AdminGatewayPage() {
  if (!(await isAdmin())) redirect('/admin/login');
  return <AdminGateway />;
}
