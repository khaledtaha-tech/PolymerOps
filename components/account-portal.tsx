'use client';

import React, { useEffect, useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  User,
  CreditCard,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  ExternalLink,
  Eye,
  EyeOff,
} from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '@/lib/billing-config';
import type { Locale } from '@/lib/i18n';

interface CustomerDto {
  id: number;
  email: string;
  name: string;
  company: string;
  paddle_customer_id: string | null;
}

interface SubscriptionDto {
  id: number;
  paddle_subscription_id: string;
  plan_id: 'starter' | 'pro' | 'plant';
  billing_interval: 'month' | 'year';
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  management_urls?: {
    update_payment_method?: string;
    cancel?: string;
  };
}

export function AccountPortal({ locale }: { locale: Locale }) {
  const isRtl = locale === 'ar';
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [customer, setCustomer] = useState<CustomerDto | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionDto | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');

  const loadAccount = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      const data = await res.json();
      setCustomer(data.customer ?? null);
      setSubscription(data.subscription ?? null);
    } catch {
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccount();
  }, []);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      const endpoint =
        mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { email, password, name, company };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ||
            (isRtl ? 'تعذر إتمام العملية' : 'Authentication failed')
        );
        return;
      }

      if (data.isAdmin) {
        router.push(data.redirectTo || '/admin/users');
        router.refresh();
        return;
      }

      if (nextPath === 'pricing') {
        router.push(`/${locale}/pricing`);
        return;
      }

      await loadAccount();
    } catch {
      setError(isRtl ? 'حدث خطأ في الاتصال' : 'Network error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setCustomer(null);
    setSubscription(null);
  };

  const handleCancelSubscription = async () => {
    setError('');
    setNotice('');
    setCanceling(true);
    try {
      const res = await fetch('/api/billing/subscription/cancel', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ||
            (isRtl ? 'تعذر إلغاء الاشتراك' : 'Unable to cancel subscription')
        );
        return;
      }
      setSubscription(data.subscription);
      setNotice(
        isRtl
          ? 'تمت جدولة إلغاء الاشتراك بنهاية فترة الفوترة الحالية.'
          : 'Subscription cancellation scheduled for the end of the current billing period.'
      );
    } catch {
      setError(isRtl ? 'حدث خطأ أثناء الإلغاء' : 'Failed to cancel subscription');
    } finally {
      setCanceling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="size-6 animate-spin me-2" />
        <span>{isRtl ? 'جاري تحميل بيانات الحساب...' : 'Loading account...'}</span>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs sm:text-sm font-bold transition ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            {isRtl ? 'تسجيل الدخول' : 'Sign In'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs sm:text-sm font-bold transition ${
              mode === 'register'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            {isRtl ? 'حساب جديد' : 'Create Account'}
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isRtl ? 'الاسم الكامل' : 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isRtl ? 'اسم المصنع / الشركة (اختياري)' : 'Plant / Company (optional)'}
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isRtl ? 'البريد الإلكتروني' : 'Email Address'}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isRtl ? 'كلمة المرور' : 'Password'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 pe-10 ps-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? isRtl
                      ? 'إخفاء كلمة المرور'
                      : 'Hide password'
                    : isRtl
                      ? 'إظهار كلمة المرور'
                      : 'Show password'
                }
                className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white hover:bg-sky-800 disabled:opacity-60 transition"
          >
            {submitting && <Loader2 className="size-4 animate-spin" />}
            <span>
              {mode === 'login'
                ? isRtl
                  ? 'دخول إلى الحساب'
                  : 'Sign In'
                : isRtl
                  ? 'إنشاء الحساب والمتابعة'
                  : 'Create Account'}
            </span>
          </button>
        </form>
      </div>
    );
  }

  const matchedPlan = subscription
    ? SUBSCRIPTION_PLANS.find((p) => p.id === subscription.plan_id)
    : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Profile Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="flex size-12 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
            <User className="size-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {customer.name || customer.email}
            </h2>
            <p className="text-xs text-slate-500">
              {customer.email}
              {customer.company ? ` • ${customer.company}` : ''}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
        >
          <LogOut className="size-3.5" />
          <span>{isRtl ? 'تسجيل الخروج' : 'Sign Out'}</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs sm:text-sm font-medium text-rose-800">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs sm:text-sm font-medium text-emerald-800">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Subscription Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <CreditCard className="size-5 text-sky-700" />
            <h3 className="text-lg font-bold text-slate-900">
              {isRtl ? 'حالة الاشتراك والفوترة' : 'Subscription & Billing'}
            </h3>
          </div>
          {subscription && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                subscription.status === 'active'
                  ? 'bg-emerald-100 text-emerald-800'
                  : subscription.status === 'canceled'
                    ? 'bg-slate-200 text-slate-700'
                    : 'bg-amber-100 text-amber-800'
              }`}
            >
              {subscription.status}
            </span>
          )}
        </div>

        {subscription ? (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">
                  {isRtl ? 'الباقة' : 'Plan'}
                </p>
                <p className="mt-1 font-bold text-slate-900">
                  {matchedPlan
                    ? isRtl
                      ? matchedPlan.name_ar
                      : matchedPlan.name_en
                    : subscription.plan_id}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">
                  {isRtl ? 'دورة الدفع' : 'Billing Cycle'}
                </p>
                <p className="mt-1 font-bold text-slate-900">
                  {subscription.billing_interval === 'year'
                    ? isRtl
                      ? 'سنوي'
                      : 'Annual'
                    : isRtl
                      ? 'شهري'
                      : 'Monthly'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">
                  {subscription.cancel_at_period_end
                    ? isRtl
                      ? 'ينتهي في'
                      : 'Ends On'
                    : isRtl
                      ? 'التجديد القادم'
                      : 'Next Renewal'}
                </p>
                <p className="mt-1 font-bold text-slate-900 flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-sky-600" />
                  <span>
                    {subscription.current_period_end
                      ? new Date(
                          subscription.current_period_end
                        ).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US')
                      : '—'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {subscription.management_urls?.update_payment_method && (
                <a
                  href={subscription.management_urls.update_payment_method}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  <span>
                    {isRtl ? 'تحديث وسيلة الدفع' : 'Update Payment Method'}
                  </span>
                  <ExternalLink className="size-3.5" />
                </a>
              )}

              {subscription.status === 'active' &&
                !subscription.cancel_at_period_end && (
                  <button
                    type="button"
                    disabled={canceling}
                    onClick={handleCancelSubscription}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60 transition"
                  >
                    {canceling && <Loader2 className="size-3.5 animate-spin" />}
                    <span>
                      {isRtl
                        ? 'إلغاء التجديد التلقائي'
                        : 'Cancel Auto-Renewal'}
                    </span>
                  </button>
                )}

              <Link
                href={`/${locale}/pricing`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-800 transition"
              >
                {isRtl ? 'استعراض الباقات' : 'View Plans'}
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 space-y-4">
            <p className="text-sm text-slate-600">
              {isRtl
                ? 'لا يوجد اشتراك نشط على حسابك حالياً.'
                : 'You do not have an active subscription yet.'}
            </p>
            <Link
              href={`/${locale}/pricing`}
              className="inline-flex items-center justify-center rounded-xl bg-sky-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-sky-800 transition"
            >
              {isRtl ? 'اختر باقة الاشتراك' : 'Choose a Subscription Plan'}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
