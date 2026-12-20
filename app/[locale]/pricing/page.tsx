import { PageHeading } from '@/components/site-shell';
import { PricingPlans } from '@/components/pricing-plans';
import { copy, isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function PricingPage({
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
        eyebrow={copy[locale].pricing}
        title={
          isRtl
            ? 'خطط الاشتراك في برامج PolymerOps'
            : 'PolymerOps Software Subscription Plans'
        }
        description={
          isRtl
            ? 'اختر الباقة الشهرية أو السنوية المناسبة لاحتياجك الهندسي أو مصنعك، مع وصول فوري للتطبيقات الرقمية.'
            : 'Choose a monthly or annual digital software plan for your engineering workflow or manufacturing plant.'
        }
      />
      <section className="shell py-14">
        <PricingPlans locale={locale} />
      </section>
    </>
  );
}
