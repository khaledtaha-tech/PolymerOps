'use client';

import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Locale } from '@/lib/i18n';

export function MaterialRequest({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const search = useSearchParams();
  const [intent, setIntent] = useState(search.get('intent') === 'quote' ? 'quote' : 'technical');
  const [subject, setSubject] = useState((search.get('subject') || '').slice(0, 200));
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('kg');
  const [application, setApplication] = useState('');
  const [details, setDetails] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (file && (file.size > 2 * 1024 * 1024 || file.type !== 'application/pdf')) {
      setError(ar ? 'يرجى اختيار ملف PDF لا يزيد عن 2 ميجابايت.' : 'Choose a PDF no larger than 2 MB.');
      return;
    }
    if (details.trim().length < 10 || name.trim().length < 2 || !subject.trim()) {
      setError(ar ? 'يرجى استكمال البيانات المطلوبة وكتابة تفاصيل من 10 أحرف على الأقل.' : 'Complete the required fields and enter at least 10 characters of details.'); return;
    }
    if (status === 'sending') return;
    setError('');
    setStatus('sending');
    const lines = [
      `${ar ? 'نوع الطلب' : 'Request'}: ${intent === 'quote' ? (ar ? 'عرض سعر خامة' : 'Material quotation') : (ar ? 'استشارة فنية للخامات' : 'Materials technical consultation')}`,
      `${ar ? 'الخامة / الدرجة' : 'Material / grade'}: ${subject.trim()}`,
      intent === 'quote' && quantity.trim() ? `${ar ? 'الكمية' : 'Quantity'}: ${quantity.trim()} ${unit}` : '',
      application.trim() ? `${ar ? 'المنتج / التطبيق' : 'Product / application'}: ${application.trim()}` : '',
      `${ar ? 'التفاصيل' : 'Details'}: ${details.trim()}`,
    ].filter(Boolean).join('\n');
    const data = new FormData();
    const values = { type: 'material', locale, subject: subject.trim(), challenge: lines, name, email, company, phone, location, line_type: '', deliverables: '', experience: '', consent: String(consent) };
    Object.entries(values).forEach(([key, value]) => data.append(key, value));
    if (file) data.append('attachment', file);
    try {
      const response = await fetch('/api/requests', { method: 'POST', body: data });
      if (!response.ok) { setError(response.status === 429 ? (ar ? 'وصلت إلى الحد المسموح للطلبات. حاول لاحقًا.' : 'Too many requests. Please try again later.') : (ar ? 'تعذر إرسال الطلب. راجع البيانات وحاول مجددًا.' : 'Unable to send the request. Check the details and try again.')); setStatus('error'); return; }
      const result = await response.json();
      setReference(String(result.id || ''));
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  const field = 'field mt-2';
  if (status === 'success') return <div role="status" className="card max-w-3xl p-8 text-lg font-bold text-sky-800">{ar ? 'وصل طلبك بنجاح. سنراجع التفاصيل ونتواصل معك.' : 'Your request was received. We will review the details and contact you.'}{reference && <p className="mt-3 text-base">{ar ? 'رقم الطلب:' : 'Request number:'} #{reference}</p>}</div>;
  return <form onSubmit={submit} className="card max-w-3xl space-y-7 p-6 md:p-10">
    <div><h2 className="text-2xl font-bold text-slate-900">{ar ? 'طلب خامات أو استشارة فنية' : 'Material quotation or technical consultation'}</h2><p className="mt-2 text-sm leading-relaxed text-slate-600">{ar ? 'اختر نوع الطلب وأضف المعلومات المتاحة لديك.' : 'Choose the request type and share the information available to you.'}</p></div>
    <fieldset><legend className="text-sm font-semibold text-slate-700">{ar ? 'نوع الطلب' : 'Request type'}</legend><div className="mt-3 flex flex-wrap gap-4">{(['quote', 'technical'] as const).map(value => <label key={value} className="flex items-center gap-2 text-sm"><input type="radio" name="intent" checked={intent === value} onChange={() => setIntent(value)} />{value === 'quote' ? (ar ? 'طلب عرض سعر' : 'Request a quotation') : (ar ? 'استشارة فنية' : 'Technical consultation')}</label>)}</div></fieldset>
    <div className="grid gap-5 md:grid-cols-2">
      <label className="text-sm font-semibold text-slate-700">{ar ? 'الخامة أو الدرجة المطلوبة *' : 'Material or grade *'}<input className={field} required maxLength={200} value={subject} onChange={e => setSubject(e.target.value)} /></label>
      <label className="text-sm font-semibold text-slate-700">{ar ? 'المنتج أو التطبيق' : 'Product or application'}<input className={field} maxLength={250} value={application} onChange={e => setApplication(e.target.value)} /></label>
      {intent === 'quote' && <><label className="text-sm font-semibold text-slate-700">{ar ? 'الكمية المطلوبة *' : 'Required quantity *'}<input className={field} type="number" min="0.001" step="any" required value={quantity} onChange={e => setQuantity(e.target.value)} /></label><label className="text-sm font-semibold text-slate-700">{ar ? 'الوحدة' : 'Unit'}<select className={field} value={unit} onChange={e => setUnit(e.target.value)}><option value="kg">kg</option><option value="tonne">{ar ? 'طن متري' : 'Metric tonnes'}</option></select></label></>}
      <label className="text-sm font-semibold text-slate-700 md:col-span-2">{ar ? 'المواصفات أو تفاصيل الطلب *' : 'Specifications or request details *'}<textarea className={`${field} min-h-28`} required minLength={10} maxLength={1800} value={details} onChange={e => setDetails(e.target.value)} /></label>
      <label className="text-sm font-semibold text-slate-700">{ar ? 'الاسم *' : 'Name *'}<input className={field} required minLength={2} maxLength={120} value={name} onChange={e => setName(e.target.value)} /></label>
      <label className="text-sm font-semibold text-slate-700">{ar ? 'البريد الإلكتروني *' : 'Email *'}<input className={field} required type="email" maxLength={200} value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label className="text-sm font-semibold text-slate-700">{ar ? 'الشركة' : 'Company'}<input className={field} maxLength={160} value={company} onChange={e => setCompany(e.target.value)} /></label>
      <label className="text-sm font-semibold text-slate-700">{ar ? 'الهاتف' : 'Phone'}<input className={field} type="tel" maxLength={40} value={phone} onChange={e => setPhone(e.target.value)} /></label>
      <label className="text-sm font-semibold text-slate-700">{ar ? 'المدينة والدولة / وجهة التسليم' : 'City and country / delivery destination'}<input className={field} maxLength={160} value={location} onChange={e => setLocation(e.target.value)} /></label>
      <label className="text-sm font-semibold text-slate-700">{ar ? 'مرفق PDF اختياري (حتى 2 MB)' : 'Optional PDF attachment (up to 2 MB)'}<input className={field} type="file" accept="application/pdf,.pdf" onChange={e => setFile(e.target.files?.[0] || null)} /></label>
    </div>
    <label className="flex items-start gap-3 text-sm text-slate-700"><input type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)} />{ar ? 'أوافق على معالجة بياناتي للرد على هذا الطلب.' : 'I agree to processing my information to respond to this request.'}</label>
    {(error || status === 'error') && <p role="alert" className="text-sm text-red-700">{error || (ar ? 'تعذر إرسال الطلب. حاول مجددًا.' : 'Unable to send the request. Please try again.')}</p>}
    <button className="btn-primary disabled:opacity-50" disabled={status === 'sending'} type="submit">{status === 'sending' ? (ar ? 'جارٍ الإرسال...' : 'Sending...') : (ar ? 'إرسال الطلب' : 'Submit request')}</button>
  </form>;
}
