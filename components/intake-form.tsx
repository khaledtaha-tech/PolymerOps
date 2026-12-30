'use client';
import { MaterialRequest } from '@/components/material-request';
import { useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { copy, type Locale } from '@/lib/i18n';

type RequestType = 'consulting' | 'quote' | 'demo' | 'material' | 'factory-talent' | 'candidate' | 'contact';
const labels: Record<RequestType, [string, string]> = { consulting: ['استشارة هندسية', 'Engineering consultation'], quote: ['طلب عرض سعر', 'Quotation'], demo: ['تجربة برنامج', 'Software demo'], material: ['طلب خامات', 'Materials'], 'factory-talent': ['البحث عن كفاءات', 'Factory talent'], candidate: ['التقدم كمتخصص', 'Candidate'], contact: ['تواصل عام', 'General contact'] };
const lines: [string, string][] = [['Pipe Extrusion', 'بثق المواسير'], ['Injection', 'الحقن'], ['Compounding', 'الخلط والتحبيب'], ['Blown Film', 'فيلم النفخ'], ['Other', 'أخرى']];
export function IntakeForm({ locale }: { locale: Locale }) { const search = useSearchParams(); return search.get('type') === 'material' ? <MaterialRequest locale={locale} /> : <GeneralRequest locale={locale} />; }
function GeneralRequest({ locale }: { locale: Locale }) {
  const t = copy[locale], ar = locale === 'ar', router = useRouter(), search = useSearchParams();
  const initial = search.get('type') as RequestType;
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const [form, setForm] = useState({ type: Object.hasOwn(labels, initial) ? initial : 'consulting' as RequestType, subject: (search.get('subject') || '').slice(0, 200), name: '', email: '', phone: '', company: '', line_type: '', challenge: '', deliverables: '', location: '', experience: '', consent: false });
  const [file, setFile] = useState<File | null>(null);
  function change(key: keyof typeof form, value: string | boolean) { setForm(prev => ({ ...prev, [key]: value })); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    if (step === 1) {
      if (form.challenge.trim().length < 10) { setError(ar ? 'يرجى كتابة 10 أحرف على الأقل في تفاصيل الطلب.' : 'Please enter at least 10 characters in the request details.'); return; }
      if (file && (file.size > 2 * 1024 * 1024 || file.type !== 'application/pdf')) { setError(ar ? 'يرجى اختيار ملف PDF لا يزيد عن 2 ميجابايت.' : 'Choose a PDF no larger than 2 MB.'); return; }
    }
    if (step < 2) { setStep(step + 1); return; }
    if (form.name.trim().length < 2) { setError(ar ? 'يرجى إدخال اسم يتكون من حرفين على الأقل.' : 'Please enter a name of at least two characters.'); return; }
    if (status === 'sending') return;
    setStatus('sending');
    const data = new FormData();
    Object.entries({ ...form, name: form.name.trim(), email: form.email.trim(), challenge: form.challenge.trim(), locale }).forEach(([key, value]) => data.append(key, String(value)));
    if (file) data.append('attachment', file);
    try {
      const response = await fetch('/api/requests', { method: 'POST', body: data });
      if (!response.ok) { setError(response.status === 429 ? (ar ? 'وصلت إلى الحد المسموح للطلبات. حاول لاحقًا.' : 'Too many requests. Please try again later.') : (ar ? 'تعذر إرسال الطلب. راجع البيانات وحاول مجددًا.' : 'Unable to send the request. Check the details and try again.')); setStatus('error'); return; }
      const result = await response.json(); setReference(String(result.id || '')); setStatus('success');
    } catch { setError(ar ? 'تعذر الاتصال. حاول مجددًا.' : 'Connection failed. Please try again.'); setStatus('error'); }
  }
  const label = (text: string, field: React.ReactNode) => <label className="block text-sm font-semibold text-slate-700">{text}<div className="mt-2">{field}</div></label>;
  if (status === 'success') return <div role="status" className="card max-w-3xl p-10 text-xl font-bold text-sky-800">✓ {t.success}{reference && <p className="mt-3 text-base">{ar ? 'رقم الطلب:' : 'Request number:'} #{reference}</p>}</div>;
  return <form onSubmit={submit} className="card max-w-3xl p-6 md:p-10">
    <p className="mb-3 text-sm font-semibold text-slate-600">{ar ? `الخطوة ${step + 1} من 3` : `Step ${step + 1} of 3`}</p><div aria-hidden="true" className="mb-8 flex gap-2">{[0,1,2].map(n => <span key={n} className={`h-1.5 flex-1 rounded ${n <= step ? 'bg-sky-700' : 'bg-slate-200'}`} />)}</div>
    {form.subject && <p className="mb-6 rounded-lg bg-sky-50 p-3 text-sm text-sky-900">{ar ? 'بخصوص:' : 'Regarding:'} {form.subject}</p>}
    <div className="grid gap-6 md:grid-cols-2">
      {step === 0 && <>{label(t.type, <select className="field" value={form.type} onChange={e => e.target.value === 'material' ? router.push(`/${locale}/request?type=material`) : change('type', e.target.value)}>{Object.entries(labels).map(([value, names]) => <option key={value} value={value}>{names[ar ? 0 : 1]}</option>)}</select>)}{label(t.line, <select className="field" value={form.line_type} onChange={e => change('line_type', e.target.value)}><option value="">—</option>{lines.map(([en, arabic]) => <option key={en} value={en}>{ar ? arabic : en}</option>)}</select>)}{label(t.company, <input className="field" value={form.company} maxLength={160} onChange={e => change('company', e.target.value)} />)}{label(t.location, <input className="field" value={form.location} maxLength={160} onChange={e => change('location', e.target.value)} />)}</>}
      {step === 1 && <>{label(t.challenge, <textarea className="field min-h-32" required minLength={10} value={form.challenge} maxLength={3000} onChange={e => change('challenge', e.target.value)} />)}{label(t.expected, <textarea className="field min-h-32" value={form.deliverables} maxLength={2000} onChange={e => change('deliverables', e.target.value)} />)}{label(t.experience, <input className="field" value={form.experience} maxLength={300} onChange={e => change('experience', e.target.value)} />)}{label(ar ? 'مرفق PDF اختياري، حتى 2 MB' : 'Optional PDF attachment, up to 2 MB', <input className="field" type="file" accept="application/pdf,.pdf" onChange={e => setFile(e.target.files?.[0] || null)} />)}</>}
      {step === 2 && <>{label(t.name, <input className="field" required minLength={2} value={form.name} maxLength={120} onChange={e => change('name', e.target.value)} />)}{label(t.email, <input className="field" required type="email" value={form.email} maxLength={200} onChange={e => change('email', e.target.value)} />)}{label(t.phone, <input className="field" type="tel" value={form.phone} maxLength={40} onChange={e => change('phone', e.target.value)} />)}<label className="flex items-start gap-3 text-sm md:col-span-2"><input type="checkbox" required checked={form.consent} onChange={e => change('consent', e.target.checked)} /><span>{t.consent}</span></label></>}
    </div>
    {error && <p role="alert" className="mt-5 text-red-700">{error}</p>}<div className="mt-9 flex gap-3">{step > 0 && <button disabled={status === 'sending'} type="button" className="btn-outline" onClick={() => { setStep(step - 1); setError(''); }}>{t.back}</button>}<button disabled={status === 'sending'} className="btn-primary disabled:opacity-50" type="submit">{status === 'sending' ? (ar ? 'جارٍ الإرسال...' : 'Sending...') : step === 2 ? t.send : t.next}</button></div>
  </form>;
}
