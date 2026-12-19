import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/* ------------------------------------------------------------------
   Interface language.

   Arabic is the language the laboratory works in, so the site opens in
   Arabic. English is one click away from the toggle in the header, and the
   choice is remembered in the browser.

   The dictionary maps the text a screen already shows to the other
   language, and a small observer applies it to the rendered page: the same
   mechanism covers the public website, the patient portal and the staff
   screens, so nothing has to be translated twice.
------------------------------------------------------------------- */

const STORAGE_KEY = 'erza.lang';

const AR_TO_EN = {
  // navigation and shared
  'الباقات': 'Packages', 'التحاليل': 'Tests', 'عن المعمل': 'About', 'كيف نعمل': 'How it works',
  'تواصل معنا': 'Contact', 'الرئيسية': 'Home', 'دخول المرضى': 'Patient sign-in',
  'الدخول للنظام': 'Open the system', 'تسجيل الدخول': 'Sign in', 'احجز موعد': 'Book a visit',
  'احجز موعد الآن': 'Book a visit', 'اطلب سحب عينة من المنزل': 'Request a home visit',
  'دخول حسابي': 'Open my account', 'رجوع': 'Back', 'خروج': 'Sign out', 'دخول': 'Sign in',
  'بحث': 'Search', 'جاري التحميل…': 'Loading…', 'اختر': 'Select', 'ذكر': 'Male', 'أنثى': 'Female',

  // hero
  'معمل تحاليل طبية · مدينة نصر، القاهرة': 'Medical laboratory · Nasr City, Cairo',
  'دقة نتائجك أولويتنا..': 'Your results come first.',
  'رعاية مخبرية بأعلى المعايير العالمية': 'Laboratory care to international standards',
  'أحدث أجهزة التحاليل وأدق الكواشف، مع سحب عينات من منزلك ونتائج موقّعة تصلك فور صدورها.':
    'Modern analysers and accurate reagents, sample collection at home, and signed results as soon as they are released.',
  'ابحث عن تحليل أو باقة.. مثال: صورة دم كاملة، فيتامين د': 'Search a test or a package, e.g. CBC, vitamin D',
  'ابحث عن تحليل': 'Search for a test', 'ابحث في دليل التحاليل': 'Search the test guide',
  'ابحث عن تحليل.. مثال: صورة دم كاملة أو CBC': 'Search a test, e.g. complete blood count or CBC',

  // features
  'تتبع العينة خطوة بخطوة': 'Track the sample step by step',
  'رقم تسلسلي من السحب حتى النتيجة': 'One accession number from collection to result',
  'باقات فحص شاملة': 'Complete check-up packages',
  'أهم التحاليل في زيارة واحدة': 'The essential tests in a single visit',
  'نتائج موقّعة أونلاين': 'Signed results online',
  'تصلك فور مراجعة الطبيب المختص': 'Released as soon as the pathologist signs them',
  'سحب عينات من المنزل': 'Sample collection at home',
  'مندوب مختص يزورك في موعدك': 'A trained collector visits you at your appointment',

  // packages
  'باقات الفحص': 'Check-up packages', 'الباقات الأكثر طلباً': 'Most requested packages',
  'باقات مجمعة تغنيك عن طلب كل تحليل على حدة، وتُسحب عينتها في زيارة واحدة.':
    'Grouped packages instead of one test at a time, collected in a single visit.',
  'اطلب الباقة': 'Request this package',
  'الباقة الشاملة': 'Complete package',
  'فحص دوري يغطي أهم مؤشرات الصحة العامة في زيارة واحدة.': 'A routine check covering the main health indicators in one visit.',
  'باقة السكري': 'Diabetes package',
  'متابعة دقيقة لمستوى السكر على المدى القصير والطويل.': 'Close follow-up of blood sugar in the short and long term.',
  'باقة الغدة الدرقية': 'Thyroid package',
  'تقييم كامل لوظائف الغدة عند وجود أعراض أو متابعة علاج.': 'A full thyroid assessment, for symptoms or follow-up.',
  'باقة الفيتامينات': 'Vitamins package',
  'لمن يشكو من الإرهاق أو التساقط أو ضعف التركيز.': 'For tiredness, hair loss or poor concentration.',

  // test guide
  'دليل التحاليل': 'Test guide', 'التحاليل المتوفرة': 'Available tests',
  'ابحث بالاسم أو بالرمز، وستجد مدة النتيجة لكل تحليل. للاستفسار عن أي تحليل غير مذكور اتصل بنا.':
    'Search by name or code; the result time is shown for each test. Call us about any test not listed.',
  'تحليل': 'tests', 'ساعة': 'hours',
  'لا يوجد تحليل بهذا الاسم. اتصل بنا على 19000 ونساعدك في اختيار التحليل المناسب.':
    'No test with that name. Call 19000 and we will help you choose.',

  // about / how
  'دقة في كل خطوة، من سحب العينة حتى التقرير': 'Precision at every step, from collection to report',
  'يعمل المعمل على نظام واحد يربط كل عينة بطلبها ونتيجتها وتقريرها. يراجع أطباؤنا كل نتيجة ويوقّعونها قبل خروجها، وتصدر التقارير بالعربية والإنجليزية، وتُطبع أو تُرسل إلى طبيبك.':
    'One system links every sample to its request, its result and its report. Our pathologists review and sign every result before release; reports are issued in Arabic and English, printed or sent to your physician.',
  'رقم تسلسلي واحد لكل عينة من السحب حتى التقرير': 'One accession number per sample, from collection to report',
  'مدى طبيعي لكل تحليل وتنبيه تلقائي للقيم المرتفعة والمنخفضة': 'A reference range for every test, with automatic flags for high and low values',
  'مراجعة النتائج وتوقيعها بواسطة استشاري باثولوجيا': 'Every result reviewed and signed by a consultant pathologist',
  'مواعيد عمل تناسب من يعمل صباحاً أو مساءً': 'Opening hours that suit early and late schedules',
  'أربع خطوات من الحجز حتى النتيجة': 'Four steps from booking to result',
  'احجز أو اطلب': 'Book or request', 'احجز في المعمل أو اطلب سحب العينة من منزلك.': 'Book at the laboratory or ask for a home visit.',
  'سحب العينة': 'Sample collection', 'نأخذ العينة ونمنحها رقم تسلسلي خاص بها.': 'We take the sample and give it its own accession number.',
  'التحليل': 'Analysis', 'تُحلَّل العينة وتُراجع كل قيمة مقابل مداها الطبيعي.': 'The sample is analysed and every value checked against its reference range.',
  'النتيجة': 'Result', 'يراجع الطبيب النتيجة وتصلك نسخة موقعة.': 'The pathologist reviews the result and you receive a signed copy.',

  // registration
  'حجز وتسجيل': 'Booking and registration', 'سجّل بياناتك واحنا نتصل بيك': 'Register and we will call you',
  'سيب اسمك ورقم موبايلك، وفريق الاستقبال هيتواصل معاك لتأكيد الميعاد أو ميعاد سحب العينة من البيت. التسجيل بياخد دقيقة، وبيوصلك رقم حجز تتابعه بيه.':
    'Leave your name and phone number and our reception team will call to confirm the visit or the home collection. It takes a minute, and you receive a booking reference.',
  'ميعاد في نفس اليوم أو في أقرب وقت يناسبك': 'A same-day appointment, or the earliest time that suits you',
  'سحب عينة من المنزل داخل مدينة نصر والمناطق المجاورة': 'Home collection in Nasr City and the surrounding areas',
  'نتيجتك تصلك موقّعة من الطبيب المختص': 'Your result reaches you signed by the pathologist',
  'بيانات التسجيل': 'Registration details', 'الاسم بالكامل *': 'Full name *', 'رقم الموبايل *': 'Mobile number *',
  'النوع *': 'Sex *', 'تاريخ الميلاد *': 'Date of birth *', 'البريد الإلكتروني (اختياري)': 'Email (optional)',
  'التحليل أو الباقة المطلوبة': 'Test or package requested', 'كلمة المرور *': 'Password *',
  'ملاحظات (اختياري)': 'Notes (optional)', 'تأكيد التسجيل': 'Confirm registration',
  'بياناتك بتستخدم لتأكيد الميعاد فقط.': 'Your details are used only to confirm the appointment.',
  'تم التسجيل': 'Registered', 'وصلنا بياناتك، وهنكلمك على الرقم اللي كتبته لتأكيد الميعاد.':
    'We have your details and will call the number you gave to confirm the appointment.',
  'رقم الحجز:': 'Booking reference:', 'تسجيل شخص تاني': 'Register someone else',
  'بقى عندك حساب: ادخل بيه برقم الموبايل وكلمة المرور اللي اخترتها عشان تشوف مواعيدك ونتايجك.':
    'You now have an account: sign in with your mobile number and the password you chose to see your visits and results.',
  'مش متأكد — استشارة': 'Not sure, ask for advice', '8 حروف على الأقل': 'At least 8 characters',
  'مثال: أحمد مصطفى': 'e.g. Ahmed Mostafa', 'مثال: عايز سحب من البيت': 'e.g. please collect from home',

  // contact / footer
  '18 شارع النصر، مدينة نصر': '18 El Nasr Street, Nasr City',
  'الدور الأرضي، بجوار البوابة الخلفية للمبنى. يوجد انتظار داخل المعمل.':
    'Ground floor, next to the rear gate of the building. Waiting area inside the laboratory.',
  'السبت – الخميس: 07:30 – 22:00 · الجمعة: 10:00 – 18:00': 'Saturday to Thursday 07:30 - 22:00 · Friday 10:00 - 18:00',
  'مدينة نصر، القاهرة، مصر': 'Nasr City, Cairo, Egypt',
  'دخول العاملين بالمعمل': 'Laboratory staff sign-in',
  'أطباء المعمل والفنيون وموظفو الاستقبال يدخلون إلى نظام إدارة المعمل من هنا.':
    'Pathologists, technicians and reception staff enter the laboratory system here.',
  'المرضى يستلمون النتائج من الاستقبال أو من الطبيب المعالج.': 'Patients receive results from reception or from their physician.',

  // test detail
  'التحليل غير موجود': 'Test not found', 'يمكنك الرجوع إلى دليل التحاليل واختيار تحليل آخر.':
    'Go back to the test guide and choose another test.',
  'مدة النتيجة': 'Result time', 'نوع العينة': 'Sample', 'القسم': 'Department',
  'التحليل بيقيس إيه؟': 'What it measures', 'التحضير قبل السحب': 'Before the sample is taken',
  'القيم الطبيعية': 'Reference ranges',
  'القيم المرجعية التي يقاس عليها التحليل في معملنا. قد تختلف قليلًا حسب العمر والحالة الصحية، والطبيب هو من يفسر النتيجة.':
    'The reference ranges this laboratory reports against. They vary slightly with age and health, and your physician interprets the result.',
  'الفحص': 'Test', 'الوحدة': 'Unit', 'المعدل الطبيعي': 'Reference range',
  'لا توجد قيم مسجلة لهذا التحليل.': 'No values recorded for this test.',
  'لا يحتاج تحضير خاص، إلا إذا طلب طبيبك غير ذلك.': 'No special preparation, unless your physician says otherwise.',
  'تحليل معملية تُجرى في المعمل، ويشرح لك الطبيب دلالة النتيجة.': 'A laboratory test; your physician explains what the result means.',
  'سجّل من الموقع وهنكلمك لتأكيد الميعاد، أو اطلب سحب العينة من البيت.':
    'Register on the site and we will call to confirm, or ask for a home collection.',
  'دم كامل': 'Whole blood', 'سيرم': 'Serum', 'بول': 'Urine', 'براز': 'Stool', 'بلازما': 'Plasma',
  'أمراض الدم': 'Haematology', 'كيمياء حيوية': 'Biochemistry', 'غدد صماء وهرمونات': 'Endocrinology',
  'مناعة وسيرولوجي': 'Serology', 'باثولوجي إكلينيكي': 'Clinical pathology', 'ميكروبيولوجي': 'Microbiology',

  // patient portal
  'دخول المرضى': 'Patient sign-in',
  'ادخل برقم الموبايل اللي سجلت بيه وكلمة المرور اللي اخترتها. هتشوف مواعيدك ونتايجك.':
    'Sign in with the mobile number you registered with and the password you chose to see your visits and results.',
  'رقم الموبايل': 'Mobile number', 'كلمة المرور': 'Password',
  'لسه مسجلتش؟': 'Not registered yet?', 'احجز موعد من الموقع': 'Book a visit on the site',
  'وهيطلعلك حساب بنفس الرقم.': 'and an account is created with that number.',
  'دخول العاملين بالمعمل': 'Laboratory staff sign-in',
  'صفحتك': 'Your page', 'نتايجك': 'Your results', 'مواعيدك': 'Your visits',
  'مفيش نتايج لسه. أول ما التحليل يتنفذ ويتراجع، هتلاقيه هنا.': 'No results yet. As soon as a test is run and reviewed it appears here.',
  'مفيش مواعيد مسجلة.': 'No visits recorded.', 'رقم الطلب': 'Order', 'التحاليل': 'Tests', 'التاريخ': 'Date',
  'الحالة': 'Status', 'جاهزة': 'Ready', 'قيد التنفيذ': 'In progress', 'تحت المراجعة': 'Under review',
  'اعرض النتيجة': 'Open the result', 'رقم الحجز': 'Reference', 'المطلوب': 'Requested', 'ملاحظات': 'Notes',
  'تاريخ التسجيل': 'Registered', 'استشارة': 'Advice', 'نتيجة تحليل': 'Test result',
  'النتيجة': 'Result', 'رجوع': 'Back', 'لا توجد قيم مسجلة.': 'No values recorded.'
};

const EN_TO_AR = {
  'Dashboard': 'لوحة التحكم', 'Patients': 'المرضى', 'Orders': 'الطلبات', 'Samples': 'العينات',
  'Billing': 'الحسابات', 'Catalog': 'دليل التحاليل', 'Reports': 'التقارير', 'Settings': 'الإعدادات',
  'Sign out': 'خروج', 'Sign in': 'دخول', 'Sign in to continue': 'ادخل للمتابعة',
  'Username': 'اسم المستخدم', 'Password': 'كلمة المرور', 'Search': 'بحث',
  'New order': 'طلب جديد', 'New patient': 'مريض جديد', 'New': 'جديد',
  'Status': 'الحالة', 'Patient': 'المريض', 'Doctor': 'الطبيب', 'Tests': 'التحاليل', 'Test': 'التحليل',
  'Date': 'التاريخ', 'Total': 'الإجمالي', 'Paid': 'المدفوع', 'Balance': 'المتبقي', 'Amount': 'المبلغ',
  'Priority': 'الأولوية', 'Actions': 'إجراءات', 'Save': 'حفظ', 'Cancel': 'إلغاء', 'Close': 'إغلاق',
  'Name': 'الاسم', 'Phone': 'الموبايل', 'Email': 'البريد الإلكتروني', 'Address': 'العنوان',
  'Gender': 'النوع', 'Age': 'السن', 'MRN': 'رقم الملف', 'Order': 'الطلب', 'Sample': 'العينة',
  'Reference range': 'المعدل الطبيعي', 'Result': 'النتيجة', 'Unit': 'الوحدة', 'Flag': 'التنبيه',
  'Requested': 'مطلوب', 'Collected': 'تم السحب', 'Received': 'تم الاستلام', 'In process': 'قيد التنفيذ',
  'Verified': 'معتمد', 'Released': 'صادر', 'Paid': 'مدفوع', 'Unpaid': 'غير مدفوع', 'Partial': 'جزئي',
  'Urgent': 'عاجل', 'Routine': 'عادي', 'Notes': 'ملاحظات', 'Comment': 'تعليق', 'Submit': 'إرسال',
  'Verify': 'اعتماد', 'Collect': 'تسجيل السحب', 'Receive': 'استلام', 'Enter results': 'إدخال النتائج',
  'Print': 'طباعة', 'Report': 'التقرير', 'Profile': 'الملف', 'History': 'السجل',
  'Overview': 'نظرة عامة', 'Today': 'اليوم', 'This week': 'هذا الأسبوع', 'All': 'الكل',
  'Patient name': 'اسم المريض', 'Order no': 'رقم الطلب', 'Accession': 'رقم العينة',
  'Specimen': 'العينة', 'Turnaround': 'مدة النتيجة', 'Price': 'السعر', 'Category': 'القسم',
  'Sample type': 'نوع العينة', 'Referring physician': 'الطبيب المحول', 'Clinical notes': 'ملاحظات إكلينيكية',
  'Save results': 'حفظ النتائج', 'Release report': 'إصدار التقرير', 'View report': 'عرض التقرير',
  'Add test': 'إضافة تحليل', 'Remove': 'حذف', 'Edit': 'تعديل', 'Back': 'رجوع', 'Next': 'التالي',
  'Loading…': 'جاري التحميل…', 'No results': 'لا توجد نتائج', 'Search patients': 'ابحث عن مريض',
  'Confirm sample collection': 'تأكيد سحب العينة', 'Approve and release': 'اعتماد وإصدار النتيجة',
  'Regenerate results': 'توليد نتائج جديدة', 'Reset case': 'إعادة الحالة للبداية',
  'Booked': 'تم الحجز', 'Sample collected': 'تم سحب العينة', 'Results ready': 'النتائج جاهزة',
  'Doctor approved': 'اعتماد الطبيب', 'Visible to the patient': 'ظاهرة للمريض',
  'Open report': 'عرض التقرير', 'Receive in laboratory': 'استلام في المعمل', 'Enter results': 'إدخال النتائج',
  'Orders': 'الطلبات', 'Order detail': 'تفاصيل الطلب', 'Billing': 'الحسابات', 'Record payment': 'تسجيل دفعة',
  'Invoice': 'الفاتورة', 'Samples': 'العينات', 'Specimen register': 'سجل العينات', 'Results': 'النتائج',
  'Approved': 'معتمد', 'Pending': 'قيد الانتظار', 'Resulted': 'النتائج جاهزة', 'In process': 'قيد التنفيذ'
};

const DICT = { ar: EN_TO_AR, en: AR_TO_EN };

const readLang = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'en' ? 'en' : 'ar';
  } catch (error) {
    return 'ar';
  }
};

/** Translate one piece of text, leaving anything unknown untouched. */
export function translate(text, lang) {
  if (!text) return text;
  const trimmed = text.trim();
  if (!trimmed) return text;
  const hit = DICT[lang] && DICT[lang][trimmed];
  if (!hit) return text;
  return text.replace(trimmed, hit);
}

/** Walk the rendered page and translate text nodes and a few attributes. */
function translateTree(lang) {
  if (lang === 'ar' && !document.body) return;
  const map = DICT[lang] || {};
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const original = node.nodeValue;
    const trimmed = original && original.trim();
    if (!trimmed || !map[trimmed]) return;
    node.nodeValue = original.replace(trimmed, map[trimmed]);
  });
  document.querySelectorAll('[placeholder],[aria-label],[title]').forEach((element) => {
    ['placeholder', 'aria-label', 'title'].forEach((attribute) => {
      const value = element.getAttribute(attribute);
      if (value && map[value.trim()]) element.setAttribute(attribute, map[value.trim()]);
    });
  });
}

const I18nContext = createContext({ lang: 'ar', setLang: () => {}, t: (value) => value });

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(readLang);

  const setLang = useCallback((next) => {
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch (error) { /* storage blocked */ }
    setLangState(next);
  }, []);

  // Direction and page language follow the choice.
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[dir="rtl"]').forEach((element) => { if (lang === 'en') element.setAttribute('dir', 'ltr'); });
    document.querySelectorAll('[dir="ltr"][data-flipped]').forEach((element) => { if (lang === 'ar') element.setAttribute('dir', 'rtl'); });
  }, [lang]);

  // Translate the page as it renders, and again whenever new content appears.
  useEffect(() => {
    const map = DICT[lang] || {};
    let scheduled = false;
    const run = () => {
      scheduled = false;
      if (!document.body) return;
      translateTree(lang);
    };
    run();
    const observer = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(run);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [lang]);

  const value = useMemo(() => ({
    lang,
    setLang,
    toggle: () => setLang(lang === 'ar' ? 'en' : 'ar'),
    t: (text) => translate(text, lang),
    isArabic: lang === 'ar'
  }), [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);

/** The switch that appears in the site header and the staff top bar. */
export function LanguageToggle({ className = '' }) {
  const { lang, setLang } = useI18n();
  return (
    <button
      type="button"
      className={`lang-toggle ${className}`.trim()}
      onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
      aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
    >
      {lang === 'ar' ? 'EN' : 'ع'}
    </button>
  );
}
