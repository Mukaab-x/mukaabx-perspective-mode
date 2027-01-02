import type { Locale } from '../i18n/types'
import type { InteractiveZoneId } from '../world/constants'

export const ZONE_ORDER: ReadonlyArray<InteractiveZoneId> = [
  'hq',
  'consulting',
  'accounting',
  'erp',
  'platforms',
  'basmaTech',
  'redPower',
  'techDevCenter',
  'successPartners',
  'contact',
]

export const TOTAL_DISCOVERABLE_ZONES = ZONE_ORDER.length

export type ZoneCategory = 'about' | 'service' | 'project' | 'contact'

export interface ZoneContentEntry {
  readonly id: InteractiveZoneId
  readonly category: ZoneCategory
  readonly code: string
  readonly categoryLabel: string
  readonly title: string
  readonly subtitle: string
  readonly description: string
  readonly paragraphs: ReadonlyArray<string>
  readonly highlights: ReadonlyArray<string>
}

export interface ContactPlaceholderItem {
  readonly label: string
  readonly value: string
}

export interface WorkflowStepItem {
  readonly step: string
  readonly title: string
  readonly body: string
}

export interface MukaabSiteContent {
  readonly brand: {
    readonly name: string
    readonly establishedLabel: string
    readonly locationLabel: string
    readonly heroEyebrow: string
    readonly heroTitle: string
    readonly heroTagline: string
    readonly heroSubtitle: string
    readonly exploreProjectsCta: string
    readonly contactCta: string
    readonly gamerLinkLabel: string
    readonly overviewTitle: string
    readonly overviewItems: ReadonlyArray<{
      readonly id: InteractiveZoneId
      readonly code: string
      readonly title: string
      readonly body: string
    }>
  }
  readonly nav: {
    readonly primaryAria: string
    readonly mobileAria: string
    readonly about: string
    readonly services: string
    readonly projects: string
    readonly contact: string
    readonly menuOpenAria: string
    readonly menuCloseAria: string
  }
  readonly aboutSection: {
    readonly eyebrow: string
    readonly title: string
    readonly body: string
    readonly workflowTitle: string
    readonly workflowSteps: ReadonlyArray<WorkflowStepItem>
    readonly visitHqCta: string
  }
  readonly servicesSection: {
    readonly eyebrow: string
    readonly title: string
    readonly subtitle: string
    readonly meta: string
    readonly inspectIn3dLabel: string
  }
  readonly systemSection: {
    readonly eyebrow: string
    readonly title: string
    readonly body: string
    readonly nodes: ReadonlyArray<{
      readonly code: string
      readonly label: string
    }>
  }
  readonly projectsSection: {
    readonly eyebrow: string
    readonly title: string
    readonly intro: string
    readonly meta: string
    readonly visitIn3dLabel: string
    readonly diagramLabel: string
  }
  readonly experienceBanner: {
    readonly eyebrow: string
    readonly title: string
    readonly body: string
    readonly cta: string
  }
  readonly contactSection: {
    readonly eyebrow: string
    readonly title: string
    readonly subtitle: string
    readonly placeholders: ReadonlyArray<ContactPlaceholderItem>
    readonly formTitle: string
    readonly nameLabel: string
    readonly namePlaceholder: string
    readonly emailLabel: string
    readonly emailPlaceholder: string
    readonly topicLabel: string
    readonly topicPlaceholder: string
    readonly messageLabel: string
    readonly messagePlaceholder: string
    readonly submitLabel: string
    readonly validationError: string
    readonly emailError: string
    readonly confirmationTitle: string
    readonly confirmationBody: string
    readonly sendAnotherLabel: string
  }
  readonly zones: Record<InteractiveZoneId, ZoneContentEntry>
}

/**
 * Single source of truth for all Mukaab X bilingual copy.
 * Grounded directly in the supplied official company profile document (AR, 2 pages).
 * NO invented clients, statistics, achievements, certifications, or contact details.
 * Follows Brand Identity Guidelines (p.10): keeps «مكعب التحول» and «Mukaab X» separated
 * rather than combining both lockup names inside the same visual unit.
 */
export const MUKAAB_CONTENT = {
  ar: {
    brand: {
      name: 'مكعب التحول',
      establishedLabel: 'الأردن · تأسست عام 2025',
      locationLabel: 'الأردن',
      heroEyebrow: 'الاستشارات الإدارية وتقنية المعلومات',
      heroTitle: 'مكعب التحول',
      heroTagline: 'خبرة إدارية برؤية تقنية',
      heroSubtitle:
        'شركة أردنية متخصصة في الاستشارات الإدارية وتقنية المعلومات. نساعد المنشآت على تطوير إجراءاتها، ونبني البرامج والمنصات التي تحتاجها فرقها في العمل اليومي.',
      exploreProjectsCta: 'استكشف مشاريعنا',
      contactCta: 'تواصل معنا',
      gamerLinkLabel: 'جرّب استكشاف المقر في منظور اللاعب',
      overviewTitle: 'مجالات العمل الرئيسية',
      overviewItems: [
        {
          id: 'consulting',
          code: '01',
          title: 'الاستشارات الإدارية',
          body: 'مراجعة إجراءات العمل وتبسيط الخطوات وتوضيح الأدوار والمسؤوليات.',
        },
        {
          id: 'erp',
          code: '02',
          title: 'الأنظمة المحاسبية وERP',
          body: 'تنظيم الحسابات وربط أعمال الأقسام ببيانات مشتركة واضحة.',
        },
        {
          id: 'platforms',
          code: '03',
          title: 'المنصات الإلكترونية والتطبيقات',
          body: 'تطوير منتجات رقمية بدءاً من المشكلة حتى الاختبار والإطلاق.',
        },
      ],
    },
    nav: {
      primaryAria: 'التنقل الرئيسي',
      mobileAria: 'قائمة الجوال',
      about: 'من نحن',
      services: 'خدماتنا',
      projects: 'مشاريعنا',
      contact: 'تواصل معنا',
      menuOpenAria: 'فتح قائمة التنقل',
      menuCloseAria: 'إغلاق قائمة التنقل',
    },
    aboutSection: {
      eyebrow: 'من نحن',
      title: 'نبدأ العمل من داخل المنشأة',
      body: 'تأسست مكعب التحول في الأردن عام 2025. يبدأ عملنا من داخل المنشأة، بفهم المهام التي ينفّذها فريقها، والمعلومات التي يحتاجها، والخطوات التي تستغرق منه وقتاً وجهداً. ومن هذا الفهم، نحدّد مع العميل ما يمكن تحسينه إدارياً وما يحتاج إلى حل تقني، ثم نحوّل تلك الاحتياجات إلى برنامج أو منصة أو تطبيق.',
      workflowTitle: 'منهجية العمل',
      workflowSteps: [
        {
          step: '01',
          title: 'فهم المهام والمعلومات',
          body: 'دراسة العمل الفعلي داخل المنشأة، والمعلومات التي يحتاجها الفريق، ومواضع الوقت والجهد.',
        },
        {
          step: '02',
          title: 'تحديد التحسين الإداري والتقني',
          body: 'الاتفاق مع العميل على ما يُحسَّن إدارياً وما يحتاج إلى حل تقني واضح.',
        },
        {
          step: '03',
          title: 'تحويل الاحتياج إلى منتج',
          body: 'بناء برنامج أو منصة أو تطبيق يخدم العمل اليومي لفرق المنشأة.',
        },
      ],
      visitHqCta: 'استكشف المقر في منظور اللاعب',
    },
    servicesSection: {
      eyebrow: 'خدماتنا',
      title: 'حلول عملية لتنظيم العمل وبناء الأنظمة',
      subtitle:
        'أربعة مسارات متكاملة تجمع بين الخبرة الإدارية وتطوير البرمجيات والمنصات الرقمية.',
      meta: '4 خدمات',
      inspectIn3dLabel: 'عاين الجناح في منظور اللاعب',
    },
    systemSection: {
      eyebrow: 'التكامل بين الإدارة والتقنية',
      title: 'وحدات مترابطة تعمل كمنظومة واحدة',
      body: 'عندما تجتمع مراجعة الإجراءات الإدارية مع الأنظمة المحاسبية وحلول ERP والمنصات الرقمية، تنتقل المعلومات بين الأقسام دون تكرار أو فجوات، لتتحوّل التحديات اليومية إلى سير عمل واضح.',
      nodes: [
        { code: '01', label: 'توضيح الأدوار والإجراءات' },
        { code: '02', label: 'ضبط الحسابات اليومية' },
        { code: '03', label: 'بيانات مشتركة بين الأقسام' },
        { code: '04', label: 'منصات وتطبيقات عملية' },
      ],
    },
    projectsSection: {
      eyebrow: 'مشاريعنا الحالية',
      title: 'منتجات رقمية مبنية على أسئلة عملية',
      intro:
        'نعمل حالياً على بناء منتجات رقمية متكاملة في المملكة العربية السعودية. تشمل أعمالنا منصات للموارد البشرية ومنصة متخصصة لكراج المركبات. وفي كل مشروع ننطلق من سؤال عملي يخصّ مستخدميه، سواء كان موظفاً يعمل عن بُعد، أو مسؤولاً يتابع فريقه، أو فنياً يحتاج إلى معرفة الخدمة المطلوبة للمركبة التي أمامه.',
      meta: '3 مشاريع',
      visitIn3dLabel: 'زيارة المعلم في منظور اللاعب',
      diagramLabel: 'آلية العمل',
    },
    experienceBanner: {
      eyebrow: 'تجربة تفاعلية اختيارية',
      title: 'استكشف مكعب التحول من منظور اللاعب',
      body: 'إلى جانب هذا الموقع التعريفي، يمكنك التجوّل في ساحة ثلاثية الأبعاد تضم المقر الرئيسي وأجنحة الخدمات ومعالم المشاريع.',
      cta: 'دخول منظور اللاعب',
    },
    contactSection: {
      eyebrow: 'تواصل معنا',
      title: 'تحدّث معنا عن مشروعك',
      subtitle:
        'هل تحتاج منشأتك إلى تنظيم حساباتها، أو ربط إجراءات أقسامها، أو بناء منصة تخدم مجال عملها؟ حدّثنا عن التحدّي الذي يواجه فريقك أو الفكرة التي ترغب في تطويرها.',
      placeholders: [
        { label: 'البريد الإلكتروني', value: 'عنصر نائب — بانتظار البريد الرسمي' },
        { label: 'رقم الهاتف', value: 'عنصر نائب — بانتظار الرقم الرسمي' },
        { label: 'العنوان', value: 'الأردن — العنوان التفصيلي قيد الإضافة' },
      ],
      formTitle: 'أرسل تفاصيل مشروعك',
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'أدخل اسمك',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'name@example.com',
      topicLabel: 'موضوع الاستفسار',
      topicPlaceholder: 'مثال: استشارة إدارية، برنامج محاسبي، أو نظام ERP',
      messageLabel: 'الرسالة',
      messagePlaceholder: 'حدّثنا عن التحدّي الذي يواجه فريقك أو الفكرة التي ترغب في تطويرها...',
      submitLabel: 'تحدّث معنا عن مشروعك',
      validationError: 'يرجى تعبئة الاسم والبريد الإلكتروني والرسالة قبل الإرسال.',
      emailError: 'يرجى إدخال صيغة بريد إلكتروني صحيحة.',
      confirmationTitle: 'تم استلام رسالتك محلياً',
      confirmationBody:
        'شكراً لتواصلك. تم التحقق من بيانات النموذج بنجاح، وسيتم ربط الإرسال الفعلي عبر البريد الإلكتروني عند تزويد خدمة الاستقبال.',
      sendAnotherLabel: 'إرسال رسالة أخرى',
    },
    zones: {
      hq: {
        id: 'hq',
        category: 'about',
        code: 'HQ',
        categoryLabel: 'من نحن',
        title: 'مكعب التحول',
        subtitle: 'خبرة إدارية برؤية تقنية · الأردن 2025',
        description:
          'تأسست مكعب التحول في الأردن عام 2025. يبدأ عملنا من داخل المنشأة، بفهم المهام التي ينفّذها فريقها، والمعلومات التي يحتاجها، والخطوات التي تستغرق منه وقتاً وجهداً.',
        paragraphs: [
          'تأسست مكعب التحول في الأردن عام 2025. يبدأ عملنا من داخل المنشأة، بفهم المهام التي ينفّذها فريقها، والمعلومات التي يحتاجها، والخطوات التي تستغرق منه وقتاً وجهداً. ومن هذا الفهم، نحدّد مع العميل ما يمكن تحسينه إدارياً وما يحتاج إلى حل تقني، ثم نحوّل تلك الاحتياجات إلى برنامج أو منصة أو تطبيق.',
        ],
        highlights: [
          'تأسست في الأردن عام 2025.',
          'تجمع بين الاستشارات الإدارية وتقنية المعلومات.',
          'تحوّل احتياجات العمل إلى برامج ومنصات وتطبيقات عملية.',
        ],
      },
      consulting: {
        id: 'consulting',
        category: 'service',
        code: '01',
        categoryLabel: 'خدماتنا',
        title: 'الاستشارات الإدارية',
        subtitle: 'مراجعة الإجراءات وتوضيح الأدوار',
        description:
          'نساعد المنشآت على مراجعة إجراءات العمل وتحديد مواضع التأخير وتداخل المسؤوليات. ونعمل مع فرقها على تبسيط الخطوات وتوضيح الأدوار، بحيث يعرف كل فريق ما يحتاج إليه لإنجاز مهمته وكيف ينتقل العمل منه إلى الفريق التالي.',
        paragraphs: [
          'نساعد المنشآت على مراجعة إجراءات العمل وتحديد مواضع التأخير وتداخل المسؤوليات. ونعمل مع فرقها على تبسيط الخطوات وتوضيح الأدوار، بحيث يعرف كل فريق ما يحتاج إليه لإنجاز مهمته وكيف ينتقل العمل منه إلى الفريق التالي.',
        ],
        highlights: [
          'تحديد مواضع التأخير وتداخل المسؤوليات.',
          'تبسيط الخطوات وتوضيح انتقال العمل بين الفرق.',
        ],
      },
      accounting: {
        id: 'accounting',
        category: 'service',
        code: '02',
        categoryLabel: 'خدماتنا',
        title: 'برنامج محاسبي للمنشآت الصغيرة والمتوسطة',
        subtitle: 'تنظيم الحسابات ومتابعة الحركة المالية اليومية',
        description:
          'نقدّم برنامجاً يساعد أصحاب المنشآت وفرق المحاسبة على تنظيم الحسابات ومتابعة الإيرادات والمصروفات. والهدف أن يستطيع صاحب المنشأة الرجوع إلى بياناته المالية وفهم حركة أعماله اليومية واتخاذ قراراته على أساسها.',
        paragraphs: [
          'نقدّم برنامجاً يساعد أصحاب المنشآت وفرق المحاسبة على تنظيم الحسابات ومتابعة الإيرادات والمصروفات. والهدف أن يستطيع صاحب المنشأة الرجوع إلى بياناته المالية وفهم حركة أعماله اليومية واتخاذ قراراته على أساسها.',
        ],
        highlights: [
          'تنظيم الحسابات ومتابعة الإيرادات والمصروفات.',
          'تمكين صاحب المنشأة من فهم حركة أعماله اليومية.',
        ],
      },
      erp: {
        id: 'erp',
        category: 'service',
        code: '03',
        categoryLabel: 'خدماتنا',
        title: 'نظام تخطيط موارد المؤسسة (ERP)',
        subtitle: 'ربط المبيعات والمخزون والمحاسبة ببيانات مشتركة',
        description:
          'يربط نظام تخطيط موارد المؤسسة أعمال الأقسام التي تعتمد على بعضها، مثل المبيعات والمخزون والمحاسبة. فعندما يمرّ طلب العميل من قسم إلى آخر، تساعد البيانات المشتركة كل فريق على متابعة الطلب دون إعادة إدخال المعلومات في كل خطوة. ويسهّل ذلك على الإدارة معرفة أين وصلت المعاملة وما الذي تحتاجه لتكتمل.',
        paragraphs: [
          'يربط نظام تخطيط موارد المؤسسة أعمال الأقسام التي تعتمد على بعضها، مثل المبيعات والمخزون والمحاسبة. فعندما يمرّ طلب العميل من قسم إلى آخر، تساعد البيانات المشتركة كل فريق على متابعة الطلب دون إعادة إدخال المعلومات في كل خطوة. ويسهّل ذلك على الإدارة معرفة أين وصلت المعاملة وما الذي تحتاجه لتكتمل.',
        ],
        highlights: [
          'بيانات مشتركة دون إعادة إدخال المعلومات في كل خطوة.',
          'رؤية واضحة للإدارة حول حالة المعاملة وما تحتاجه لتكتمل.',
        ],
      },
      platforms: {
        id: 'platforms',
        category: 'service',
        code: '04',
        categoryLabel: 'خدماتنا',
        title: 'بناء المنصات الإلكترونية والتطبيقات',
        subtitle: 'من تحديد المشكلة إلى الاختبار والإطلاق',
        description:
          'نطوّر المنتج الرقمي بدءاً من تحديد المشكلة التي سيحلّها والفئة التي ستستخدمه. نرسم رحلة المستخدم، ونحدّد الوظائف الأساسية، ثم نصمّم الواجهات ونبرمجها ونختبرها حتى يصبح المنتج جاهزاً للإطلاق.',
        paragraphs: [
          'نطوّر المنتج الرقمي بدءاً من تحديد المشكلة التي سيحلّها والفئة التي ستستخدمه. نرسم رحلة المستخدم، ونحدّد الوظائف الأساسية، ثم نصمّم الواجهات ونبرمجها ونختبرها حتى يصبح المنتج جاهزاً للإطلاق.',
        ],
        highlights: [
          'رسم رحلة المستخدم وتحديد الوظائف الأساسية.',
          'تصميم الواجهات وبرمجتها واختبارها حتى جاهزية الإطلاق.',
        ],
      },
      basmaTech: {
        id: 'basmaTech',
        category: 'project',
        code: 'P1',
        categoryLabel: 'مشروع حالي',
        title: 'بصمة تك',
        subtitle: 'نظام العمل عن بُعد',
        description:
          'بصمة تك مشروع متخصص في تنظيم العمل عن بُعد. يخدم المشروع بيئة عمل قد يكون فيها الموظف ومديره وفريق الموارد البشرية في ثلاثة مواقع مختلفة، بينما يحتاج كل طرف إلى إجابات واضحة عن يوم العمل.',
        paragraphs: [
          'بصمة تك مشروع متخصص في تنظيم العمل عن بُعد. يخدم المشروع بيئة عمل قد يكون فيها الموظف ومديره وفريق الموارد البشرية في ثلاثة مواقع مختلفة، بينما يحتاج كل طرف إلى إجابات واضحة عن يوم العمل: ما المطلوب من الموظف اليوم؟ كيف يعرف المسؤول أين وصلت المهمة؟ وكيف تبقى إجراءات العمل واضحة للجميع عندما يتوزّع الفريق بين أكثر من موقع؟',
          'ينصبّ تركيزنا في بصمة تك على احتياجات الأطراف الثلاثة معاً. يحتاج الموظف إلى وضوح المهام والتوقعات، ويحتاج المدير إلى متابعة تقدّم العمل، ويحتاج فريق الموارد البشرية إلى إجراءات يمكن تطبيقها بصورة متسقة. ومن هنا تأتي فكرة المشروع بوصفه نظاماً متخصصاً في إدارة تجربة العمل عن بُعد، من منظور الموظف والمنشأة معاً.',
        ],
        highlights: [
          'وضوح المهام والتوقعات اليومية للموظف عن بُعد.',
          'متابعة تقدّم العمل للمدير وإجراءات متسقة للموارد البشرية.',
        ],
      },
      redPower: {
        id: 'redPower',
        category: 'project',
        code: 'P2',
        categoryLabel: 'مشروع حالي',
        title: 'ريد باور',
        subtitle: 'منصة لإدارة أعمال كراج المركبات',
        description:
          'تبدأ دورة العمل في الكراج باستقبال المركبة وفهم طلب صاحبها، ثم تنتقل إلى الفني الذي يفحصها ويحدّد الخدمة المطلوبة، وتنتهي بالتسليم.',
        paragraphs: [
          'تبدأ دورة العمل في الكراج باستقبال المركبة وفهم طلب صاحبها، ثم تنتقل إلى الفني الذي يفحصها ويحدّد الخدمة المطلوبة، وتنتهي بالتسليم. وبين هذه المراحل تتغيّر الجهة المسؤولة عن المركبة، بينما يبقى السؤال اليومي واحداً لدى فريق الاستقبال وصاحب المركبة على السواء: أين وصلت الخدمة؟',
          'تنطلق فكرة المنصة من جعل المركبة والخدمة المطلوبة محوراً لتنظيم العمل. فموظف الاستقبال يحتاج إلى معرفة آخر مستجدات الحالة ليجيب صاحب المركبة، والفني يحتاج إلى وصف واضح للطلب قبل أن يبدأ، والمسؤول عن الكراج يحتاج إلى رؤية الأعمال الجارية لمعرفة ما ينتظر الفحص أو التنفيذ أو التسليم. هذه التفاصيل هي التي توجّه تصميم تجربة استخدام تناسب الفريق داخل الكراج.',
        ],
        highlights: [
          'تنظيم دورة المركبة من الاستقبال والفحص حتى التسليم.',
          'متابعة حالة الخدمة لفريق الاستقبال والفني والمسؤول.',
        ],
      },
      techDevCenter: {
        id: 'techDevCenter',
        category: 'project',
        code: 'P3',
        categoryLabel: 'مشروع حالي',
        title: 'مركز ملتقى التقنية والتطوير',
        subtitle: 'مشروع ضمن أعمال مكعب X الحالية',
        description:
          'يأتي مركز ملتقى التقنية والتطوير ضمن المشاريع التي تعمل عليها مكعب X حالياً. وفي سياق العمل مع المراكز، نولي اهتماماً للصلة بين الخدمة كما يراها المستفيد والإجراءات التي ينفّذها الفريق لتقديمها.',
        paragraphs: [
          'يأتي مركز ملتقى التقنية والتطوير ضمن المشاريع التي تعمل عليها مكعب X حالياً. وفي سياق العمل مع المراكز، نولي اهتماماً للصلة بين الخدمة كما يراها المستفيد والإجراءات التي ينفّذها الفريق لتقديمها. فالمستفيد يريد أن يعرف كيف يبدأ وما الخطوة التالية، بينما يحتاج الفريق إلى معلومات واضحة تمكّنه من متابعة الطلب وإنجازه. وهذه العلاقة بين احتياجات المستخدم وتنظيم العمل الداخلي هي نقطة الالتقاء بين خبرتنا الإدارية والتقنية.',
        ],
        highlights: [
          'مواءمة تجربة المستفيد مع خطوات تقديم الخدمة الداخلية.',
          'توضيح المعلومات اللازمة للفريق لمتابعة الطلب وإنجازه.',
        ],
      },
      successPartners: {
        id: 'successPartners',
        category: 'project',
        code: 'SP',
        categoryLabel: 'عملاؤنا',
        title: 'شركاء النجاح',
        subtitle: 'الشركة الأم والمشاريع الحالية',
        description:
          'يستعرض هذا الجناح الجهات والمشاريع الحالية الموثّقة ضمن محفظة مكعب X: قمرة الرائدة (الشركة الأم)، وبصمة تك، وريد باور، ومركز ملتقى التقنية والتطوير.',
        paragraphs: [],
        highlights: [
          'قمرة الرائدة (Qamrah Pioneer) — الشركة الأم لبصمة تك وريد باور.',
          'بصمة تك (Basma Tech) — إدارة العمل عن بُعد.',
          'ريد باور (Red Power) — منصة لإدارة أعمال كراج المركبات.',
          'مركز ملتقى التقنية والتطوير (Multaqa Technology & Development Center).',
        ],
      },
      contact: {
        id: 'contact',
        category: 'contact',
        code: 'CO',
        categoryLabel: 'اتصل بنا',
        title: 'تحدّث معنا عن مشروعك',
        subtitle: 'نموذج الاستفسار وبيانات التواصل',
        description:
          'هل تحتاج منشأتك إلى تنظيم حساباتها، أو ربط إجراءات أقسامها، أو بناء منصة تخدم مجال عملها؟ حدّثنا عن التحدّي الذي يواجه فريقك أو الفكرة التي ترغب في تطويرها.',
        paragraphs: [],
        highlights: [],
      },
    },
  },
  en: {
    brand: {
      name: 'Mukaab X',
      establishedLabel: 'Jordan · Established 2025',
      locationLabel: 'Jordan',
      heroEyebrow: 'Management Consulting & IT Solutions',
      heroTitle: 'Mukaab X',
      heroTagline: 'Management expertise with a technical vision',
      heroSubtitle:
        'A Jordanian firm specializing in management consulting and information technology. We help organizations refine their workflows and build the software and platforms their teams rely on every day.',
      exploreProjectsCta: 'Explore Our Projects',
      contactCta: 'Contact Us',
      gamerLinkLabel: "Explore our headquarters in Gamer's Perspective",
      overviewTitle: 'Core Areas of Work',
      overviewItems: [
        {
          id: 'consulting',
          code: '01',
          title: 'Management Consulting',
          body: 'Reviewing workflows, simplifying steps, and clarifying team roles.',
        },
        {
          id: 'erp',
          code: '02',
          title: 'Accounting & ERP Systems',
          body: 'Organizing accounts and connecting departments around shared data.',
        },
        {
          id: 'platforms',
          code: '03',
          title: 'Digital Platforms & Apps',
          body: 'Building digital products from problem definition through testing and launch.',
        },
      ],
    },
    nav: {
      primaryAria: 'Primary navigation',
      mobileAria: 'Mobile navigation',
      about: 'About',
      services: 'Services',
      projects: 'Projects',
      contact: 'Contact',
      menuOpenAria: 'Open navigation menu',
      menuCloseAria: 'Close navigation menu',
    },
    aboutSection: {
      eyebrow: 'About',
      title: 'We start from inside the organization',
      body: 'Mukaab X was established in Jordan in 2025. Our work begins inside the organization—understanding the tasks each team performs, the information they need, and the steps that consume time and effort. From there, we work with the client to identify what should improve operationally and what calls for a technical solution, turning those needs into software, a platform, or an application.',
      workflowTitle: 'How We Work',
      workflowSteps: [
        {
          step: '01',
          title: 'Understand Tasks & Information',
          body: 'Observing real internal work, the information teams need, and where time and effort are spent.',
        },
        {
          step: '02',
          title: 'Separate Process & Technical Needs',
          body: 'Agreeing with the client on what improves through management structure and what requires software.',
        },
        {
          step: '03',
          title: 'Build Practical Software',
          body: 'Translating approved needs into a focused program, platform, or application for daily use.',
        },
      ],
      visitHqCta: "Explore HQ in Gamer's Perspective",
    },
    servicesSection: {
      eyebrow: 'Services',
      title: 'Practical solutions for workflows and systems',
      subtitle:
        'Four focused service lines uniting management expertise with software and platform delivery.',
      meta: '4 Services',
      inspectIn3dLabel: "Inspect in Gamer's Perspective",
    },
    systemSection: {
      eyebrow: 'Connected System',
      title: 'Distinct modules operating as one coherent structure',
      body: 'When clear operational procedures connect with accounting software, ERP workflows, and custom digital platforms, information moves across teams without duplicate entry—turning daily bottlenecks into transparent operations.',
      nodes: [
        { code: '01', label: 'Clear Roles & Workflows' },
        { code: '02', label: 'Daily Financial Clarity' },
        { code: '03', label: 'Shared Cross-Team Data' },
        { code: '04', label: 'Purpose-Built Platforms' },
      ],
    },
    projectsSection: {
      eyebrow: 'Current Projects',
      title: 'Digital products built around practical questions',
      intro:
        'We are currently building integrated digital products in Saudi Arabia, including human resources platforms and a specialized garage management platform. Every project starts with a practical question affecting its users—whether a remote employee, a manager tracking team progress, or a technician checking what service a vehicle requires.',
      meta: '3 Projects',
      visitIn3dLabel: "Visit in Gamer's Perspective",
      diagramLabel: 'Workflow',
    },
    experienceBanner: {
      eyebrow: 'Optional Interactive Experience',
      title: "Explore Mukaab X in Gamer's Perspective",
      body: 'Alongside this corporate website, you can walk through a stylized 3D courtyard featuring our headquarters, service pavilions, and project landmarks.',
      cta: "Enter Gamer's Perspective",
    },
    contactSection: {
      eyebrow: 'Contact',
      title: 'Talk to us about your project',
      subtitle:
        'Does your organization need to organize its accounts, connect department workflows, or build a platform tailored to its field? Tell us about the challenge your team faces or the idea you want to develop.',
      placeholders: [
        { label: 'Email', value: 'Placeholder — official email pending' },
        { label: 'Phone', value: 'Placeholder — official phone pending' },
        { label: 'Address', value: 'Jordan — full address pending' },
      ],
      formTitle: 'Send Project Details',
      nameLabel: 'Full Name',
      namePlaceholder: 'Enter your name',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@example.com',
      topicLabel: 'Inquiry Topic',
      topicPlaceholder: 'e.g., Management Consulting, Accounting, or ERP',
      messageLabel: 'Message',
      messagePlaceholder: 'Tell us about the challenge your team faces or the idea you want to develop...',
      submitLabel: 'Talk to us about your project',
      validationError: 'Please complete your name, email address, and message before submitting.',
      emailError: 'Please enter a valid email address.',
      confirmationTitle: 'Inquiry received locally',
      confirmationBody:
        'Thank you for reaching out. Your form passed validation—backend email delivery will be connected once the receiving endpoint is provided.',
      sendAnotherLabel: 'Send another message',
    },
    zones: {
      hq: {
        id: 'hq',
        category: 'about',
        code: 'HQ',
        categoryLabel: 'About',
        title: 'Mukaab X',
        subtitle: 'Management expertise with a technical vision · Jordan 2025',
        description:
          'Mukaab X was established in Jordan in 2025. Our work begins inside the organization—understanding the tasks each team performs, the information they need, and the steps that consume time and effort.',
        paragraphs: [
          'Mukaab X was established in Jordan in 2025. Our work begins inside the organization—understanding the tasks each team performs, the information they need, and the steps that consume time and effort. From there, we work with the client to identify what should improve operationally and what calls for a technical solution, turning those needs into software, a platform, or an application.',
        ],
        highlights: [
          'Established in Jordan in 2025.',
          'Combines management consulting with information technology.',
          'Turns operational needs into practical software, platforms, and applications.',
        ],
      },
      consulting: {
        id: 'consulting',
        category: 'service',
        code: '01',
        categoryLabel: 'Service',
        title: 'Management Consulting',
        subtitle: 'Workflow review & role clarity',
        description:
          'We help organizations review work procedures and identify delays and overlapping responsibilities. We work alongside teams to simplify steps and clarify roles so each team knows what it needs to complete a task and how work hands off to the next team.',
        paragraphs: [
          'We help organizations review work procedures and identify delays and overlapping responsibilities. We work alongside teams to simplify steps and clarify roles so each team knows what it needs to complete a task and how work hands off to the next team.',
        ],
        highlights: [
          'Identifying delays and overlapping responsibilities.',
          'Simplifying steps and clarifying handoffs across teams.',
        ],
      },
      accounting: {
        id: 'accounting',
        category: 'service',
        code: '02',
        categoryLabel: 'Service',
        title: 'Accounting Software for SMEs',
        subtitle: 'Accounts, revenues, and daily financial clarity',
        description:
          'We provide software that helps business owners and accounting teams organize accounts and track revenues and expenses—enabling owners to review their financial data, understand daily business activity, and make informed decisions.',
        paragraphs: [
          'We provide software that helps business owners and accounting teams organize accounts and track revenues and expenses—enabling owners to review their financial data, understand daily business activity, and make informed decisions.',
        ],
        highlights: [
          'Organizing accounts and tracking revenues and expenses.',
          'Clear daily financial visibility for business owners.',
        ],
      },
      erp: {
        id: 'erp',
        category: 'service',
        code: '03',
        categoryLabel: 'Service',
        title: 'Enterprise Resource Planning (ERP)',
        subtitle: 'Connecting sales, inventory, and accounting',
        description:
          'An ERP system connects interdependent departments such as sales, inventory, and accounting. As a customer request moves between teams, shared data lets every team track progress without re-entering information at each step—giving management clear visibility into where each transaction stands.',
        paragraphs: [
          'An ERP system connects interdependent departments such as sales, inventory, and accounting. As a customer request moves between teams, shared data lets every team track progress without re-entering information at each step—giving management clear visibility into where each transaction stands.',
        ],
        highlights: [
          'Shared data across departments without duplicate entry.',
          'Clear management visibility into transaction status.',
        ],
      },
      platforms: {
        id: 'platforms',
        category: 'service',
        code: '04',
        categoryLabel: 'Service',
        title: 'Digital Platforms & Applications',
        subtitle: 'From problem definition to testing and launch',
        description:
          'We develop digital products starting from the problem they solve and the audience they serve. We map the user journey, define core functions, then design, engineer, and test the interfaces until the product is ready for launch.',
        paragraphs: [
          'We develop digital products starting from the problem they solve and the audience they serve. We map the user journey, define core functions, then design, engineer, and test the interfaces until the product is ready for launch.',
        ],
        highlights: [
          'User journey mapping and core feature definition.',
          'Interface design, engineering, and testing through launch readiness.',
        ],
      },
      basmaTech: {
        id: 'basmaTech',
        category: 'project',
        code: 'P1',
        categoryLabel: 'Current Project',
        title: 'Basma Tech',
        subtitle: 'Remote Work Management System',
        description:
          'Basma Tech specializes in organizing remote work in environments where an employee, their manager, and the HR team may operate across three different locations—each needing clear answers about the workday.',
        paragraphs: [
          'Basma Tech specializes in organizing remote work in environments where an employee, their manager, and the HR team may operate across three different locations—each needing clear answers about the workday: What is expected today? How does a manager track progress? And how do procedures stay consistent across distributed teams?',
          'Our focus brings all three perspectives together: clear daily expectations for employees, progress visibility for managers, and consistently applied procedures for HR—treating remote work from both the employee and organization viewpoints.',
        ],
        highlights: [
          'Clear daily tasks and expectations for remote employees.',
          'Progress visibility for managers and consistent HR procedures.',
        ],
      },
      redPower: {
        id: 'redPower',
        category: 'project',
        code: 'P2',
        categoryLabel: 'Current Project',
        title: 'Red Power',
        subtitle: 'Garage Operations Management Platform',
        description:
          'A garage workflow starts when a vehicle is received and the owner’s request is understood, moves to the technician who inspects it and defines the service, and finishes at handover.',
        paragraphs: [
          'A garage workflow starts when a vehicle is received and the owner’s request is understood, moves to the technician who inspects it and defines the service, and finishes at handover. Across those stages, responsibility changes hands—yet reception and the vehicle owner ask the same daily question: where is the service now?',
          'The platform centers the workflow around the vehicle and its requested service. Reception sees live status updates, technicians receive a clear service brief before starting, and the garage supervisor views ongoing work waiting for inspection, execution, or handover.',
        ],
        highlights: [
          'Coordinates vehicle flow from reception through inspection and handover.',
          'Shared visibility for reception, technicians, and garage supervisors.',
        ],
      },
      techDevCenter: {
        id: 'techDevCenter',
        category: 'project',
        code: 'P3',
        categoryLabel: 'Current Project',
        title: 'Multaqa Technology & Development Center',
        subtitle: 'Active Mukaab X Project',
        description:
          'Multaqa Technology & Development Center is part of our active project portfolio. When working with service centers, we focus on the link between how beneficiaries experience a service and the internal steps teams run to deliver it.',
        paragraphs: [
          'Multaqa Technology & Development Center is part of our active project portfolio. When working with service centers, we focus on the link between how beneficiaries experience a service and the internal steps teams run to deliver it. Beneficiaries want to know how to start and what comes next; teams need clear information to follow up and complete each request—the meeting point of our management and technical expertise.',
        ],
        highlights: [
          'Aligns beneficiary clarity with internal service-delivery steps.',
          'Gives teams clear information to track and finish requests.',
        ],
      },
      successPartners: {
        id: 'successPartners',
        category: 'project',
        code: 'SP',
        categoryLabel: 'Our Clients',
        title: 'Success Partners',
        subtitle: 'Parent company & active projects',
        description:
          'This exhibition showcases the documented entities and active projects in the Mukaab X portfolio: Qamrah Pioneer (parent company), Basma Tech, Red Power, and Multaqa Technology & Development Center.',
        paragraphs: [],
        highlights: [
          'Qamrah Pioneer — Parent company of Basma Tech and Red Power.',
          'Basma Tech — Remote work management.',
          'Red Power — Garage operations management platform.',
          'Multaqa Technology & Development Center.',
        ],
      },
      contact: {
        id: 'contact',
        category: 'contact',
        code: 'CO',
        categoryLabel: 'Contact Us',
        title: 'Talk to us about your project',
        subtitle: 'Inquiry form and official placeholders',
        description:
          'Does your organization need to organize its accounts, connect department workflows, or build a platform tailored to its field? Tell us about the challenge your team faces or the idea you want to develop.',
        paragraphs: [],
        highlights: [],
      },
    },
  },
} as const satisfies Record<Locale, MukaabSiteContent>
