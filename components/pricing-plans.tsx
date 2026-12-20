'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Calendar,
  RefreshCw,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  BILLING_LEGAL_INFO,
  SUBSCRIPTION_PLANS,
  type BillingInterval,
  type SubscriptionPlan,
} from '@/lib/billing-config';
import type { Locale } from '@/lib/i18n';

declare global {
  interface Window {
    Paddle?: {
      Environment: {
        set: (env: 'sandbox' | 'production') => void;
      };
      Initialize: (options: {
        token: string;
        eventCallback?: (event: {
          name?: string;
          data?: { transaction_id?: string };
        }) => void;
      }) => void;
      Checkout: {
        open: (options: {
          items: Array<{ priceId: string; quantity: number }>;
          customer?: { email: string };
          customData?: Record<string, string>;
          settings?: {
            locale?: string;
            displayMode?: 'overlay' | 'inline';
            theme?: 'light' | 'dark';
          };
        }) => void;
      };
    };
  }
}

interface ActiveCustomer {
  id: number;
  email: string;
  name: string;
}

export function PricingPlans({ locale }: { locale: Locale }) {
  const isRtl = locale === 'ar';
  const router = useRouter();
  const [interval, setInterval] = useState<BillingInterval>('month');
  const [customer, setCustomer] = useState<ActiveCustomer | null>(null);
  const [paddleReady, setPaddleReady] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [checkingOutPlan, setCheckingOutPlan] = useState<string | null>(null);

  const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || '';
  const paddleEnv =
    process.env.NEXT_PUBLIC_PADDLE_ENV === 'production'
      ? 'production'
      : 'sandbox';

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => setCustomer(data.customer ?? null))
      .catch(() => setCustomer(null));
  }, []);

  const initPaddle = () => {
    if (!window.Paddle || !clientToken || paddleReady) return;
    if (paddleEnv === 'sandbox') {
      window.Paddle.Environment.set('sandbox');
    }
    window.Paddle.Initialize({
      token: clientToken,
      eventCallback: async (event) => {
        if (
          event?.name === 'checkout.completed' &&
          event.data?.transaction_id
        ) {
          try {
            await fetch('/api/billing/verify-transaction', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                transactionId: event.data.transaction_id,
              }),
            });
          } finally {
            router.push(`/${locale}/account`);
          }
        }
      },
    });
    setPaddleReady(true);
  };

  useEffect(() => {
    if (window.Paddle && clientToken && !paddleReady) {
      initPaddle();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientToken]);

  const handleSubscribe = (plan: SubscriptionPlan) => {
    setStatusMessage('');

    if (!customer) {
      router.push(`/${locale}/account?next=pricing`);
      return;
    }

    const priceId =
      interval === 'month'
        ? plan.paddleMonthlyPriceId
        : plan.paddleAnnualPriceId;

    if (!clientToken || !priceId || !window.Paddle) {
      setStatusMessage(
        isRtl
          ? 'بيئة Paddle Sandbox قيد التجهيز: يرجى إضافة مفاتيح Sandbox ومعرفات الأسعار (Price IDs) في ملف البيئة .env لتفعيل نافذة الدفع.'
          : 'Paddle Sandbox checkout is waiting for Sandbox client token and Price IDs in .env.'
      );
      return;
    }

    setCheckingOutPlan(plan.id);
    try {
      if (!paddleReady) {
        initPaddle();
      }
      window.Paddle.Checkout.open({
        items: [{ priceId, quantity: 1 }],
        customer: { email: customer.email },
        customData: {
          customer_id: String(customer.id),
          customer_email: customer.email,
          plan_id: plan.id,
          interval,
        },
        settings: {
          locale: isRtl ? 'ar' : 'en',
          displayMode: 'overlay',
          theme: 'light',
        },
      });
    } finally {
      setCheckingOutPlan(null);
    }
  };

  return (
    <div className="space-y-12">
      {clientToken && (
        <Script
          src="https://cdn.paddle.com/paddle/v2/paddle.js"
          strategy="afterInteractive"
          onLoad={initPaddle}
        />
      )}

      {/* Billing Interval Toggle */}
      <div className="flex flex-col items-center gap-4">
        <div className="inline-flex items-center rounded-2xl border border-slate-200 bg-slate-100 p-1.5 shadow-inner">
          <button
            type="button"
            onClick={() => setInterval('month')}
            className={`rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold transition-all ${
              interval === 'month'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isRtl ? 'اشتراك شهري' : 'Monthly Billing'}
          </button>
          <button
            type="button"
            onClick={() => setInterval('year')}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold transition-all ${
              interval === 'year'
                ? 'bg-sky-700 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{isRtl ? 'اشتراك سنوي' : 'Annual Billing'}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                interval === 'year'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {isRtl ? 'وفر شهرين' : '2 Months Free'}
            </span>
          </button>
        </div>

        <p className="text-xs text-slate-500 text-center max-w-xl">
          {isRtl
            ? 'جميع الباقات تمنح وصولاً رقمياً فورياً إلى برامج SaaS عبر المتصفح. الأسعار بالدولار الأمريكي وقد تُضاف ضريبة القيمة المضافة حسب بلد المشتري عند الدفع عبر Paddle.'
            : 'All plans provide instant digital SaaS access via browser. Prices are listed in USD; applicable local VAT/sales tax is calculated at checkout by Paddle.'}
        </p>

        {paddleEnv === 'sandbox' && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-900">
            {isRtl
              ? 'وضع الاختبار (Paddle Sandbox Mode)'
              : 'Test Mode (Paddle Sandbox)'}
          </span>
        )}
      </div>

      {statusMessage && (
        <div className="mx-auto max-w-2xl flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950">
          <AlertCircle className="size-4 shrink-0 mt-0.5 text-amber-700" />
          <div className="space-y-1">
            <p className="font-semibold">{statusMessage}</p>
            <Link
              href={`/${locale}/request?type=software`}
              className="inline-block text-xs font-bold text-sky-800 underline"
            >
              {isRtl
                ? 'أو أرسل طلب ترخيص مباشر عبر النموذج'
                : 'Or submit a direct license request'}
            </Link>
          </div>
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const price =
            interval === 'month' ? plan.monthlyPriceUsd : plan.annualPriceUsd;
          const periodLabel =
            interval === 'month'
              ? isRtl
                ? '/ شهرياً'
                : '/ month'
              : isRtl
                ? '/ سنوياً'
                : '/ year';
          const name = isRtl ? plan.name_ar : plan.name_en;
          const tagline = isRtl ? plan.tagline_ar : plan.tagline_en;
          const features = isRtl ? plan.features_ar : plan.features_en;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-2xl border p-6 sm:p-8 transition-all ${
                plan.isPopular
                  ? 'border-sky-500 bg-white shadow-xl shadow-sky-900/10 ring-2 ring-sky-500/20'
                  : 'border-slate-200 bg-white shadow-sm hover:border-sky-300'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3.5 start-6 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-700 to-sky-900 px-3.5 py-1 text-[11px] font-bold text-white shadow">
                  <Sparkles className="size-3.5 text-amber-300" />
                  <span>{isRtl ? 'الأكثر طلباً للمصانع' : 'Most Popular'}</span>
                </div>
              )}

              <div>
                <h2 className="text-xl font-black text-slate-900">{name}</h2>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {tagline}
                </p>

                <div className="mt-6 flex items-baseline gap-1.5 border-b border-slate-100 pb-6">
                  <span className="text-4xl font-black tracking-tight text-slate-900">
                    ${price}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    USD {periodLabel}
                  </span>
                </div>

                <ul className="mt-6 space-y-3">
                  {features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                    >
                      <CheckCircle2 className="size-4 shrink-0 text-sky-600 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-3">
                <button
                  type="button"
                  disabled={checkingOutPlan === plan.id}
                  onClick={() => handleSubscribe(plan)}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition disabled:opacity-60 ${
                    plan.isPopular
                      ? 'bg-gradient-to-r from-sky-700 to-sky-900 text-white shadow-md hover:from-sky-800 hover:to-slate-950'
                      : 'border border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100'
                  }`}
                >
                  {checkingOutPlan === plan.id && (
                    <Loader2 className="size-4 animate-spin" />
                  )}
                  <span>
                    {customer
                      ? isRtl
                        ? 'اشترك الآن عبر Paddle'
                        : 'Subscribe with Paddle'
                      : isRtl
                        ? 'سجل الدخول للاشتراك'
                        : 'Sign In to Subscribe'}
                  </span>
                </button>
                <p className="text-center text-[11px] text-slate-500">
                  {interval === 'month'
                    ? isRtl
                      ? 'يتجدد تلقائياً كل شهر — يمكنك الإلغاء في أي وقت.'
                      : 'Auto-renews monthly — cancel anytime before renewal.'
                    : isRtl
                      ? 'يتجدد تلقائياً كل سنة — يمكنك الإلغاء في أي وقت.'
                      : 'Auto-renews annually — cancel anytime before renewal.'}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Transparent Subscription, Refund & Merchant of Record Notice */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 md:grid-cols-3">
        <div className="flex items-start gap-3">
          <RefreshCw className="size-5 shrink-0 text-sky-700 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-700 space-y-1">
            <h3 className="font-bold text-slate-900">
              {isRtl ? 'التجديد والإلغاء المرن' : 'Flexible Renewal & Cancellation'}
            </h3>
            <p className="leading-relaxed text-slate-600">
              {isRtl
                ? 'تتجدد الاشتراكات تلقائياً حسب الدورة المختارة (شهرية أو سنوية) ويمكن إلغاء التجديد التلقائي في أي وقت من صفحة حسابك.'
                : 'Subscriptions renew automatically per your selected billing cycle (monthly or annual) and can be cancelled anytime from your account.'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Calendar className="size-5 shrink-0 text-amber-600 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-700 space-y-1">
            <h3 className="font-bold text-slate-900">
              {isRtl
                ? `ضمان استرداد خلال ${BILLING_LEGAL_INFO.refundWindowDays} يوماً`
                : `${BILLING_LEGAL_INFO.refundWindowDays}-Day Refund Policy`}
            </h3>
            <p className="leading-relaxed text-slate-600">
              {isRtl ? 'راجع ' : 'See our '}
              <Link
                href={`/${locale}/refund`}
                className="font-semibold text-sky-700 underline"
              >
                {isRtl ? 'سياسة الاسترداد الكاملة' : 'full Refund Policy'}
              </Link>
              {isRtl
                ? ' لمعرفة شروط الاسترجاع وكيفية تقديم الطلب.'
                : ' for eligibility and refund request instructions.'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <ShieldCheck className="size-5 shrink-0 text-emerald-700 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-700 space-y-1">
            <h3 className="font-bold text-slate-900">
              {isRtl ? 'معالجة الدفع عبر Paddle' : 'Checkout by Paddle.com'}
            </h3>
            <p className="leading-relaxed text-slate-600">
              {isRtl
                ? 'تتم معالجة المدفوعات والضرائب والفواتير بواسطة Paddle.com بصفتها الموزع الرسمي والتاجر المسجل (Merchant of Record).'
                : 'All orders, invoicing, and tax compliance are processed by Paddle.com as our authorized reseller and Merchant of Record.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
