/**
 * Latin names
 * -----------
 * A report is read next to other laboratories' reports and is written in
 * English, so the names on it are written in Latin letters. Patients and
 * staff are recorded in Arabic, as they were entered at reception, so the
 * name is transliterated for the document only: the site itself keeps the
 * Arabic.
 *
 * Common Egyptian given names and family names are spelled the way their
 * owners spell them in English, because a letter-by-letter conversion would
 * write "mhmd" instead of "Mohamed". Anything not in the list falls back to
 * a plain letter-by-letter conversion, which is readable even if it is not
 * the spelling the person uses.
 */

const NAMES = {
  'أحمد': 'Ahmed', 'احمد': 'Ahmed', 'محمد': 'Mohamed', 'محمود': 'Mahmoud', 'مصطفى': 'Mostafa',
  'مصطفي': 'Mostafa', 'علي': 'Ali', 'على': 'Ali', 'حسن': 'Hassan', 'حسين': 'Hussein',
  'إبراهيم': 'Ibrahim', 'ابراهيم': 'Ibrahim', 'يوسف': 'Youssef', 'يوسف': 'Youssef',
  'عمر': 'Omar', 'خالد': 'Khaled', 'طارق': 'Tarek', 'شريف': 'Sherif', 'كمال': 'Kamal',
  'هالة': 'Hala', 'هاله': 'Hala', 'منصور': 'Mansour', 'سارة': 'Sara', 'ساره': 'Sara',
  'مريم': 'Mariam', 'فاطمة': 'Fatma', 'فاطمه': 'Fatma', 'نور': 'Nour', 'هدى': 'Hoda',
  'دينا': 'Dina', 'رانيا': 'Rania', 'ياسمين': 'Yasmin', 'أمينة': 'Amina', 'أمل': 'Amal',
  'عبدالله': 'Abdullah', 'عبد': 'Abdel', 'الرحمن': 'Rahman', 'السيد': 'Elsayed',
  'سعيد': 'Saeed', 'سيد': 'Sayed', 'فتحي': 'Fathy', 'رمضان': 'Ramadan', 'سامي': 'Samy',
  'ماجد': 'Maged', 'أيمن': 'Ayman', 'ايمن': 'Ayman', 'تامر': 'Tamer', 'وليد': 'Walid',
  'صلاح': 'Salah', 'نادية': 'Nadia', 'سلمى': 'Salma', 'ليلى': 'Layla', 'حنان': 'Hanan',
  'إيمان': 'Eman', 'ايمان': 'Eman', 'شيماء': 'Shaimaa', 'أسماء': 'Asmaa', 'هند': 'Hend',
  'مروة': 'Marwa', 'نرمين': 'Nermin', 'عائشة': 'Aisha', 'خديجة': 'Khadija',
};

const LETTERS = {
  'ا': 'a', 'أ': 'a', 'إ': 'e', 'آ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'g',
  'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh',
  'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'q',
  'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': 'a', 'و': 'o', 'ؤ': 'o',
  'ي': 'i', 'ى': 'a', 'ئ': 'e', 'ء': '', 'ﻻ': 'la',
};

const title = (word) => (word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : word);

const oneWord = (word) => {
  const clean = word.replace(/[^\u0600-\u06FFA-Za-z]/g, '');
  if (!clean) return '';
  if (NAMES[clean]) return NAMES[clean];
  if (/^[A-Za-z]/.test(clean)) return title(clean);           // already Latin
  const letters = [...clean].map((ch) => LETTERS[ch] ?? '').join('');
  return title(letters);
};

/* "أحمد محمد" -> "Ahmed Mohamed"; anything already Latin is left as it is. */
export const latinName = (value) => {
  if (!value) return '';
  return String(value)
    .split(/\s+/)
    .map(oneWord)
    .filter(Boolean)
    .join(' ');
};

export default latinName;
