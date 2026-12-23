'use client';

import React, { useEffect, useState } from 'react';
import Script from 'next/script';
import { useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { Locale } from '@/lib/i18n';

export function GatewayCheckout({ locale }: { locale: Locale }) {
  const isRtl = locale === 'ar';
  const searchParams = useSearchParams();

  const appKey = searchParams.get('app') || '';
  const externalUserId = searchParams.get('user') || '';
  const priceId = searchParams.get('price_id') || '';
  const planName = searchParams.get('plan') || 'Standard';
  const billingCycle = (searchParams.get('cycle') || 'month') as
    | 'month'
    | 'year'
    | 'one_time';
  const customerEmail = searchParams.get('email') || '';
  const returnUrl = searchParams.get('return_url') || '';

  const [paddleReady, setPaddleReady] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || '';
  const paddleEnv =
    process.env.NEXT_PUBLIC_PADDLE_ENV === 'production'
      ? 'production'
      : 'sandbox';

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
            const res = await fetch('/api/gateway/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                transactionId: event.data.transaction_id,
                appKey,
                externalUserId,
                customerEmail: customerEmail || undefined,
                planName,
                billingCycle,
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
    if (!appKey || !externalUserId || !priceId) {
      setError(
        isRtl
          ? 'بيانات جلسة الدفع غير مكتملة (app, user, price_id مطلوبة).'
          : 'Incomplete checkout session parameters (app, user, price_id required).'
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
    window.Paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      customer: customerEmail ? { email: customerEmail } : undefined,
      customData: {
        app_key: appKey,
        external_user_id: externalUserId,
        customer_email: customerEmail,
        plan_name: planName,
        billing_cycle: billingCycle,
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
            {isRtl
              ? 'بوابة الدفع المركزية — PolymerOps'
              : 'PolymerOps Central Payment Gateway'}
          </h2>
          <p className="text-xs text-slate-500">
            {paddleEnv === 'sandbox'
              ? isRtl
                ? 'وضع الاختبار (Sandbox)'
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
              ? 'تم إرسال إشعار التفعيل إلى التطبيق المرتبط.'
              : 'Activation notification has been sent to the application.'}
          </p>
          {returnUrl && (
            <a
              href={returnUrl}
              className="inline-block rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
            >
              {isRtl ? 'العودة إلى التطبيق' : 'Return to Application'}
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">
                {isRtl ? 'التطبيق:' : 'Application:'}
              </span>
              <span className="font-bold text-slate-900 uppercase">
                {appKey || '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">
                {isRtl ? 'الخطة:' : 'Plan:'}
              </span>
              <span className="font-bold text-slate-900">{planName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">
                {isRtl ? 'الدورة:' : 'Cycle:'}
              </span>
              <span className="font-bold text-slate-900">{billingCycle}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={verifying}
            onClick={handleOpenCheckout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800 disabled:opacity-60 transition"
          >
            {verifying && <Loader2 className="size-4 animate-spin" />}
            <span>
              {isRtl ? 'متابعة الدفع عبر Paddle' : 'Proceed to Paddle Checkout'}
            </span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="size-3.5 text-emerald-600" />
            <span>
              {isRtl
                ? 'تتم معالجة الدفع والضرائب بواسطة Paddle.com'
                : 'Payments & taxes processed securely by Paddle.com'}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
