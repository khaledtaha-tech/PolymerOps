import Link from 'next/link';
import { PageHeading } from '@/components/site-shell';
import { BILLING_LEGAL_INFO } from '@/lib/billing-config';
import { copy, isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function RefundPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const isRtl = locale === 'ar';
  const { legalOperator, supportEmail, refundWindowDays, effectiveDate } =
    BILLING_LEGAL_INFO;

  return (
    <>
      <PageHeading
        eyebrow={copy[locale].refund}
        title={
          isRtl
            ? 'سياسة الاسترداد وإلغاء الاشتراكات'
            : 'Refund & Subscription Cancellation Policy'
        }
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
              <h2 className="text-lg font-bold text-slate-900">
                1. التاجر المسجل ومعالج المدفوعات (Paddle)
              </h2>
              <p>
                تتم معالجة جميع طلبات الاشتراك والدفع على منصة{' '}
                <strong>{legalOperator}</strong> بواسطة الموزع الرسمي عبر الإنترنت{' '}
                <strong>Paddle.com</strong>. تتولى Paddle.com بصفتها التاجر المسجل
                (Merchant of Record) إصدار الفواتير ومعالجة عمليات الاسترداد وفق هذه
                السياسة والقوانين المعمول بها لحماية المستهلك.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                2. فترة الاسترداد ({refundWindowDays} يوماً)
              </h2>
              <p>
                يمكنك طلب استرداد كامل للمبلغ المدفوع خلال{' '}
                <strong>{refundWindowDays} يوماً</strong> من تاريخ أول عملية شراء أو
                اشتراك جديد إذا لم يلبي البرنامج احتياجاتك أو واجهت مشكلة تقنية لم
                يتمكن فريقنا من حلها.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                3. إلغاء الاشتراك والتجديد التلقائي
              </h2>
              <p>
                تتجدد الاشتراكات الشهرية والسنوية تلقائياً ما لم تقم بالإلغاء قبل
                موعد التجديد التالي. يمكنك إلغاء اشتراكك في أي وقت من خلال رابط إدارة
                الاشتراك في رسالة تأكيد Paddle أو عبر التواصل معنا، وسيظل وصولك
                نشطاً حتى نهاية الفترة المدفوعة الحالية دون تحصيل رسوم مستقبلية.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                4. كيفية تقديم طلب الاسترداد
              </h2>
              <p>
                لتقديم طلب استرداد خلال فترة الـ {refundWindowDays} يوماً، يُرجى
                التواصل عبر البريد الإلكتروني{' '}
                <a
                  href={`mailto:${supportEmail}`}
                  className="font-semibold text-sky-700 underline"
                >
                  {supportEmail}
                </a>{' '}
                مع ذكر رقم الطلب أو الفاتورة الصادرة من Paddle، أو استخدام رابط
                الدعم الموجود في إيصال Paddle، وسيتم الرد عليك ومعالجة الطلب خلال 3
                إلى 5 أيام عمل.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                1. Merchant of Record (Paddle.com)
              </h2>
              <p>
                All software subscription orders on <strong>{legalOperator}</strong>{' '}
                are processed by our authorized online reseller{' '}
                <strong>Paddle.com</strong>. Paddle.com is the Merchant of Record for
                all orders and handles billing, invoicing, customer inquiries, and
                refund processing in accordance with this policy and applicable
                statutory consumer rights.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                2. {refundWindowDays}-Day Refund Eligibility
              </h2>
              <p>
                You may request a full refund within{' '}
                <strong>{refundWindowDays} calendar days</strong> of your initial
                subscription purchase if the software does not meet your operational
                needs or if you experience a technical issue that our support team is
                unable to resolve.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                3. Subscription Cancellation & Renewals
              </h2>
              <p>
                Monthly and annual subscriptions renew automatically until cancelled.
                You may cancel your subscription at any time prior to your next
                billing date using the subscription management link in your Paddle
                receipt email or by contacting our support team. Upon cancellation,
                your access continues through the end of the current paid billing
                period and no future charges will be billed.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                4. How to Request a Refund
              </h2>
              <p>
                To request a refund within the {refundWindowDays}-day window, please
                email{' '}
                <a
                  href={`mailto:${supportEmail}`}
                  className="font-semibold text-sky-700 underline"
                >
                  {supportEmail}
                </a>{' '}
                with your Paddle order/transaction ID, or use the support link in
                your Paddle order confirmation email. Approved refunds are processed
                back to your original payment method within 3 to 5 business days.
              </p>
            </section>
          </>
        )}

        <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs font-semibold">
          <Link href={`/${locale}/pricing`} className="text-sky-700 hover:underline">
            {copy[locale].pricing}
          </Link>
          <Link href={`/${locale}/terms`} className="text-sky-700 hover:underline">
            {copy[locale].terms}
          </Link>
          <Link href={`/${locale}/privacy`} className="text-sky-700 hover:underline">
            {copy[locale].privacy}
          </Link>
        </div>
      </div>
    </>
  );
}
