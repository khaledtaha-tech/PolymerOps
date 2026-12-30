'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Building2, Loader2 } from 'lucide-react';
import type { CompanyProfile } from '@/lib/customer-profile';
import type { Locale } from '@/lib/i18n';

const empty: CompanyProfile = { name: '', company: '', job_title: '', phone: '', country: '', city: '', sector: '', processes: '', website: '' };
const fields: { key: keyof CompanyProfile; ar: string; en: string; max: number; type?: string }[] = [
  { key: 'name', ar: 'الاسم', en: 'Your name', max: 120 },
  { key: 'company', ar: 'اسم المصنع أو الشركة', en: 'Plant or company name', max: 120 },
  { key: 'job_title', ar: 'المسمى الوظيفي', en: 'Job title', max: 120 },
  { key: 'phone', ar: 'رقم التواصل', en: 'Phone', max: 40, type: 'tel' },
  { key: 'country', ar: 'الدولة', en: 'Country', max: 100 },
  { key: 'city', ar: 'المدينة', en: 'City', max: 100 },
  { key: 'sector', ar: 'مجال النشاط', en: 'Business sector', max: 160 },
  { key: 'website', ar: 'الموقع الإلكتروني', en: 'Website', max: 300, type: 'url' },
  { key: 'processes', ar: 'المنتجات أو عمليات التصنيع', en: 'Products or manufacturing processes', max: 500 },
];

export function CompanyProfileForm({ locale, onSaved }: { locale: Locale; onSaved: (name: string, company: string) => void }) {
  const ar = locale === 'ar';
  const [profile, setProfile] = useState<CompanyProfile>(empty);
  const [state, setState] = useState<'loading' | 'ready' | 'saving' | 'saved' | 'load-error' | 'save-error'>('loading');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/account/profile', { cache: 'no-store', signal: controller.signal })
      .then(async r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { if (!data.profile) throw new Error(); setProfile(data.profile); setState('ready'); })
      .catch(() => { if (!controller.signal.aborted) setState('load-error'); });
    return () => controller.abort();
  }, []);
  async function save(event: FormEvent) {
    event.preventDefault(); setState('saving');
    try {
      const r = await fetch('/api/account/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) });
      if (!r.ok) throw new Error();
      const data = await r.json(); setProfile(data.profile); onSaved(data.profile.name, data.profile.company); setState('saved');
    } catch { setState('save-error'); }
  }
  return <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <div className="flex items-start gap-3"><div className="rounded-xl bg-sky-100 p-2.5 text-sky-700"><Building2 className="size-5" /></div><div><h2 className="text-lg font-bold text-slate-900">{ar ? 'ملف المصنع أو الشركة' : 'Plant or company profile'}</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">{ar ? 'أضف بيانات تساعدنا على فهم نشاطك. جميع الحقول اختيارية عدا الاسم.' : 'Share information that helps us understand your business. All fields are optional except your name.'}</p></div></div>
    {state === 'loading' ? <p className="mt-6 flex items-center gap-2 text-sm text-slate-500"><Loader2 className="size-4 animate-spin" />{ar ? 'جاري تحميل الملف...' : 'Loading profile...'}</p> : state === 'load-error' ? <p role="alert" className="mt-6 text-sm text-red-700">{ar ? 'تعذر تحميل الملف. أعد تحميل الصفحة للمحاولة مجددًا.' : 'Could not load the profile. Reload the page to try again.'}</p> : <form onSubmit={save} className="mt-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">{fields.map(field => <label className={`block text-sm font-semibold text-slate-700 ${field.key === 'processes' ? 'sm:col-span-2' : ''}`} key={field.key}>{ar ? field.ar : field.en}{field.key === 'name' ? ' *' : ''}
        {field.key === 'processes' ? <textarea className="field mt-2 min-h-24" maxLength={field.max} value={profile[field.key]} onChange={e => setProfile({...profile, [field.key]: e.target.value})} placeholder={ar ? 'مثال: مواسير PVC، فيلم نفخ، حقن...' : 'e.g. PVC pipe, blown film, injection molding...'} /> : <input className="field mt-2" type={field.type || 'text'} required={field.key === 'name'} minLength={field.key === 'name' ? 2 : undefined} maxLength={field.max} value={profile[field.key]} onChange={e => setProfile({...profile, [field.key]: e.target.value})} placeholder={field.key === 'website' ? 'https://' : undefined} />}
      </label>)}</div>
      <div className="flex flex-wrap items-center gap-4"><button className="btn-primary disabled:opacity-50" type="submit" disabled={state === 'saving'}>{state === 'saving' ? (ar ? 'جارٍ الحفظ...' : 'Saving...') : (ar ? 'حفظ البيانات' : 'Save profile')}</button>{state === 'saved' && <p role="status" className="text-sm text-emerald-700">{ar ? 'تم حفظ البيانات.' : 'Profile saved.'}</p>}{state === 'save-error' && <p role="alert" className="text-sm text-red-700">{ar ? 'تعذر حفظ البيانات. حاول مرة أخرى.' : 'Could not save the profile. Please try again.'}</p>}</div>
    </form>}
  </section>;
}
