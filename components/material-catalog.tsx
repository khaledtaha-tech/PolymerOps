'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { Content } from '@/lib/db';
import { localize, type Locale } from '@/lib/i18n';

export function MaterialCatalog({ items, locale }: { items: Content[]; locale: Locale }) {
  const ar = locale === 'ar';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const categories = useMemo(() => [...new Set(items.map(item => localize(item, locale).category.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, locale)), [items, locale]);
  const results = items.filter(item => {
    const localized = localize(item, locale);
    const searchable = [item.title_ar, item.title_en, item.category_ar, item.category_en, item.summary_ar, item.summary_en].join(' ').toLocaleLowerCase();
    return (!category || localized.category.trim() === category) && searchable.includes(query.trim().toLocaleLowerCase());
  });
  return <section id="materials-catalog" className="shell py-16 md:py-24">
    <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">{ar ? 'الكتالوج' : 'MATERIALS CATALOG'}</p><h2 className="section-title mt-3">{ar ? 'الخامات المدرجة' : 'Explore listed materials'}</h2><p className="mt-4 max-w-2xl text-slate-600">{ar ? 'تصفح الخامات المنشورة، وافتح صفحة أي خامة للاطلاع على بياناتها أو طلب عرض سعر.' : 'Browse published materials, view their details and request a quotation.'}</p></div><Link href={`/${locale}/request?type=material&intent=quote`} className="btn-primary">{ar ? 'طلب عرض سعر' : 'Request a quotation'}</Link></div>
    {items.length > 0 ? <>
      <div className="mt-9 grid gap-3 sm:grid-cols-[1fr_240px]"><label className="relative"><span className="sr-only">{ar ? 'البحث عن خامة' : 'Search materials'}</span><Search aria-hidden="true" className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input className="field ps-11" value={query} onChange={e => setQuery(e.target.value)} placeholder={ar ? 'ابحث باسم الخامة أو التصنيف' : 'Search by material or category'} /></label><label><span className="sr-only">{ar ? 'تصنيف الخامة' : 'Material category'}</span><select className="field" value={category} onChange={e => setCategory(e.target.value)}><option value="">{ar ? 'جميع التصنيفات' : 'All categories'}</option>{categories.map(value => <option key={value} value={value}>{value}</option>)}</select></label></div>
      <p role="status" className="mt-4 text-sm text-slate-500">{ar ? `${results.length} نتيجة` : `${results.length} result${results.length === 1 ? '' : 's'}`}</p>
      {results.length ? <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{results.map(item => {const v = localize(item, locale); return <article key={item.id} className="card flex flex-col p-6"><p className="eyebrow">{v.category || (ar ? 'خامات' : 'Materials')}</p><h3 className="mt-4 text-xl font-bold text-slate-900"><Link className="hover:text-sky-700" href={`/${locale}/materials/${item.slug}`}>{v.title}</Link></h3><p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{v.summary}</p><div className="mt-6 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-sm font-bold text-sky-700"><Link href={`/${locale}/materials/${item.slug}`}>{ar ? 'التفاصيل' : 'Details'}</Link><Link href={`/${locale}/request?type=material&intent=quote&subject=${encodeURIComponent(v.title)}`}>{ar ? 'طلب عرض سعر' : 'Request a quote'}</Link></div></article>})}</div> : <p className="mt-6 rounded-xl bg-slate-50 p-6 text-slate-600">{ar ? 'لا توجد نتائج مطابقة. جرّب بحثًا آخر أو أرسل طلبك مباشرة.' : 'No matching results. Try another search or send your request directly.'}</p>}
    </> : <div className="mt-9 rounded-2xl border border-slate-200 bg-slate-50 p-8"><h3 className="font-bold text-slate-900">{ar ? 'لم تُنشر خامات في الكتالوج بعد' : 'No materials have been published yet'}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{ar ? 'يمكنك إرسال متطلباتك الآن، وسنعمل على مراجعتها.' : 'You can still send your requirements for review.'}</p></div>}
  </section>;
}
