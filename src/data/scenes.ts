export type ImageTierWidth = 512 | 1024 | 2048 | 4096;

export interface WaterRegion {
  top: number;
  halfWidth: number;
  widening: number;
}

export interface ChapterInfo {
  id: number;
  label: string;
  headline: [string, string];
  startScene: number; // 1-indexed inclusive
  endScene: number; // 1-indexed inclusive
  summary: string;
  startingUsd: number;
}

export interface SceneItem {
  id: number; // 1..33
  index: number; // 0..32
  titleAr: string;
  subtitleAr: string;
  heightMeters: number;
  chapterId: number;
  encodedSourceUrl: string;
  water?: WaterRegion;
  linkedResidenceId: string;
}

const QUALITY_BY_WIDTH: Record<ImageTierWidth, number> = {
  512: 72,
  1024: 80,
  2048: 78,
  4096: 74,
};

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 0,
    label: '01 · برج خليفة',
    headline: ['ارتقِ نحو', 'أفق السماء'],
    startScene: 1,
    endScene: 17,
    summary: 'من مياه الخليج الذهبية صعوداً إلى قمة برج خليفة، عبر المسبح المعلّق وأجنحة البنتهاوس السماوية الفسيحة.',
    startingUsd: 5450000,
  },
  {
    id: 1,
    label: '02 · التلال الذهبية',
    headline: ['اتبع ضوء', 'ساعة الغروب'],
    startScene: 18,
    endScene: 21,
    summary: 'من شرفة الجناح الرئيسي، يمتد المشهد عبر الوادي والكروم نحو قصر أيريس الخاص على قمة التلة.',
    startingUsd: 14200000,
  },
  {
    id: 2,
    label: '03 · القصر والحدائق',
    headline: ['كل باب هنا', 'يُفتح للسكينة'],
    startScene: 22,
    endScene: 28,
    summary: 'أبواب البلوط والبهو الرخامي والفناء ذو المسبح العاكس وصولاً إلى الصالون الحجري والحدائق المدرّجة.',
    startingUsd: 4900000,
  },
  {
    id: 3,
    label: '04 · واجهة البحر',
    headline: ['استقر على', 'حافة الماء'],
    startScene: 29,
    endScene: 33,
    summary: 'هبوطاً عبر درجات الحدائق والرصيف الخشبي المضاء إلى الجناح الزجاجي العائم ونافذة البحر المفتوحة للأفق.',
    startingUsd: 8900000,
  },
];

const RAW_SCENES: Array<{
  id: number;
  titleAr: string;
  subtitleAr: string;
  heightMeters: number;
  chapterId: number;
  encodedSourceUrl: string;
  water?: WaterRegion;
  linkedResidenceId: string;
}> = [
  {
    id: 1,
    titleAr: 'المياه المفتوحة',
    subtitleAr: 'أفق دبي وبرج خليفة عند الغروب',
    heightMeters: 3,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103446_39e5a1bc-2fa3-48d5-aca2-a97e1a815f3c.c4e94cc146d2bd7587499732b90e3a48c6e6bf4eda81f4b94c1fbc11d1091133.png',
    water: { top: 0.59, halfWidth: 1.0, widening: 0.0 },
    linkedResidenceId: 'water-pavilion-suite',
  },
  {
    id: 2,
    titleAr: 'خليج الغروب',
    subtitleAr: 'خط السماء الذهبي وبرج خليفة في القلب',
    heightMeters: 14,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103440_b28d0ac0-0910-4f65-b668-d4bead225635.ae3366e27f4bd0f5691e803b2db940b2de607c9ef66debcc00a132d3439c68eb.png',
    water: { top: 0.675, halfWidth: 1.0, widening: 0.0 },
    linkedResidenceId: 'crown-sky-penthouse',
  },
  {
    id: 3,
    titleAr: 'الواجهة البحرية',
    subtitleAr: 'ممشى المرسى وإطلالة البرج الشاهق',
    heightMeters: 46,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103431_99a9afa1-01cb-4840-aad7-826a42cbdca4.8d2575e36404ef67ab4c740df8fab43a4ab592e17fa60c5f0c61754a92151584.png',
    water: { top: 0.835, halfWidth: 1.0, widening: 0.0 },
    linkedResidenceId: 'crown-sky-penthouse',
  },
  {
    id: 4,
    titleAr: 'برج أيريس خليفة',
    subtitleAr: 'طوابق سكنية حصرية فوق السحاب',
    heightMeters: 150,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103423_26f27d31-ec6d-43d8-9693-74718fc3dc21.c0e8028a5e1a7932c7d5716afd6e325b214bf37e613ee9d7f902fdcbb1804e27.png',
    linkedResidenceId: 'crown-sky-penthouse',
  },
  {
    id: 5,
    titleAr: 'تاج السحاب',
    subtitleAr: 'تراس السطح الملكي في القمة',
    heightMeters: 234,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103415_609887b7-dde0-4583-a14b-ba58b7be63c7.449711641320bf42bdb79b0f42f47568b22911a3dcf154028de8af86e34eb3ae.png',
    linkedResidenceId: 'crown-sky-penthouse',
  },
  {
    id: 6,
    titleAr: 'مسبح الإنفينيتي',
    subtitleAr: 'مسبح مُدفّأ بطول 25 متراً فوق السحاب',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103409_1673393f-ca7b-43a8-9cc5-d94b67b36524.f72ce73207e157336b216f5620f437129ee5502d0bc4f8f82c28ac20f49ba471.png',
    water: { top: 0.735, halfWidth: 0.24, widening: 1.05 },
    linkedResidenceId: 'crown-sky-penthouse',
  },
  {
    id: 7,
    titleAr: 'جناح المسبح',
    subtitleAr: 'واجهة زجاجية منزلقة على صالة السماء',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_102504_9eb4d1f7-b5ce-4c86-b953-9b9d9f4c1b26.0bdd8a1a3b8a34791211c38c9187ba9813ba6709dd31009cb92053db315871e8.png',
    linkedResidenceId: 'crown-sky-penthouse',
  },
  {
    id: 8,
    titleAr: 'صالة السماء',
    subtitleAr: 'معيشة مزدوجة الإطلالة على وسط دبي',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103401_c60a4fd1-b56c-4e70-b4ec-8f8d10eb5e78.6ba8af55c6b59d1142294bddb1b26efc7ab3b08b08db4339f8a65038553bf88e.png',
    linkedResidenceId: 'sky-lounge-duplex',
  },
  {
    id: 9,
    titleAr: 'بوابة الترافرتين',
    subtitleAr: 'معبر رخامي يصل الصالة بقاعة الطعام',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103353_3d928954-7c51-4e5b-b69c-53a088732844.9291bd559803c3f14e9454d749180306ef620f1a8ecdb260d2c3c201a1647d3f.png',
    linkedResidenceId: 'travertine-dining-residence',
  },
  {
    id: 10,
    titleAr: 'قاعة الطعام السماوية',
    subtitleAr: 'مائدة حجرية لاثني عشر ضيفاً بإطلالة الغروب',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103346_2f9425fe-8f9f-4fcc-92c8-ff52e32a0fc5.b2d601c7813d50e33abe2983722ed2d3db7855a5495cd29c62c7b30975826580.png',
    linkedResidenceId: 'travertine-dining-residence',
  },
  {
    id: 11,
    titleAr: 'الأبواب البرونزية',
    subtitleAr: 'زجاج بإطار برونزي نحو الرواق الفني',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103341_d3c9bbae-afb7-4858-9d45-0d2966f5a494.77e889da7fa02ef020ce490799f7c168d77b41a7539742dfbf83355dbeee3329.png',
    linkedResidenceId: 'travertine-dining-residence',
  },
  {
    id: 12,
    titleAr: 'الرواق الفني',
    subtitleAr: 'خشب الجوز والحجر المنحوت ومقتنيات مضاءة',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103334_00750ec4-99ed-4b5e-a538-550060a67502.041b258acf4a373dfbe53c5ac44a654dcd80383d29c7939abf345519b40901ad.png',
    linkedResidenceId: 'walnut-library-suite',
  },
  {
    id: 13,
    titleAr: 'بوابة المكتبة',
    subtitleAr: 'إطار حجري بحواف برونزية فاخرة',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103328_5a5f7ff9-f244-4e6d-9875-728ec5388c05.0cb20612a8c336cb197200088b1c3589f7fb6b522fa6355201a35a5516983d1f.png',
    linkedResidenceId: 'walnut-library-suite',
  },
  {
    id: 14,
    titleAr: 'المكتبة الملكية',
    subtitleAr: 'رفوف جوزية كاملة الارتفاع وسلّم منزلق',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103321_c14b5a5c-82b6-48a0-89d6-7f84708e7e04.aa8d0acc27b9dae373c13c542bed30a5aaaa5b69332244d10208d0fc60c47c49.png',
    linkedResidenceId: 'walnut-library-suite',
  },
  {
    id: 15,
    titleAr: 'مدخل الجناح الرئيسي',
    subtitleAr: 'بوابة خشب الجوز بين أرفف المكتبة',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103315_e3640c3e-4a2e-4e6f-8254-16efdc1ff463.8716d8af271b7f31ae7de1345b2a7df5c90defc08410746e44b3bab85ce1bab1.png',
    linkedResidenceId: 'primary-sunset-suite',
  },
  {
    id: 16,
    titleAr: 'الجناح الرئيسي',
    subtitleAr: 'غرفة نوم غربية الإطلالة بخشب الجوز الفاخر',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103307_a41621af-980c-4180-9232-e2fd9e3119e0.ed3c1bda28948abd99586c0602520bb8ad8cb91ae00aa2bba1f0ee631ba086dd.png',
    linkedResidenceId: 'primary-sunset-suite',
  },
  {
    id: 17,
    titleAr: 'شرفة الغروب',
    subtitleAr: 'ستائر كتان شفافة تنفتح على الأفق',
    heightMeters: 212,
    chapterId: 0,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103302_3256e3b1-c800-4a6c-95ad-eacaedc5b44b.6156a6d7066f14ce859f11559ab80dda1ee8d3b7ddbda19f96d7a60076e9e765.png',
    linkedResidenceId: 'primary-sunset-suite',
  },
  {
    id: 18,
    titleAr: 'الوادي الذهبي',
    subtitleAr: 'تلال وكروم ومنعطف النهر عند الأصيل',
    heightMeters: 204,
    chapterId: 1,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103255_4a21f703-5572-4505-aaba-5ab6333c00d9.27ef53e9b4199e349b17d9325b049ee646599e1fd6fa536185a6e09107a7c32a.png',
    linkedResidenceId: 'hilltop-estate-villa',
  },
  {
    id: 19,
    titleAr: 'التلال والكروم',
    subtitleAr: 'ممر السرو المؤدي إلى قصر التلة',
    heightMeters: 168,
    chapterId: 1,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103249_5386266d-8f7e-4c97-94fc-b062cefcfa59.8faffc69f496e4debdd710671edc619532e9d0ffcf0af30af5cb6d4527b1ad4f.png',
    linkedResidenceId: 'hilltop-estate-villa',
  },
  {
    id: 20,
    titleAr: 'قصر التلة',
    subtitleAr: 'أسقف قرميدية وبساتين الزيتون والسرو',
    heightMeters: 96,
    chapterId: 1,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103243_ad090375-a654-4851-83b4-b26b90eb27a9.c20bc1fa80f64f1ad336ecccdf5310128a82e4bb437c0e94f17d511bcc4e274f.png',
    linkedResidenceId: 'hilltop-estate-villa',
  },
  {
    id: 21,
    titleAr: 'فيلا أيريس',
    subtitleAr: 'حجر طبيعي وبلوط وأشجار زيتون معمرة',
    heightMeters: 44,
    chapterId: 1,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103236_99475e3a-d4ab-47ca-9945-f4b21aafe62e.065f0039bffc1ab74730bf462418842af5a34e2fbae61f527a125293107a4569.png',
    linkedResidenceId: 'hilltop-estate-villa',
  },
  {
    id: 22,
    titleAr: 'البوابة الكبرى',
    subtitleAr: 'باب بلوط بارتفاع ثلاثة أمتار وفوانيس دافئة',
    heightMeters: 42,
    chapterId: 2,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103223_6002d5b4-d51c-450c-87c1-44d5090bc5d4.9bc66429a612d621eb0c41221100b8027d8db0231bfbf6056d632f6ca8e9207c.png',
    linkedResidenceId: 'hilltop-estate-villa',
  },
  {
    id: 23,
    titleAr: 'بهو الاستقبال',
    subtitleAr: 'أرضيات الحجر الجيري ودرج الحديد المشغول',
    heightMeters: 42,
    chapterId: 2,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103216_3b404b5b-581b-417d-a05a-26545aa2f8bb.563cae22dc1bdb146848414e5136f84b815a9878b2091c7c6bc916b8740cb5e0.png',
    linkedResidenceId: 'hilltop-estate-villa',
  },
  {
    id: 24,
    titleAr: 'بوابة الفناء',
    subtitleAr: 'ممر حجري مهيب يقود إلى قلب الفناء',
    heightMeters: 42,
    chapterId: 2,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103209_4170fd84-8e5c-47c9-b789-1f2d154d103a.f2e0f08b4230f4dbc7b8fc250295c9d88495baaddfd53a725369554cf5bc02b4.png',
    linkedResidenceId: 'loggia-garden-residence',
  },
  {
    id: 25,
    titleAr: 'الفناء المائي',
    subtitleAr: 'مسبح عاكس وأقواس حجرية وأشجار زيتون',
    heightMeters: 42,
    chapterId: 2,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103203_50a076f1-d8f7-40e4-ab36-0eb82f5fdbc9.116cbbde90a17ede5704100456896343237b0cda7696310feb04d9e04f9975c5.png',
    linkedResidenceId: 'hilltop-estate-villa',
  },
  {
    id: 26,
    titleAr: 'رواق اللوجيا',
    subtitleAr: 'ياسمين معرّش وفوانيس حديدية عتيقة',
    heightMeters: 42,
    chapterId: 2,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103155_bc51a92b-9f5f-4af0-9fc6-84abfc30e1ca.24a7e1cea248c88bd56419b7619ce1db324349720799128b47a9a1898e0b1fa9.png',
    linkedResidenceId: 'loggia-garden-residence',
  },
  {
    id: 27,
    titleAr: 'صالون الحديقة',
    subtitleAr: 'سقف جصي مقبب ومائدة ترافرتين فاخرة',
    heightMeters: 42,
    chapterId: 2,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103149_9c415bc5-709e-42e1-9ad3-5266a1a14cc6.cec9755c9e7b73f9212092dbbc0716c591380b7ea6d1a1d7aed4cff9d0ad6225.png',
    linkedResidenceId: 'loggia-garden-residence',
  },
  {
    id: 28,
    titleAr: 'أبواب الحديقة',
    subtitleAr: 'زجاج وفولاذ مفتوح على التراسات الخضراء',
    heightMeters: 42,
    chapterId: 2,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103140_fce451c0-31d1-43c6-899f-b186b84224e3.b6b486a4dd3f5e09b0985d77506799e516b8871ada3a991c752678b0677158b7.png',
    linkedResidenceId: 'loggia-garden-residence',
  },
  {
    id: 29,
    titleAr: 'الحدائق المدرّجة',
    subtitleAr: 'درجات حجرية هابطة بين اللافندر نحو الماء',
    heightMeters: 30,
    chapterId: 3,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103134_58cdac9d-4ee1-404d-9d77-da1eec44a0b5.cfa4454e6b5afeddc7d0ca0f7b2fd783ac703d8846c7531c5803181ab0788e46.png',
    linkedResidenceId: 'loggia-garden-residence',
  },
  {
    id: 30,
    titleAr: 'الرصيف الخشبي',
    subtitleAr: 'ممر مضاء بالفوانيس فوق مياه هادئة',
    heightMeters: 4,
    chapterId: 3,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103127_bb602cee-b9e9-4d89-9923-d93125f25a0b.75fd6e7123b61ba4f43dd4548837cf87a5461c4262b8e910d0c0fc5a32b55060.png',
    linkedResidenceId: 'water-pavilion-suite',
  },
  {
    id: 31,
    titleAr: 'الجناح المائي',
    subtitleAr: 'واجهة زجاجية عائمة على سطح البحر',
    heightMeters: 3,
    chapterId: 3,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103116_5b7a60c4-e3a1-4f13-82fc-37c5a6da17fd.afd28714cdcf654ce94fcc08e1f121975f0492bdcc64ee5e22f49a1d8c8ed594.png',
    linkedResidenceId: 'water-pavilion-suite',
  },
  {
    id: 32,
    titleAr: 'صالة الجناح البحري',
    subtitleAr: 'سقف خشبي دافئ وكنب كتان أمام البحر',
    heightMeters: 3,
    chapterId: 3,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103107_57e9046f-b610-4bb7-9c04-b3913e47664c.b7fd69581b6795aa6e08d328111a4aa018e06a529704855abd447603fa5b6a41.png',
    linkedResidenceId: 'water-pavilion-suite',
  },
  {
    id: 33,
    titleAr: 'نافذة البحر',
    subtitleAr: 'مفتوحة على الأفق والعودة إلى برج خليفة',
    heightMeters: 3,
    chapterId: 3,
    encodedSourceUrl:
      'https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103100_88dafdaa-1c9d-4ecd-a103-c126598e53c1.64513799efced4d90c8377d5a497ba892f84b488a6851ee64127e6a07b6501ae.png',
    linkedResidenceId: 'water-pavilion-suite',
  },
];

export const SCENES: SceneItem[] = RAW_SCENES.map((scene, index) => ({
  ...scene,
  index,
}));

export const SCENE_COUNT = SCENES.length; // 33

export function wrapSceneIndex(n: number): number {
  const m = n % SCENE_COUNT;
  return m < 0 ? m + SCENE_COUNT : m;
}

export function buildSceneUrl(sceneIndex: number, width: ImageTierWidth): string {
  const scene = SCENES[wrapSceneIndex(sceneIndex)];
  const q = QUALITY_BY_WIDTH[width];
  return `https://images.higgs.ai/?default=1&output=webp&url=${scene.encodedSourceUrl}&w=${width}&q=${q}`;
}

export function getHeightAtPosition(t: number): number {
  const k = Math.floor(t);
  const f = t - k;
  const h0 = SCENES[wrapSceneIndex(k)].heightMeters;
  const h1 = SCENES[wrapSceneIndex(k + 1)].heightMeters;
  // Smooth ease (cosine/smoothstep) between pictures
  const smooth = f * f * (3 - 2 * f);
  return h0 + (h1 - h0) * smooth;
}
