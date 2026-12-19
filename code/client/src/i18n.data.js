/* Arabic for the words that come out of the database rather than the code:
   test names, the values each test measures, categories, sample types, and the
   names of the people in the demo data.

   The staff screens are written in English, so this table is what makes them
   read as Arabic when the interface is switched. Test and analyte names are
   taken from the same source the public pages use, so one word never has two
   different Arabic spellings in the same system. */
import { TEST_INFO, ANALYTE_NAMES, arabicCategory } from './testInfo.js';

const TEST_NAMES = Object.values(TEST_INFO).reduce((acc, item) => {
  if (item && item.nameEn && item.name) acc[item.nameEn] = item.name;
  return acc;
}, {});

const CATEGORY_NAMES = ['Hematology', 'Biochemistry', 'Endocrinology', 'Serology', 'Clinical Pathology', 'Microbiology']
  .reduce((acc, name) => {
    acc[name] = arabicCategory(name);
    return acc;
  }, {});

/* What each test is for, as written in the catalogue. */
const TEST_ABOUT = {
  'Full blood picture with differential count.': 'صورة دم كاملة مع تفاضل كرات الدم البيضاء.',
  'Non-specific marker of inflammation.': 'مؤشر عام للالتهاب في الجسم.',
  'Glucose after an 8 hour fast.': 'سكر الدم بعد صيام 8 ساعات.',
  'Average blood glucose over the last 3 months.': 'متوسط سكر الدم خلال آخر 3 أشهر.',
  'Cardiovascular risk panel.': 'مجموعة تحاليل مخاطر القلب والأوعية الدموية.',
  'Hepatic enzymes and proteins.': 'إنزيمات وبروتينات الكبد.',
  'Renal profile including creatinine and urea.': 'وظائف الكلى وتشمل الكرياتينين والبولينا.',
  'Sodium, potassium and chloride.': 'الصوديوم والبوتاسيوم والكلوريد.',
  'First line thyroid function screen.': 'الفحص الأولي لوظائف الغدة الدرقية.',
  'Free T4 fraction.': 'الجزء الحر من هرمون الثيروكسين.',
  '25-hydroxy vitamin D.': 'فيتامين د (25-هيدروكسي).',
  'Cobalamin level.': 'مستوى فيتامين ب12.',
  'Acute phase inflammatory marker.': 'مؤشر التهاب حاد.',
  'Complete urine examination.': 'تحليل بول كامل.',
  'Macroscopic and microscopic stool examination.': 'فحص البراز بالعين والمجهر.',
  'Culture with antibiotic sensitivity when positive.': 'مزرعة مع اختبار حساسية للمضادات عند وجود نمو.'
};

/* Sample types and the words a result can carry instead of a number. */
const LAB_WORDS = {
  'Whole Blood': 'دم كامل',
  Serum: 'سيرم',
  Urine: 'بول',
  Stool: 'براز',
  Swab: 'مسحة',
  Plasma: 'بلازما',
  Negative: 'سلبي',
  Positive: 'إيجابي',
  Trace: 'آثار',
  Yellow: 'أصفر',
  Formed: 'متماسك',
  'Not seen': 'لم يُشاهد',
  'No growth after 48 hours': 'لا يوجد نمو بعد 48 ساعة'
};

/* The people in the demo data. Staff, doctors and patients are all listed so
   that a name reads in the language of the screen around it. */
const PEOPLE = {
  // laboratory staff
  'Dr. Hala Mansour': 'د. هالة منصور',
  'Hala Mansour': 'هالة منصور',
  'Nourhan Adel': 'نورهان عادل',
  'Karim Fathy': 'كريم فتحي',
  'Lab Owner': 'مالك المعمل',
  'Laboratory Owner': 'مالك المعمل',
  Receptionist: 'موظف استقبال',
  'Senior Lab Technician': 'فني مختبر أول',
  'Consultant Clinical Pathologist': 'استشاري باثولوجي إكلينيكي',
  'Dr.': 'د.',

  // referring doctors
  'Dr. Sherif Kamal': 'د. شريف كمال',
  'Dr. Mona Adel': 'د. منى عادل',
  'Dr. Wael Ibrahim': 'د. وائل إبراهيم',
  'Dr. Rania Hamed': 'د. رانية حامد',
  'Dr. Khaled Sultan': 'د. خالد سلطان',
  'Dr. Yara Nabil': 'د. يارا نبيل',
  'Internal Medicine': 'باطنة',
  Endocrinology: 'غدد صماء',
  Cardiology: 'قلب',
  Pediatrics: 'أطفال',
  'Family Medicine': 'طب أسرة',
  Dermatology: 'جلدية',

  // patients
  'Ahmed Mostafa Kamel': 'أحمد مصطفى كامل',
  'Mariam Hassan El-Sayed': 'مريم حسن السيد',
  'Youssef Ibrahim': 'يوسف إبراهيم',
  'Nada Abdelrahman': 'ندى عبد الرحمن',
  'Omar Khaled': 'عمر خالد',
  'Salma Fathy': 'سلمى فتحي',
  'Mahmoud Adel': 'محمود عادل',
  'Hana Tarek': 'هناء طارق',
  'Karim Nabil': 'كريم نبيل',
  'Fatma Samir': 'فاطمة سمير',
  'Ali Hussein': 'علي حسين',
  'Reem Ashraf': 'ريم أشرف',
  'Mohamed Zaki': 'محمد زكي',
  'Aya Walid': 'آية وليد',
  'Tarek Mansour': 'طارق منصور',
  'Dalia Fouad': 'داليا فؤاد',
  'Hassan Alaa': 'حسن علاء',
  'Nour El-Din Sherif': 'نور الدين شريف'
};


/* Single names, for the places where a first name and a last name are shown
   as two pieces of text, or where only the first name is used. */
const FIRST_NAMES = {
  Ahmed: 'أحمد', Mostafa: 'مصطفى', Kamel: 'كامل',
  Mariam: 'مريم', Hassan: 'حسن', 'El-Sayed': 'السيد',
  Youssef: 'يوسف', Ibrahim: 'إبراهيم',
  Nada: 'ندى', Abdelrahman: 'عبد الرحمن',
  Omar: 'عمر', Khaled: 'خالد',
  Salma: 'سلمى', Fathy: 'فتحي',
  Mahmoud: 'محمود', Adel: 'عادل',
  Hana: 'هناء', Tarek: 'طارق',
  Karim: 'كريم', Nabil: 'نبيل',
  Fatma: 'فاطمة', Samir: 'سمير',
  Ali: 'علي', Hussein: 'حسين',
  Reem: 'ريم', Ashraf: 'أشرف',
  Mohamed: 'محمد', Zaki: 'زكي',
  Aya: 'آية', Walid: 'وليد',
  Dalia: 'داليا', Fouad: 'فؤاد',
  Alaa: 'علاء',
  Nour: 'نور', 'El-Din Sherif': 'الدين شريف',
  Hala: 'هالة', Sherif: 'شريف',
  Mona: 'منى', Wael: 'وائل', Rania: 'رانية', Yara: 'يارا', Sultan: 'سلطان', Hamed: 'حامد',
  Nourhan: 'نورهان', Mansour: 'منصور'
};

export const STAFF_DATA_AR = {
  ...TEST_NAMES,
  ...ANALYTE_NAMES,
  ...CATEGORY_NAMES,
  ...TEST_ABOUT,
  ...LAB_WORDS,
  ...PEOPLE,
  ...FIRST_NAMES
};
