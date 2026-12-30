import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowDown, ArrowUpRight, Beaker, ClipboardList, FlaskConical, Layers3, Recycle, ShieldCheck } from 'lucide-react';
import { MaterialCatalog } from '@/components/material-catalog';
import { getContent } from '@/lib/db';
import { isLocale } from '@/lib/i18n';

const groups = [
  { icon: Layers3, ar: 'البوليمرات الأساسية', en: 'Base polymers', arText: 'مثل PVC وPE وPP، بحسب التطبيق وطريقة التشغيل.', enText: 'Including PVC, PE and PP, selected for the application and process.' },
  { icon: Beaker, ar: 'الإضافات الوظيفية', en: 'Functional additives', arText: 'مثبتات ومساعدات تشغيل ومحسنات خواص للخلطات.', enText: 'Stabilizers, processing aids and modifiers for formulation design.' },
  { icon: FlaskConical, ar: 'الحشوات والأصباغ', en: 'Fillers & pigments', arText: 'مواد مالئة وألوان وإضافات المظهر لتطبيقات متنوعة.', enText: 'Fillers, colorants and appearance additives for diverse applications.' },
  { icon: Recycle, ar: 'الخامات المعاد تدويرها', en: 'Recycled materials', arText: 'تقييم الاستخدام وفق متطلبات المنتج وجودة الخامة.', enText: 'Assess suitability against product requirements and material quality.' },
];

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ar = locale === 'ar';
  const materials = await getContent('material');
  return <>
    <section className="relative overflow-hidden bg-slate-950 py-20 text-white md:py-28">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(14,165,233,0.18),transparent_42%)]" />
      <div className="shell relative grid gap-12 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-300">{ar ? 'الخامات والخلطات' : 'MATERIALS & FORMULATION'}</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">{ar ? 'الخامة المناسبة تبدأ بفهم التطبيق' : 'Better materials decisions start with the application.'}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">{ar ? 'استكشف عائلات المواد المستخدمة في صناعة البلاستيك، وشاركنا متطلباتك للحصول على مناقشة فنية تناسب منتجك وخط إنتاجك.' : 'Explore the material families used in plastics manufacturing and share your requirements for a technical discussion tailored to your product and process.'}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn-accent font-bold" href={`/${locale}/request?type=material&intent=quote`}>{ar ? 'اطلب عرض سعر' : 'Request a quotation'} <ArrowUpRight className="size-4" /></Link>
            <a className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-5 py-3 text-sm font-bold text-white hover:bg-white/10" href="#material-families">{ar ? 'استكشف الفئات' : 'Explore families'} <ArrowDown className="size-4" /></a>
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-7">
          <p className="text-sm font-bold text-sky-200">{ar ? 'من الخامة إلى القرار' : 'FROM MATERIAL TO DECISION'}</p>
          <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-200">
            {[ar ? 'حدد المنتج والتطبيق النهائي' : 'Define the product and end use', ar ? 'راجع البيانات الفنية ومتطلبات التشغيل' : 'Review technical data and processing requirements', ar ? 'قيّم البدائل بالتجربة والاختبارات المناسبة' : 'Evaluate alternatives through trials and suitable tests'].map((item, i) => <div className="flex gap-3" key={item}><span className="font-mono text-sky-300">0{i + 1}</span><span>{item}</span></div>)}
          </div>
        </div>
      </div>
    </section>
    <section id="material-families" className="shell py-16 md:py-24">
      <p className="eyebrow">{ar ? 'نطاق المواد' : 'MATERIAL FAMILIES'}</p>
      <h2 className="section-title mt-3">{ar ? 'فئات الخامات' : 'Explore material families'}</h2>
      <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">{ar ? 'تعرّف على أبرز عائلات المواد المستخدمة في صناعة البلاستيك وتطبيقاتها.' : 'Explore key material families used throughout plastics manufacturing.'}</p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map(({ icon: Icon, ...group }) => <article key={group.en} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><Icon className="size-7 text-sky-700" aria-hidden="true" /><h3 className="mt-5 text-lg font-bold text-slate-900">{ar ? group.ar : group.en}</h3><p className="mt-3 text-sm leading-relaxed text-slate-600">{ar ? group.arText : group.enText}</p></article>)}
      </div>
    </section>
    <section className="border-y border-slate-200 bg-slate-50 py-14">
      <div className="shell grid gap-8 md:grid-cols-2">
        <div className="flex gap-4"><ClipboardList className="mt-1 size-6 shrink-0 text-sky-700" /><div><h2 className="text-lg font-bold text-slate-900">{ar ? 'ما الذي يساعدنا على فهم طلبك؟' : 'What helps us understand your request?'}</h2><p className="mt-2 text-sm leading-relaxed text-slate-600">{ar ? 'نوع المنتج والخامة أو الدرجة الحالية، والمواصفات المطلوبة، وطريقة التشغيل، والكمية أو التحدي الذي تواجهه.' : 'Your product, current material or grade, required specifications, process, and the quantity or challenge involved.'}</p></div></div>
        <div className="flex gap-4"><ShieldCheck className="mt-1 size-6 shrink-0 text-sky-700" /><div><h2 className="text-lg font-bold text-slate-900">{ar ? 'التقييم قبل الاعتماد' : 'Evaluate before approval'}</h2><p className="mt-2 text-sm leading-relaxed text-slate-600">{ar ? 'تحتاج البدائل إلى مراجعة أوراق البيانات الفنية وإجراء تجربة واختبارات مناسبة للمنتج النهائي.' : 'Alternatives should be assessed using technical data sheets, a production trial and tests appropriate to the finished product.'}</p></div></div>
      </div>
    </section>
    <MaterialCatalog locale={locale} items={materials} />
    <section className="shell py-16 md:py-24" id="technical-guide">
      <p className="eyebrow">{ar ? 'الدليل الفني' : 'TECHNICAL GUIDE'}</p>
      <h2 className="section-title mt-3">{ar ? 'كيف تقيّم الخامة المناسبة؟' : 'How to evaluate a material'}</h2>
      <p className="mt-4 max-w-3xl text-slate-600">{ar ? 'ابدأ بمتطلبات المنتج النهائي، ثم قارن بيانات الخامة على أساس التطبيق الفعلي وظروف التشغيل.' : 'Start with finished-product requirements, then compare material data against the intended application and process.'}</p>
      <div className="mt-9 grid gap-5 md:grid-cols-3">
        {(ar ? [
          ['1. التطبيق والمواصفة', 'حدد نوع المنتج وبيئة الاستخدام والمواصفة المطلوبة والخواص المهمة مثل المقاومة واللون والأبعاد.'],
          ['2. بيانات الخامة والتشغيل', 'راجع ورقة البيانات الفنية والدرجة والمورد، وتحقق من ملاءمتها للمعدات والخلطة وظروف التشغيل.'],
          ['3. التجربة والاعتماد', 'نفّذ تجربة موثقة وقارن النتائج بالمرجع ومتطلبات الجودة قبل اعتماد أي بديل للإنتاج.'],
        ] : [
          ['1. Application and specification', 'Define the product, service conditions, applicable specification and properties such as resistance, color and dimensions.'],
          ['2. Material and process data', 'Review the technical data sheet, grade and supplier, and assess compatibility with the equipment, formulation and process.'],
          ['3. Trial and approval', 'Document a production trial and compare the results with the reference material and quality requirements before approval.'],
        ]).map(([title, description]) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6"><h3 className="font-bold text-slate-900">{title}</h3><p className="mt-3 text-sm leading-relaxed text-slate-600">{description}</p></article>)}
      </div>
    </section>

    <section className="bg-slate-900 py-16 text-white"><div className="shell flex flex-wrap items-center justify-between gap-6"><div className="max-w-2xl"><h2 className="text-2xl font-bold">{ar ? 'تحتاج مساعدة في اختيار أو تقييم خامة؟' : 'Need help selecting or evaluating a material?'}</h2><p className="mt-3 leading-relaxed text-slate-300">{ar ? 'شاركنا التطبيق والخامة الحالية والتحدي الفني، لنراجع طلب الاستشارة.' : 'Share your application, current material and technical challenge for a consultation request.'}</p></div><Link className="btn-accent" href={`/${locale}/request?type=material&intent=technical`}>{ar ? 'اطلب استشارة فنية' : 'Request a consultation'}</Link></div></section>
  </>;
}
