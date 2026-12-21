'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ShieldBan,
  ShieldCheck,
  LogOut,
  Trash2,
  RefreshCw,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Globe,
} from 'lucide-react';
import type { AdminUserRow } from '@/lib/billing-db';
import type { Locale } from '@/lib/i18n';

const TEXT = {
  en: {
    title: 'User Management',
    subtitle:
      'Ban, kick out active sessions, allow, or permanently delete registered users.',
    refresh: 'Refresh',
    switchLang: 'عربي',
    totalUsers: 'Total Users',
    allowedActive: 'Allowed / Active',
    banned: 'Banned',
    activeSubs: 'Active Subscriptions',
    searchPlaceholder: 'Search by name, email, or company...',
    all: 'All',
    active: 'Active',
    bannedFilter: 'Banned',
    loading: 'Loading users...',
    empty: 'No matching users found.',
    colUser: 'User',
    colStatus: 'Status',
    colSub: 'Subscription',
    colJoined: 'Joined',
    colControls: 'Controls',
    allowedBadge: 'Allowed',
    bannedBadge: 'Banned',
    sessionPrefix: 'Session v',
    noSub: 'No subscription',
    cancelsAtEnd: 'cancels at end',
    month: 'month',
    year: 'year',
    allow: 'Allow',
    ban: 'Ban',
    kickOut: 'Kick Out',
    kickShort: 'Kick',
    delete: 'Delete',
    confirmDelete: (email: string) =>
      `Permanently delete ${email} and all their subscription records?`,
    msgBanned: (email: string) =>
      `Banned ${email} and revoked active sessions.`,
    msgKicked: (email: string) =>
      `Kicked out ${email} (all active sessions revoked).`,
    msgAllowed: (email: string) => `Allowed ${email} to sign in again.`,
    msgDeleted: (email: string) => `Deleted user ${email}.`,
    errLoad: 'Failed to load users',
    errNetLoad: 'Network error loading users',
    errAction: 'Action failed',
    errNetUpdate: 'Network error updating user',
    errDelete: 'Delete failed',
    errNetDelete: 'Network error deleting user',
  },
  ar: {
    title: 'إدارة المستخدمين',
    subtitle:
      'حظر المستخدمين، طرد الجلسات النشطة، السماح بالدخول، أو الحذف النهائي.',
    refresh: 'تحديث',
    switchLang: 'English',
    totalUsers: 'إجمالي المستخدمين',
    allowedActive: 'مسموح / نشط',
    banned: 'محظور',
    activeSubs: 'الاشتراكات النشطة',
    searchPlaceholder: 'ابحث بالاسم أو البريد الإلكتروني أو الشركة...',
    all: 'الكل',
    active: 'نشط',
    bannedFilter: 'محظور',
    loading: 'جاري تحميل المستخدمين...',
    empty: 'لا يوجد مستخدمون مطابقون للبحث.',
    colUser: 'المستخدم',
    colStatus: 'الحالة',
    colSub: 'الاشتراك',
    colJoined: 'تاريخ التسجيل',
    colControls: 'التحكم',
    allowedBadge: 'مسموح',
    bannedBadge: 'محظور',
    sessionPrefix: 'جلسة v',
    noSub: 'بدون اشتراك',
    cancelsAtEnd: 'ينتهي بنهاية الفترة',
    month: 'شهري',
    year: 'سنوي',
    allow: 'سماح',
    ban: 'حظر',
    kickOut: 'طرد الجلسات',
    kickShort: 'طرد',
    delete: 'حذف',
    confirmDelete: (email: string) =>
      `هل تريد حذف ${email} وجميع سجلات اشتراكه نهائياً؟`,
    msgBanned: (email: string) =>
      `تم حظر ${email} وإلغاء جميع جلساته النشطة فوراً.`,
    msgKicked: (email: string) =>
      `تم طرد ${email} وإنهاء جميع جلساته المفتوحة.`,
    msgAllowed: (email: string) => `تم السماح لـ ${email} بالدخول مجدداً.`,
    msgDeleted: (email: string) => `تم حذف المستخدم ${email}.`,
    errLoad: 'تعذر تحميل المستخدمين',
    errNetLoad: 'خطأ في الاتصال أثناء تحميل المستخدمين',
    errAction: 'تعذر تنفيذ الإجراء',
    errNetUpdate: 'خطأ في الاتصال أثناء تحديث المستخدم',
    errDelete: 'تعذر حذف المستخدم',
    errNetDelete: 'خطأ في الاتصال أثناء الحذف',
  },
} as const;

export function AdminUsers() {
  const [lang, setLang] = useState<Locale>('ar');
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'banned'>('all');
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const t = TEXT[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('po_admin_lang');
      if (saved === 'ar' || saved === 'en') {
        setLang(saved);
      }
    } catch {
      // ignore storage access issues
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

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || t.errLoad });
        return;
      }
      setUsers(data.users ?? []);
    } catch {
      setFeedback({ type: 'err', text: t.errNetLoad });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAction = async (
    user: AdminUserRow,
    action: 'ban' | 'kick' | 'allow'
  ) => {
    setFeedback(null);
    setBusyId(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || t.errAction });
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id
            ? {
                ...u,
                status: data.user.status,
                session_version: data.user.session_version,
              }
            : u
        )
      );

      const actionLabel =
        action === 'ban'
          ? t.msgBanned(user.email)
          : action === 'kick'
            ? t.msgKicked(user.email)
            : t.msgAllowed(user.email);
      setFeedback({ type: 'ok', text: actionLabel });
    } catch {
      setFeedback({ type: 'err', text: t.errNetUpdate });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (user: AdminUserRow) => {
    if (!window.confirm(t.confirmDelete(user.email))) {
      return;
    }

    setFeedback(null);
    setBusyId(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || t.errDelete });
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setFeedback({ type: 'ok', text: t.msgDeleted(user.email) });
    } catch {
      setFeedback({ type: 'err', text: t.errNetDelete });
    } finally {
      setBusyId(null);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (filter !== 'all' && u.status !== filter) return false;
      if (!q) return true;
      return (
        u.email.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.company.toLowerCase().includes(q)
      );
    });
  }, [users, query, filter]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === 'active').length;
    const banned = users.filter((u) => u.status === 'banned').length;
    const subscribed = users.filter(
      (u) => u.subscription_status === 'active'
    ).length;
    return { total, active, banned, subscribed };
  }, [users]);

  const filterLabels: Record<'all' | 'active' | 'banned', string> = {
    all: t.all,
    active: t.active,
    banned: t.bannedFilter,
  };

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2.5">
            <Users className="size-7 text-sky-700" />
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
            onClick={loadUsers}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">{t.totalUsers}</p>
          <p className="mt-1 text-2xl font-black text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs">
          <p className="text-xs font-semibold text-emerald-700">{t.allowedActive}</p>
          <p className="mt-1 text-2xl font-black text-emerald-900">{stats.active}</p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-xs">
          <p className="text-xs font-semibold text-rose-700">{t.banned}</p>
          <p className="mt-1 text-2xl font-black text-rose-900">{stats.banned}</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 shadow-xs">
          <p className="text-xs font-semibold text-sky-700">{t.activeSubs}</p>
          <p className="mt-1 text-2xl font-black text-sky-900">{stats.subscribed}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
          {(['all', 'active', 'banned'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                filter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {filterLabels[tab]}
            </button>
          ))}
        </div>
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
          <span>{t.loading}</span>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          {t.empty}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 text-start">{t.colUser}</th>
                  <th className="px-5 py-3.5 text-start">{t.colStatus}</th>
                  <th className="px-5 py-3.5 text-start">{t.colSub}</th>
                  <th className="px-5 py-3.5 text-start">{t.colJoined}</th>
                  <th className="px-5 py-3.5 text-end">{t.colControls}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const isBusy = busyId === user.id;
                  return (
                    <tr key={user.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900">
                          {user.name || '—'}
                        </div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                        {user.company && (
                          <div className="text-[11px] text-slate-400">
                            {user.company}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            user.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {user.status === 'active'
                            ? t.allowedBadge
                            : t.bannedBadge}
                        </span>
                        <div className="text-[11px] text-slate-400 mt-1">
                          {t.sessionPrefix}
                          {user.session_version}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        {user.subscription_plan ? (
                          <div>
                            <span className="font-bold uppercase text-slate-800">
                              {user.subscription_plan}
                            </span>{' '}
                            <span className="text-slate-500">
                              (
                              {user.subscription_interval === 'year'
                                ? t.year
                                : t.month}
                              )
                            </span>
                            <div className="text-slate-500 mt-0.5">
                              {user.subscription_status}
                              {user.cancel_at_period_end
                                ? ` • ${t.cancelsAtEnd}`
                                : ''}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">{t.noSub}</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {new Date(user.created_at).toLocaleDateString(
                          isRtl ? 'ar-EG' : 'en-US'
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {user.status === 'banned' ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAction(user, 'allow')}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <ShieldCheck className="size-3.5" />
                              <span>{t.allow}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAction(user, 'ban')}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                            >
                              <ShieldBan className="size-3.5" />
                              <span>{t.ban}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleAction(user, 'kick')}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                          >
                            <LogOut className="size-3.5" />
                            <span>{t.kickOut}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(user)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                            <span>{t.delete}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile App-Style Cards */}
          <div className="grid gap-3 lg:hidden">
            {filteredUsers.map((user) => {
              const isBusy = busyId === user.id;
              return (
                <div
                  key={user.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">
                        {user.name || '—'}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        user.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {user.status === 'active'
                        ? t.allowedBadge
                        : t.bannedBadge}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-t border-slate-100 pt-2.5">
                    <span>
                      {user.subscription_plan
                        ? `${user.subscription_plan.toUpperCase()} (${user.subscription_status})`
                        : t.noSub}
                    </span>
                    <span>v{user.session_version}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {user.status === 'banned' ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAction(user, 'allow')}
                        className="flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-800 active:scale-[0.98]"
                      >
                        <ShieldCheck className="size-3.5" />
                        <span>{t.allow}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAction(user, 'ban')}
                        className="flex items-center justify-center gap-1 rounded-xl border border-amber-200 bg-amber-50 py-2.5 text-xs font-bold text-amber-900 active:scale-[0.98]"
                      >
                        <ShieldBan className="size-3.5" />
                        <span>{t.ban}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction(user, 'kick')}
                      className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 active:scale-[0.98]"
                    >
                      <LogOut className="size-3.5" />
                      <span>{t.kickShort}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(user)}
                      className="flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-700 active:scale-[0.98]"
                    >
                      <Trash2 className="size-3.5" />
                      <span>{t.delete}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
