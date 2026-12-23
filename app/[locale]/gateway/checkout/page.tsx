import { Suspense } from 'react';
import { PageHeading } from '@/components/site-shell';
import { GatewayCheckout } from '@/components/gateway-checkout';
import { isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function GatewayCheckoutPage({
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
        eyebrow={isRtl ? 'بوابة الدفع' : 'Payment Gateway'}
        title={isRtl ? 'إتمام الدفع الآمن' : 'Secure Payment Checkout'}
      />
      <section className="shell py-14">
        <Suspense fallback={null}>
          <GatewayCheckout locale={locale} />
        </Suspense>
      </section>
    </>
  );
}
