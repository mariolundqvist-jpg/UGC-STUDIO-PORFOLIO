import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { findUserByEmail } from '@/lib/auth';
import { AuthForm } from '@/components/auth/AuthForm';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect('/dashboard');

  const demo = {
    creator: Boolean(findUserByEmail('demo@ugcstudio.app')),
    agency: Boolean(findUserByEmail('agency@ugcstudio.app')),
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-12">
      <AuthForm mode="login" demo={demo} />
    </div>
  );
}
