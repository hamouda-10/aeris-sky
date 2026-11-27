export type ResidenceCategory = 'penthouse' | 'sky-suite' | 'estate-water';

export interface Residence {
  id: string;
  code: string;
  nameAr: string;
  subtitleAr: string;
  category: ResidenceCategory;
  categoryLabelAr: string;
  towerLocationAr: string;
  floorLabelAr: string;
  priceUsd: number;
  areaSqm: number;
  bedrooms: number;
  bathrooms: number;
  orientationAr: string;
  handoverAr: string;
  annualYieldPercent: number;
  serviceChargeUsdPerSqm: number;
  goldenVisaIncluded: boolean;
  targetSceneIndex: number; // 0-indexed position in the 33-picture ring
  gallerySceneIndices: number[]; // exact indices from SCENES
  descriptionAr: string;
  highlightsAr: string[];
  paymentPlanSummaryAr: string;
}

export const RESIDENCES: Residence[] = [
  {
    id: 'crown-sky-penthouse',
    code: 'BK-PH-118',
    nameAr: 'بنتهاوس تاج السحاب',
    subtitleAr: 'دوبلكس سماوي كامل الطابق مع مسبح إنفينيتي خاص بطول 25 متراً',
    category: 'penthouse',
    categoryLabelAr: 'بنتهاوس سماوي',
    towerLocationAr: 'برج خليفة · وسط مدينة دبي',
    floorLabelAr: 'الطابق 118 — القمة السكنية',
    priceUsd: 18500000,
    areaSqm: 1140,
    bedrooms: 6,
    bathrooms: 8,
    orientationAr: 'إطلالة بانورامية 360° على الخليج والمدينة',
    handoverAr: 'جاهز للتسليم الفوري',
    annualYieldPercent: 7.4,
    serviceChargeUsdPerSqm: 26,
    goldenVisaIncluded: true,
    targetSceneIndex: 5, // Infinity Pool (scene #6)
    gallerySceneIndices: [4, 5, 6, 7],
    descriptionAr:
      'تحفة معمارية نادرة تتربع على تاج برج خليفة، تجمع بين مسبح إنفينيتي خاص مُدفّأ وجناح زجاجي يفتح بالكامل على صالة السماء. صُمم المسكن برخام الترافرتين الإيطالي وألواح الجوز الطبيعي ليكون ملاذاً خاصاً فوق الغيوم.',
    highlightsAr: [
      'مسبح إنفينيتي خاص بطول 25 متراً مع نظام تدفئة وتبريد',
      'مصعد خاص مباشر من البهو الملكي إلى صالة البنتهاوس',
      'تراس خارجي بمساحة 280 م² مجهز للضيافة الخاصة',
      'خدمة كونسيرج وموقف خاص لـ 6 سيارات مع شواحن كهربائية',
    ],
    paymentPlanSummaryAr: '20% عند الحجز · 40% خلال 12 شهراً · 40% عند التسليم',
  },
  {
    id: 'sky-lounge-duplex',
    code: 'BK-SL-104',
    nameAr: 'جناح صالة السماء المزدوج',
    subtitleAr: 'معيشة مزدوجة الارتفاع بنوافذ ممتدة من الأرض حتى السقف',
    category: 'sky-suite',
    categoryLabelAr: 'أجنحة برج خليفة',
    towerLocationAr: 'برج خليفة · وسط مدينة دبي',
    floorLabelAr: 'الطابق 104 — الجناح الغربي',
    priceUsd: 9850000,
    areaSqm: 620,
    bedrooms: 4,
    bathrooms: 5,
    orientationAr: 'إطلالة غروب مزدوجة 270° على الخليج العربي',
    handoverAr: 'جاهز للتسليم الفوري',
    annualYieldPercent: 7.9,
    serviceChargeUsdPerSqm: 24,
    goldenVisaIncluded: true,
    targetSceneIndex: 7, // Sky Lounge (scene #8)
    gallerySceneIndices: [7, 6, 8, 9],
    descriptionAr:
      'مسكن سماوي رحب يتألق بصالة استقبال مزدوجة الإطلالة تغمرها أشعة الغروب الذهبية، مع أثاث مصمم حسب الطلب بالكتان الكريمي وطاولات الحجر المنحوت ومطبخ عرض إيطالي متكامل.',
    highlightsAr: [
      'ارتفاع سقف 6.2 متر في صالة الاستقبال الرئيسية',
      'واجهات زجاجية عازلة للصوت والحرارة بنظام تظليل ذكي',
      'جناح خاص للضيوف مع مدخل مستقل',
      'عضوية كاملة في النادي السماوي وسبا برج خليفة',
    ],
    paymentPlanSummaryAr: '20% دفعة أولى · 80% عند التمليك أو تمويل دولي بالدولار',
  },
  {
    id: 'travertine-dining-residence',
    code: 'BK-TD-96',
    nameAr: 'مسكن قاعة الترافرتين والرواق',
    subtitleAr: 'قاعة طعام لاثني عشر ضيفاً وأبواب برونزية تقود إلى رواق فني خاص',
    category: 'sky-suite',
    categoryLabelAr: 'أجنحة برج خليفة',
    towerLocationAr: 'برج خليفة · وسط مدينة دبي',
    floorLabelAr: 'الطابق 96 — الواجهة الجنوبية الغربية',
    priceUsd: 7400000,
    areaSqm: 510,
    bedrooms: 4,
    bathrooms: 5,
    orientationAr: 'إطلالة مباشرة على نافورة دبي وأفق الغروب',
    handoverAr: 'جاهز للتسليم الفوري',
    annualYieldPercent: 8.1,
    serviceChargeUsdPerSqm: 23,
    goldenVisaIncluded: true,
    targetSceneIndex: 9, // Dining Room (scene #10)
    gallerySceneIndices: [8, 9, 10, 11],
    descriptionAr:
      'مسكن مخصص لعشاق الضيافة الراقية والفنون، يبدأ ببوابة منحوتة من حجر الترافرتين الروماني ويمتد إلى قاعة طعام بانورامية وثريات زجاجية منفوخة يدوياً، تليها أبواب برونزية تفتح على رواق عرض خاص.',
    highlightsAr: [
      'قاعة طعام فسيحة تتسع لـ 12 ضيفاً مع مطبخ تحضير مخفي',
      'رواق فني بإضاءة متحفية مخصصة للوحات والمنحوتات',
      'أبواب مزدوجة من البرونز المصقول والزجاج المخدّد',
      'نظام تحكم مناخي وصوتي مستقل لكل غرفة',
    ],
    paymentPlanSummaryAr: '20% عند التعاقد · خطة مرنة لمدة 24 شهراً بدون فوائد',
  },
  {
    id: 'walnut-library-suite',
    code: 'BK-WL-88',
    nameAr: 'جناح المكتبة والرواق الملكي',
    subtitleAr: 'مكتبة خاصة من خشب الجوز الأمريكي بارتفاع كامل مع سلّم برونزي منزلق',
    category: 'sky-suite',
    categoryLabelAr: 'أجنحة برج خليفة',
    towerLocationAr: 'برج خليفة · وسط مدينة دبي',
    floorLabelAr: 'الطابق 88 — الجناح الهادئ',
    priceUsd: 6200000,
    areaSqm: 445,
    bedrooms: 3,
    bathrooms: 4,
    orientationAr: 'إطلالة مرتفعة على وسط المدينة والبحر',
    handoverAr: 'جاهز للتسليم الفوري',
    annualYieldPercent: 8.0,
    serviceChargeUsdPerSqm: 22,
    goldenVisaIncluded: true,
    targetSceneIndex: 13, // The Library (scene #14)
    gallerySceneIndices: [11, 12, 13, 14],
    descriptionAr:
      'واحة فكرية وسكنية استثنائية داخل برج خليفة، تجمع بين دفء خشب الجوز المصقول وأحجار الكلس المنحوتة. تتوسطها مكتبة خاصة كاملة الارتفاع مثالية للاجتماعات التنفيذية ولحظات التأمل الهادئة.',
    highlightsAr: [
      'مكتبة جوزية مدمجة بسلم منزلق ومجلسين للقراءة والاجتماعات',
      'غرفة مكتب تنفيذي معزولة صوتياً بالكامل',
      'أرضيات باركيه فرنسي وحجر طبيعي غير لامع',
      'غرفة خادمة ومخزن خاص وموقفان مغطيان',
    ],
    paymentPlanSummaryAr: '25% دفعة أولى · 75% على 18 شهراً بالدولار الأمريكي',
  },
  {
    id: 'primary-sunset-suite',
    code: 'BK-PS-82',
    nameAr: 'جناح الغروب الرئيسي والشرفة',
    subtitleAr: 'جناح نوم فسيح بخشب الجوز مع شرفة خاصة مفتوحة على الأفق الذهبي',
    category: 'sky-suite',
    categoryLabelAr: 'أجنحة برج خليفة',
    towerLocationAr: 'برج خليفة · وسط مدينة دبي',
    floorLabelAr: 'الطابق 82 — شرفة الغروب',
    priceUsd: 5450000,
    areaSqm: 390,
    bedrooms: 3,
    bathrooms: 4,
    orientationAr: 'إطلالة غربية خالصة على الغروب والوادي البعيد',
    handoverAr: 'جاهز للتسليم الفوري',
    annualYieldPercent: 8.2,
    serviceChargeUsdPerSqm: 21,
    goldenVisaIncluded: true,
    targetSceneIndex: 15, // Primary Suite (scene #16)
    gallerySceneIndices: [14, 15, 16, 17],
    descriptionAr:
      'أكثر الأجنحة رومانسية وهدوءاً في المجموعة السماوية؛ يتميز بجدران مكسوة بخشب الجوز الدافئ وستائر كتان طبيعي تنساب مع النسيم نحو شرفة خاصة نادرة الوجود على هذا الارتفاع.',
    highlightsAr: [
      'شرفة خاصة مفتوحة على الهواء الطلق بإطلالة غروب مباشرة',
      'غرفة ملابس مزدوجة من خشب الجوز والإضاءة المدمجة',
      'حمام سبا رئيسي بحوض منحوت من كتلة رخام واحدة',
      'تسليم مفروش بالكامل أو جاهز للتخصيص الشخصي',
    ],
    paymentPlanSummaryAr: '20% حجز فوري · 80% عند استلام سند الملكية',
  },
  {
    id: 'hilltop-estate-villa',
    code: 'AE-HV-01',
    nameAr: 'قصر التلة المعلّق — مجموعة أيريس',
    subtitleAr: 'فيلا خاصة بحدائق زيتون وسرو وفناء مركزي يضم مسبحاً عاكساً',
    category: 'estate-water',
    categoryLabelAr: 'القصور والواجهة المائية',
    towerLocationAr: 'مجمع أيريس الخاص · امتداد تلال دبي',
    floorLabelAr: 'قصر مستقل من طابقين + فناء وحدائق',
    priceUsd: 14200000,
    areaSqm: 980,
    bedrooms: 5,
    bathrooms: 7,
    orientationAr: 'إطلالة مرتفعة على الوادي والكروم',
    handoverAr: 'الربع الرابع 2026',
    annualYieldPercent: 6.9,
    serviceChargeUsdPerSqm: 14,
    goldenVisaIncluded: true,
    targetSceneIndex: 20, // Villa Aeris (scene #21)
    gallerySceneIndices: [19, 20, 21, 22, 24],
    descriptionAr:
      'للمشترين الذين يجمعون بين شقة سماوية في برج خليفة وملاذ أرضي متكامل؛ قصر حجري بأسقف قرميدية وبوابة بلوط بارتفاع ثلاثة أمتار تقود إلى بهو من الحجر الجيري وفناء داخلي ساحر.',
    highlightsAr: [
      'ممر خاص محاط بأشجار السرو وبساتين الزيتون المعمرة',
      'فناء داخلي مفتوح بمسبح عاكس وأقواس حجرية كلاسيكية',
      'بهو استقبال بدرج حجري ودرابزين حديدي مشغول يدوياً',
      'ملكية حرة 100% مع خدمات إدارة أملاك على مدار الساعة',
    ],
    paymentPlanSummaryAr: '20% عند الحجز · 40% أثناء التشطيب · 40% عند التسليم',
  },
  {
    id: 'loggia-garden-residence',
    code: 'AE-LG-04',
    nameAr: 'مسكن اللوجيا وصالون الحديقة',
    subtitleAr: 'صالون بسقف جصي مقبب وأبواب فولاذية تفتح على الحدائق المدرّجة',
    category: 'estate-water',
    categoryLabelAr: 'القصور والواجهة المائية',
    towerLocationAr: 'جناح الحدائق · مجموعة أيريس',
    floorLabelAr: 'الطابق الأرضي المرتفع + تراسات حجرية',
    priceUsd: 4900000,
    areaSqm: 365,
    bedrooms: 3,
    bathrooms: 4,
    orientationAr: 'إطلالة على حدائق اللافندر والدرجات المائية',
    handoverAr: 'جاهز للتسليم الفوري',
    annualYieldPercent: 7.5,
    serviceChargeUsdPerSqm: 16,
    goldenVisaIncluded: true,
    targetSceneIndex: 26, // Garden Salon (scene #27)
    gallerySceneIndices: [25, 26, 27, 28],
    descriptionAr:
      'تصميم متوسطي معاصر ينبض بالدفء والضوء الطبيعي؛ رواق لوجيا معرّش بالياسمين وفوانيس حديدية تفضي إلى صالون ذي سقف مقبب وأبواب زجاجية بإطارات فولاذية تطوى بالكامل نحو الحديقة.',
    highlightsAr: [
      'سقف جصي مقبب بحرفية يدوية وإضاءة خفية دافئة',
      'أبواب فولاذية قابلة للطي تدمج الصالون بالتراسات الخارجية',
      'حديقة خاصة مدرّجة بأشجار الجهنمية واللافندر والسرو',
      'مدخل خاص وخصوصية تامة مع سهولة الوصول إلى المرسى',
    ],
    paymentPlanSummaryAr: '20% دفعة أولى · 80% عند الاستلام الفوري',
  },
  {
    id: 'water-pavilion-suite',
    code: 'AE-WP-02',
    nameAr: 'جناح الواجهة المائية العائم',
    subtitleAr: 'رصيف خشبي خاص وجناح زجاجي فوق الماء بنافذة مفتوحة على أفق برج خليفة',
    category: 'estate-water',
    categoryLabelAr: 'القصور والواجهة المائية',
    towerLocationAr: 'الواجهة البحرية · إطلالة برج خليفة',
    floorLabelAr: 'جناح بحري مستقل فوق سطح الماء',
    priceUsd: 8900000,
    areaSqm: 540,
    bedrooms: 4,
    bathrooms: 5,
    orientationAr: 'إطلالة مباشرة على الماء وأفق برج خليفة الذهبي',
    handoverAr: 'جاهز للتسليم الفوري',
    annualYieldPercent: 7.8,
    serviceChargeUsdPerSqm: 19,
    goldenVisaIncluded: true,
    targetSceneIndex: 31, // Pavilion Lounge (scene #32)
    gallerySceneIndices: [29, 30, 31, 32, 0],
    descriptionAr:
      'تجربة سكنية فريدة يمتد إليها رصيف خشبي مضاء بالفوانيس فوق مياه هادئة، لينفتح الجناح الزجاجي على صالة بسقف خشبي دافئ ونافذة بحرية مربعة تؤطّر أفق برج خليفة كلوحة فنية حية.',
    highlightsAr: [
      'رصيف خشبي خاص لرسو اليخت مباشرة أمام الجناح',
      'نافذة بحرية بانورامية بإطار خشبي مطلة على برج خليفة',
      'أبواب زجاجية منزلقة بالكامل لتجربة معيشة على سطح الماء',
      'إقامة ذهبية لمدة 10 سنوات للمشتري وعائلته',
    ],
    paymentPlanSummaryAr: '20% حجز · 30% بعد 6 أشهر · 50% عند التمليك',
  },
];

export function formatUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatUsdCompactAr(amount: number): string {
  const millions = amount / 1_000_000;
  return `${millions.toFixed(millions % 1 === 0 ? 0 : 2)} مليون $`;
}

export function getResidenceById(id: string): Residence {
  return RESIDENCES.find((r) => r.id === id) ?? RESIDENCES[0];
}
