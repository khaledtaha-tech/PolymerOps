import Link from 'next/link';
import { PageHeading } from '@/components/site-shell';
import { BILLING_LEGAL_INFO } from '@/lib/billing-config';
import { copy, isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const isRtl = locale === 'ar';
  const { legalOperator, supportEmail, effectiveDate } = BILLING_LEGAL_INFO;

  return (
    <>
      <PageHeading
        eyebrow={copy[locale].terms}
        title={isRtl ? 'شروط الاستخدام والاشتراك' : 'Terms and Conditions'}
        description={
          isRtl
            ? `تاريخ السريان: ${effectiveDate}`
            : `Effective Date: ${effectiveDate}`
        }
      />

      <div className="shell max-w-3xl py-14 space-y-8 text-sm sm:text-base leading-8 text-slate-700">
        {isRtl ? (
          <>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">1. مشغّل المنصة والنطاق</h2>
              <p>
                تُدار منصة PolymerOps Hub وجميع تطبيقاتها البرمجية بواسطة{' '}
                <strong>{legalOperator}</strong>. باستخدامك للموقع أو اشتراكك في
                أي باقة رقمية، فإنك توافق على الالتزام بهذه الشروط.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                2. معالجة الطلبات والتاجر المسجل (Paddle.com)
              </h2>
              <p>
                تتم معالجة طلباتنا بواسطة موزعنا الرسمي عبر الإنترنت{' '}
                <strong>Paddle.com</strong>. تُعد Paddle.com هي التاجر المسجل
                (Merchant of Record) لجميع طلباتنا، وتوفر Paddle كافة استفسارات خدمة
                العملاء المتعلقة بالفواتير وتحصيل الضرائب ومعالجة المرتجعات.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                3. الاشتراكات والتجديد والإلغاء
              </h2>
              <p>
                تُمنح تراخيص استخدام برامج PolymerOps بنظام الاشتراك الشهري أو السنوي
                المتجدد تلقائياً. يمكنك إلغاء التجديد التلقائي في أي وقت قبل تاريخ
                الفوترة التالي. تخضع طلبات الاسترداد لـ{' '}
                <Link
                  href={`/${locale}/refund`}
                  className="font-semibold text-sky-700 underline"
                >
                  سياسة الاسترداد
                </Link>
                .
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                4. إخلاء المسؤولية الفنية والخدمات المهنية
              </h2>
              <p>
                تُعد البرامج والمحتوى الهندسي أدوات مساعدة في الحسابات والتخطيط ولا
                تغني عن المراجعة الفنية والتجارب والاختبارات المعملية المناسبة قبل
                اعتماد أي خلطة أو خامة أو إعداد تشغيل في خط الإنتاج. كما أن إرسال طلب
                استشارة أو توظيف لا ينشئ تعاقداً إلا بموجب اتفاق منفصل.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">5. التواصل والدعم</h2>
              <p>
                لأي استفسارات حول هذه الشروط أو حسابات الاشتراك، تواصل معنا على{' '}
                <a
                  href={`mailto:${supportEmail}`}
                  className="font-semibold text-sky-700 underline"
                >
                  {supportEmail}
                </a>
                .
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                1. Operator & Acceptance of Terms
              </h2>
              <p>
                PolymerOps Hub and its suite of industrial web applications are
                operated by <strong>{legalOperator}</strong>. By accessing our
                website or purchasing a software subscription, you agree to be bound
                by these Terms and Conditions.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                2. Order Process & Merchant of Record
              </h2>
              <p>
                Our order process is conducted by our online reseller{' '}
                <strong>Paddle.com</strong>. Paddle.com is the Merchant of Record for
                all our orders. Paddle provides all customer service inquiries related
                to order billing, tax collection, and handles returns.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                3. Subscriptions, Auto-Renewal & Cancellation
              </h2>
              <p>
                Software access is licensed on a recurring monthly or annual
                subscription basis. Subscriptions renew automatically at the end of
                each billing cycle unless cancelled beforehand. Refunds are governed by
                our{' '}
                <Link
                  href={`/${locale}/refund`}
                  className="font-semibold text-sky-700 underline"
                >
                  Refund Policy
                </Link>
                . Sharing credentials outside your licensed seat count or attempting
                to reverse-engineer the platform is prohibited.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                4. Technical Guidance & Professional Services Disclaimer
              </h2>
              <p>
                Software calculations and technical content are provided as engineering
                decision-support tools and do not constitute final approval of a
                formulation, material, or operating setting. Production decisions
                require suitable technical review, plant trials, and testing.
                Consulting engagements are governed by separate written proposals, and
                submitting a talent or service request does not create an employment or
                consulting contract.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">5. Contact</h2>
              <p>
                For questions regarding these Terms or your software license, contact{' '}
                <a
                  href={`mailto:${supportEmail}`}
                  className="font-semibold text-sky-700 underline"
                >
                  {supportEmail}
                </a>
                .
              </p>
            </section>
          </>
        )}

        <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs font-semibold">
          <Link href={`/${locale}/pricing`} className="text-sky-700 hover:underline">
            {copy[locale].pricing}
          </Link>
          <Link href={`/${locale}/refund`} className="text-sky-700 hover:underline">
            {copy[locale].refund}
          </Link>
          <Link href={`/${locale}/privacy`} className="text-sky-700 hover:underline">
            {copy[locale].privacy}
          </Link>
        </div>
      </div>
    </>
  );
}
