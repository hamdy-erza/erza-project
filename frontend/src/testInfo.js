/* Arabic text for the public test pages.
   The catalogue (names, units, reference ranges, turnaround) comes from the
   server; this file carries the Arabic wording the website shows around it. */

export const TEST_INFO = {
  CBC: {
    name: 'صورة دم كاملة',
    what: 'يقيس مكونات الدم الأساسية: الهيموجلوبين وكرات الدم الحمراء والبيضاء والصفائح، ويكشف الأنيميا والالتهابات ومشاكل التجلط.',
    prep: 'لا يحتاج تحضير خاص، ويمكن سحب العينة في أي وقت من اليوم.'
  },
  ESR: {
    name: 'سرعة ترسيب الدم',
    what: 'مؤشر عام للالتهابات في الجسم، يرتفع في العدوى والأمراض المناعية وبعض أمراض الروماتيزم.',
    prep: 'لا يحتاج تحضير خاص.'
  },
  FBS: {
    name: 'سكر صائم',
    what: 'يقيس مستوى الجلوكوز في الدم بعد صيام، ويُستخدم في تشخيص ومتابعة السكري.',
    prep: 'صيام من 8 إلى 12 ساعة قبل السحب، ويُسمح بشرب الماء.'
  },
  HBA1C: {
    name: 'السكر التراكمي',
    what: 'يعكس متوسط مستوى السكر في الدم خلال الشهرين إلى الثلاثة أشهر الماضية، ويُستخدم في متابعة ضبط السكري.',
    prep: 'لا يحتاج صيام.'
  },
  LIPID: {
    name: 'دهون الدم',
    what: 'يقيس الكوليسترول الكلي والضار والنافع والدهون الثلاثية، ويُستخدم في تقييم خطر أمراض القلب.',
    prep: 'صيام من 9 إلى 12 ساعة قبل السحب، ويُسمح بشرب الماء.'
  },
  LFT: {
    name: 'وظائف الكبد',
    what: 'يقيس إنزيمات الكبد والبيليروبين والألبيومين، ويُستخدم في تقييم حالة الكبد والمرارة.',
    prep: 'لا يحتاج تحضير خاص إلا إذا طلب طبيبك غير ذلك.'
  },
  KFT: {
    name: 'وظائف الكلى',
    what: 'يقيس الكرياتينين والبولينا وحمض اليوريك، ويُستخدم في تقييم كفاءة الكلى.',
    prep: 'لا يحتاج تحضير خاص، ويُفضّل شرب ماء كافٍ قبل السحب.'
  },
  ELEC: {
    name: 'أملاح الدم',
    what: 'يقيس الصوديوم والبوتاسيوم والكلوريد، وهم مهمون في توازن السوائل ووظائف القلب والأعصاب.',
    prep: 'لا يحتاج تحضير خاص.'
  },
  TSH: {
    name: 'هرمون الغدة المنشطة',
    what: 'يقيس الهرمون الذي يفرزه المخ لتنظيم الغدة الدرقية، ويكشف قصور أو فرط نشاط الغدة.',
    prep: 'يُفضّل السحب في الصباح الباكر، وأخبرنا إذا كنت تتناول دواء الغدة.'
  },
  FT4: {
    name: 'هرمون الغدة الحر',
    what: 'يقيس مستوى هرمون الثيروكسين الحر في الدم، ويُقرأ مع هرمون الغدة المنشطة لتقييم الغدة الدرقية.',
    prep: 'لا يحتاج تحضير خاص.'
  },
  VITD: {
    name: 'فيتامين د',
    what: 'يقيس مخزون فيتامين د في الجسم، ونقصه شائع ويؤثر على العظام والمناعة.',
    prep: 'لا يحتاج تحضير خاص.'
  },
  B12: {
    name: 'فيتامين ب12',
    what: 'يقيس فيتامين ب12 المسؤول عن الأعصاب وتكوين الدم، ونقصه يسبب الأنيميا والتنميل.',
    prep: 'يُفضّل الصيام من 6 إلى 8 ساعات.'
  },
  CRP: {
    name: 'بروتين الالتهاب',
    what: 'يقيس بروتين سي التفاعلي، ويرتفع في العدوى والالتهابات الحادة.',
    prep: 'لا يحتاج تحضير خاص.'
  },
  URINE: {
    name: 'تحليل بول',
    what: 'فحص شامل للبول يكشف التهابات المسالك البولية والسكر والبروتين وحصوات الكلى.',
    prep: 'يُفضّل عينة من أول تبول في الصباح، ومن منتصف التبول، في وعاء نظيف.'
  },
  STOOL: {
    name: 'تحليل براز',
    what: 'يكشف الطفيليات والالتهابات والدم الخفي في الجهاز الهضمي.',
    prep: 'يُفضّل عينة طازجة في وعاء نظيف، وبدون ملينات في اليوم السابق.'
  },
  CULT: {
    name: 'مزرعة بول',
    what: 'تحدد البكتيريا المسببة لالتهاب المسالك البولية والمضاد الحيوي المناسب لها.',
    prep: 'يُفضّل عينة من أول تبول في الصباح، ومن منتصف التبول، قبل بدء أي مضاد حيوي.'
  }
};


/* English wording for the same pages. */
export const TEST_INFO_EN = {
  CBC: { nameEn: 'Complete Blood Count', prepEn: 'No special preparation; the sample can be taken at any time of day.' },
  ESR: { nameEn: 'Erythrocyte Sedimentation Rate', prepEn: 'No special preparation.' },
  FBS: { nameEn: 'Fasting Blood Glucose', prepEn: 'Fast for 8 to 12 hours before the sample; water is allowed.' },
  HBA1C: { nameEn: 'Glycated Hemoglobin (HbA1c)', prepEn: 'No fasting needed.' },
  LIPID: { nameEn: 'Lipid Profile', prepEn: 'Fast for 9 to 12 hours before the sample; water is allowed.' },
  LFT: { nameEn: 'Liver Function Test', prepEn: 'No special preparation, unless your physician says otherwise.' },
  KFT: { nameEn: 'Kidney Function Test', prepEn: 'No special preparation; drink water before the sample.' },
  ELEC: { nameEn: 'Serum Electrolytes', prepEn: 'No special preparation.' },
  TSH: { nameEn: 'Thyroid Stimulating Hormone', prepEn: 'An early-morning sample is preferred; tell us if you take thyroid medication.' },
  FT4: { nameEn: 'Free Thyroxine (FT4)', prepEn: 'No special preparation.' },
  VITD: { nameEn: 'Vitamin D (25-OH)', prepEn: 'No special preparation.' },
  B12: { nameEn: 'Vitamin B12', prepEn: 'Fasting for 6 to 8 hours is preferred.' },
  CRP: { nameEn: 'C-Reactive Protein', prepEn: 'No special preparation.' },
  URINE: { nameEn: 'Urine Analysis', prepEn: 'A first-morning midstream sample in a clean container is preferred.' },
  STOOL: { nameEn: 'Stool Analysis', prepEn: 'A fresh sample in a clean container, without laxatives the day before.' },
  CULT: { nameEn: 'Urine Culture & Sensitivity', prepEn: 'A first-morning midstream sample before starting any antibiotic.' },
};

export const ANALYTE_NAMES = {
  'Hemoglobin': 'الهيموجلوبين',
  'White Blood Cells': 'كرات الدم البيضاء',
  'Platelets': 'الصفائح الدموية',
  'Hematocrit': 'نسبة كرات الدم',
  'MCV': 'حجم الكرية',
  'ESR (1 hour)': 'سرعة الترسيب (ساعة)',
  'Fasting Glucose': 'سكر صائم',
  'HbA1c': 'السكر التراكمي',
  'Total Cholesterol': 'الكوليسترول الكلي',
  'LDL Cholesterol': 'الكوليسترول الضار',
  'HDL Cholesterol': 'الكوليسترول النافع',
  'Triglycerides': 'الدهون الثلاثية',
  'ALT': 'إنزيم ALT',
  'AST': 'إنزيم AST',
  'ALP': 'إنزيم ALP',
  'Total Bilirubin': 'البيليروبين الكلي',
  'Albumin': 'الألبيومين',
  'Creatinine': 'الكرياتينين',
  'Urea': 'البولينا',
  'Uric Acid': 'حمض اليوريك',
  'Sodium': 'الصوديوم',
  'Potassium': 'البوتاسيوم',
  'Chloride': 'الكلوريد',
  'TSH': 'هرمون الغدة المنشطة',
  'Free T4': 'الثيروكسين الحر',
  'Vitamin D': 'فيتامين د',
  'Vitamin B12': 'فيتامين ب12',
  'CRP': 'بروتين سي التفاعلي',
  'Colour': 'اللون',
  'Specific Gravity': 'الكثافة النوعية',
  'pH': 'درجة الحموضة',
  'Protein': 'البروتين',
  'Glucose': 'السكر',
  'Blood': 'الدم',
  'Leukocytes': 'كرات الدم البيضاء',
  'Appearance': 'المظهر',
  'Occult Blood': 'الدم الخفي',
  'Parasites': 'الطفيليات',
  'Organism': 'الميكروب'
};

export const arabicAnalyte = (name) => ANALYTE_NAMES[name] || name;

const CATEGORIES = {
  Hematology: 'أمراض الدم',
  Biochemistry: 'كيمياء حيوية',
  Endocrinology: 'غدد صماء وهرمونات',
  Serology: 'مناعة وسيرولوجي',
  'Clinical Pathology': 'باثولوجي إكلينيكي',
  Microbiology: 'ميكروبيولوجي'
};

export const arabicCategory = (name) => CATEGORIES[name] || name;

/* The database stores a single letter per result: N normal, H high, L low,
   A abnormal. The screens show a word instead. */
export function flagLabel(flag, lang) {
  const key = String(flag || 'N').toUpperCase();
  const words = {
    N: ['طبيعي', 'Normal'],
    H: ['مرتفع', 'High'],
    L: ['منخفض', 'Low'],
    A: ['غير طبيعي', 'Abnormal']
  };
  const pair = words[key] || words.A;
  return lang === 'en' ? pair[1] : pair[0];
}

export function flagTone(flag) {
  const key = String(flag || 'N').toUpperCase();
  if (key === 'H') return 'high';
  if (key === 'L') return 'low';
  if (key === 'A') return 'warn';
  return 'ok';
}
