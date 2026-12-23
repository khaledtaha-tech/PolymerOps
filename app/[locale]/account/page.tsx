import { Suspense } from 'react';
import { PageHeading } from '@/components/site-shell';
import { AccountPortal } from '@/components/account-portal';
import { copy, isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const isRtl = locale === 'ar';

  return (
    <>
      <PageHeading
        eyebrow={copy[locale].account}
        title={isRtl ? 'حساب المستخدم' : 'User Account'}
        description={
          isRtl
            ? 'تسجيل الدخول أو إنشاء حساب في منصة PolymerOps Hub.'
            : 'Sign in or create your PolymerOps Hub account.'
        }
      />
      <section className="shell py-14">
        <Suspense fallback={null}>
          <AccountPortal locale={locale} />
        </Suspense>
      </section>
    </>
  );
}
