import Link from 'next/link';
import { PageHeading } from '@/components/site-shell';
import { BILLING_LEGAL_INFO } from '@/lib/billing-config';
import { copy, isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function PrivacyPage({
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
        eyebrow={copy[locale].privacy}
        title={isRtl ? 'سياسة الخصوصية وحماية البيانات' : 'Privacy Policy'}
        description={
          isRtl
            ? `تاريخ التحديث: ${effectiveDate}`
            : `Last Updated: ${effectiveDate}`
        }
      />

      <div className="shell max-w-3xl py-14 space-y-8 text-sm sm:text-base leading-8 text-slate-700">
        {isRtl ? (
          <>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">1. البيانات التي نجمعها</h2>
              <p>
                تجمع منصة <strong>{legalOperator}</strong> البيانات التي تقدمها طوعاً
                عند إنشاء حساب اشتراك أو إرسال طلب خدمة أو تواصل (مثل الاسم، البريد
                الإلكتروني، اسم الشركة، وتفاصيل النشاط الصناعي). لا ترسل بيانات
                تشغيلية سرية للمصنع قبل الاتفاق على آلية تبادل مناسبة.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                2. معالجة المدفوعات عبر Paddle
              </h2>
              <p>
                تتم معالجة جميع عمليات الدفع والاشتراك عبر مزود الدفع{' '}
                <strong>Paddle.com</strong> بصفته التاجر المسجل (Merchant of Record).
                لا نقوم بتخزين أرقام البطاقات البنكية أو بيانات الدفع الحساسة على
                خوادمنا؛ وتخضع بيانات الفوترة التي تدخلها في نافذة الدفع لسياسة
                الخصوصية الخاصة بـ Paddle. نحتفظ فقط بمعرف العميل وحالة الاشتراك
                لتفعيل صلاحيات وصولك للتطبيقات.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                3. ملفات تعريف الارتباط (Cookies)
              </h2>
              <p>
                نستخدم ملفات تعريف الارتباط الضرورية لإدارة جلسات تسجيل الدخول
                وتفضيلات اللغة، بالإضافة إلى الملفات اللازمة لتشغيل نافذة الدفع الآمنة
                من Paddle.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                4. حقوقك والتواصل معنا
              </h2>
              <p>
                يحق لك في أي وقت طلب الاطلاع على بياناتك الشخصية المحفوظة لدينا أو
                تعديلها أو حذفها. للتواصل بخصوص الخصوصية أو حذف البيانات، راسلنا على{' '}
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
                1. Information We Collect
              </h2>
              <p>
                <strong>{legalOperator}</strong> collects the contact, account, and
                inquiry information you voluntarily provide when subscribing to our
                software, requesting services, or contacting support (such as your name,
                email address, company name, and industrial line details). Candidate
                submissions are reviewed for relevant opportunities and are never
                published publicly. Please do not submit confidential plant formulations
                before agreeing on an appropriate exchange method.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                2. Payment Processing via Paddle
              </h2>
              <p>
                All subscription payments and tax compliance are processed by our
                payment partner and Merchant of Record, <strong>Paddle.com</strong>. We
                do not store credit card numbers or sensitive financial credentials on
                our servers. We only store non-sensitive subscription metadata (such as
                customer ID, subscription status, and billing interval) to provision
                your access to PolymerOps applications.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                3. Cookies & Session Storage
              </h2>
              <p>
                We use essential cookies and session storage strictly required for
                authentication, language preferences, and secure checkout functionality
                provided by Paddle.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                4. Your Privacy Rights (GDPR / CCPA)
              </h2>
              <p>
                You have the right to request access to, correction of, or deletion of
                your personal data held by us. To exercise these rights or ask privacy
                questions, contact us at{' '}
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
          <Link href={`/${locale}/terms`} className="text-sky-700 hover:underline">
            {copy[locale].terms}
          </Link>
          <Link href={`/${locale}/refund`} className="text-sky-700 hover:underline">
            {copy[locale].refund}
          </Link>
          <Link href={`/${locale}/pricing`} className="text-sky-700 hover:underline">
            {copy[locale].pricing}
          </Link>
        </div>
      </div>
    </>
  );
}
