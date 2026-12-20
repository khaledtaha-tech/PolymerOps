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
        title={isRtl ? 'حساب العميل وإدارة الاشتراك' : 'Customer Account & Billing'}
        description={
          isRtl
            ? 'إدارة اشتراكك الشهري أو السنوي وتحديث وسيلة الدفع أو إلغاء التجديد.'
            : 'Manage your monthly or annual subscription, payment methods, and renewals.'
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
