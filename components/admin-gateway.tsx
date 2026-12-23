'use client';

import React, { useEffect, useState, FormEvent } from 'react';
import {
  CreditCard,
  Layers,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Copy,
  Save,
  Globe,
  Loader2,
} from 'lucide-react';
import type {
  GatewayPaymentRecord,
  RegisteredAppRecord,
} from '@/lib/gateway-db';
import type { Locale } from '@/lib/i18n';

const TEXT = {
  en: {
    title: 'Central Payment Gateway',
    subtitle:
      'Monitor payments & subscriptions across all independent apps and register new apps dynamically.',
    refresh: 'Refresh',
    switchLang: 'عربي',
    tabPayments: 'Payments & Subscriptions',
    tabApps: 'Registered Apps & API Keys',
    allApps: 'All Applications',
    noPayments: 'No gateway payments recorded yet.',
    colApp: 'App',
    colUser: 'External User / Email',
    colPlan: 'Plan / Cycle',
    colStatus: 'Status',
    colWebhook: 'App Webhook',
    colDate: 'Updated',
    registerTitle: 'Register New Application',
    appKey: 'App Key (e.g. newapp)',
    appName: 'Application Name',
    appUrl: 'App URL',
    webhookUrl: 'App Webhook URL (optional)',
    registerBtn: 'Register App',
    saveWebhook: 'Save Webhook',
    copySecret: 'Copy Secret',
    copied: 'Copied API secret!',
    saved: 'Updated application settings.',
    registered: 'Registered new application!',
  },
  ar: {
    title: 'بوابة الدفع المركزية',
    subtitle:
      'متابعة المدفوعات والاشتراكات لجميع التطبيقات المستقلة، وإضافة تطبيقات جديدة مستقبلاً دون إعادة بناء النظام.',
    refresh: 'تحديث',
    switchLang: 'English',
    tabPayments: 'المدفوعات والاشتراكات',
    tabApps: 'التطبيقات المربوطة ومفاتيح API',
    allApps: 'جميع التطبيقات',
    noPayments: 'لا توجد مدفوعات مسجلة عبر البوابة حتى الآن.',
    colApp: 'التطبيق',
    colUser: 'معرف المستخدم / البريد',
    colPlan: 'الخطة / الدورة',
    colStatus: 'الحالة',
    colWebhook: 'إشعار التطبيق (Webhook)',
    colDate: 'آخر تحديث',
    registerTitle: 'إضافة تطبيق جديد للبوابة',
    appKey: 'مفتاح التطبيق (مثال: newapp)',
    appName: 'اسم التطبيق',
    appUrl: 'رابط التطبيق',
    webhookUrl: 'رابط Webhook الخاص بالتطبيق (اختياري)',
    registerBtn: 'تسجيل التطبيق',
    saveWebhook: 'حفظ Webhook',
    copySecret: 'نسخ المفتاح السري',
    copied: 'تم نسخ المفتاح السري!',
    saved: 'تم تحديث إعدادات التطبيق.',
    registered: 'تم تسجيل التطبيق الجديد بنجاح!',
  },
} as const;

export function AdminGateway() {
  const [lang, setLang] = useState<Locale>('ar');
  const [tab, setTab] = useState<'payments' | 'apps'>('payments');
  const [appFilter, setAppFilter] = useState('all');
  const [apps, setApps] = useState<RegisteredAppRecord[]>([]);
  const [payments, setPayments] = useState<GatewayPaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // New app form
  const [newKey, setNewKey] = useState('');
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newWebhook, setNewWebhook] = useState('');
  const [creating, setCreating] = useState(false);

  // Editable webhooks map
  const [webhookEdits, setWebhookEdits] = useState<Record<string, string>>({});

  const t = TEXT[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('po_admin_lang');
      if (saved === 'ar' || saved === 'en') setLang(saved);
    } catch {
      // ignore
    }
  }, []);

  const toggleLang = () => {
    const next: Locale = lang === 'ar' ? 'en' : 'ar';
    setLang(next);
    try {
      window.localStorage.setItem('po_admin_lang', next);
    } catch {
      // ignore
    }
  };

  const loadData = async (filterKey = appFilter) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/gateway?app=${encodeURIComponent(filterKey)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Error loading data' });
        return;
      }
      setApps(data.apps ?? []);
      setPayments(data.payments ?? []);
      const edits: Record<string, string> = {};
      for (const a of data.apps ?? []) {
        edits[a.app_key] = a.webhook_url || '';
      }
      setWebhookEdits(edits);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(appFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appFilter]);

  const handleRegisterApp = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setCreating(true);
    try {
      const res = await fetch('/api/admin/gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appKey: newKey,
          name: newName,
          appUrl: newUrl,
          webhookUrl: newWebhook,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Failed to register' });
        return;
      }
      setNewKey('');
      setNewName('');
      setNewUrl('');
      setNewWebhook('');
      setFeedback({ type: 'ok', text: t.registered });
      await loadData();
    } finally {
      setCreating(false);
    }
  };

  const handleSaveWebhook = async (appKey: string) => {
    setFeedback(null);
    const res = await fetch('/api/admin/gateway', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appKey,
        webhookUrl: webhookEdits[appKey] ?? '',
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: 'err', text: data.error || 'Save failed' });
      return;
    }
    setFeedback({ type: 'ok', text: t.saved });
    await loadData();
  };

  const handleCopy = async (secret: string) => {
    await navigator.clipboard.writeText(secret);
    setFeedback({ type: 'ok', text: t.copied });
  };

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2.5">
            <CreditCard className="size-7 text-sky-700" />
            <span>{t.title}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <Globe className="size-4 text-slate-500" />
            <span>{t.switchLang}</span>
          </button>
          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setTab('payments')}
          className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition ${
            tab === 'payments'
              ? 'bg-sky-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.tabPayments} ({payments.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('apps')}
          className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition ${
            tab === 'apps'
              ? 'bg-sky-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.tabApps} ({apps.length})
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs sm:text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-500">
          <Loader2 className="size-6 animate-spin me-2" />
        </div>
      ) : tab === 'payments' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <select
              value={appFilter}
              onChange={(e) => setAppFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-slate-700"
            >
              <option value="all">{t.allApps}</option>
              {apps.map((a) => (
                <option key={a.app_key} value={a.app_key}>
                  {a.name} ({a.app_key})
                </option>
              ))}
            </select>
          </div>

          {payments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              {t.noPayments}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-start text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-start">{t.colApp}</th>
                    <th className="px-4 py-3 text-start">{t.colUser}</th>
                    <th className="px-4 py-3 text-start">{t.colPlan}</th>
                    <th className="px-4 py-3 text-start">{t.colStatus}</th>
                    <th className="px-4 py-3 text-start">{t.colWebhook}</th>
                    <th className="px-4 py-3 text-start">{t.colDate}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-bold uppercase text-sky-800">
                        {p.app_key}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">
                          {p.external_user_id}
                        </div>
                        <div className="text-xs text-slate-500">
                          {p.customer_email || '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {p.plan_name || '—'} ({p.billing_cycle})
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {p.webhook_delivered ? (
                          <span className="text-emerald-700 font-bold">
                            Delivered ({p.last_webhook_status})
                          </span>
                        ) : (
                          <span className="text-slate-400">
                            {p.last_webhook_status || 'Not configured'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(p.updated_at).toLocaleDateString(
                          isRtl ? 'ar-EG' : 'en-US'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Register Future App Form */}
          <form
            onSubmit={handleRegisterApp}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Plus className="size-4 text-sky-700" />
              <span>{t.registerTitle}</span>
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                required
                placeholder={t.appKey}
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder={t.appName}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder={t.appUrl}
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder={t.webhookUrl}
                value={newWebhook}
                onChange={(e) => setNewWebhook(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-sky-800 disabled:opacity-60"
            >
              <Plus className="size-4" />
              <span>{t.registerBtn}</span>
            </button>
          </form>

          {/* Registered Apps List */}
          <div className="grid gap-4 md:grid-cols-2">
            {apps.map((app) => (
              <div
                key={app.app_key}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Layers className="size-4 text-sky-700" />
                    <span className="font-bold text-slate-900">{app.name}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                      {app.app_key}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(app.api_secret)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Copy className="size-3" />
                    <span>{t.copySecret}</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder={t.webhookUrl}
                    value={webhookEdits[app.app_key] ?? ''}
                    onChange={(e) =>
                      setWebhookEdits((prev) => ({
                        ...prev,
                        [app.app_key]: e.target.value,
                      }))
                    }
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveWebhook(app.app_key)}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Save className="size-3.5" />
                    <span>{t.saveWebhook}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
