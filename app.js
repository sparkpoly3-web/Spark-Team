/* =========================================================
   Spark Team — المنطق الرئيسي (Vanilla JavaScript صافي)
   ========================================================= */

/* ---------------------------------------------------------
   1) إعدادات الربط والتحكم (عدّل هذه القيم فقط عند الربط الحقيقي)
   --------------------------------------------------------- */

// تم تعطيل البيانات التجريبية للربط المباشر مع Google Sheet الحي
const USE_MOCK_DATA = false;

// يمكن تفعيل أداة رسم نقاط الضغط هنا أو بإضافة ?debug=1 لرابط الصفحة
const DEBUG_HOTSPOTS = false;

// معرّف ملف Google Sheet الرئيسي وباني روابط تصدير CSV مع headers=1
const SHEET_ID = "1uoyZUvgzh8_JhSXKa-VJaYvcjKDIrPnRX86vDqbiArY";

function buildSheetCsvUrl(sheetName) {
  return `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(sheetName)}`;
}

// روابط النشر CSV المباشرة لكل تبويب من تبويبات Google Sheet الخمسة
const SHEET_CSV_URLS = {
  daily: buildSheetCsvUrl("الروابط اليومية"),                       // الأعمدة (3): الخدمة | الوصف / ملاحظة | الرابط URL
  shared: buildSheetCsvUrl("المواد المشتركة"),                      // الأعمدة (9): اسم المادة | الاسم بالخطط الأخرى / ملاحظة | الكتاب | حل الكتاب | الشروحات | الملخصات والسلايدات | سنوات ميد | سنوات فاينل | روابط إضافية / ملاحظات
  power: buildSheetCsvUrl("هندسة الطاقة الكهربائية"),               // الأعمدة (9): اسم المادة | النوع / ملاحظة | الكتاب | حل الكتاب | الشروحات | الملخصات والسلايدات | سنوات ميد | سنوات فاينل | روابط إضافية / ملاحظات
  communications: buildSheetCsvUrl("هندسة الاتصالات"),              // الأعمدة (9): اسم المادة | النوع / ملاحظة | الكتاب | حل الكتاب | الشروحات | الملخصات والسلايدات | سنوات ميد | سنوات فاينل | روابط إضافية / ملاحظات
  technology: buildSheetCsvUrl("تكنولوجيا الطاقة الكهربائية")       // الأعمدة (11): السنة / الفصل | اسم المادة | الساعات | ملاحظة / مشترك | الكتاب | حل الكتاب | الشروحات | الملخصات والسلايدات | سنوات ميد | سنوات فاينل | روابط إضافية / ملاحظات
};

const CACHE_KEY = "spark_team_data_v2";
const THEME_KEY = "spark_theme";

/* ---------------------------------------------------------
   2) بيانات الخطط الدراسية الثابتة
   --------------------------------------------------------- */
const PLANS = {
  communications: {
    id: "communications",
    title: "هندسة الاتصالات",
    shortTitle: "اتصالات",
    meta: "خطة بكالوريوس",
    image: "assets/plan-communications.png",
    alt: "الخطة الشجرية لتخصص هندسة الاتصالات"
  },
  power: {
    id: "power",
    title: "هندسة الطاقة الكهربائية",
    shortTitle: "طاقة كهربائية",
    meta: "خطة بكالوريوس",
    image: "assets/plan-power.png",
    alt: "الخطة الشجرية لتخصص هندسة الطاقة الكهربائية"
  },
  technology: {
    id: "technology",
    title: "تكنولوجيا الطاقة الكهربائية",
    shortTitle: "تكنولوجيا الطاقة",
    meta: "تقني - خطة 2026",
    image: "assets/plan-technology.png",
    alt: "الخطة الدراسية لتخصص تكنولوجيا الطاقة الكهربائية (تقني - خطة 2026)"
  }
};

/* ---------------------------------------------------------
   3) أيقونات SVG داخلية (صفر اعتماد على مكتبات خارجية)
   --------------------------------------------------------- */
const ICONS = {
  external: '<svg class="resource-ext-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  portal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
  elearning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></svg>',
  schedule: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>',
  medical: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 18v-6"/><path d="M9 15h6"/></svg>',
  gpa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><path d="M16 14v4"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
  solution: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
  slides: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="8" x2="16" y1="13" y2="13"/><line x1="8" x2="16" y1="17" y2="17"/></svg>',
  mid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  final: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
};

const RESOURCE_FIELDS = [
  { key: "book", label: "الكتاب", icon: "book" },
  { key: "solution", label: "حل الكتاب", icon: "solution" },
  { key: "videos", label: "الشروحات", icon: "video" },
  { key: "summaries", label: "الملخصات والسلايدات", icon: "slides" },
  { key: "mid", label: "سنوات ميد", icon: "mid" },
  { key: "final", label: "سنوات فاينل", icon: "final" }
];

/* ---------------------------------------------------------
   4) البيانات التجريبية المنظمة (تعمل عند USE_MOCK_DATA = true)
   --------------------------------------------------------- */
const MOCK_RAW_DATA = {
  // تبويب الروابط اليومية [الخدمة | الوصف / ملاحظة | الرابط URL]
  dailyRows: [
    ["الخدمة", "الوصف / ملاحظة", "الرابط URL"],
    ["بوابة الطالب - سيرفر 1", "الخادم الأول لبوابة التسجيل", "http://appsrv2.fet.edu.jo:7777/reg_new/index.jsp"],
    ["بوابة الطالب - سيرفر 2", "الخادم الثاني لبوابة التسجيل - بديل", "http://appserver.fet.edu.jo:7778/reg_new/index.jsp"],
    ["الإيليرنينج", "منصة التعلم الإلكتروني", "https://s2.ebalqa.courses/fet/login/index.php"],
    ["جريدة المواد", "الاطلاع على جدول المواد المطروحة", "http://appserver.fet.edu.jo:7778/courses/index.jsp"],
    ["تقديم عذر طبي للامتحانات", "نموذج تقديم الأعذار الطبية", "http://appserver.fet.edu.jo:7778/obligation/login.jsp"],
    ["حساب المعدل", "حساب المعدل الفصلي والتراكمي", "https://app2.bau.edu.jo:7799/courses/index.jsp?param=1"]
  ],

  // تبويب المواد المشتركة (9 أعمدة)
  sharedRows: [
    ["اسم المادة", "الاسم بالخطط الأخرى / ملاحظة", "الكتاب", "حل الكتاب", "الشروحات", "الملخصات والسلايدات", "سنوات ميد", "سنوات فاينل", "روابط إضافية / ملاحظات"],
    [
      "التفاضل والتكامل 1",
      "كالكولاس 1 / Calculus 1",
      "https://example.com/spark-demo/calc1-book",
      "https://example.com/spark-demo/calc1-solution",
      "https://example.com/spark-demo/calc1-videos",
      "https://example.com/spark-demo/calc1-slides",
      "https://example.com/spark-demo/calc1-mid",
      "https://example.com/spark-demo/calc1-final",
      "يُنصح بمتابعة سلسلة التمارين المحلولة قبل امتحان الميد."
    ],
    [
      "دوائر كهربائية 1",
      "دارات كهربائية / سيركت 1 / Circuits 1",
      "https://example.com/spark-demo/circuits1-book",
      "https://example.com/spark-demo/circuits1-solution",
      "https://example.com/spark-demo/circuits1-videos",
      "https://example.com/spark-demo/circuits1-slides",
      "https://example.com/spark-demo/circuits1-mid",
      "https://example.com/spark-demo/circuits1-final",
      "ملخص القوانين: https://example.com/spark-demo/circuits1-cheatsheet\nدوسية إضافية: https://example.com/spark-demo/circuits1-notes"
    ],
    [
      "كهرو مغناطيسية 1",
      "كهرومغناطيسية / مجالات كهرومغناطيسية",
      "https://example.com/spark-demo/em1-book",
      "https://example.com/spark-demo/em1-solution",
      "https://example.com/spark-demo/em1-videos",
      "https://example.com/spark-demo/em1-slides",
      "https://example.com/spark-demo/em1-mid",
      "",
      "مرجع المتجهات والإحداثيات: https://example.com/spark-demo/em1-vectors"
    ],
    [
      "علوم عسكرية",
      "عسكرية / متطلب جامعة",
      "",
      "",
      "https://example.com/spark-demo/military-videos",
      "https://example.com/spark-demo/military-summary",
      "https://example.com/spark-demo/military-mid",
      "https://example.com/spark-demo/military-final",
      "بنك أسئلة تدريبي: https://example.com/spark-demo/military-bank"
    ],
    [
      "التربية الوطنية والمسؤولية المجتمعية",
      "تربية وطنية / وطنية",
      "",
      "",
      "",
      "https://example.com/spark-demo/national-summary",
      "https://example.com/spark-demo/national-mid",
      "https://example.com/spark-demo/national-final",
      "المادة متطلب جامعة مشترك بين جميع التخصصات."
    ],
    [
      "الفيزياء العامة 1",
      "فيزياء 1 / Physics 1",
      "https://example.com/spark-demo/phys1-book",
      "https://example.com/spark-demo/phys1-solution",
      "https://example.com/spark-demo/phys1-videos",
      "https://example.com/spark-demo/phys1-slides",
      "https://example.com/spark-demo/phys1-mid",
      "https://example.com/spark-demo/phys1-final",
      ""
    ]
  ],

  // تبويب هندسة الاتصالات (9 أعمدة)
  communicationsRows: [
    ["اسم المادة", "النوع / ملاحظة", "الكتاب", "حل الكتاب", "الشروحات", "الملخصات والسلايدات", "سنوات ميد", "سنوات فاينل", "روابط إضافية / ملاحظات"],
    ["التفاضل والتكامل 1", "متطلب كلية - مشترك", "", "", "", "", "", "", ""],
    ["التربية الوطنية والمسؤولية المجتمعية", "متطلب جامعة - مشترك", "", "", "", "", "", "", ""],
    ["دوائر كهربائية 1", "متطلب تخصص - مشترك", "", "", "", "", "", "", ""],
    ["كهرو مغناطيسية 1", "متطلب تخصص - مشترك", "", "", "", "", "", "", ""],
    [
      "اتصالات تشابهية",
      "إجباري تخصص",
      "https://example.com/spark-demo/analog-book",
      "https://example.com/spark-demo/analog-solution",
      "https://example.com/spark-demo/analog-videos",
      "https://example.com/spark-demo/analog-slides",
      "https://example.com/spark-demo/analog-mid",
      "https://example.com/spark-demo/analog-final",
      "قوانين التضمين: https://example.com/spark-demo/analog-mod"
    ],
    [
      "هوائيات وانتشار الامواج",
      "إجباري تخصص",
      "https://example.com/spark-demo/antennas-book",
      "",
      "https://example.com/spark-demo/antennas-videos",
      "https://example.com/spark-demo/antennas-slides",
      "https://example.com/spark-demo/antennas-mid",
      "https://example.com/spark-demo/antennas-final",
      "https://example.com/spark-demo/antennas-smith-chart, https://example.com/spark-demo/antennas-lab-guide\nتأكد من طباعة مخطط سميث قبل الامتحان."
    ],
    [
      "اتصالات رقمية",
      "إجباري تخصص",
      "", "", "", "", "", "", ""
    ],
    ["علوم عسكرية", "متطلب جامعة - مشترك", "", "", "", "", "", "", ""]
  ],

  // تبويب هندسة الطاقة الكهربائية (9 أعمدة)
  powerRows: [
    ["اسم المادة", "النوع / ملاحظة", "الكتاب", "حل الكتاب", "الشروحات", "الملخصات والسلايدات", "سنوات ميد", "سنوات فاينل", "روابط إضافية / ملاحظات"],
    ["التفاضل والتكامل 1", "متطلب كلية - مشترك", "", "", "", "", "", "", ""],
    ["التربية الوطنية والمسؤولية المجتمعية", "متطلب جامعة - مشترك", "", "", "", "", "", "", ""],
    ["دوائر كهربائية 1", "متطلب تخصص - مشترك", "", "", "", "", "", "", ""],
    ["كهرو مغناطيسية 1", "متطلب تخصص - مشترك", "", "", "", "", "", "", ""],
    [
      "تحليل انظمة القوى 1",
      "إجباري تخصص",
      "https://example.com/spark-demo/psa1-book",
      "https://example.com/spark-demo/psa1-solution",
      "https://example.com/spark-demo/psa1-videos",
      "https://example.com/spark-demo/psa1-slides",
      "https://example.com/spark-demo/psa1-mid",
      "https://example.com/spark-demo/psa1-final",
      "أمثلة Per-Unit المحلولة: https://example.com/spark-demo/psa1-pu\nتُعتبر هذه المادة أساساً لتحليل أنظمة القوى 2."
    ],
    [
      "الكترونيات القدرة",
      "إجباري تخصص",
      "https://example.com/spark-demo/pe-book",
      "https://example.com/spark-demo/pe-solution",
      "https://example.com/spark-demo/pe-videos",
      "https://example.com/spark-demo/pe-slides",
      "",
      "https://example.com/spark-demo/pe-final",
      "ملخص الدوائر التقويمية: https://example.com/spark-demo/pe-rectifiers"
    ],
    [
      "آلات كهربائية 1",
      "إجباري تخصص",
      "", "", "", "", "", "", ""
    ],
    ["علوم عسكرية", "متطلب جامعة - مشترك", "", "", "", "", "", "", ""]
  ],

  // تبويب تكنولوجيا الطاقة الكهربائية (11 عموداً)
  technologyRows: [
    ["السنة / الفصل", "اسم المادة", "الساعات", "ملاحظة / مشترك", "الكتاب", "حل الكتاب", "الشروحات", "الملخصات والسلايدات", "سنوات ميد", "سنوات فاينل", "روابط إضافية / ملاحظات"],
    ["السنة الأولى - الفصل الأول", "التفاضل والتكامل 1", "3", "مشترك", "", "", "", "", "", "", ""],
    ["السنة الأولى - الفصل الأول", "التربية الوطنية والمسؤولية المجتمعية", "3", "مشترك", "", "", "", "", "", "", ""],
    ["السنة الأولى - الفصل الأول", "علوم عسكرية", "3", "مشترك", "", "", "", "", "", "", ""],
    ["السنة الأولى - الفصل الثاني", "دارات كهربائية", "3", "مشترك (يُطابق دوائر كهربائية 1)", "", "", "", "", "", "", ""],
    ["السنة الأولى - الفصل الثاني", "الفيزياء العامة 1", "3", "مشترك", "", "", "", "", "", "", ""],
    [
      "السنة الثانية - الفصل الأول",
      "تكنولوجيا الطاقة المتجددة",
      "3",
      "إجباري تخصص",
      "https://example.com/spark-demo/renew-book",
      "",
      "https://example.com/spark-demo/renew-videos",
      "https://example.com/spark-demo/renew-slides",
      "https://example.com/spark-demo/renew-mid",
      "https://example.com/spark-demo/renew-final",
      "مرجع الطاقة الشمسية: https://example.com/spark-demo/solar-ref\nمرجع طاقة الرياح: https://example.com/spark-demo/wind-ref"
    ],
    [
      "السنة الثانية - الفصل الأول",
      "الكترونيات القدرة",
      "3",
      "إجباري تخصص",
      "https://example.com/spark-demo/tech-pe-book",
      "",
      "https://example.com/spark-demo/tech-pe-videos",
      "https://example.com/spark-demo/tech-pe-slides",
      "",
      "",
      "تركّز هذه النسخة على التطبيقات العملية لمحولات الطاقة."
    ],
    ["السنة الثانية - الفصل الثاني", "مشروع تخرج تطبيقي", "3", "إجباري تخصص", "", "", "", "", "", "", ""]
  ]
};

/* ---------------------------------------------------------
   5) حالة التطبيق
   --------------------------------------------------------- */
const params = new URLSearchParams(window.location.search);
const isDebugMode = DEBUG_HOTSPOTS || params.get("debug") === "1";

const state = {
  activePlan: "communications",
  activeView: "interactive", // 'interactive' | 'list'
  activeFilter: "all",
  dirFilter: "all", // 'all' | 'shared' | 'communications' | 'power' | 'technology'
  dirQuery: "",
  data: null,
  lastUpdated: null,
  dataSource: "mock", // 'mock' | 'cache' | 'live'
  searchIndex: [],
  highlightedSearchIndex: -1,
  lastModalTrigger: null,
  // حالة عارض الصورة التفاعلي
  zoom: 1,
  minZoom: 1,
  maxZoom: 4.5,
  panX: 0,
  panY: 0,
  // حالة Debug
  debugTool: "draw", // 'draw' | 'pan'
  debugAddedHotspots: {
    communications: [],
    power: [],
    technology: []
  },
  pendingRect: null
};

/* ---------------------------------------------------------
   6) أدوات التطبيع النصي العربي وتحليل CSV
   --------------------------------------------------------- */
function normalizeArabic(value) {
  if (!value) return "";
  return String(value)
    // تحويل الأرقام العربية الهندية إلى إنجليزية
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    // إزالة التشكيل والتطويل
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    // توحيد الألف والهمزات والياء والتاء المربوطة
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    // إزالة علامات الترقيم الشائعة مع الإبقاء على المسافات
    .replace(/[()[\]{}\-_\/\\،,:;|."'!؟?]/g, " ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * محلل CSV متكامل متوافق مع RFC 4180:
 * يدعم علامات التنصيص، الفواصل داخل الخلايا، الأسطر الجديدة داخل الخلايا،
 * وعلامات التنصيص المزدوجة الهاربة ("").
 */
function parseCSV(text) {
  if (!text) return [];
  const input = String(text).replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field.trim());
      field = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field.trim());
      field = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }

  // دفع آخر خلية/صف
  if (field !== "" || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c !== "")) rows.push(row);
  }

  return rows;
}

function safeTrim(v) {
  return v == null ? "" : String(v).trim();
}

function normalizeUrl(raw) {
  const url = safeTrim(raw);
  if (!url) return "";
  // الإبقاء على http:// كما هو للروابط الجامعية وعدم تحويله أبداً إلى https://
  if (/^https?:\/\//i.test(url)) return url;
  if (/^www\./i.test(url)) return "https://" + url;
  return "";
}

function isUrlString(value) {
  return /^(https?:\/\/|www\.)\S+$/i.test(safeTrim(value));
}

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isLikelyHeaderRow(row, keywords) {
  if (!row || !row.length) return false;
  const joined = normalizeArabic(row.join(" "));
  return keywords.some((kw) => joined.includes(normalizeArabic(kw)));
}

/* ---------------------------------------------------------
   7) معالجة البيانات من الجداول الخمسة + منطق ربط المواد المشتركة
   --------------------------------------------------------- */
function pickDailyIcon(title) {
  const norm = normalizeArabic(title);
  if (norm.includes("بوابه الطالب") || norm.includes("تسجيل")) return "portal";
  if (norm.includes("ايليرنينج") || norm.includes("تعلم")) return "elearning";
  if (norm.includes("جريده") || norm.includes("جدول")) return "schedule";
  if (norm.includes("عذر") || norm.includes("طبي")) return "medical";
  if (norm.includes("معدل")) return "gpa";
  return "link";
}

function buildDailyLinks(rows) {
  const dataRows = rows.length && isLikelyHeaderRow(rows[0], ["الخدمة", "الرابط"]) ? rows.slice(1) : rows;
  const cards = [];
  const portalServers = [];

  for (const row of dataRows) {
    const title = safeTrim(row[0]);
    const desc = safeTrim(row[1]);
    const url = normalizeUrl(row[2]);
    if (!title || !url) continue;

    const norm = normalizeArabic(title);
    const isPortalServer =
      norm.includes("بوابه الطالب") &&
      (norm.includes("سيرفر") || norm.includes("خادم") || /[12]/.test(norm));

    if (isPortalServer) {
      let shortLabel = "سيرفر";
      if (norm.includes("1")) shortLabel = "سيرفر 1";
      else if (norm.includes("2")) shortLabel = "سيرفر 2";
      else shortLabel = `سيرفر ${portalServers.length + 1}`;

      portalServers.push({
        label: shortLabel,
        desc: desc || title,
        url
      });
      continue;
    }

    cards.push({
      type: "single",
      title,
      desc,
      icon: pickDailyIcon(title),
      url
    });
  }

  // دمج صفّي بوابة الطالب في بطاقة واحدة بزرّين في البداية
  if (portalServers.length > 0) {
    cards.unshift({
      type: "portal",
      title: "بوابة الطالب",
      desc: "اختر أحد الخادمين للدخول إلى بوابة التسجيل الجامعية",
      icon: "portal",
      servers: portalServers
    });
  }

  return cards;
}

function extractAliases(noteText) {
  if (!noteText) return [];
  const cleaned = String(noteText)
    .replace(/^(الاسم البديل|الأسماء البديلة|مشترك|ملاحظة|الاسم بالخطط الأخرى)\s*[:\-–]\s*/i, "");
  return cleaned
    .split(/[\/،,;|\n\r]+|\s+أو\s+|\s+او\s+/)
    .map((part) => safeTrim(part).replace(/[()]/g, "").trim())
    .filter((part) => part.length >= 2 && normalizeArabic(part) !== "مشترك" && normalizeArabic(part) !== "متطلب جامعه");
}

function parseSharedCourses(rows) {
  const dataRows = rows.length && isLikelyHeaderRow(rows[0], ["اسم المادة", "الكتاب"]) ? rows.slice(1) : rows;
  const list = [];

  for (const row of dataRows) {
    const name = safeTrim(row[0]);
    if (!name) continue;
    const note = safeTrim(row[1]);
    const course = {
      plan: "shared",
      planTitle: "المواد المشتركة",
      name,
      note,
      aliases: extractAliases(note),
      category: "المواد المشتركة",
      semester: "",
      hours: "",
      book: safeTrim(row[2]),
      solution: safeTrim(row[3]),
      videos: safeTrim(row[4]),
      summaries: safeTrim(row[5]),
      mid: safeTrim(row[6]),
      final: safeTrim(row[7]),
      extras: safeTrim(row[8]),
      inheritedFromShared: false,
      sharedSourceName: ""
    };
    list.push(course);
  }
  return list;
}

function buildSharedLookup(sharedCourses) {
  const map = new Map();
  for (const course of sharedCourses) {
    const mainKey = normalizeArabic(course.name);
    if (mainKey && !map.has(mainKey)) map.set(mainKey, course);

    for (const alias of course.aliases) {
      const aKey = normalizeArabic(alias);
      if (aKey && !map.has(aKey)) map.set(aKey, course);
    }
  }
  return map;
}

function findMatchingSharedCourse(course, sharedLookup, sharedList) {
  const nameKey = normalizeArabic(course.name);
  if (sharedLookup.has(nameKey)) return sharedLookup.get(nameKey);

  // التحقق من الأسماء البديلة المذكورة داخل ملاحظة المادة نفسها (مثل: "مشترك (يُطابق دوائر كهربائية 1)")
  const noteAliases = extractAliases(course.note);
  for (const alias of noteAliases) {
    const key = normalizeArabic(alias);
    if (sharedLookup.has(key)) return sharedLookup.get(key);
  }

  // بحث مرن بالاحتواء للملاحظة إذا كانت تشير إلى اسم مادة مشتركة كاملة
  const normNote = normalizeArabic(course.note);
  if (normNote) {
    for (const sc of sharedList) {
      const scKey = normalizeArabic(sc.name);
      if (scKey.length >= 4 && normNote.includes(scKey)) {
        return sc;
      }
      for (const alias of sc.aliases) {
        const aKey = normalizeArabic(alias);
        if (aKey.length >= 4 && normNote.includes(aKey)) {
          return sc;
        }
      }
    }
  }

  return null;
}

function linkWithShared(course, sharedLookup, sharedList) {
  const normNote = normalizeArabic(course.note);
  const markedShared =
    normNote.includes("مشترك") ||
    normNote.includes("متطلب جامعه") ||
    normalizeArabic(course.name).includes("علوم عسكريه") ||
    normalizeArabic(course.name).includes("التربيه الوطنيه");
  const isEmpty = !hasAnyResource(course);

  if (!markedShared && !isEmpty) return course;

  const shared = findMatchingSharedCourse(course, sharedLookup, sharedList);
  if (!shared || !hasAnyResource(shared)) return course;

  let inherited = false;
  for (const field of ["book", "solution", "videos", "summaries", "mid", "final", "extras"]) {
    if (!course[field] && shared[field]) {
      course[field] = shared[field];
      inherited = true;
    }
  }

  if (inherited) {
    course.inheritedFromShared = true;
    course.sharedSourceName = shared.name;
    if (shared.aliases && shared.aliases.length) {
      course.aliases = Array.from(new Set([...(course.aliases || []), ...shared.aliases]));
    }
  }

  return course;
}

function parseMajor9Col(planId, rows, sharedLookup, sharedList) {
  const dataRows = rows.length && isLikelyHeaderRow(rows[0], ["اسم المادة", "الكتاب"]) ? rows.slice(1) : rows;
  const list = [];

  for (const row of dataRows) {
    const name = safeTrim(row[0]);
    if (!name) continue;
    const note = safeTrim(row[1]);
    const course = {
      plan: planId,
      planTitle: PLANS[planId].title,
      name,
      note,
      aliases: [],
      category: note || "مواد التخصص",
      semester: "",
      hours: "",
      book: safeTrim(row[2]),
      solution: safeTrim(row[3]),
      videos: safeTrim(row[4]),
      summaries: safeTrim(row[5]),
      mid: safeTrim(row[6]),
      final: safeTrim(row[7]),
      extras: safeTrim(row[8]),
      inheritedFromShared: false,
      sharedSourceName: ""
    };
    list.push(linkWithShared(course, sharedLookup, sharedList));
  }
  return list;
}

function parseTechnology11Col(rows, sharedLookup, sharedList) {
  const dataRows = rows.length && isLikelyHeaderRow(rows[0], ["السنة", "اسم المادة", "الساعات"]) ? rows.slice(1) : rows;
  const list = [];

  for (const row of dataRows) {
    const semester = safeTrim(row[0]) || "مواد أخرى";
    const name = safeTrim(row[1]);
    if (!name) continue;
    const hours = safeTrim(row[2]);
    const note = safeTrim(row[3]);

    const course = {
      plan: "technology",
      planTitle: PLANS.technology.title,
      name,
      note,
      aliases: [],
      category: semester,
      semester,
      hours,
      book: safeTrim(row[4]),
      solution: safeTrim(row[5]),
      videos: safeTrim(row[6]),
      summaries: safeTrim(row[7]),
      mid: safeTrim(row[8]),
      final: safeTrim(row[9]),
      extras: safeTrim(row[10]),
      inheritedFromShared: false,
      sharedSourceName: ""
    };
    list.push(linkWithShared(course, sharedLookup, sharedList));
  }
  return list;
}

function buildPortalData(raw) {
  const shared = parseSharedCourses(raw.sharedRows || []);
  const sharedLookup = buildSharedLookup(shared);

  return {
    daily: buildDailyLinks(raw.dailyRows || []),
    shared,
    communications: parseMajor9Col("communications", raw.communicationsRows || [], sharedLookup, shared),
    power: parseMajor9Col("power", raw.powerRows || [], sharedLookup, shared),
    technology: parseTechnology11Col(raw.technologyRows || [], sharedLookup, shared)
  };
}

function buildSearchIndex(data) {
  const items = [];
  const planKeys = ["communications", "power", "technology", "shared"];

  for (const key of planKeys) {
    const courses = data[key] || [];
    for (const course of courses) {
      // في نتائج البحث، إذا كانت المادة مشتركة وموجودة بالفعل ضمن التخصصات نُبقيها مع شارة واضحة
      items.push({
        course,
        normName: normalizeArabic(course.name),
        normNote: normalizeArabic(course.note),
        normAliases: (course.aliases || []).map(normalizeArabic),
        normCategory: normalizeArabic(course.category || course.semester || ""),
        normPlan: normalizeArabic(course.planTitle)
      });
    }
  }
  return items;
}

/* ---------------------------------------------------------
   8) تحليل خلايا الروابط والملاحظات (يدعم أكثر من رابط بسطر جديد وصيغة: الاسم | الرابط)
   --------------------------------------------------------- */
function parseResourceCell(raw, columnLabel) {
  const text = safeTrim(raw);
  if (!text) return { links: [], notes: [] };

  const links = [];
  const notes = [];
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  for (const line of lines) {
    // 1) الصيغة الأساسية المطلوبة: "اسم الرابط | https://..."
    if (line.includes("|")) {
      const pipeIdx = line.lastIndexOf("|");
      const leftPart = line.slice(0, pipeIdx).trim();
      const rightPart = line.slice(pipeIdx + 1).trim();
      const rightUrl = normalizeUrl(rightPart.replace(/[),.;،]+$/, ""));
      if (rightUrl) {
        links.push({ label: leftPart, url: rightUrl, hasCustomLabel: Boolean(leftPart) });
        continue;
      }
      // في حال كانت الصيغة معكوسة: "https://... | اسم الرابط"
      const leftUrl = normalizeUrl(leftPart.replace(/[),.;،]+$/, ""));
      if (leftUrl) {
        links.push({ label: rightPart, url: leftUrl, hasCustomLabel: Boolean(rightPart) });
        continue;
      }
    }

    // 2) سطر يحتوي على رابط واحد أو أكثر بدون الرمز |
    const urlMatches = line.match(/https?:\/\/[^\s,،|]+|www\.[^\s,،|]+/gi);

    if (urlMatches && urlMatches.length > 0) {
      if (urlMatches.length === 1) {
        const rawUrl = urlMatches[0].replace(/[),.;،]+$/, "");
        const url = normalizeUrl(rawUrl);
        if (url) {
          const label = line.replace(urlMatches[0], "").trim().replace(/[:\-–|،,]+$/g, "").trim();
          links.push({ label, url, hasCustomLabel: Boolean(label) });
        }
      } else {
        // أكثر من رابط في نفس السطر مفصولة بفاصلة أو مسافة
        const segments = line.split(/[,،]\s*/);
        for (const seg of segments) {
          const m = seg.match(/https?:\/\/[^\s,،|]+|www\.[^\s,،|]+/i);
          if (m) {
            const url = normalizeUrl(m[0].replace(/[),.;،]+$/, ""));
            if (url) {
              const label = seg.replace(m[0], "").trim().replace(/[:\-–|]+$/g, "").trim();
              links.push({ label, url, hasCustomLabel: Boolean(label) });
            }
          } else if (seg.trim()) {
            notes.push(seg.trim());
          }
        }
      }
    } else {
      // سطر نصي بدون روابط يُعرض كملاحظة
      notes.push(line);
    }
  }

  // إسناد الأسماء الافتراضية للروابط التي لم يُكتب لها اسم قبل |
  const isMultiple = links.length > 1;
  const finalLinks = links.map((item, idx) => ({
    url: item.url,
    hasCustomLabel: item.hasCustomLabel,
    label: item.label || (isMultiple ? `رابط ${idx + 1}` : (columnLabel || `رابط ${idx + 1}`))
  }));

  return { links: finalLinks, notes };
}

function parseExtrasCell(raw) {
  return parseResourceCell(raw, "");
}

function hasAnyResource(course) {
  return Boolean(
    safeTrim(course.book) ||
    safeTrim(course.solution) ||
    safeTrim(course.videos) ||
    safeTrim(course.summaries) ||
    safeTrim(course.mid) ||
    safeTrim(course.final) ||
    safeTrim(course.extras)
  );
}

function countCourseResources(course) {
  let count = 0;
  for (const f of RESOURCE_FIELDS) {
    if (course[f.key]) {
      count += parseResourceCell(course[f.key], f.label).links.length;
    }
  }
  if (course.extras) {
    count += parseExtrasCell(course.extras).links.length;
  }
  return count;
}

/* ---------------------------------------------------------
   9) التخزين المؤقت (localStorage) وجلب Google Sheet
   --------------------------------------------------------- */
function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.raw && parsed.timestamp) return parsed;
  } catch (e) {}
  return null;
}

function saveCache(raw, timestamp) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ raw, timestamp }));
  } catch (e) {}
}

function hasValidSheetUrls() {
  return Object.values(SHEET_CSV_URLS).some((u) => /^https?:\/\//i.test(safeTrim(u)));
}

async function fetchCsvTab(url) {
  const cleanUrl = safeTrim(url);
  if (!cleanUrl) return [];
  // إضافة طابع زمني بسيط لتجاوز كاش المتصفح عند التحديث اليدوي
  const sep = cleanUrl.includes("?") ? "&" : "?";
  const bustUrl = `${cleanUrl}${sep}_t=${Date.now()}`;
  const res = await fetch(bustUrl, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  return parseCSV(text);
}

async function fetchAllSheets() {
  const entries = await Promise.all([
    SHEET_CSV_URLS.daily ? fetchCsvTab(SHEET_CSV_URLS.daily) : Promise.resolve(MOCK_RAW_DATA.dailyRows),
    SHEET_CSV_URLS.shared ? fetchCsvTab(SHEET_CSV_URLS.shared) : Promise.resolve([]),
    SHEET_CSV_URLS.communications ? fetchCsvTab(SHEET_CSV_URLS.communications) : Promise.resolve([]),
    SHEET_CSV_URLS.power ? fetchCsvTab(SHEET_CSV_URLS.power) : Promise.resolve([]),
    SHEET_CSV_URLS.technology ? fetchCsvTab(SHEET_CSV_URLS.technology) : Promise.resolve([])
  ]);

  return {
    dailyRows: entries[0],
    sharedRows: entries[1],
    communicationsRows: entries[2],
    powerRows: entries[3],
    technologyRows: entries[4]
  };
}

function applyRawData(raw, timestamp, source) {
  state.data = buildPortalData(raw);
  state.searchIndex = buildSearchIndex(state.data);
  state.lastUpdated = timestamp || Date.now();
  state.dataSource = source;

  renderDailyLinks();
  renderActivePlan();
  renderAllCoursesDirectory();
  renderLastUpdated();
  refreshDebugSuggestions();

  const badge = document.getElementById("dataModeBadge");
  if (badge) {
    badge.hidden = source !== "mock";
  }
}

function formatArabicDateTime(ts) {
  try {
    const date = new Date(ts);
    return new Intl.DateTimeFormat("ar-JO", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(date);
  } catch (e) {
    return new Date(ts).toLocaleString("ar");
  }
}

function renderLastUpdated() {
  const el = document.getElementById("lastUpdatedText");
  if (!el) return;
  const timeStr = state.lastUpdated ? formatArabicDateTime(state.lastUpdated) : "--";
  const sourceLabel =
    state.dataSource === "mock"
      ? "بيانات تجريبية للمعاينة"
      : state.dataSource === "cache"
      ? "نسخة محفوظة محلياً"
      : "محدّث من Google Sheet";
  el.textContent = `آخر تحديث للبيانات: ${timeStr} (${sourceLabel})`;
}

async function refreshData({ manual = false } = {}) {
  const btn = document.getElementById("refreshBtn");
  if (btn) btn.classList.add("is-loading");

  try {
    if (USE_MOCK_DATA || !hasValidSheetUrls()) {
      const now = Date.now();
      applyRawData(MOCK_RAW_DATA, now, "mock");
      if (manual) {
        showToast(
          USE_MOCK_DATA
            ? "تم تحديث المعاينة بالبيانات التجريبية."
            : "لم يتم ضبط روابط Google Sheet بعد — تم عرض البيانات الافتراضية."
        );
      }
      return;
    }

    const freshRaw = await fetchAllSheets();
    const now = Date.now();
    saveCache(freshRaw, now);
    applyRawData(freshRaw, now, "live");
    if (manual) showToast("تم تحديث الروابط والمواد بنجاح ✓");
  } catch (err) {
    if (!state.data) {
      renderInitialErrorState();
    }
    if (manual) {
      showToast("تعذّر الاتصال بجدول Google Sheet — تم الإبقاء على آخر نسخة محفوظة.");
    }
  } finally {
    if (btn) btn.classList.remove("is-loading");
  }
}

function renderInitialLoadingState() {
  const dailyGrid = document.getElementById("dailyLinksGrid");
  const dirGrid = document.getElementById("dirCoursesGrid");
  const loadingHtml = `
    <div class="dir-loading-state">
      <span class="spinner" aria-hidden="true"></span>
      <span>جاري تحميل أحدث البيانات من Google Sheet...</span>
    </div>`;
  if (dailyGrid) dailyGrid.innerHTML = loadingHtml;
  if (dirGrid) dirGrid.innerHTML = loadingHtml;
}

function renderInitialErrorState() {
  const dailyGrid = document.getElementById("dailyLinksGrid");
  const dirGrid = document.getElementById("dirCoursesGrid");
  const errHtml = `
    <div class="dir-empty-state">
      <p>تعذّر تحميل البيانات من Google Sheet حالياً. تحقق من اتصال الإنترنت ثم أعد المحاولة.</p>
      <button type="button" class="btn-primary" onclick="refreshData({ manual: true })">إعادة المحاولة</button>
    </div>`;
  if (dailyGrid) dailyGrid.innerHTML = errHtml;
  if (dirGrid) dirGrid.innerHTML = errHtml;
}

/* ---------------------------------------------------------
   10) عرض الروابط اليومية السريعة
   --------------------------------------------------------- */
function renderDailyLinks() {
  const grid = document.getElementById("dailyLinksGrid");
  if (!grid || !state.data) return;

  const cards = state.data.daily || [];
  grid.innerHTML = cards
    .map((card) => {
      const iconSvg = ICONS[card.icon] || ICONS.link;
      if (card.type === "portal") {
        const primaryUrl = card.servers?.[0]?.url || "#";
        const btns = (card.servers || [])
          .map(
            (srv, idx) => `
            <a class="daily-server-pill ${idx === 0 ? "is-primary" : ""}"
               href="${escapeHtml(srv.url)}"
               target="_blank"
               rel="noopener noreferrer"
               title="${escapeHtml(srv.desc || srv.label)}">
              ${escapeHtml(srv.label)}
            </a>`
          )
          .join("");

        return `
          <div class="daily-tile daily-tile--portal">
            <a class="daily-tile-box"
               href="${escapeHtml(primaryUrl)}"
               target="_blank"
               rel="noopener noreferrer"
               aria-label="${escapeHtml(card.title)}"
               title="${escapeHtml(card.desc || card.title)}">
              ${iconSvg}
            </a>
            <span class="daily-tile-label">${escapeHtml(card.title)}</span>
            <div class="daily-portal-servers">${btns}</div>
          </div>`;
      }

      return `
        <div class="daily-tile">
          <a class="daily-tile-link"
             href="${escapeHtml(card.url)}"
             target="_blank"
             rel="noopener noreferrer"
             title="${escapeHtml(card.desc || card.title)}">
            <span class="daily-tile-box">${iconSvg}</span>
            <span class="daily-tile-label">${escapeHtml(card.title)}</span>
          </a>
        </div>`;
    })
    .join("");
}

/* ---------------------------------------------------------
   11) تبويبات الخطط الدراسية وعرض القائمة + الصورة التفاعلية
   --------------------------------------------------------- */
function getPlanHotspots(planId) {
  const base = (window.SPARK_HOTSPOTS && Array.isArray(window.SPARK_HOTSPOTS[planId]))
    ? window.SPARK_HOTSPOTS[planId].map((h) => ({ ...h, isNew: false }))
    : [];
  const added = (state.debugAddedHotspots[planId] || []).map((h) => ({ ...h, isNew: true }));
  return [...base, ...added];
}

function findCourseByNameInPlan(planId, name, semester) {
  if (!state.data || !name) return null;
  const target = normalizeArabic(name);
  const targetSem = semester ? normalizeArabic(semester) : "";
  const planCourses = state.data[planId] || [];
  const sharedCourses = state.data.shared || [];

  // 0) مطابقة تامة بالاسم + السنة/الفصل (لتمييز المواد المتشابهة مثل المشروع التطبيقي)
  if (targetSem) {
    const exactWithSem = planCourses.find(
      (c) => normalizeArabic(c.name) === target && normalizeArabic(c.semester || "") === targetSem
    );
    if (exactWithSem) return exactWithSem;
  }

  // 1) مطابقة تامة بالاسم في التخصص
  let found = planCourses.find((c) => normalizeArabic(c.name) === target);
  if (found) return found;

  // 2) مطابقة بالاسم البديل أو الملاحظة في التخصص
  found = planCourses.find((c) =>
    (c.aliases || []).some((a) => normalizeArabic(a) === target)
  );
  if (found) return found;

  // 3) مطابقة في جدول المواد المشتركة (بالاسم أو الاسم البديل)
  found = sharedCourses.find(
    (c) =>
      normalizeArabic(c.name) === target ||
      (c.aliases || []).some((a) => normalizeArabic(a) === target)
  );
  if (found) return found;

  // 4) مطابقة جزئية حذرة
  found = planCourses.find(
    (c) => normalizeArabic(c.name).includes(target) || target.includes(normalizeArabic(c.name))
  );
  if (found) return found;

  // إذا لم تُضف المادة بعد في الشيت، نُنشئ بطاقة مؤقتة تعرض رسالة "قريباً"
  return {
    plan: planId,
    planTitle: PLANS[planId].title,
    name: name,
    note: "",
    aliases: [],
    category: "",
    semester: "",
    hours: "",
    book: "",
    solution: "",
    videos: "",
    summaries: "",
    mid: "",
    final: "",
    extras: "",
    inheritedFromShared: false,
    sharedSourceName: ""
  };
}

function renderActivePlan() {
  const plan = PLANS[state.activePlan];
  if (!plan || !state.data) return;

  // تحديث التبويبات
  document.querySelectorAll(".plan-tab").forEach((tab) => {
    const isActive = tab.dataset.plan === state.activePlan;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  const panel = document.getElementById("planPanel");
  if (panel) panel.setAttribute("aria-labelledby", `tab-${plan.id}`);

  // شارة الملخص
  const courses = state.data[plan.id] || [];
  const hotspots = getPlanHotspots(plan.id);
  const summaryChip = document.getElementById("planSummaryChip");
  if (summaryChip) {
    summaryChip.textContent = `${plan.title} • ${courses.length} مادة`;
  }

  // تلميح عدد نقاط الضغط
  const hotspotHint = document.getElementById("hotspotCountHint");
  if (hotspotHint) {
    if (hotspots.length > 0) {
      hotspotHint.textContent = `${hotspots.length} مادة تفاعلية على الصورة`;
    } else {
      hotspotHint.textContent = "لا توجد نقاط محددة بعد — استخدم عرض القائمة";
    }
  }

  // تحديث الصورة التفاعلية
  loadPlanImage(plan);
  renderHotspots();

  // تحديث القائمة
  renderCourseList();

  // تحديث أداة Debug إن كانت مفعلة
  if (isDebugMode) {
    updateDebugOutput();
    refreshDebugSuggestions();
  }
}

function loadPlanImage(plan) {
  const img = document.getElementById("planImage");
  const loader = document.getElementById("viewerLoader");
  const errorBox = document.getElementById("viewerError");
  if (!img) return;

  const targetSrc = plan.image;
  img.alt = plan.alt;

  if (img.getAttribute("src") === targetSrc && img.complete && img.naturalWidth > 0) {
    if (loader) loader.hidden = true;
    if (errorBox) errorBox.hidden = true;
    return;
  }

  if (loader) loader.hidden = false;
  if (errorBox) errorBox.hidden = true;

  img.onload = () => {
    if (loader) loader.hidden = true;
    if (errorBox) errorBox.hidden = true;
    clampPan();
    applyStageTransform();
  };

  img.onerror = () => {
    if (loader) loader.hidden = true;
    if (errorBox) errorBox.hidden = false;
  };

  img.setAttribute("src", targetSrc);
}

function renderHotspots() {
  const layer = document.getElementById("hotspotLayer");
  if (!layer) return;

  const hotspots = getPlanHotspots(state.activePlan);
  layer.innerHTML = "";

  hotspots.forEach((h) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const edgeClasses = [];
    if (h.x < 18) edgeClasses.push("tooltip-left");
    else if (h.x + h.w > 82) edgeClasses.push("tooltip-right");
    if (h.y < 14) edgeClasses.push("tooltip-bottom");
    btn.className = [
      "hotspot-btn",
      state.activePlan === "communications" || state.activePlan === "power" ? "is-pill" : "",
      state.activePlan === "technology" ? "is-rect" : "",
      h.isNew ? "is-new-hotspot" : "",
      ...edgeClasses
    ].filter(Boolean).join(" ");
    btn.style.left = `${h.x}%`;
    btn.style.top = `${h.y}%`;
    btn.style.width = `${h.w}%`;
    btn.style.height = `${h.h}%`;
    btn.setAttribute("data-tooltip", h.name);
    btn.setAttribute("aria-label", `فتح مصادر مادة ${h.name}`);
    btn.addEventListener("click", (ev) => {
      if (state.justDragged) {
        ev.preventDefault();
        ev.stopPropagation();
        return;
      }
      if (isDebugMode && state.debugTool === "draw") {
        ev.preventDefault();
        return;
      }
      const course = findCourseByNameInPlan(state.activePlan, h.name, h.semester);
      if (course) openCourseModal(course, btn);
    });
    layer.appendChild(btn);
  });
}

function parseHoursNumber(hoursStr) {
  const norm = normalizeArabic(hoursStr);
  const m = norm.match(/\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : 0;
}

// ربط محلي لأسماء المواد بالسنوات الدراسية (لتخصصَي الطاقة والاتصالات دون تعديل Google Sheet)
const COURSE_YEAR_MAPPING = {
  power: [
    {
      label: "السنة الأولى",
      courses: [
        "مهارات الحاسوب", "البرمجة للمهندسين", "عربي تطبيقي", "ابتكار وريادة",
        "تربية وطنية", "الكيمياء العامة", "فيزياء 1", "مختبر فيزياء 1",
        "فيزياء 2", "التفاضل والتكامل 1", "التفاضل والتكامل 2",
        "انجليزي 1", "انجليزي 2", "مشغل هندسي"
      ]
    },
    {
      label: "السنة الثانية",
      courses: [
        "رسم هندسي", "تصميم المنطق الرقمي", "أنظمة المعالجة الدقيقة",
        "مختبر تصميم المنطق الرقمي", "مختبر الكيمياء", "دوائر كهربائية 1",
        "دوائر كهربائية 2", "مختبر دوائر كهربائية 1", "الكترونيات 1",
        "كهرو مغناطيسية 1", "معادلات تفاضلية 1", "جبر خطي",
        "تقنيات عددية", "احصاء واحتمالات"
      ]
    },
    {
      label: "السنة الثالثة",
      courses: [
        "كتابة فنية", "آلات كهربائية 1", "آلات كهربائية 2", "قياسات كهربائية",
        "الكترونيات القدرة", "مختبر الكترونيات", "الكترونيات 2", "أنظمة تحكم",
        "أنظمة واشارات", "معالجة الاشارة", "اتصالات وتراسل بيانات",
        "مختبر أنظمة المعالجة الدقيقة"
      ]
    },
    {
      label: "السنة الرابعة",
      courses: [
        "تحليل انظمة القوى 1", "تحليل انظمة القوى 2", "مختبر أنظمة القوى",
        "مختبر آلات كهربائية 1", "مختبر الكترونيات القدرة", "حماية أنظمة القوى",
        "مختبر حماية أنظمة القوى", "انظمة النقل والتوزيع", "انظمة التمديدات",
        "مختبر أنظمة التمديدات", "أنظمة طاقة متجددة", "مختبر أنظمة تحكم",
        "مختبر اتصالات وتراسل بيانات", "اقتصاد هندسي"
      ]
    },
    {
      label: "السنة الخامسة",
      courses: [
        "مشروع 1", "مشروع 2", "تدريب ميداني", "علوم عسكرية",
        "متطلب جامعة اختياري", "وثوقية انظمة القوى", "هندسة الضغط العالي"
      ]
    },
    {
      label: "متطلب تخصص اختياري",
      courses: [
        "القيادة الكهربائية", "شبكات الطاقة الذكية", "اقتصاديات ومصادر الطاقة",
        "الحالات العابرة", "التشغيل والتحكم", "نمذجة ومحاكاة"
      ]
    }
  ],
  communications: [
    {
      label: "السنة الأولى",
      courses: [
        "الفيزياء العامة 1", "مختبر فيزياء 1", "الفيزياء العامة 2", "مشغل هندسي",
        "عربي تطبيقي", "الكيمياء العامة", "انجليزي 1", "انجليزي 2",
        "مهارات حاسوب", "برمجة للمهندسين", "التفاضل والتكامل 1", "التفاضل والتكامل 2"
      ]
    },
    {
      label: "السنة الثانية",
      courses: [
        "تربية وطنية", "رسم هندسي", "تصميم المنطق", "مختبر تصميم المنطق",
        "كتابة تقنية", "مختبر الكيمياء العامة", "دوائر كهربائية 1", "دوائر كهربائية 2",
        "مختبر دوائر كهربائية", "أنظمة واشارات", "الكترونيات 1", "جبر خطي",
        "تحليل وسيط", "معادلات تفاضلية", "تقنيات عددية", "كهرو مغناطيسية 1"
      ]
    },
    {
      label: "السنة الثالثة",
      courses: [
        "احصاء واحتمالات", "اتصالات وتراسل بيانات", "انظمة المعالجات",
        "مختبر انظمة المعالجات", "الكترونيات رقمية", "الكترونيات 2",
        "مختبر الكترونيات 1", "مختبر الكترونيات 2", "آلات كهربائية 1",
        "أنظمة تحكم", "كهرو مغناطيسية 2", "مختبر اتصالات رقمية",
        "مختبر اتصالات تشابهية", "دوائر الاتصالات"
      ]
    },
    {
      label: "السنة الرابعة",
      courses: [
        "معالجة الاشارة الرقمية", "مختبر معالجة الاشارة الرقمية", "مختبر أنظمة تحكم",
        "اساسيات الشبكات", "مختبر الشبكات", "اتصالات بصرية", "مختبر اتصالات بصرية",
        "هوائيات وانتشار الامواج", "مختبر هوائيات", "اتصالات الامواج الدقيقة",
        "هندسة الرادار", "اقتصاد هندسي"
      ]
    },
    {
      label: "السنة الخامسة",
      courses: [
        "مشروع 1", "مشروع 2", "تدريب", "علوم عسكرية", "اتصالات لاسلكية"
      ]
    },
    {
      label: "متطلب تخصص اختياري",
      courses: [
        "الدوائر المتكاملة", "اتصالات تشابهية", "اتصالات رقمية", "مواضيع خاصة",
        "محاكاة أنظمة الاتصالات", "انظمة الاتصالات اللاسلكية",
        "اتصالات الاقمار الصناعية", "تشفير ونظرية المعلومات"
      ]
    }
  ]
};

function resolveCourseYearGroup(planId, course) {
  if (planId === "technology") {
    const sem = String(course.semester || "").trim();
    if (sem) {
      const yearPart = sem.split("/")[0].trim();
      if (yearPart) return yearPart;
    }
    return "مواد أخرى / مشتركة";
  }

  const mapping = COURSE_YEAR_MAPPING[planId];
  if (!mapping) return "مواد أخرى / مشتركة";

  const candidateKeys = [course.name, ...(course.aliases || [])]
    .map((v) => normalizeArabic(v))
    .filter(Boolean);

  for (const bucket of mapping) {
    const bucketSet = new Set(bucket.courses.map((n) => normalizeArabic(n)));
    if (candidateKeys.some((k) => bucketSet.has(k))) {
      return bucket.label;
    }
  }
  return "مواد أخرى / مشتركة";
}

function getMergedPlanCourses(planId) {
  const planCourses = state.data[planId] || [];
  const sharedCourses = state.data.shared || [];
  const seenKeys = new Set();

  const registerCourseKeys = (c) => {
    const nk = normalizeArabic(c.name);
    if (nk) seenKeys.add(nk);
    (c.aliases || []).forEach((a) => {
      const ak = normalizeArabic(a);
      if (ak) seenKeys.add(ak);
    });
  };

  const merged = [];
  for (const c of planCourses) {
    registerCourseKeys(c);
    merged.push(c);
  }

  for (const sc of sharedCourses) {
    const scKeys = [sc.name, ...(sc.aliases || [])]
      .map((v) => normalizeArabic(v))
      .filter(Boolean);
    const alreadyExists = scKeys.some((k) => seenKeys.has(k));
    if (!alreadyExists) {
      registerCourseKeys(sc);
      merged.push({ ...sc, inheritedFromShared: true });
    }
  }

  return merged;
}

function renderCourseList() {
  const container = document.getElementById("coursesContainer");
  const filterBar = document.getElementById("listFilterBar");
  if (!container || !filterBar || !state.data) return;

  const planId = state.activePlan;
  const courses = getMergedPlanCourses(planId);
  if (courses.length === 0) {
    filterBar.innerHTML = "";
    container.innerHTML = `
      <div class="modal-empty-state">
        <div class="modal-empty-icon">${ICONS.spark}</div>
        <p class="modal-empty-text">جاري إضافة مواد هذه الخطة قريباً من <span class="brand-name-ltr" dir="ltr">Spark Team</span></p>
      </div>`;
    return;
  }

  const orderedLabels =
    planId === "technology"
      ? ["السنة الأولى", "السنة الثانية", "السنة الثالثة", "السنة الرابعة", "مواد أخرى / مشتركة"]
      : [
          ...(COURSE_YEAR_MAPPING[planId] || []).map((b) => b.label),
          "مواد أخرى / مشتركة"
        ];

  const groups = new Map();
  for (const lbl of orderedLabels) {
    groups.set(lbl, []);
  }

  for (const c of courses) {
    const gKey = resolveCourseYearGroup(planId, c);
    if (!groups.has(gKey)) groups.set(gKey, []);
    groups.get(gKey).push(c);
  }

  const groupOrder = [...groups.keys()].filter((k) => (groups.get(k) || []).length > 0);

  if (state.activeFilter !== "all" && !groupOrder.includes(state.activeFilter)) {
    state.activeFilter = "all";
  }

  // أزرار التصفية السريعة
  if (groupOrder.length > 1) {
    filterBar.innerHTML = [
      `<button type="button" class="filter-chip ${state.activeFilter === "all" ? "is-active" : ""}" data-filter="all">الكل (${courses.length})</button>`,
      ...groupOrder.map(
        (g) =>
          `<button type="button" class="filter-chip ${state.activeFilter === g ? "is-active" : ""}" data-filter="${escapeHtml(g)}">${escapeHtml(g)} (${groups.get(g).length})</button>`
      )
    ].join("");

    filterBar.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.activeFilter = chip.dataset.filter;
        renderCourseList();
      });
    });
  } else {
    filterBar.innerHTML = "";
  }

  const visibleGroups = state.activeFilter === "all" ? groupOrder : [state.activeFilter];
  const chevronSvg = `<svg class="accordion-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

  container.innerHTML = visibleGroups
    .map((gKey, gIdx) => {
      const list = groups.get(gKey) || [];
      const totalHours =
        planId === "technology"
          ? list.reduce((sum, item) => sum + parseHoursNumber(item.hours), 0)
          : 0;
      const metaText =
        planId === "technology" && totalHours > 0
          ? `${list.length} مادة • ${totalHours} ساعة`
          : `${list.length} مادة`;
      const isOpen = state.activeFilter !== "all" || gIdx === 0;

      const rowsHtml = list
        .map((c, idx) => {
          const resCount = countCourseResources(c);
          const countBadge =
            resCount > 0
              ? `<span class="badge badge--success">${resCount} ${resCount === 1 ? "مصدر" : resCount === 2 ? "مصدران" : "مصادر"}</span>`
              : `<span class="badge badge--neutral">عرض المصادر</span>`;

          const noteParts = [];
          if (planId === "technology" && c.semester) {
            const semPart = c.semester.split("/")[1];
            if (semPart) noteParts.push(semPart.trim());
          }
          if (c.category) noteParts.push(c.category);
          else if (c.inheritedFromShared) noteParts.push("مادة مشتركة");
          if (c.note && !noteParts.includes(c.note)) noteParts.push(c.note);
          if (planId === "technology" && c.hours) noteParts.push(`${c.hours} ساعات`);

          const noteText = noteParts.length > 0 ? noteParts.join(" • ") : "—";
          const sharedPill = c.inheritedFromShared
            ? ` <span class="course-row-tag">مشترك</span>`
            : "";

          return `
            <tr class="course-table-row" data-group="${escapeHtml(gKey)}" data-index="${idx}" tabindex="0" role="button" aria-label="فتح مصادر مادة ${escapeHtml(c.name)}">
              <td class="col-name">${escapeHtml(c.name)}${sharedPill}</td>
              <td class="col-note">${escapeHtml(noteText)}</td>
              <td class="col-resources">${countBadge}</td>
            </tr>`;
        })
        .join("");

      return `
        <details class="course-accordion" ${isOpen ? "open" : ""}>
          <summary class="course-accordion-summary">
            <span class="course-accordion-title">${escapeHtml(gKey)}</span>
            <span class="course-accordion-right">
              <span class="course-group-meta">${escapeHtml(metaText)}</span>
              ${chevronSvg}
            </span>
          </summary>
          <div class="course-table-wrap">
            <table class="course-table">
              <thead>
                <tr>
                  <th class="col-name">اسم المادة</th>
                  <th class="col-note">ملاحظة / النوع</th>
                  <th class="col-resources">المصادر</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </details>`;
    })
    .join("");

  // ربط حدث الضغط أو Enter/Space على أي صف في الجدول
  container.querySelectorAll(".course-table-row").forEach((row) => {
    const openRow = () => {
      const gKey = row.dataset.group;
      const idx = Number(row.dataset.index);
      const course = (groups.get(gKey) || [])[idx];
      if (course) openCourseModal(course, row);
    };
    row.addEventListener("click", openRow);
    row.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openRow();
      }
    });
  });
}

function setActiveView(view) {
  state.activeView = view;
  const interactiveView = document.getElementById("interactiveView");
  const listView = document.getElementById("listView");
  const btnInteractive = document.getElementById("viewInteractiveBtn");
  const btnList = document.getElementById("viewListBtn");

  const isInteractive = view === "interactive";
  if (interactiveView) interactiveView.hidden = !isInteractive;
  if (listView) listView.hidden = isInteractive;
  if (btnInteractive) {
    btnInteractive.classList.toggle("is-active", isInteractive);
    btnInteractive.setAttribute("aria-pressed", String(isInteractive));
  }
  if (btnList) {
    btnList.classList.toggle("is-active", !isInteractive);
    btnList.setAttribute("aria-pressed", String(!isInteractive));
  }
}

/* ---------------------------------------------------------
   12) عارض الصورة التفاعلي (تكبير، تصغير، إعادة ضبط، سحب، Pinch)
   --------------------------------------------------------- */
function getViewportRect() {
  const vp = document.getElementById("planViewport");
  return vp ? vp.getBoundingClientRect() : { width: 0, height: 0, left: 0, top: 0 };
}

function getStageBaseSize() {
  const stage = document.getElementById("planStage");
  if (!stage) return { width: 0, height: 0 };
  return { width: stage.offsetWidth, height: stage.offsetHeight };
}

function clampPan() {
  const vp = document.getElementById("planViewport");
  const stage = document.getElementById("planStage");
  if (!vp || !stage) return;

  const vpW = vp.clientWidth;
  const vpH = vp.clientHeight;
  const scaledW = stage.offsetWidth * state.zoom;
  const scaledH = stage.offsetHeight * state.zoom;

  if (scaledW <= vpW) {
    state.panX = (vpW - scaledW) / 2;
  } else {
    state.panX = Math.min(0, Math.max(vpW - scaledW, state.panX));
  }

  if (scaledH <= vpH) {
    state.panY = (vpH - scaledH) / 2;
  } else {
    state.panY = Math.min(0, Math.max(vpH - scaledH, state.panY));
  }
}

function applyStageTransform() {
  const stage = document.getElementById("planStage");
  const readout = document.getElementById("zoomReadout");
  if (stage) {
    stage.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
  }
  if (readout) {
    readout.textContent = `${Math.round(state.zoom * 100)}%`;
  }
}

function setZoomAtPoint(nextZoom, centerX, centerY) {
  const vp = document.getElementById("planViewport");
  if (!vp) return;
  const clamped = Math.max(state.minZoom, Math.min(state.maxZoom, nextZoom));
  const cx = centerX !== undefined ? centerX : vp.clientWidth / 2;
  const cy = centerY !== undefined ? centerY : vp.clientHeight / 2;

  const ratio = clamped / state.zoom;
  state.panX = cx - (cx - state.panX) * ratio;
  state.panY = cy - (cy - state.panY) * ratio;
  state.zoom = clamped;

  clampPan();
  applyStageTransform();
}

function resetView() {
  state.zoom = 1;
  state.panX = 0;
  state.panY = 0;
  clampPan();
  applyStageTransform();
}

function initImageViewer() {
  const vp = document.getElementById("planViewport");
  const stage = document.getElementById("planStage");
  const drawRect = document.getElementById("debugDrawRect");
  if (!vp || !stage) return;

  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let startPanX = 0;
  let startPanY = 0;
  let moveDistance = 0;

  // لحساب رسم مستطيل Debug بدقة بالـ %
  let isDrawing = false;
  let drawStartPct = { x: 0, y: 0 };

  // لدعم Pinch-to-Zoom باللمس
  let pinchStartDist = 0;
  let pinchStartZoom = 1;

  function clientToStagePct(clientX, clientY) {
    const rect = stage.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  }

  function distance(t1, t2) {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.hypot(dx, dy);
  }

  // الماوس
  vp.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;

    if (isDebugMode && state.debugTool === "draw") {
      e.preventDefault();
      isDrawing = true;
      drawStartPct = clientToStagePct(e.clientX, e.clientY);
      if (drawRect) {
        drawRect.hidden = false;
        drawRect.style.left = `${drawStartPct.x}%`;
        drawRect.style.top = `${drawStartPct.y}%`;
        drawRect.style.width = "0%";
        drawRect.style.height = "0%";
      }
      return;
    }

    isDragging = true;
    state.justDragged = false;
    moveDistance = 0;
    startX = e.clientX;
    startY = e.clientY;
    startPanX = state.panX;
    startPanY = state.panY;
    vp.classList.add("is-dragging");
  });

  window.addEventListener("mousemove", (e) => {
    if (isDrawing) {
      const curr = clientToStagePct(e.clientX, e.clientY);
      const x = Math.min(drawStartPct.x, curr.x);
      const y = Math.min(drawStartPct.y, curr.y);
      const w = Math.abs(curr.x - drawStartPct.x);
      const h = Math.abs(curr.y - drawStartPct.y);
      if (drawRect) {
        drawRect.style.left = `${x}%`;
        drawRect.style.top = `${y}%`;
        drawRect.style.width = `${w}%`;
        drawRect.style.height = `${h}%`;
      }
      return;
    }

    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    moveDistance = Math.hypot(dx, dy);
    if (moveDistance > 5) state.justDragged = true;

    state.panX = startPanX + dx;
    state.panY = startPanY + dy;
    clampPan();
    applyStageTransform();
  });

  window.addEventListener("mouseup", (e) => {
    if (isDrawing) {
      isDrawing = false;
      const curr = clientToStagePct(e.clientX, e.clientY);
      const x = Number(Math.min(drawStartPct.x, curr.x).toFixed(2));
      const y = Number(Math.min(drawStartPct.y, curr.y).toFixed(2));
      const w = Number(Math.abs(curr.x - drawStartPct.x).toFixed(2));
      const h = Number(Math.abs(curr.y - drawStartPct.y).toFixed(2));
      if (drawRect) drawRect.hidden = true;

      if (w >= 0.8 && h >= 0.8) {
        openDebugNameModal({ x, y, w, h });
      }
      return;
    }

    if (isDragging) {
      isDragging = false;
      vp.classList.remove("is-dragging");
      if (state.justDragged) {
        setTimeout(() => { state.justDragged = false; }, 60);
      }
    }
  });

  // اللمس (سحب بإصبع واحد أو تكبير بإصبعين)
  vp.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      isDragging = false;
      pinchStartDist = distance(e.touches[0], e.touches[1]);
      pinchStartZoom = state.zoom;
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      if (isDebugMode && state.debugTool === "draw") {
        isDrawing = true;
        drawStartPct = clientToStagePct(t.clientX, t.clientY);
        if (drawRect) {
          drawRect.hidden = false;
          drawRect.style.left = `${drawStartPct.x}%`;
          drawRect.style.top = `${drawStartPct.y}%`;
          drawRect.style.width = "0%";
          drawRect.style.height = "0%";
        }
        return;
      }

      isDragging = true;
      state.justDragged = false;
      moveDistance = 0;
      startX = t.clientX;
      startY = t.clientY;
      startPanX = state.panX;
      startPanY = state.panY;
    }
  }, { passive: true });

  vp.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2 && pinchStartDist > 0) {
      e.preventDefault();
      const currDist = distance(e.touches[0], e.touches[1]);
      const scale = currDist / pinchStartDist;
      const vpRect = getViewportRect();
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - vpRect.left;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - vpRect.top;
      setZoomAtPoint(pinchStartZoom * scale, midX, midY);
      return;
    }

    if (e.touches.length === 1 && isDrawing) {
      e.preventDefault();
      const t = e.touches[0];
      const curr = clientToStagePct(t.clientX, t.clientY);
      if (drawRect) {
        drawRect.style.left = `${Math.min(drawStartPct.x, curr.x)}%`;
        drawRect.style.top = `${Math.min(drawStartPct.y, curr.y)}%`;
        drawRect.style.width = `${Math.abs(curr.x - drawStartPct.x)}%`;
        drawRect.style.height = `${Math.abs(curr.y - drawStartPct.y)}%`;
      }
      return;
    }

    if (e.touches.length === 1 && isDragging) {
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      moveDistance = Math.hypot(dx, dy);
      if (moveDistance > 6) state.justDragged = true;
      if (state.zoom > 1) e.preventDefault();
      state.panX = startPanX + dx;
      state.panY = startPanY + dy;
      clampPan();
      applyStageTransform();
    }
  }, { passive: false });

  vp.addEventListener("touchend", (e) => {
    if (isDrawing && e.changedTouches && e.changedTouches[0]) {
      isDrawing = false;
      const t = e.changedTouches[0];
      const curr = clientToStagePct(t.clientX, t.clientY);
      const x = Number(Math.min(drawStartPct.x, curr.x).toFixed(2));
      const y = Number(Math.min(drawStartPct.y, curr.y).toFixed(2));
      const w = Number(Math.abs(curr.x - drawStartPct.x).toFixed(2));
      const h = Number(Math.abs(curr.y - drawStartPct.y).toFixed(2));
      if (drawRect) drawRect.hidden = true;
      if (w >= 0.8 && h >= 0.8) openDebugNameModal({ x, y, w, h });
      return;
    }
    if (e.touches.length < 2) pinchStartDist = 0;
    if (e.touches.length === 0) {
      isDragging = false;
      if (state.justDragged) {
        setTimeout(() => { state.justDragged = false; }, 60);
      }
    }
  });

  // تكبير بعجلة الماوس (عند الضغط على Ctrl أو عند وجود تكبير نشط لتفادي حبس تمرير الصفحة)
  vp.addEventListener("wheel", (e) => {
    if (e.ctrlKey || e.metaKey || state.zoom > 1) {
      e.preventDefault();
      const vpRect = getViewportRect();
      const cx = e.clientX - vpRect.left;
      const cy = e.clientY - vpRect.top;
      const factor = e.deltaY < 0 ? 1.18 : 0.85;
      setZoomAtPoint(state.zoom * factor, cx, cy);
    }
  }, { passive: false });

  // أزرار التحكم
  document.getElementById("zoomInBtn")?.addEventListener("click", () => {
    setZoomAtPoint(state.zoom + 0.4);
  });
  document.getElementById("zoomOutBtn")?.addEventListener("click", () => {
    setZoomAtPoint(state.zoom - 0.4);
  });
  document.getElementById("zoomResetBtn")?.addEventListener("click", resetView);

  // ملء الشاشة
  document.getElementById("fullscreenBtn")?.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      if (vp.requestFullscreen) {
        vp.requestFullscreen().catch(() => showToast("المتصفح لا يدعم وضع ملء الشاشة لهذا العنصر."));
      } else if (vp.webkitRequestFullscreen) {
        vp.webkitRequestFullscreen();
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  });

  window.addEventListener("resize", () => {
    clampPan();
    applyStageTransform();
  });

  document.addEventListener("fullscreenchange", () => {
    clampPan();
    applyStageTransform();
  });
}

/* ---------------------------------------------------------
   13) نافذة المادة المنبثقة (Course Modal)
   --------------------------------------------------------- */
function openCourseModal(course, triggerEl) {
  const backdrop = document.getElementById("courseModal");
  const titleEl = document.getElementById("modalCourseTitle");
  const badgesEl = document.getElementById("modalBadges");
  const noteEl = document.getElementById("modalCourseNote");
  const bodyEl = document.getElementById("modalBody");
  if (!backdrop || !titleEl || !badgesEl || !noteEl || !bodyEl) return;

  state.lastModalTrigger = triggerEl || document.activeElement;

  // العنوان
  titleEl.textContent = course.name;

  // الشارات
  const badges = [];
  if (course.planTitle) {
    badges.push(`<span class="badge badge--accent">${escapeHtml(course.planTitle)}</span>`);
  }
  if (course.semester) {
    badges.push(`<span class="badge badge--neutral">${escapeHtml(course.semester)}</span>`);
  }
  if (course.hours) {
    badges.push(`<span class="badge badge--neutral">${escapeHtml(course.hours)} ساعات</span>`);
  }
  badgesEl.innerHTML = badges.join("");

  // الملاحظة / النوع / الأسماء البديلة
  const noteParts = [];
  if (course.note) noteParts.push(course.note);
  if (course.aliases && course.aliases.length && !course.note) {
    noteParts.push(`أسماء أخرى: ${course.aliases.join(" / ")}`);
  }
  if (noteParts.length > 0) {
    noteEl.textContent = noteParts.join(" — ");
    noteEl.hidden = false;
  } else {
    noteEl.hidden = true;
  }

  // بناء أزرار / بطاقات الموارد المتوفرة فقط (تدعم رابطاً واحداً أو عدة روابط في نفس الخانة)
  const availableBlocks = [];
  const collectedNotes = [];

  for (const f of RESOURCE_FIELDS) {
    if (!course[f.key]) continue;
    const parsed = parseResourceCell(course[f.key], f.label);

    if (parsed.notes.length > 0) {
      collectedNotes.push(...parsed.notes.map((n) => `${f.label}: ${n}`));
    }

    if (parsed.links.length === 1) {
      const link = parsed.links[0];
      const showSub = link.hasCustomLabel && link.label !== f.label;
      availableBlocks.push(`
      <a class="resource-btn" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">
        <span class="resource-btn-main">
          <span class="resource-btn-icon">${ICONS[f.icon]}</span>
          <span class="resource-btn-text">
            <span class="resource-btn-label">${escapeHtml(showSub ? link.label : f.label)}</span>
            ${showSub ? `<span class="resource-btn-sub">${escapeHtml(f.label)}</span>` : ""}
          </span>
        </span>
        ${ICONS.external}
      </a>`);
    } else if (parsed.links.length > 1) {
      const countText = parsed.links.length === 2 ? "رابطان" : `${parsed.links.length} روابط`;
      const itemsHtml = parsed.links
        .map(
          (l, idx) => `
          <a class="resource-multi-item" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">
            <span class="resource-multi-main">
              <span class="resource-multi-num">${idx + 1}</span>
              <span class="resource-multi-label">${escapeHtml(l.label)}</span>
            </span>
            ${ICONS.external}
          </a>`
        )
        .join("");

      availableBlocks.push(`
      <div class="resource-group-card">
        <div class="resource-group-head">
          <span class="resource-btn-main">
            <span class="resource-btn-icon">${ICONS[f.icon]}</span>
            <span class="resource-group-title">${escapeHtml(f.label)}</span>
          </span>
          <span class="badge badge--accent">${countText}</span>
        </div>
        <div class="resource-multi-list">${itemsHtml}</div>
      </div>`);
    }
  }

  // تحليل "روابط إضافية / ملاحظات"
  const extrasParsed = parseExtrasCell(course.extras);
  const allNotes = [...collectedNotes, ...extrasParsed.notes];
  const hasAnything =
    availableBlocks.length > 0 ||
    extrasParsed.links.length > 0 ||
    allNotes.length > 0;

  let html = "";

  if (course.inheritedFromShared && hasAnything) {
    html += `
      <div class="shared-source-notice">
        ${ICONS.link}
        <span>تم جلب الروابط تلقائياً من تبويب المواد المشتركة (${escapeHtml(course.sharedSourceName)})</span>
      </div>`;
  }

  if (!hasAnything) {
    html += `
      <div class="modal-empty-state">
        <div class="modal-empty-icon">${ICONS.spark}</div>
        <p class="modal-empty-text">جاري إضافة روابط ومصادر هذه المادة قريباً من <span class="brand-name-ltr" dir="ltr">Spark Team</span></p>
        <p class="modal-empty-sub">نعمل باستمرار على تحديث البوابة بأحدث الشروحات والملخصات والسنوات.</p>
      </div>`;
  } else {
    if (availableBlocks.length > 0) {
      html += `<div class="resources-grid">${availableBlocks.join("")}</div>`;
    }

    if (extrasParsed.links.length > 0 || allNotes.length > 0) {
      html += `<div class="extras-section"><h4 class="extras-title">روابط إضافية / ملاحظات</h4>`;
      if (extrasParsed.links.length > 0) {
        html += `<div class="extras-links">`;
        html += extrasParsed.links
          .map(
            (l, idx) => `
            <a class="extra-link-btn" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">
              ${extrasParsed.links.length > 1 ? `<span class="resource-multi-num resource-multi-num--sm">${idx + 1}</span>` : ICONS.link}
              <span>${escapeHtml(l.label)}</span>
              ${ICONS.external}
            </a>`
          )
          .join("");
        html += `</div>`;
      }
      if (allNotes.length > 0) {
        html += `<div class="extra-note-box">${escapeHtml(allNotes.join("\n"))}</div>`;
      }
      html += `</div>`;
    }
  }

  bodyEl.innerHTML = html;
  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("modalCloseBtn")?.focus();
}

function closeCourseModal() {
  const backdrop = document.getElementById("courseModal");
  if (!backdrop || backdrop.hidden) return;
  backdrop.hidden = true;
  document.body.style.overflow = "";
  if (state.lastModalTrigger && typeof state.lastModalTrigger.focus === "function") {
    state.lastModalTrigger.focus();
  }
}

/* ---------------------------------------------------------
   14) البحث الفوري (مع دعم الأسماء البديلة وتوحيد الهمزات)
   --------------------------------------------------------- */
function initSearch() {
  const input = document.getElementById("courseSearch");
  const clearBtn = document.getElementById("searchClear");
  const resultsEl = document.getElementById("searchResults");
  if (!input || !clearBtn || !resultsEl) return;

  let currentMatches = [];

  function hideResults() {
    resultsEl.hidden = true;
    input.setAttribute("aria-expanded", "false");
    state.highlightedSearchIndex = -1;
  }

  function runSearch() {
    const rawQuery = input.value.trim();
    clearBtn.hidden = !rawQuery;

    if (!rawQuery) {
      hideResults();
      return;
    }

    const q = normalizeArabic(rawQuery);
    if (!q) {
      hideResults();
      return;
    }

    const terms = q.split(" ").filter(Boolean);
    const scored = [];

    for (const item of state.searchIndex) {
      const haystacks = [
        item.normName,
        ...item.normAliases,
        item.normNote,
        item.normCategory
      ].join(" ");

      const allMatch = terms.every((t) => haystacks.includes(t));
      if (!allMatch) continue;

      let score = 0;
      if (item.normName === q) score += 100;
      else if (item.normName.startsWith(q)) score += 60;
      else if (item.normName.includes(q)) score += 40;

      const matchedAlias = item.normAliases.some((a) => a.includes(q));
      if (matchedAlias) score += 35;
      else if (item.normNote.includes(q)) score += 15;

      // نعطي التخصصات أولوية خفيفة على تبويب المواد المشتركة إن تطابقت
      if (item.course.plan !== "shared") score += 5;

      scored.push({ item, score, matchedAlias });
    }

    scored.sort((a, b) => b.score - a.score);
    currentMatches = scored.slice(0, 14);
    state.highlightedSearchIndex = -1;

    if (currentMatches.length === 0) {
      resultsEl.innerHTML = `<div class="search-empty">لا توجد مواد مطابقة لعبارة "${escapeHtml(rawQuery)}"</div>`;
    } else {
      resultsEl.innerHTML = currentMatches
        .map((entry, idx) => {
          const c = entry.item.course;
          const resCount = countCourseResources(c);
          const countLabel = resCount > 0 ? `${resCount} مصادر` : "قريباً";
          const aliasLine =
            entry.matchedAlias && c.aliases && c.aliases.length
              ? `<span>الاسم البديل: ${escapeHtml(c.aliases.join(" / "))}</span>`
              : c.note
              ? `<span>${escapeHtml(c.note)}</span>`
              : "";

          return `
            <button type="button" class="search-result-item" role="option" data-idx="${idx}">
              <div class="search-result-main">
                <span class="search-result-name">${escapeHtml(c.name)}</span>
                <span class="search-result-meta">${aliasLine}</span>
              </div>
              <div class="search-result-badges">
                <span class="badge badge--accent">${escapeHtml(c.planTitle)}</span>
                <span class="badge ${resCount > 0 ? "badge--success" : "badge--neutral"}">${countLabel}</span>
              </div>
            </button>`;
        })
        .join("");

      resultsEl.querySelectorAll(".search-result-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          const entry = currentMatches[Number(btn.dataset.idx)];
          if (entry) {
            hideResults();
            openCourseModal(entry.item.course, input);
          }
        });
      });
    }

    resultsEl.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  function updateHighlight() {
    const items = resultsEl.querySelectorAll(".search-result-item");
    items.forEach((el, idx) => {
      el.classList.toggle("is-highlighted", idx === state.highlightedSearchIndex);
      if (idx === state.highlightedSearchIndex) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }

  input.addEventListener("input", runSearch);
  input.addEventListener("focus", () => {
    if (input.value.trim()) runSearch();
  });

  input.addEventListener("keydown", (e) => {
    if (resultsEl.hidden || currentMatches.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      state.highlightedSearchIndex = (state.highlightedSearchIndex + 1) % currentMatches.length;
      updateHighlight();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      state.highlightedSearchIndex =
        state.highlightedSearchIndex <= 0
          ? currentMatches.length - 1
          : state.highlightedSearchIndex - 1;
      updateHighlight();
    } else if (e.key === "Enter" && state.highlightedSearchIndex >= 0) {
      e.preventDefault();
      const entry = currentMatches[state.highlightedSearchIndex];
      if (entry) {
        hideResults();
        openCourseModal(entry.item.course, input);
      }
    } else if (e.key === "Escape") {
      hideResults();
    }
  });

  clearBtn.addEventListener("click", () => {
    input.value = "";
    clearBtn.hidden = true;
    hideResults();
    input.focus();
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrapper")) {
      hideResults();
    }
  });
}

/* ---------------------------------------------------------
   14-ب) قائمة / شبكة جميع المواد القابلة للبحث والتصفية
   --------------------------------------------------------- */
function getDirectoryCourses() {
  if (!state.data) return [];
  const buckets = [
    { key: "shared", items: state.data.shared || [] },
    { key: "communications", items: state.data.communications || [] },
    { key: "power", items: state.data.power || [] },
    { key: "technology", items: state.data.technology || [] }
  ];
  return buckets.flatMap((b) => b.items);
}

function renderAllCoursesDirectory() {
  const grid = document.getElementById("dirCoursesGrid");
  const filterBar = document.getElementById("dirFilterBar");
  const metaRow = document.getElementById("dirMetaRow");
  const countBadge = document.getElementById("allCoursesCountBadge");
  if (!grid || !filterBar || !state.data) return;

  const counts = {
    all: getDirectoryCourses().length,
    shared: (state.data.shared || []).length,
    power: (state.data.power || []).length,
    communications: (state.data.communications || []).length,
    technology: (state.data.technology || []).length
  };

  if (countBadge) {
    countBadge.textContent = `${counts.all} مادة`;
  }

  const filters = [
    { key: "all", label: "الكل" },
    { key: "shared", label: "المواد المشتركة" },
    { key: "power", label: "هندسة الطاقة الكهربائية" },
    { key: "communications", label: "هندسة الاتصالات" },
    { key: "technology", label: "تكنولوجيا الطاقة الكهربائية" }
  ];

  filterBar.innerHTML = filters
    .map(
      (f) =>
        `<button type="button" class="filter-chip ${state.dirFilter === f.key ? "is-active" : ""}" data-dir-filter="${f.key}">${escapeHtml(f.label)} (${counts[f.key] || 0})</button>`
    )
    .join("");

  filterBar.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.dirFilter = chip.dataset.dirFilter;
      renderAllCoursesDirectory();
    });
  });

  // تطبيق التصفية حسب التخصص والبحث الفوري
  let list = state.dirFilter === "all"
    ? getDirectoryCourses()
    : (state.data[state.dirFilter] || []);

  const rawQ = safeTrim(state.dirQuery);
  if (rawQ) {
    const q = normalizeArabic(rawQ);
    const terms = q.split(" ").filter(Boolean);
    list = list.filter((c) => {
      const haystack = [
        normalizeArabic(c.name),
        normalizeArabic(c.note),
        normalizeArabic(c.semester),
        normalizeArabic(c.category),
        normalizeArabic(c.planTitle),
        ...(c.aliases || []).map(normalizeArabic)
      ].join(" ");
      return terms.every((t) => haystack.includes(t));
    });
  }

  if (metaRow) {
    metaRow.textContent = rawQ
      ? `عرض ${list.length} نتيجة مطابقة لـ "${rawQ}"`
      : `عرض ${list.length} مادة${state.dirFilter === "all" ? " من جميع التخصصات والمواد المشتركة" : ""}`;
  }

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="dir-empty-state">
        <p>${rawQ ? `لا توجد مواد مطابقة لعبارة "${escapeHtml(rawQ)}" ضمن التصفية الحالية.` : "لا توجد مواد متاحة حالياً في هذا القسم."}</p>
        ${rawQ ? `<button type="button" class="btn-secondary" id="dirResetSearchBtn">مسح البحث</button>` : ""}
      </div>`;
    document.getElementById("dirResetSearchBtn")?.addEventListener("click", () => {
      const input = document.getElementById("dirSearchInput");
      const clearBtn = document.getElementById("dirSearchClear");
      state.dirQuery = "";
      if (input) input.value = "";
      if (clearBtn) clearBtn.hidden = true;
      renderAllCoursesDirectory();
    });
    return;
  }

  grid.innerHTML = list
    .map((c, idx) => {
      const resCount = countCourseResources(c);
      const countLabel =
        resCount > 0
          ? `<span class="badge badge--success">${resCount} ${resCount === 1 ? "مصدر" : resCount === 2 ? "مصدران" : "مصادر"}</span>`
          : `<span class="badge badge--neutral">قريباً</span>`;
      const hoursBadge = c.hours
        ? `<span class="badge badge--neutral">${escapeHtml(c.hours)} ساعات</span>`
        : "";
      const subParts = [];
      if (c.semester) subParts.push(c.semester);
      if (c.note) subParts.push(c.note);
      const noteHtml = subParts.length
        ? `<p class="course-card-note">${escapeHtml(subParts.join(" — "))}</p>`
        : "";
      const sharedTag = c.inheritedFromShared
        ? `<span class="badge badge--neutral">مشترك</span>`
        : "";

      return `
        <button type="button" class="course-card dir-course-card" data-dir-idx="${idx}">
          <div class="dir-card-top">
            <span class="badge badge--accent">${escapeHtml(c.planTitle)}</span>
            ${hoursBadge || sharedTag}
          </div>
          <span class="course-card-name">${escapeHtml(c.name)}</span>
          ${noteHtml}
          <div class="course-card-footer">
            <span class="course-card-note">${resCount > 0 ? "اضغط لعرض المصادر" : "سيُضاف قريباً"}</span>
            ${countLabel}
          </div>
        </button>`;
    })
    .join("");

  grid.querySelectorAll(".dir-course-card").forEach((card) => {
    card.addEventListener("click", () => {
      const course = list[Number(card.dataset.dirIdx)];
      if (course) openCourseModal(course, card);
    });
  });
}

function initDirectorySearch() {
  const input = document.getElementById("dirSearchInput");
  const clearBtn = document.getElementById("dirSearchClear");
  if (!input || !clearBtn) return;

  input.addEventListener("input", () => {
    state.dirQuery = input.value;
    clearBtn.hidden = !input.value.trim();
    renderAllCoursesDirectory();
  });

  clearBtn.addEventListener("click", () => {
    input.value = "";
    state.dirQuery = "";
    clearBtn.hidden = true;
    renderAllCoursesDirectory();
    input.focus();
  });
}

/* ---------------------------------------------------------
   15) أداة ضبط إحداثيات نقاط الضغط (?debug=1)
   --------------------------------------------------------- */
function initDebugTool() {
  if (!isDebugMode) return;

  const panel = document.getElementById("debugPanel");
  const vp = document.getElementById("planViewport");
  const drawBtn = document.getElementById("debugDrawBtn");
  const panBtn = document.getElementById("debugPanBtn");
  const undoBtn = document.getElementById("debugUndoBtn");
  const clearBtn = document.getElementById("debugClearBtn");
  const copyBtn = document.getElementById("debugCopyBtn");
  const form = document.getElementById("debugNameForm");
  const cancelBtn = document.getElementById("debugModalCancelBtn");
  const cancelX = document.getElementById("debugModalCancelX");

  if (!panel || !vp) return;

  panel.hidden = false;
  vp.classList.add("is-debug-active");
  setDebugTool("draw");

  drawBtn?.addEventListener("click", () => setDebugTool("draw"));
  panBtn?.addEventListener("click", () => setDebugTool("pan"));

  undoBtn?.addEventListener("click", () => {
    const arr = state.debugAddedHotspots[state.activePlan] || [];
    if (arr.length === 0) return;
    arr.pop();
    renderHotspots();
    updateDebugOutput();
    showToast("تم التراجع عن آخر نقطة.");
  });

  clearBtn?.addEventListener("click", () => {
    state.debugAddedHotspots[state.activePlan] = [];
    renderHotspots();
    updateDebugOutput();
    showToast("تم مسح النقاط المرسومة في هذه الجلسة.");
  });

  copyBtn?.addEventListener("click", () => {
    const output = document.getElementById("debugOutput");
    if (!output || !output.value.trim()) {
      showToast("ارسم مستطيلاً واحداً على الأقل أولاً.");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(output.value).then(
        () => showToast("تم نسخ كود الإحداثيات إلى الحافظة ✓"),
        () => fallbackCopy(output)
      );
    } else {
      fallbackCopy(output);
    }
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("debugCourseNameInput");
    const name = safeTrim(input?.value);
    if (!name || !state.pendingRect) return;

    state.debugAddedHotspots[state.activePlan].push({
      name,
      x: state.pendingRect.x,
      y: state.pendingRect.y,
      w: state.pendingRect.w,
      h: state.pendingRect.h
    });

    closeDebugNameModal();
    renderHotspots();
    updateDebugOutput();
    showToast(`تمت إضافة نقطة "${name}" ✓`);
  });

  cancelBtn?.addEventListener("click", closeDebugNameModal);
  cancelX?.addEventListener("click", closeDebugNameModal);
}

function setDebugTool(mode) {
  state.debugTool = mode;
  const vp = document.getElementById("planViewport");
  const drawBtn = document.getElementById("debugDrawBtn");
  const panBtn = document.getElementById("debugPanBtn");

  vp?.classList.toggle("is-draw-mode", mode === "draw");
  drawBtn?.classList.toggle("is-active", mode === "draw");
  panBtn?.classList.toggle("is-active", mode === "pan");
}

function openDebugNameModal(rect) {
  state.pendingRect = rect;
  const modal = document.getElementById("debugNameModal");
  const preview = document.getElementById("debugCoordsPreview");
  const input = document.getElementById("debugCourseNameInput");
  if (!modal || !preview || !input) return;

  preview.textContent = `{ x: ${rect.x}, y: ${rect.y}, w: ${rect.w}, h: ${rect.h} }`;
  input.value = "";
  modal.hidden = false;
  input.focus();
}

function closeDebugNameModal() {
  const modal = document.getElementById("debugNameModal");
  if (modal) modal.hidden = true;
  state.pendingRect = null;
}

function refreshDebugSuggestions() {
  if (!isDebugMode || !state.data) return;
  const datalist = document.getElementById("debugCourseSuggestions");
  if (!datalist) return;

  const names = new Set();
  for (const c of state.data[state.activePlan] || []) names.add(c.name);
  for (const c of state.data.shared || []) names.add(c.name);

  datalist.innerHTML = Array.from(names)
    .map((n) => `<option value="${escapeHtml(n)}"></option>`)
    .join("");
}

function updateDebugOutput() {
  const output = document.getElementById("debugOutput");
  if (!output) return;
  const list = state.debugAddedHotspots[state.activePlan] || [];
  if (list.length === 0) {
    output.setAttribute("dir", "auto");
    output.value = "";
    return;
  }
  output.setAttribute("dir", "ltr");
  const lines = list.map(
    (h) => `    { name: ${JSON.stringify(h.name)}, x: ${h.x}, y: ${h.y}, w: ${h.w}, h: ${h.h} },`
  );
  output.value = `// ${PLANS[state.activePlan].title} — الصق الأسطر التالية داخل hotspots.js\n${lines.join("\n")}`;
}

function fallbackCopy(textarea) {
  try {
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    document.execCommand("copy");
    showToast("تم نسخ كود الإحداثيات إلى الحافظة ✓");
  } catch (e) {
    showToast("حدّد النص وانسخه يدوياً (Ctrl+C).");
  }
}

/* ---------------------------------------------------------
   16) الوضع الفاتح / الداكن + الإشعارات
   --------------------------------------------------------- */
function applyTheme(theme) {
  const valid = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", valid);
  const toggle = document.getElementById("themeToggle");
  const label = toggle?.querySelector(".theme-label");
  if (toggle) toggle.setAttribute("aria-pressed", String(valid === "dark"));
  if (label) label.textContent = valid === "dark" ? "الوضع الفاتح" : "الوضع الداكن";
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", valid === "dark" ? "#0E1428" : "#FF8811");
  try {
    localStorage.setItem(THEME_KEY, valid);
  } catch (e) {}
}

function initThemeToggle() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(current);

  document.getElementById("themeToggle")?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });
}

function showToast(message) {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
    setTimeout(() => toast.remove(), 220);
  }, 3000);
}

/* ---------------------------------------------------------
   17) تسجيل Service Worker بأمان (لا يكسر الموقع محلياً أو دون خادم)
   --------------------------------------------------------- */
function registerServiceWorkerSafely() {
  if (!("serviceWorker" in navigator)) return;
  const isSecureContextForSW =
    location.protocol === "https:" ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1";

  if (!isSecureContextForSW) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // نتجاهل بهدوء حتى لا يظهر أي خطأ يربك المستخدم عند غياب الخادم
    });
  });
}

/* ---------------------------------------------------------
   18) التهيئة الرئيسية
   --------------------------------------------------------- */
function initEvents() {
  // التبديل بين تبويبات الخطط الثلاثة
  document.querySelectorAll(".plan-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const nextPlan = tab.dataset.plan;
      if (!PLANS[nextPlan] || nextPlan === state.activePlan) return;
      state.activePlan = nextPlan;
      state.activeFilter = "all";
      resetView();
      renderActivePlan();
    });
  });

  // التبديل بين عرض الصورة التفاعلية وعرض القائمة
  document.getElementById("viewInteractiveBtn")?.addEventListener("click", () => {
    setActiveView("interactive");
    setTimeout(() => { clampPan(); applyStageTransform(); }, 40);
  });
  document.getElementById("viewListBtn")?.addEventListener("click", () => {
    setActiveView("list");
  });
  document.getElementById("switchToListFallback")?.addEventListener("click", () => {
    setActiveView("list");
  });

  // زر تحديث الروابط والبيانات
  document.getElementById("refreshBtn")?.addEventListener("click", () => {
    refreshData({ manual: true });
  });

  // إغلاق نافذة المادة المنبثقة
  document.getElementById("modalCloseBtn")?.addEventListener("click", closeCourseModal);
  document.getElementById("courseModal")?.addEventListener("click", (e) => {
    if (e.target.id === "courseModal") closeCourseModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCourseModal();
      closeDebugNameModal();
    }
  });
}

function bootstrap() {
  initThemeToggle();
  initImageViewer();
  initSearch();
  initDirectorySearch();
  initEvents();
  initDebugTool();
  registerServiceWorkerSafely();

  // عرض فوري لأحدث نسخة محفوظة إن وجدت، مع تحديث حي من Google Sheet في الخلفية
  if (!USE_MOCK_DATA && hasValidSheetUrls()) {
    const cached = loadCache();
    if (cached) {
      applyRawData(cached.raw, cached.timestamp, "cache");
    } else {
      renderInitialLoadingState();
    }
    refreshData({ manual: false });
  } else {
    applyRawData(MOCK_RAW_DATA, Date.now(), "mock");
  }
}

document.addEventListener("DOMContentLoaded", bootstrap);
