'use client';
import { useEffect, useMemo, useState } from 'react';

type RequestRow = { id: string | number; type: string; name: string; email: string; phone: string; company: string; line_type: string; subject: string; challenge: string; deliverables: string; location: string; experience: string; status: string; has_file: boolean; created_at: string };
type Result = { requests: RequestRow[]; total: number; page: number; pageSize: number };
const statusLabels: Record<string, [string, string]> = { new: ['جديد', 'New'], reviewing: ['قيد المراجعة', 'Reviewing'], closed: ['مغلق', 'Closed'] };
const typeLabels: Record<string, [string, string]> = { consulting: ['استشارة', 'Consulting'], quote: ['عرض سعر', 'Quotation'], demo: ['تجربة برنامج', 'Demo'], material: ['خامات', 'Materials'], 'factory-talent': ['طلب كفاءات', 'Factory talent'], candidate: ['متقدم', 'Candidate'], contact: ['تواصل', 'Contact'] };

export function AdminRequests() {
  const [arabic, setArabic] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState('');
  const text = (ar: string, en: string) => arabic ? ar : en;
  const pages = useMemo(() => result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1, [result]);
  useEffect(() => { const timer = setTimeout(() => { setPage(1); setQuery(search); }, 300); return () => clearTimeout(timer); }, [search]);
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page) });
    if (query) params.set('q', query);
    if (status) params.set('status', status);
    if (type) params.set('type', type);
    setLoading(true); setError('');
    fetch(`/api/admin/requests?${params}`, { cache: 'no-store', signal: controller.signal })
      .then(async response => { if (!response.ok) throw new Error('load'); return response.json() as Promise<Result>; })
      .then(data => { setResult(data); setLoading(false); })
      .catch(() => { if (!controller.signal.aborted) { setResult(null); setError('load'); setLoading(false); } });
    return () => controller.abort();
  }, [query, status, type, page, revision]);
  async function changeStatus(row: RequestRow, value: string) {
    setUpdating(String(row.id)); setUpdateError('');
    try {
      const response = await fetch('/api/admin/requests', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: Number(row.id), status: value }) });
      if (!response.ok) throw new Error('update');
      setRevision(v => v + 1);
    } catch { setUpdateError('update'); }
    finally { setUpdating(null); }
  }
  return <div dir={arabic ? 'rtl' : 'ltr'}>
    <div className="flex flex-wrap justify-between gap-4"><div><h1 className="section-title">{text('إدارة الطلبات', 'Request management')}</h1><p className="mt-3 text-slate-600">{text('تابع الاستشارات وعروض الأسعار والطلبات الواردة في مكان واحد.', 'Review consultations, quotations and other incoming requests in one place.')}</p></div><button type="button" className="btn-outline self-start" onClick={() => setArabic(!arabic)}>{arabic ? 'English' : 'العربية'}</button></div>
    <div className="mt-8 grid gap-3 md:grid-cols-[2fr_1fr_1fr]"><label><span className="mb-1 block text-sm font-semibold">{text('بحث', 'Search')}</span><input className="field" value={search} maxLength={120} onChange={e => setSearch(e.target.value)} placeholder={text('رقم الطلب، الاسم، الشركة أو البريد', 'Request number, name, company or email')} /></label><label><span className="mb-1 block text-sm font-semibold">{text('الحالة', 'Status')}</span><select className="field" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">{text('كل الحالات', 'All statuses')}</option>{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label[arabic ? 0 : 1]}</option>)}</select></label><label><span className="mb-1 block text-sm font-semibold">{text('نوع الطلب', 'Request type')}</span><select className="field" value={type} onChange={e => { setType(e.target.value); setPage(1); }}><option value="">{text('كل الأنواع', 'All types')}</option>{Object.entries(typeLabels).map(([key, label]) => <option key={key} value={key}>{label[arabic ? 0 : 1]}</option>)}</select></label></div>
    {error && <p role="alert" className="mt-6 text-red-700">{text('تعذر تحميل الطلبات. أعد المحاولة.', 'Could not load requests. Try again.')} <button className="underline" onClick={() => setRevision(v => v + 1)}>{text('إعادة المحاولة', 'Retry')}</button></p>}
    {updateError && <p role="alert" className="mt-6 text-red-700">{text('تعذر تحديث الحالة. حاول مرة أخرى.', 'Could not update the status. Please retry.')}</p>}
    {loading ? <p role="status" className="mt-6 text-slate-600">{text('جارٍ تحميل الطلبات...', 'Loading requests...')}</p> : result && <>
      <p role="status" className="my-6 text-sm text-slate-600">{text(`${result.total} طلب`, `${result.total} requests`)}</p>
      <div className="space-y-4">{result.requests.map(row => <article className="card p-5 sm:p-6" key={row.id}>
        <div className="flex flex-wrap justify-between gap-4"><div><p className="eyebrow">#{row.id} · {typeLabels[row.type]?.[arabic ? 0 : 1] || row.type} · {new Date(row.created_at).toLocaleString(arabic ? 'ar-SA' : 'en-GB')}</p><h2 className="mt-3 text-lg font-bold">{row.name}{row.company ? ` — ${row.company}` : ''}</h2>{row.subject && <p className="mt-2 text-sm font-semibold text-slate-700">{text('الموضوع:', 'Subject:')} {row.subject}</p>}</div><label className="text-sm font-semibold">{text('الحالة', 'Status')}<select aria-label={`${text('حالة الطلب', 'Status for request')} ${row.id}`} className="field mt-2 min-w-40" disabled={updating !== null} value={row.status} onChange={e => changeStatus(row, e.target.value)}>{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label[arabic ? 0 : 1]}</option>)}</select></label></div>
        <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{row.challenge}</p>
        {row.deliverables && <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600"><strong>{text('المطلوب:', 'Deliverables:')}</strong> {row.deliverables}</p>}
        {row.experience && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600"><strong>{text('التخصص والخبرة:', 'Experience:')}</strong> {row.experience}</p>}
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600"><a className="break-all font-bold text-sky-700" href={`mailto:${encodeURIComponent(row.email)}`}>{row.email}</a>{row.phone && <span dir="auto">{row.phone}</span>}{row.line_type && <span>{row.line_type}</span>}{row.location && <span>{row.location}</span>}{row.has_file && <a className="font-bold text-sky-700" href={`/api/admin/requests/${row.id}/file`}>{text('تحميل المرفق', 'Download attachment')}</a>}</div>
      </article>)}</div>
      {!result.requests.length && <p className="rounded-xl bg-slate-50 p-8 text-center text-slate-600">{text('لا توجد طلبات مطابقة.', 'No matching requests.')}</p>}
      <div className="mt-6 flex items-center justify-between gap-3"><button className="btn-outline disabled:opacity-40" disabled={page <= 1} onClick={() => setPage(v => v - 1)}>{text('السابق', 'Previous')}</button><span className="text-sm text-slate-600">{text(`صفحة ${page} من ${pages}`, `Page ${page} of ${pages}`)}</span><button className="btn-outline disabled:opacity-40" disabled={page >= pages} onClick={() => setPage(v => v + 1)}>{text('التالي', 'Next')}</button></div>
    </>}
  </div>;
}
