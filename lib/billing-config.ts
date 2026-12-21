export type BillingInterval = 'month' | 'year';

export interface SubscriptionPlan {
  id: 'starter' | 'pro' | 'plant';
  name_en: string;
  name_ar: string;
  tagline_en: string;
  tagline_ar: string;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  paddleMonthlyPriceId?: string;
  paddleAnnualPriceId?: string;
  isPopular?: boolean;
  features_en: string[];
  features_ar: string[];
}

export const BILLING_LEGAL_INFO = {
  brandName: 'PolymerOps Hub',
  legalOperator:
    process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME || 'PolymerOps Hub',
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@polymerops.com',
  refundWindowDays: 14,
  effectiveDate: '2026-12-19',
} as const;

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter',
    name_en: 'Starter Suite',
    name_ar: 'الباقة الأساسية',
    tagline_en: 'Essential engineering calculators for individual engineers',
    tagline_ar: 'حاسبات هندسية أساسية للمهندسين والمختصين الأفراد',
    monthlyPriceUsd: 29,
    annualPriceUsd: 290,
    paddleMonthlyPriceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER_MONTH,
    paddleAnnualPriceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER_YEAR,
    features_en: [
      'Access to Blown Film Pro & PVC Pipe Calculations',
      'Pipe Production Analytics & basic export reports',
      '1 active user seat with cloud workspace sync',
      'Standard email support & software updates',
    ],
    features_ar: [
      'الوصول إلى حاسبة أفلام البثق والنفخ وحاسبة مواسير PVC',
      'تحليلات إنتاج المواسير وتقارير التصدير الأساسية',
      'مستخدم واحد نشط مع مزامنة سحابية',
      'دعم فني عبر البريد وتحديثات دورية للبرامج',
    ],
  },
  {
    id: 'pro',
    name_en: 'Pro Operations',
    name_ar: 'باقة التشغيل الاحترافية',
    tagline_en: 'Full 11-app industrial software hub for active manufacturing teams',
    tagline_ar: 'الوصول الكامل لمنظومة البرامج الـ 11 لفرق الإنتاج والمصانع',
    monthlyPriceUsd: 79,
    annualPriceUsd: 790,
    paddleMonthlyPriceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_PRO_MONTH,
    paddleAnnualPriceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_PRO_YEAR,
    isPopular: true,
    features_en: [
      'Full access to all 11 PolymerOps web applications',
      'Compounding Control, EquiLedger & Machine Management',
      'Manpower Planner (PWP) & Project Control Center (PPC)',
      'Up to 5 team seats & priority technical support',
    ],
    features_ar: [
      'وصول كامل لجميع تطبيقات PolymerOps الـ 11',
      'التحكم بالمركبات (CP) وEquiLedger وإدارة الماكينات',
      'تخطيط القوى العاملة (PWP) ومركز التحكم بالمشاريع (PPC)',
      'حتى 5 مستخدمين مع أولوية في الدعم الفني',
    ],
  },
  {
    id: 'plant',
    name_en: 'Plant Enterprise',
    name_ar: 'باقة المصانع المتكاملة',
    tagline_en: 'Multi-line industrial deployment with dedicated onboarding',
    tagline_ar: 'تشغيل متعدد الخطوط مع تهيئة مخصصة للمصنع',
    monthlyPriceUsd: 199,
    annualPriceUsd: 1990,
    paddleMonthlyPriceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_PLANT_MONTH,
    paddleAnnualPriceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_PLANT_YEAR,
    features_en: [
      'Everything in Pro Operations for up to 20 team seats',
      'Smart Pass Vault team access & enterprise controls',
      'Dedicated onboarding & custom formulation templates',
      'Priority SLA response & quarterly system review',
    ],
    features_ar: [
      'كل مميزات باقة التشغيل الاحترافية حتى 20 مستخدماً',
      'صلاحيات فريق كاملة لـ Pass Vault وإدارة المؤسسة',
      'تهيئة مخصصة وقوالب خلطات وتشغيل حسب المصنع',
      'استجابة سريعة حسب SLA ومراجعة ربع سنوية للنظام',
    ],
  },
];
