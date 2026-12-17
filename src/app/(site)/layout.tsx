import { getSessionUser } from '@/lib/auth';
import { Footer } from '@/components/site/Footer';
import { Header } from '@/components/site/Header';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <div className="flex min-h-screen flex-col">
      <Header user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
