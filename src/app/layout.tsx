import '@fontsource-variable/inter';
import type { Metadata } from 'next';
import { I18nProvider } from '@/lib/i18n-client';
import { getDict } from '@/lib/i18n-server';
import { ToastProvider } from '@/components/ui/Toast';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'UGC Studio — Portfolios that win brand deals',
    template: '%s · UGC Studio',
  },
  description:
    'Build and share a professional UGC creator portfolio. Upload videos and photos, let AI arrange them, publish for a one-time $12.98.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, dict } = await getDict();
  return (
    <html lang={locale}>
      <body>
        <I18nProvider locale={locale} dict={dict}>
          <ToastProvider>{children}</ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
