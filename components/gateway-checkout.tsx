'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { APPLICATIONS_DATA } from '@/lib/apps-data';
import type { Locale } from '@/lib/i18n';

export function GatewayCheckout({ locale }: { locale: Locale }) {
  const isRtl = locale === 'ar';
  const searchParams = useSearchParams();

  const appKey = searchParams.get('app') || '';
  const paramUser = searchParams.get('user') || '';
  const paramPriceId = searchParams.get('price_id') || '';
  const paramPlan = searchParams.get('plan') || '';
  const paramCycle = (searchParams.get('cycle') || 'month') as
    | 'month'
    | 'year'
    | 'one_time';
  const paramEmail = searchParams.get('email') || '';
  const returnUrl = searchParams.get('return_url') || '';

  const matchedApp = APPLICATIONS_DATA.find((a) => a.id === appKey) || null;

  const [selectedCycle, setSelectedCycle] = useState<'month' | 'year'>(
    paramCycle === 'year' ? 'year' : 'month'
  );
  const [emailInput, setEmailInput] = useState(paramEmail);
  const [paddleReady, setPaddleReady] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || '';
  const paddleEnv =
    process.env.NEXT_PUBLIC_PADDLE_ENV === 'production'
      ? 'production'
      : 'sandbox';

  // Connected Paddle Sandbox/Live Price IDs (fallback when app did not pass a custom price_id)
  const defaultMonthPriceId =
    process.env.NEXT_PUBLIC_PADDLE_PRICE_PRO_MONTH ||
    process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER_MONTH ||
    '';
  const defaultYearPriceId =
    process.env.NEXT_PUBLIC_PADDLE_PRICE_PRO_YEAR ||
    process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER_YEAR ||
    '';

  const effectivePriceId =
    paramPriceId ||
    (selectedCycle === 'year' ? defaultYearPriceId : defaultMonthPriceId);
  const effectiveCycle = paramPriceId ? paramCycle : selectedCycle;
  const effectivePlan =
    paramPlan ||
    (matchedApp
      ? isRtl
        ? matchedApp.title_ar
        : matchedApp.title_en
      : 'Standard License');

  useEffect(() => {
    if (!paramEmail) {
      fetch('/api/auth/me', { cache: 'no-store' })
        .then((r) => r.json())
        .then((data) => {
          if (data?.customer?.email) {
            setEmailInput(data.customer.email);
          }
        })
        .catch(() => {});
    }
  }, [paramEmail]);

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
          setVerifying(true);
          try {
            const effectiveUser =
              paramUser || emailInput.trim() || 'guest_buyer';
            const res = await fetch('/api/gateway/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                transactionId: event.data.transaction_id,
                appKey,
                externalUserId: effectiveUser,
                customerEmail: emailInput.trim() || undefined,
                planName: effectivePlan,
                billingCycle: effectiveCycle,
              }),
            });
            if (!res.ok) {
              setError(
                isRtl
                  ? 'تم الدفع لكن تعذر التأكيد الفوري — سيتم التحديث عبر Webhook.'
                  : 'Payment completed; awaiting webhook confirmation.'
              );
            }
            setCompleted(true);
            if (returnUrl) {
              window.location.href = returnUrl;
            }
          } finally {
            setVerifying(false);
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

  const handleOpenCheckout = () => {
    setError('');
    if (!appKey) {
      setError(
        isRtl
          ? 'لم يتم تحديد التطبيق المطلوب شراؤه.'
          : 'No application specified for checkout.'
      );
      return;
    }
    const cleanEmail = emailInput.trim();
    if (!paramUser && (!cleanEmail || !cleanEmail.includes('@'))) {
      setError(
        isRtl
          ? 'يرجى إدخال بريد إلكتروني صحيح لتفعيل رخصة التطبيق عليه.'
          : 'Please enter a valid email address for your app license.'
      );
      return;
    }
    if (!effectivePriceId) {
      setError(
        isRtl
          ? 'معرف السعر (Price ID) غير مهيأ في متغيرات البيئة.'
          : 'Paddle Price ID is not configured.'
      );
      return;
    }
    if (!clientToken || !window.Paddle) {
      setError(
        isRtl
          ? 'بوابة Paddle غير مهيأة حالياً في متغيرات البيئة.'
          : 'Paddle client token is not configured.'
      );
      return;
    }

    const effectiveUser = paramUser || cleanEmail;
    window.Paddle.Checkout.open({
      items: [{ priceId: effectivePriceId, quantity: 1 }],
      customer: cleanEmail ? { email: cleanEmail } : undefined,
      customData: {
        app_key: appKey,
        external_user_id: effectiveUser,
        customer_email: cleanEmail,
        plan_name: effectivePlan,
        billing_cycle: effectiveCycle,
      },
      settings: {
        locale: isRtl ? 'ar' : 'en',
        displayMode: 'overlay',
        theme: 'light',
      },
    });
  };

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      {clientToken && (
        <Script
          src="https://cdn.paddle.com/paddle/v2/paddle.js"
          strategy="afterInteractive"
          onLoad={initPaddle}
        />
      )}

      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="flex size-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
          <CreditCard className="size-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {matchedApp
              ? isRtl
                ? `شراء ${matchedApp.name}`
                : `Purchase ${matchedApp.name}`
              : isRtl
                ? 'بوابة الدفع المركزية — PolymerOps'
                : 'PolymerOps Central Payment Gateway'}
          </h2>
          <p className="text-xs text-slate-500">
            {paddleEnv === 'sandbox'
              ? isRtl
                ? 'وضع الاختبار (Paddle Sandbox)'
                : 'Sandbox Test Mode'
              : isRtl
                ? 'دفع آمن عبر Paddle'
                : 'Secure Checkout via Paddle'}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {completed ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
          <CheckCircle2 className="size-8 text-emerald-600 mx-auto" />
          <h3 className="font-bold text-emerald-950">
            {isRtl
              ? 'تم تأكيد الدفع بنجاح!'
              : 'Payment Confirmed Successfully!'}
          </h3>
          <p className="text-xs text-emerald-800">
            {isRtl
              ? 'تم تسجيل العملية وإرسال إشعار التفعيل إلى التطبيق المرتبط.'
              : 'Payment recorded and activation notification sent to the application.'}
          </p>
          {(returnUrl || matchedApp?.url) && (
            <a
              href={returnUrl || matchedApp?.url}
              target={returnUrl ? undefined : '_blank'}
              rel={returnUrl ? undefined : 'noopener noreferrer'}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
            >
              <span>
                {isRtl ? 'افتح التطبيق الآن' : 'Open Application Now'}
              </span>
              <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {matchedApp && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
              <p className="text-sm font-bold text-slate-900">
                {isRtl ? matchedApp.title_ar : matchedApp.title_en}
              </p>
              <p className="text-xs text-slate-600 line-clamp-2">
                {isRtl ? matchedApp.description_ar : matchedApp.description_en}
              </p>
            </div>
          )}

          {!paramPriceId && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                {isRtl ? 'اختر دورة الاشتراك' : 'Select Billing Cycle'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCycle('month')}
                  className={`rounded-xl border p-3 text-start transition ${
                    selectedCycle === 'month'
                      ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900">
                    {isRtl ? 'اشتراك شهري' : 'Monthly'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isRtl ? 'يتجدد كل شهر' : 'Billed monthly'}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCycle('year')}
                  className={`rounded-xl border p-3 text-start transition ${
                    selectedCycle === 'year'
                      ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900">
                    {isRtl ? 'اشتراك سنوي' : 'Annual'}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                    {isRtl ? 'وفر شهرين' : 'Save 2 months'}
                  </p>
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isRtl
                ? 'البريد الإلكتروني (لتفعيل الرخصة وإرسال الفاتورة)'
                : 'Email Address (for license & receipt)'}
            </label>
            <input
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="name@company.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={verifying}
            onClick={handleOpenCheckout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800 disabled:opacity-60 transition"
          >
            {verifying && <Loader2 className="size-4 animate-spin" />}
            <span>
              {isRtl ? 'إتمام الشراء عبر Paddle' : 'Complete Purchase via Paddle'}
            </span>
          </button>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span className="flex items-center gap-1">
              <ShieldCheck className="size-3.5 text-emerald-600" />
              <span>
                {isRtl
                  ? 'الدفع والضرائب بواسطة Paddle.com'
                  : 'Processed by Paddle.com'}
              </span>
            </span>
            <Link
              href={`/${locale}/refund`}
              className="text-sky-700 hover:underline font-semibold"
            >
              {isRtl ? 'سياسة الاسترداد' : 'Refund Policy'}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
