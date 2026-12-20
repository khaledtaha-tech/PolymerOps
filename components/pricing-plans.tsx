'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ShieldCheck, Sparkles, Calendar, RefreshCw } from 'lucide-react';
import {
  BILLING_LEGAL_INFO,
  SUBSCRIPTION_PLANS,
  type BillingInterval,
} from '@/lib/billing-config';
import type { Locale } from '@/lib/i18n';

export function PricingPlans({ locale }: { locale: Locale }) {
  const isRtl = locale === 'ar';
  const [interval, setInterval] = useState<BillingInterval>('month');

  return (
    <div className="space-y-12">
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
      </div>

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
                <Link
                  href={`/${locale}/request?type=software&plan=${plan.id}&interval=${interval}`}
                  className={`flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-bold transition ${
                    plan.isPopular
                      ? 'bg-gradient-to-r from-sky-700 to-sky-900 text-white shadow-md hover:from-sky-800 hover:to-slate-950'
                      : 'border border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100'
                  }`}
                >
                  {isRtl ? 'اشترك في هذه الباقة' : 'Subscribe to Plan'}
                </Link>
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
                ? 'تتجدد الاشتراكات تلقائياً حسب الدورة المختارة (شهرية أو سنوية) ويمكن إلغاء التجديد التلقائي في أي وقت قبل موعد الفوترة القادم.'
                : 'Subscriptions renew automatically per your selected billing cycle (monthly or annual) and can be cancelled anytime before the next billing date.'}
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
