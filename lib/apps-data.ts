export interface PromoVideoItem {
  id: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  videoUrl: string;
  embedUrl?: string;
  duration?: string;
  posterImage?: string;
}

export interface ApplicationItem {
  id: string;
  slug: string;
  name: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  category_en: string;
  category_ar: string;
  url: string;
  iconName: string;
  badge_en: string;
  badge_ar: string;
  features_en: string[];
  features_ar: string[];
  tags: string[];
  image: string;
  isFeatured?: boolean;
  promoVideos?: PromoVideoItem[];
  // Long-form detailed explanation / tutorial video (e.g. ~16 min walkthrough)
  tutorialVideoUrl?: string;
  tutorialEmbedUrl?: string;
  tutorialDuration?: string;
}

export const APPLICATIONS_DATA: ApplicationItem[] = [
  {
    id: 'filmcalc',
    slug: 'blown-film-pro',
    name: 'Blown Film Pro',
    title_en: 'Blown Film Pro Suite',
    title_ar: 'تطبيق هندسة وإنتاج أفلام البثق والنفخ',
    description_en: 'Complete engineering calculation and production optimization suite for blown film extrusion lines: Blow-Up Ratio (BUR), layflat width, frost line height, die gap, and roll weight tracking.',
    description_ar: 'تطبيق هندسي وإنتاجي متكامل لصناعة وإنتاج أفلام البثق (Blown Film) - تحويل طلبات العملاء إلى حسابات مصنع دقيقة، ونسب النفخ BUR، وعرض الرولات وسماكات الأغشية.',
    category_en: 'Extrusion & Production',
    category_ar: 'بثق وإنتاج',
    url: 'https://filmcalc.polymerops.com/',
    iconName: 'Layers',
    badge_en: 'Extrusion Engineering',
    badge_ar: 'هندسة البثق',
    features_en: ['BUR & Layflat Calculations', 'Die Gap & Output Sizing', 'Roll Weight & Density Optimization'],
    features_ar: ['حسابات نسبة النفخ وعرض الرول', 'معايرة فتحة الداي وسرعة الخط', 'تحسين أوزان اللفات وكثافة الفيلم'],
    tags: ['film', 'extrusion', 'bur', 'blown-film'],
    image: '/apps/blown-film.png',
    isFeatured: true
  },
  {
    id: 'pipecalc',
    slug: 'pvc-pipe-calculations',
    name: 'PVC Pipe Calculations',
    title_en: 'PVC Pipe Calculations (PipeCalc)',
    title_ar: 'حاسبة هندسة مواسير البلاستيك (PipeCalc)',
    description_en: 'Precision engineering engine for PVC, CPVC, and HDPE pipes: automated SDR calculation, wall thickness tolerances, weight per meter, extruder output throughput, and cooling bath length sizing.',
    description_ar: 'حاسبة هندسية متخصصة لحسابات مواسير البلاستيك (PVC, CPVC, HDPE): حساب نسب SDR، سماكات الجدار المعتمدة، الوزن بالمتر الطولي، وسرعة خطوط السحب وأحواض التبريد.',
    category_en: 'Calculators & Formulas',
    category_ar: 'حاسبات ومعادلات',
    url: 'https://pipecalc.polymerops.com/',
    iconName: 'Calculator',
    badge_en: 'Pipe Engineering',
    badge_ar: 'هندسة المواسير',
    features_en: ['SDR & Nominal Thickness', 'Weight / Meter & Raw Material Cost', 'Extruder Output & Haul-off Speed'],
    features_ar: ['نسب SDR وسماكات المواسير', 'الوزن بالمتر وتكلفة الخامة', 'إنتاجية الخط وسرعة السحب'],
    tags: ['pvc', 'pipe', 'calc', 'extrusion'],
    image: '/apps/pipe-calc.png',
    isFeatured: true
  },
  {
    id: 'pipe1',
    slug: 'pvc-pipe-production',
    name: 'PVC Pipe Production',
    title_en: 'PVC Pipe Production & Analytics Suite',
    title_ar: 'منظومة إنتاج وتحليل مواسير البلاستيك',
    description_en: 'End-to-end manufacturing execution and analytics system for pipe extrusion plants: shift performance logging, real-time scrap tracking, weight deviation alerts, and line OEE efficiency.',
    description_ar: 'منظومة تشغيل وتحليلات صناعية متقدمة لخطوط بثق المواسير: تسجيل وتتبع ورديات العمل، مراقبة الهالك والفاقد اللحظي، تنبيهات انحراف الأوزان، ومعدلات الكفاءة OEE.',
    category_en: 'Extrusion & Production',
    category_ar: 'بثق وإنتاج',
    url: 'https://pipe1.polymerops.com/',
    iconName: 'Activity',
    badge_en: 'Live Plant Analytics',
    badge_ar: 'تحليلات تشغيل لحظية',
    features_en: ['Shift Output & Downtime Logs', 'Real-time Scrap & Regrind Tracking', 'Weight Tolerance & OEE Analytics'],
    features_ar: ['تسجيل إنتاج وتوقفات الورديات', 'تتبع نسب الهالك وإعادة التدوير', 'مراقبة تفاوت الأوزان وكفاءة الخط'],
    tags: ['production', 'analytics', 'scrap', 'oee'],
    image: '/apps/pipe-production.png',
    isFeatured: true
  },
  {
    id: 'cp',
    slug: 'compounding-process-control',
    name: 'Compounding Process Control',
    title_en: 'Compounding Process Control & Formulation',
    title_ar: 'نظام التحكم في عمليات الخلط والتحضير',
    description_en: 'Formulation integrity and compounding batch monitoring: raw material dosing ratios, thermal stabilizer balance, resin mixing temperature profiles, and batch quality repeatability.',
    description_ar: 'نظام متكامل لضبط ومراقبة عمليات الخلط والتحضير (Compounding): نسب الإضافات والمثبتات الحرارية، معايرة درجات حرارة الخلط، وضمان تجانس وتكرارية خلطات الإنتاج.',
    category_en: 'Compounding & Materials',
    category_ar: 'خلط وخامات',
    url: 'https://cp.polymerops.com/',
    iconName: 'FlaskConical',
    badge_en: 'Formulation Control',
    badge_ar: 'ضبط الخلطات',
    features_en: ['Formulation Recipe Management', 'Mixer Temperature & Amp Curves', 'Thermal Stabilizer & Filler Balance'],
    features_ar: ['إدارة وصفات وخلطات المواد', 'منحنيات درجات الحرارة والأمبير', 'موازنة المثبتات ومواد الحشو'],
    tags: ['compounding', 'formulation', 'pvc', 'mixer'],
    image: '/apps/compounding.png',
    isFeatured: true
  },
  {
    id: 'machines',
    slug: 'machine-parameters',
    name: 'Machine Parameters',
    title_en: 'Process Conditions & Trial Manager',
    title_ar: 'مدير معلمات التشغيل والتجارب الصناعية',
    description_en: 'Extrusion processing conditions database: barrel temperature zones, screw RPM, melt pressure, vacuum calibration settings, and industrial production trial documentation.',
    description_ar: 'قاعدة بيانات متخصصة لمعايير وظروف التشغيل: تسجيل وتوثيق حرارة مناطق البثق، سرعة اللوالب، ضغط المصهور، معايرة التفريغ، وسجلات تجارب التشغيل للمصنع.',
    category_en: 'Process Engineering',
    category_ar: 'هندسة العمليات',
    url: 'https://machines.polymerops.com/',
    iconName: 'SlidersHorizontal',
    badge_en: 'Process Presets',
    badge_ar: 'معايير التشغيل',
    features_en: ['Barrel Zone Temperature Profiles', 'Melt Pressure & Vacuum Baselines', 'Industrial Trial Parameter Sheets'],
    features_ar: ['توزيع حرارات قطاعات البثق', 'بيانات ضغط المصهور والتفريغ', 'بطاقات إعدادات التجارب الصناعية'],
    tags: ['machines', 'temperature', 'parameters', 'trials'],
    image: '/apps/machine-parameters.png',
    isFeatured: false
  },
  {
    id: 'pwp',
    slug: 'pwp-manpower-planner',
    name: 'PWP Manpower Planner',
    title_en: 'Production Workforce & Shift Planner',
    title_ar: 'مخطط العمالة والورديات الإنتاجية',
    description_en: 'Specialized workforce scheduling system designed for continuous 24/7 plastics operations: multi-shift rotation matrices, machine crew assignments, and operator skill matrix allocation.',
    description_ar: 'نظام متطور لتخطيط وجدولة العمالة والورديات في المصانع ذات التشغيل المستمر: توزيع المشغلين على خطوط الإنتاج، مصفوفة المهارات، وإدارة جداول الراحات والورديات.',
    category_en: 'Operations & Management',
    category_ar: 'إدارة وتشغيل',
    url: 'https://pwp.polymerops.com/',
    iconName: 'Users',
    badge_en: 'Workforce Planning',
    badge_ar: 'تخطيط العمالة',
    features_en: ['24/7 Shift Matrix Scheduling', 'Line Crew Skill Allocation', 'Overtime & Attendance Tracking'],
    features_ar: ['جداول الورديات المستمرة 24/7', 'توزيع مهارات المشغلين على الخطوط', 'متابعة الحضور وتوزيع الأعباء'],
    tags: ['workforce', 'shifts', 'manpower', 'planning'],
    image: '/apps/manpower.png',
    isFeatured: false,
    // TODO: Add your ~16 min full explanation video link here (or drop pwp.mp4 in public/videos/tutorials/)
    // tutorialEmbedUrl: 'https://www.youtube-nocookie.com/embed/YOUR_VIDEO_ID',
    // tutorialVideoUrl: 'https://your-cdn.com/pwp-tutorial.mp4',
    tutorialDuration: '16:00',
  },
  {
    id: 'equiledger',
    slug: 'equiledger',
    name: 'EquiLedger',
    title_en: 'EquiLedger Asset & Maintenance',
    title_ar: 'سجل وإدارة الأصول والمعدات الصناعية',
    description_en: 'Asset lifecycle management and maintenance tracker: preventive maintenance calendars, extrusion gearbox operating hours, downtime log analysis, and critical spare parts inventory.',
    description_ar: 'منظومة إدارة أصول المصنع والصيانة الوقائية: تقويم الصيانة الدورية، ساعات عمل المحركات وصناديق التروس، تحليل أسباب التوقف، وإدارة مخزون قطع الغيار الحيوية.',
    category_en: 'Operations & Management',
    category_ar: 'إدارة وتشغيل',
    url: 'https://equiledger.polymerops.com/',
    iconName: 'Wrench',
    badge_en: 'Asset Maintenance',
    badge_ar: 'صيانة الأصول',
    features_en: ['Preventive Maintenance Schedules', 'Motor & Gearbox Operating Logs', 'Downtime Tracking & Spare Parts'],
    features_ar: ['جداول الصيانة الوقائية الدورية', 'سجلات ساعات عمل المحركات والتروس', 'تحليل فترات التوقف وقطع الغيار'],
    tags: ['maintenance', 'assets', 'downtime', 'equipment'],
    image: '/apps/equiledger.png',
    isFeatured: false
  },
  {
    id: 'ppc',
    slug: 'project-control-center',
    name: 'Project Control Center',
    title_en: 'Industrial Project Control Center',
    title_ar: 'مركز التحكم في المشاريع الصناعية',
    description_en: 'Centralized project management workspace for plant expansions, extrusion line installations, engineering commissioning tasks, and team milestones.',
    description_ar: 'منصة إدارة وتنسيق المشاريع الصناعية في مصانع البلاستيك: متابعة خطط تركيب الخطوط الجديدة، مهام التشغيل الميداني، وجداول التسليم الفنية للفرق الهندسية.',
    category_en: 'Operations & Management',
    category_ar: 'إدارة وتشغيل',
    url: 'https://ppc.polymerops.com/',
    iconName: 'Target',
    badge_en: 'Project Execution',
    badge_ar: 'إدارة المشاريع',
    features_en: ['Installation & Overhaul Milestones', 'Task Assignment & Deadlines', 'Engineering Team Collaboration'],
    features_ar: ['مراحل تركيب وصيانة الخطوط', 'توزيع المهام والمواعيد الزمنية', 'تنسيق الفرق الهندسية المشتركة'],
    tags: ['projects', 'milestones', 'commissioning'],
    image: '/apps/project-control.png',
    isFeatured: false
  },
  {
    id: 'master',
    slug: 'polymerops-master-vault',
    name: 'PolymerOps Master Vault',
    title_en: 'PolymerOps Master Vault & DevOps Hub',
    title_ar: 'منصة ديف أوبس والمستودعات الفنية',
    description_en: 'Industrial software orchestrator and DevOps hub: GitHub repository reconnaissance, operational AST telemetry, AES-256 encrypted credential management, and multi-app synergy.',
    description_ar: 'منصة DevOps الموحدة لإدارة البنية التقنية لمصانع البلاستيك: استطلاع المستودعات البرمجية، تشفير AES-256-GCM لإدارة بيانات الاعتماد، والربط الذكي بين التطبيقات.',
    category_en: 'Security & Infrastructure',
    category_ar: 'أمان وبنية سحابية',
    url: 'https://master.polymerops.com/',
    iconName: 'Server',
    badge_en: 'DevOps & Vault',
    badge_ar: 'عمليات سحابية وأمان',
    features_en: ['GitHub Telemetry & Inspection', 'AES-256 Encrypted Credential Vault', 'Cross-Domain Application Synergy'],
    features_ar: ['مراقبة مستودعات الأكواد والأنظمة', 'خزينة مشفرة بمعيار AES-256', 'ربط تكاملي بين تطبيقات المنظومة'],
    tags: ['devops', 'vault', 'security', 'github'],
    image: '/apps/master-vault.png',
    isFeatured: true
  },
  {
    id: 'pass',
    slug: 'smart-vault-manager',
    name: 'Smart Vault Manager',
    title_en: 'Smart Vault Manager & Secrets Engine',
    title_ar: 'مدير كلمات السر والمفاتيح المشفرة',
    description_en: 'Enterprise-grade password and secret management engine for industrial environments: encrypted plant database credentials, machine API keys, and privileged operator security.',
    description_ar: 'محرك آمن لإدارة كلمات المرور والمفاتيح المشفرة للمنشآت الصناعية: حماية بيانات قواعد البيانات لخوادم المصنع، مفاتيح الربط البرمجي، وصلاحيات الوصول الإداري.',
    category_en: 'Security & Infrastructure',
    category_ar: 'أمان وبنية سحابية',
    url: 'https://pass.polymerops.com/',
    iconName: 'Lock',
    badge_en: 'Credential Security',
    badge_ar: 'أمان الاعتمادات',
    features_en: ['Zero-Knowledge Client Encryption', 'API Key & Database Credential Store', 'Role-Based Operational Access'],
    features_ar: ['تشفير متقدم لحماية الأسرار', 'حفظ مفاتيح الواجهات وقواعد البيانات', 'صلاحيات وصول محددة للمشغلين'],
    tags: ['passwords', 'security', 'credentials', 'vault'],
    image: '/apps/smart-vault.png',
    isFeatured: false
  },
  {
    id: 'mintle',
    slug: 'mintle-visit-planner',
    name: 'Mintle Visit Planner',
    title_en: 'Technical Audit & Inspection Planner',
    title_ar: 'مخطط الزيارات والتفتيش الفني',
    description_en: 'Field technical visit management system: plant inspection questionnaires, quality audit logs, field advisory documentation, and client follow-up scheduling.',
    description_ar: 'نظام تخطيط ومتابعة الزيارات الفنية الميدانية: نماذج التفتيش الهندسي، توثيق ملاحظات جودة المنتجات والعمليات، وإصدار تقارير الدعم الاستشاري للمصانع.',
    category_en: 'Operations & Management',
    category_ar: 'إدارة وتشغيل',
    url: 'https://mintle.polymerops.com/',
    iconName: 'ClipboardCheck',
    badge_en: 'Field Audits',
    badge_ar: 'زيارات وتفتيش',
    features_en: ['Technical Visit Scheduling', 'Factory Inspection Checklists', 'Advisory Report Generation'],
    features_ar: ['جدولة الزيارات الفنية الميدانية', 'قوائم تدقيق وفحص المصانع', 'إصدار تقارير الاستشارات الفنية'],
    tags: ['audit', 'inspection', 'visits', 'reports'],
    image: '/apps/mintle.png',
    isFeatured: false
  },
  {
    id: 'jobhunter',
    slug: 'smart-job-hunter',
    name: 'Smart Job Hunter',
    title_en: 'Plastics Talent & Career Hub',
    title_ar: 'بوابة وظائف وكفاءات البلاستيك',
    description_en: 'Specialized talent matching and technical opportunity tracker tailored for the plastics and polymer manufacturing sector: extrusion specialists, chemists, and plant supervisors.',
    description_ar: 'منصة متخصصة لربط الكفاءات الهندسية والفنية بمصانع البلاستيك: مهندسو بثق المواسير والأفلام، كيميائيو المعامل، مسؤولو الجودة، وخبراء الصيانة الصناعية.',
    category_en: 'Operations & Management',
    category_ar: 'إدارة وتشغيل',
    url: 'https://jobhunter.polymerops.com/',
    iconName: 'Briefcase',
    badge_en: 'Plastics Talent',
    badge_ar: 'كفاءات صناعية',
    features_en: ['Plastics Technical Profiles', 'Extrusion & Lab Chemist Matching', 'Career Opportunities Directory'],
    features_ar: ['ملفات فنية متخصصة لمهندسي البلاستيك', 'مطابقة وظائف البثق والمعامل', 'دليل فرص التوظيف الصناعي'],
    tags: ['talent', 'jobs', 'careers', 'plastics'],
    image: '/apps/job-hunter.png',
    isFeatured: false
  }
];

export const CATEGORIES = [
  { id: 'all', label_en: 'All Applications', label_ar: 'جميع التطبيقات' },
  { id: 'Extrusion & Production', label_en: 'Extrusion & Production', label_ar: 'بثق وإنتاج' },
  { id: 'Calculators & Formulas', label_en: 'Calculators & Formulas', label_ar: 'حاسبات ومعادلات' },
  { id: 'Compounding & Materials', label_en: 'Compounding & Materials', label_ar: 'خلط وخامات' },
  { id: 'Process Engineering', label_en: 'Process Engineering', label_ar: 'هندسة العمليات' },
  { id: 'Operations & Management', label_en: 'Operations & Management', label_ar: 'إدارة وتشغيل' },
  { id: 'Security & Infrastructure', label_en: 'Security & Cloud', label_ar: 'أمان وبنية سحابية' },
];
