'use client';

import React, { useEffect, useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  LogOut,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import { CompanyProfileForm } from '@/components/company-profile';

interface CustomerDto {
  id: number;
  email: string;
  name: string;
  company: string;
}

export function AccountPortal({ locale }: { locale: Locale }) {
  const isRtl = locale === 'ar';
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [customer, setCustomer] = useState<CustomerDto | null>(null);
  const [isAdminSession, setIsAdminSession] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [error, setError] = useState('');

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
      setIsAdminSession(!!data.isAdmin);
      setAdminEmail(data.adminEmail ?? null);
    } catch {
      setCustomer(null);
      setIsAdminSession(false);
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
        setError(isRtl
          ? (res.status === 409 ? 'يوجد حساب مسجل بهذا البريد الإلكتروني.' : res.status === 401 ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : res.status === 403 ? 'الحساب موقوف. يرجى التواصل مع الدعم.' : 'تعذر إتمام العملية. حاول مرة أخرى.')
          : (data.error || 'Authentication failed'));
        return;
      }

      if (data.isAdmin) {
        router.push(data.redirectTo || '/admin/users');
        router.refresh();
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
    if (isAdminSession) {
      await fetch('/api/admin/logout', { method: 'POST' });
    }
    await fetch('/api/auth/logout', { method: 'POST' });
    setCustomer(null);
    setIsAdminSession(false);
    setAdminEmail(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="size-6 animate-spin me-2" />
        <span>{isRtl ? 'جاري تحميل بيانات الحساب...' : 'Loading account...'}</span>
      </div>
    );
  }

  if (!customer && !isAdminSession) {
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
                  {isRtl
                    ? 'اسم المصنع / الشركة (اختياري)'
                    : 'Plant / Company (optional)'}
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
                minLength={mode === 'register' ? 8 : 1}
                maxLength={128}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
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

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {isAdminSession && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-sky-700 text-white">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {isRtl ? 'جلسة مدير المنصة نشطة' : 'Admin Session Active'}
                </h2>
                <p className="text-xs text-slate-600">{adminEmail}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin"
                className="rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-800 transition"
              >
                {isRtl ? 'لوحة الإدارة' : 'Admin Dashboard'}
              </Link>
              <Link
                href="/admin/gateway"
                className="rounded-xl border border-sky-300 bg-white px-4 py-2 text-xs font-bold text-sky-900 hover:bg-sky-50 transition"
              >
                {isRtl ? 'بوابة الدفع المركزية' : 'Payment Gateway'}
              </Link>
            </div>
          </div>
        </div>
      )}

      {customer && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

          <div className="border-t border-slate-100 pt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-600">
              {isRtl
                ? 'كل تطبيق في المنظومة يعمل بشكل مستقل — يمكنك تصفح التطبيقات وفتح أي تطبيق أو شرائه مباشرة.'
                : 'Each PolymerOps application operates independently — browse the suite to open or purchase any app directly.'}
            </p>
            <Link
              href={`/${locale}/software`}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-800 transition"
            >
              <Layers className="size-4" />
              <span>{isRtl ? 'تصفح التطبيقات' : 'Browse Applications'}</span>
            </Link>
          </div>
        </div>
      )}

      {customer && <CompanyProfileForm locale={locale} onSaved={(name, company) => setCustomer(current => current ? {...current, name, company} : current)} />}

      {isAdminSession && !customer && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
          >
            <LogOut className="size-3.5" />
            <span>{isRtl ? 'تسجيل الخروج' : 'Sign Out'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
