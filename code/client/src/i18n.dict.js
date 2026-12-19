/* ------------------------------------------------------------------
   Two-way word list for the interface language.

   AR_TO_EN covers the Arabic wording written in the screens themselves.
   EN_TO_AR covers the English that comes from the database: test names,
   categories, sample types, analyte names, result words, statuses, roles
   and month names.

   Every phrase is matched whole or at a word edge, so a phrase inside a
   longer sentence (for example "5 تحاليل") is still translated.
------------------------------------------------------------------- */

export const AR_TO_EN = {
  'دليل التحاليل':
    'Test guide',
  'الفحوصات':
    'Tests',
  'الفحوصات الأكثر طلباً':
    'Most requested tests',
  'كل فحص باسمه الطبي ومدة نتيجته. اختر ما تحتاجه، وتُسحب العينة في زيارة واحدة.':
    'Every test under its medical name, with how long its result takes. Choose what you need and the sample is taken in one visit.',
  'وظائف الغدة الدرقية':
    'Thyroid function',
  'الأنيميا والالتهابات ومكونات الدم':
    'Anaemia, inflammation and blood components',
  'إنزيمات وبروتينات الكبد':
    'Liver enzymes and proteins',
  'الكرياتينين واليوريا ومعدل الترشيح':
    'Creatinine, urea and filtration rate',
  'مستوى السكر بعد صيام ٨ ساعات':
    'Blood sugar after an eight hour fast',
  'الكوليسترول والدهون الثلاثية':
    'Cholesterol and triglycerides',
  'هرمون الغدة المنشط':
    'Thyroid stimulating hormone',
  'النتيجة خلال':
    'Result in',
  'السعر حسب الطلب':
    'Price on request',
  'نتائج موقّعة من الطبيب':
    'Results signed by the doctor',
  'سحب عينات من المنزل':
    'Home sample collection',
  'باقات فحص شاملة':
    'Complete check-up panels',
  'تتبع العينة خطوة بخطوة':
    'Sample tracked step by step',
  'نسخة تجريبية لمشروع جامعي':
    'Student project demo',
  // public website
  'يعمل المعمل على نظام واحد يربط كل عينة بطلبها ونتيجتها وتقريرها. يراجع أطباؤنا كل نتيجة ويوقّعونها قبل خروجها، وتصدر التقارير بالعربية والإنجليزية، وتُطبع أو تُرسل إلى طبيبك':
    'One system links every sample to its request, its result and its report. Our doctors review and sign each result before it leaves, reports are issued in Arabic and English, and they are printed or sent to your doctor.',
  'سيب اسمك ورقم موبايلك، وفريق الاستقبال هيتواصل معاك لتأكيد الميعاد أو ميعاد سحب العينة من البيت. التسجيل بياخد دقيقة، وبيوصلك رقم حجز تتابعه بيه':
    'Leave your name and mobile number and our reception team will call to confirm the appointment or the home visit. Registration takes a minute and you get a booking number to follow it with.',
  'القيم المرجعية التي يقاس عليها التحليل في معملنا. قد تختلف قليلًا حسب العمر والحالة الصحية، والطبيب هو من يفسر النتيجة':
    'The reference ranges our laboratory measures against. They can vary slightly with age and health, and the doctor interprets the result.',
  'يقيس مكونات الدم الأساسية: الهيموجلوبين وكرات الدم الحمراء والبيضاء والصفائح، ويكشف الأنيميا والالتهابات ومشاكل التجلط':
    'Measures the main blood components: haemoglobin, red and white cells and platelets, and detects anaemia, infection and clotting problems.',
  'أول ما تحجز موعد من الموقع، هتلاقي حجزك هنا. ولما التحليل يتنفذ ويتراجع من الطبيب، النتيجة هتظهر في نفس الصفحة':
    'Once you book a visit on the site your booking appears here. When the test is run and reviewed by the doctor the result shows on this same page.',
  'يعكس متوسط مستوى السكر في الدم خلال الشهرين إلى الثلاثة أشهر الماضية، ويُستخدم في متابعة ضبط السكري':
    'Reflects your average blood glucose over the past two to three months and is used to follow diabetes control.',
  'ابحث بالاسم أو بالرمز، وستجد مدة النتيجة لكل تحليل. للاستفسار عن أي تحليل غير مذكور اتصل بنا':
    'Search by name or code to see the turnaround of each test. For any test not listed, call us.',
  'يقيس مستوى هرمون الثيروكسين الحر في الدم، ويُقرأ مع هرمون الغدة المنشطة لتقييم الغدة الدرقية':
    'Measures free thyroxine in the blood, read together with TSH to assess the thyroid.',
  'كل حساب اتعمل على الموقع: المرضى اللي سجلوا، وملفات المرضى، وحسابات العاملين. الأحدث الأول':
    'Every account created on the site: registered patients, patient files and staff accounts. Newest first.',
  'بقى عندك حساب: ادخل بيه برقم الموبايل وكلمة المرور اللي اخترتها عشان تشوف مواعيدك ونتايجك':
    'Your account is ready: sign in with your mobile number and the password you chose to see your visits and results.',
  'يقيس الكوليسترول الكلي والضار والنافع والدهون الثلاثية، ويُستخدم في تقييم خطر أمراض القلب':
    'Measures total, LDL and HDL cholesterol and triglycerides, used to assess heart disease risk.',
  'أحدث أجهزة التحاليل وأدق الكواشف، مع سحب عينات من منزلك ونتائج موقّعة تصلك فور صدورها':
    'Modern analysers and precise reagents, home sample collection and signed results as soon as they are issued',
  'مؤشر عام للالتهابات في الجسم، يرتفع في العدوى والأمراض المناعية وبعض أمراض الروماتيزم':
    'A general marker of inflammation, raised in infection, autoimmune disease and some rheumatic conditions.',
  'يقيس الصوديوم والبوتاسيوم والكلوريد، وهم مهمون في توازن السوائل ووظائف القلب والأعصاب':
    'Measures sodium, potassium and chloride, which matter for fluid balance, heart and nerve function.',
  'يقيس إنزيمات الكبد والبيليروبين والألبيومين، ويُستخدم في تقييم حالة الكبد والمرارة':
    'Measures liver enzymes, bilirubin and albumin, used to assess the liver and gallbladder.',
  'ادخل برقم الموبايل اللي سجلت بيه وكلمة المرور اللي اخترتها. هتشوف مواعيدك ونتايجك':
    'Sign in with the mobile number you registered with and the password you chose. You will see your visits and results.',
  'يقيس الهرمون الذي يفرزه المخ لتنظيم الغدة الدرقية، ويكشف قصور أو فرط نشاط الغدة':
    'Measures the hormone the brain releases to regulate the thyroid, and detects an underactive or overactive gland.',
  'لا يوجد تحليل بهذا الاسم. اتصل بنا على 19000 ونساعدك في اختيار التحليل المناسب':
    'No test with that name. Call us on 19000 and we will help you choose the right test.',
  'يقيس فيتامين ب12 المسؤول عن الأعصاب وتكوين الدم، ونقصه يسبب الأنيميا والتنميل':
    'Measures vitamin B12, which supports nerves and blood formation; low levels cause anaemia and tingling.',
  'أطباء المعمل والفنيون وموظفو الاستقبال يدخلون إلى نظام إدارة المعمل من هنا':
    'The laboratory doctors, technicians and reception staff sign in to the laboratory system here.',
  'فحص شامل للبول يكشف التهابات المسالك البولية والسكر والبروتين وحصوات الكلى':
    'A complete urine examination that detects urinary infection, glucose, protein and kidney stones.',
  'تحدد البكتيريا المسببة لالتهاب المسالك البولية والمضاد الحيوي المناسب لها':
    'Identifies the bacteria behind a urinary infection and the antibiotic that suits it.',
  'يُفضّل عينة من أول تبول في الصباح، ومن منتصف التبول، قبل بدء أي مضاد حيوي':
    'A first-morning, midstream sample is preferred, before starting any antibiotic.',
  'باقات مجمعة تغنيك عن طلب كل تحليل على حدة، وتُسحب عينتها في زيارة واحدة':
    'Grouped panels that save you ordering each test separately, with the sample taken in one visit.',
  'يقيس الكرياتينين والبولينا وحمض اليوريك، ويُستخدم في تقييم كفاءة الكلى':
    'Measures creatinine, urea and uric acid, used to assess kidney function.',
  'يقيس مستوى الجلوكوز في الدم بعد صيام، ويُستخدم في تشخيص ومتابعة السكري':
    'Measures blood glucose after fasting, used to diagnose and follow diabetes.',
  'الدور الأرضي، بجوار البوابة الخلفية للمبنى. يوجد انتظار داخل المعمل':
    'Ground floor, next to the back gate of the building. Waiting area inside the laboratory.',
  'يقيس مخزون فيتامين د في الجسم، ونقصه شائع ويؤثر على العظام والمناعة':
    'Measures your vitamin D stores; low levels are common and affect bones and immunity.',
  'سجّل من الموقع وهنكلمك لتأكيد الميعاد، أو اطلب سحب العينة من البيت':
    'Register on the site and we will call to confirm the appointment, or ask for a home visit.',
  'يُفضّل عينة من أول تبول في الصباح، ومن منتصف التبول، في وعاء نظيف':
    'A first-morning, midstream sample in a clean container is preferred.',
  'يُفضّل السحب في الصباح الباكر، وأخبرنا إذا كنت تتناول دواء الغدة':
    'An early-morning sample is preferred; tell us if you take thyroid medication.',
  'هذه الصفحة لصاحب المعمل فقط. منها تشوف كل حساب اتعمل على الموقع':
    'This page is for the laboratory owner only. From here you see every account created on the site.',
  'سحب العينة وتحليلها داخل المعمل نفسه، دون إرسالها لجهة خارجية':
    'Samples are collected and analysed in our own laboratory, never sent anywhere else.',
  'يقيس بروتين سي التفاعلي، ويرتفع في العدوى والالتهابات الحادة':
    'Measures C-reactive protein, which rises with infection and acute inflammation.',
  'يُفضّل عينة طازجة في وعاء نظيف، وبدون ملينات في اليوم السابق':
    'A fresh sample in a clean container is preferred, with no laxatives the day before.',
  'مدى طبيعي لكل تحليل وتنبيه تلقائي للقيم المرتفعة والمنخفضة':
    'A normal range for every test and automatic flags for high and low values.',
  'وصلنا بياناتك، وهنكلمك على الرقم اللي كتبته لتأكيد الميعاد':
    'We have your details and will call the number you gave us to confirm the appointment.',
  'مفيش نتايج لسه. أول ما التحليل يتنفذ ويتراجع، هتلاقيه هنا':
    'No results yet. As soon as the test is run and reviewed it appears here.',
  'المرضى يستلمون النتائج من الاستقبال أو من الطبيب المعالج':
    'Patients collect results from reception or from their treating doctor.',
  'لا يحتاج تحضير خاص، ويمكن سحب العينة في أي وقت من اليوم':
    'No special preparation needed; the sample can be taken at any time of day.',
  'يكشف الطفيليات والالتهابات والدم الخفي في الجهاز الهضمي':
    'Detects parasites, inflammation and hidden blood in the digestive tract.',
  'ابحث عن تحليل أو باقة.. مثال: صورة دم كاملة، فيتامين د':
    'Search for a test or a panel.. example: complete blood count, vitamin D',
  'تقييم كامل لوظائف الغدة عند وجود أعراض أو متابعة علاج':
    'A full thyroid assessment when you have symptoms or are following treatment.',
  'فحص دوري يغطي أهم مؤشرات الصحة العامة في زيارة واحدة':
    'A routine check covering the main health markers in one visit.',
  'سحب عينة من المنزل داخل مدينة نصر والمناطق المجاورة':
    'Home sample collection inside Nasr City and the nearby areas.',
  'تُحلَّل العينة وتُراجع كل قيمة مقابل مداها الطبيعي':
    'The sample is analysed and every value is checked against its normal range.',
  'صيام من 8 إلى 12 ساعة قبل السحب، ويُسمح بشرب الماء':
    'Fast for 8 to 12 hours before the sample; water is allowed.',
  'صيام من 9 إلى 12 ساعة قبل السحب، ويُسمح بشرب الماء':
    'Fast for 9 to 12 hours before the sample; water is allowed.',
  'لا يحتاج تحضير خاص، ويُفضّل شرب ماء كافٍ قبل السحب':
    'No special preparation; drinking enough water before the sample is preferred.',
  'متابعة دقيقة لمستوى السكر على المدى القصير والطويل':
    'Careful tracking of your glucose over the short and long term.',
  'مراجعة النتائج وتوقيعها بواسطة استشاري باثولوجيا':
    'Results reviewed and signed by a consultant pathologist.',
  'يمكنك الرجوع إلى دليل التحاليل واختيار تحليل آخر':
    'You can go back to the test guide and choose another test.',
  'رقم تسلسلي واحد لكل عينة من السحب حتى التقرير':
    'One serial number for each sample from collection to report.',
  'لمن يشكو من الإرهاق أو التساقط أو ضعف التركيز':
    'For anyone with fatigue, hair loss or poor concentration.',
  'لا يحتاج تحضير خاص إلا إذا طلب طبيبك غير ذلك':
    'No special preparation unless your doctor asks for something else.',
  'احجز في المعمل أو اطلب سحب العينة من منزلك':
    'Book at the laboratory or ask for a home sample collection.',
  'طبيب مختبر يراجع نتائج العينات داخل المعمل':
    'A laboratory doctor reviews sample results inside the laboratory.',
  'دقة في كل خطوة، من سحب العينة حتى التقرير':
    'Precision at every step, from sample collection to the report.',
  'مواعيد عمل تناسب من يعمل صباحاً أو مساءً':
    'Opening hours that suit people who work mornings or evenings.',
  'ميعاد في نفس اليوم أو في أقرب وقت يناسبك':
    'A same-day appointment, or the earliest time that suits you.',
  'ابحث عن تحليل.. مثال: صورة دم كاملة أو':
    'Search for a test.. example: complete blood count or',
  'نأخذ العينة ونمنحها رقم تسلسلي خاص بها':
    'We take the sample and give it its own serial number.',
  'طبيب بمعطف أبيض وسماعة طبية في المعمل':
    'A doctor in a white coat and stethoscope in the laboratory.',
  'يراجع الطبيب النتيجة وتصلك نسخة موقعة':
    'The doctor reviews the result and you receive a signed copy.',
  'رعاية مخبرية بأعلى المعايير العالمية':
    'Laboratory care to the highest standards.',
  'نتيجتك تصلك موقّعة من الطبيب المختص':
    'Your result reaches you signed by the specialist doctor.',
  'بياناتك بتستخدم لتأكيد الميعاد فقط':
    'Your details are used to confirm the appointment only.',
  'لسه مفيش حجوزات أو نتايج على حسابك':
    'No bookings or results on your account yet.',
  'أربع خطوات من الحجز حتى النتيجة':
    'Four steps from booking to result.',
  'النتائج تخص العينة المفحوصة فقط':
    'Results relate only to the sample tested.',
  'رقم تسلسلي من السحب حتى النتيجة':
    'A serial number from collection to result.',
  'لا توجد قيم مسجلة لهذا التحليل':
    'No values recorded for this test.',
  'يُفضّل الصيام من 6 إلى 8 ساعات':
    'Fasting for 6 to 8 hours is preferred.',
  'تصلك فور مراجعة الطبيب المختص':
    'Sent to you as soon as the specialist doctor reviews it.',
  'أهم التحاليل في زيارة واحدة':
    'The key tests in one visit.',
  'ابحث بالاسم أو رقم الموبايل':
    'Search by name or mobile number.',
  'البريد الإلكتروني (اختياري)':
    'Email address (optional)',
  'سجّل بياناتك واحنا نتصل بيك':
    'Leave your details and we will call you.',
  'التحليل أو الباقة المطلوبة':
    'The test or panel you want',
  'مندوب مختص يزورك في موعدك':
    'A specialist collector visits you at your appointment.',
  'وهيطلعلك حساب بنفس الرقم':
    'An account is created with the same number.',
  'اطلب سحب عينة من المنزل':
    'Ask for a home sample collection',
  'الباثولوجيا الإكلينيكية':
    'Clinical pathology',
  'لا يوجد حساب بهذا الاسم':
    'No account with that name.',
  'مثال: عايز سحب من البيت':
    'Example: I want a home visit',
  'مدينة نصر، القاهرة، مصر':
    'Nasr City, Cairo, Egypt',
  'تتبع العينة خطوة بخطوة':
    'Track the sample step by step',
  'ابحث في دليل التحاليل':
    'Search the test guide',
  'دخول العاملين بالمعمل':
    'Laboratory staff sign-in',
  'شارع النصر، مدينة نصر':
    'El Nasr Street, Nasr City',
  'الباقات الأكثر طلباً':
    'Most requested panels',
  'نتائج موقّعة أونلاين':
    'Signed results online',
  'احجز موعد من الموقع':
    'Book an appointment on the site',
  'دقة نتائجك أولويتنا..':
    'Accurate results are our priority.',
  'دقة نتائجك أولويتنا':
    'Accurate results are our priority',
  'سحب عينات من المنزل':
    'Home sample collection',
  'سرعة الترسيب (ساعة)':
    'ESR (1 hour)',
  'هرمون الغدة الدرقية':
    'Thyroid hormone',
  'هرمون الغدة المنشطة':
    'Thyroid stimulating hormone',
  'التحليل بيقيس إيه؟':
    'What does the test measure?',
  'الكوليسترول النافع':
    'HDL cholesterol',
  'باقة الغدة الدرقية':
    'Thyroid panel',
  'بروتين سي التفاعلي':
    'C-reactive protein',
  'لا يحتاج تحضير خاص':
    'No special preparation',
  'مدينة نصر، القاهرة':
    'Nasr City, Cairo',
  'البريد الإلكتروني':
    'Email address',
  'البيليروبين الكلي':
    'Total bilirubin',
  'التحاليل المتوفرة':
    'Available tests',
  'التحضير قبل السحب':
    'Preparation before the sample',
  'التحليل غير موجود':
    'Test not found',
  'الكوليسترول الضار':
    'LDL cholesterol',
  'الكوليسترول الكلي':
    'Total cholesterol',
  'باثولوجي إكلينيكي':
    'Clinical pathology',
  'غدد صماء وهرمونات':
    'Endocrinology and hormones',
  'كرات الدم البيضاء':
    'White blood cells',
  'لا توجد قيم مسجلة':
    'No values recorded',
  'مزرعة بول وحساسية':
    'Urine culture and sensitivity',
  'مفيش مواعيد مسجلة':
    'No visits recorded',
  'ملاحظات (اختياري)':
    'Notes (optional)',
  'الأمصال والمناعة':
    'Serology and immunology',
  'الكيمياء الحيوية':
    'Biochemistry',
  'باقة الفيتامينات':
    'Vitamin panel',
  'دخول صاحب المعمل':
    'Laboratory owner sign-in',
  'لوحة صاحب المعمل':
    'Laboratory owner panel',
  'مثال: أحمد مصطفى':
    'Example: Ahmed Mostafa',
  'معمل تحاليل طبية':
    'Medical laboratory',
  'هرمون الغدة الحر':
    'Free thyroxine',
  'إجمالي الحسابات':
    'Total accounts',
  'التحليل المطلوب':
    'Requested test',
  'الثيروكسين الحر':
    'Free T4',
  'الدهون الثلاثية':
    'Triglycerides',
  'الصفائح الدموية':
    'Platelets',
  'الكثافة النوعية':
    'Specific gravity',
  'الميكروبيولوجيا':
    'Microbiology',
  'النوع الاجتماعي':
    'Gender',
  'باقات فحص شاملة':
    'Full check panels',
  'بحث في الحسابات':
    'Search accounts',
  'بروتين الالتهاب':
    'Inflammation protein',
  'سرعة ترسيب الدم':
    'Erythrocyte sedimentation rate',
  'مناعة وسيرولوجي':
    'Immunology and serology',
  'احجز موعد الآن':
    'Book an appointment now',
  'الباقة الشاملة':
    'Full check panel',
  'السكر التراكمي':
    'HbA1c',
  'القيم الطبيعية':
    'Reference values',
  'المعدل الطبيعي':
    'Normal range',
  'بيانات التسجيل':
    'Registration details',
  'تسجيل شخص تاني':
    'Register someone else',
  'حروف على الأقل':
    'characters at least',
  'عاملون بالمعمل':
    'Laboratory staff',
  'نسبة كرات الدم':
    'Haematocrit',
  'ابحث عن تحليل':
    'Search for a test',
  'الاسم بالكامل':
    'Full name',
  'الجمعة: 10:00':
    'Friday: 10:00',
  'الخميس: 07:30':
    'Thursday: 07:30',
  'الدخول للنظام':
    'Open the system',
  'الطبيب المختص':
    'Specialist doctor',
  'تأكيد التسجيل':
    'Confirm registration',
  'تاريخ التسجيل':
    'Registration date',
  'تاريخ الميلاد':
    'Date of birth',
  'حسابات الموقع':
    'Site accounts',
  'دليل التحاليل':
    'Test guide',
  'صورة دم كاملة':
    'Complete blood count',
  'لا يحتاج صيام':
    'No fasting needed',
  'احجز أو اطلب':
    'Book or request',
  'اسم المستخدم':
    'Username',
  'اعرض النتيجة':
    'View the result',
  'الغدد الصماء':
    'Endocrinology',
  'الهيموجلوبين':
    'Haemoglobin',
  'تحت المراجعة':
    'Under review',
  'تسجيل الدخول':
    'Sign in',
  'جاري التحميل':
    'Loading',
  'درجة الحموضة':
    'pH',
  'رجوع للقائمة':
    'Back to the list',
  'رقم الموبايل':
    'Mobile number',
  'سرعة الترسيب':
    'ESR',
  'عامل بالمعمل':
    'Laboratory staff member',
  'كيمياء حيوية':
    'Biochemistry',
  'ميكروبيولوجي':
    'Microbiology',
  'اطلب الباقة':
    'Order the panel',
  'الكرياتينين':
    'Creatinine',
  'باقات الفحص':
    'Check panels',
  'باقة السكري':
    'Diabetes panel',
  'حمض اليوريك':
    'Uric acid',
  'دخول المرضى':
    'Patient sign-in',
  'فيتامين ب12':
    'Vitamin B12',
  'قيد التنفيذ':
    'In process',
  'كلمة المرور':
    'Password',
  'لسه مسجلتش؟':
    'Not registered yet?',
  'مدة النتيجة':
    'Turnaround',
  'نتيجة تحليل':
    'Test result',
  'هرمون الغدة':
    'Thyroid hormone',
  'وظائف الكبد':
    'Liver function',
  'وظائف الكلى':
    'Kidney function',
  'أمراض الدم':
    'Haematology',
  'أملاح الدم':
    'Blood electrolytes',
  'الألبيومين':
    'Albumin',
  'البوتاسيوم':
    'Potassium',
  'الدم الخفي':
    'Occult blood',
  'تحليل براز':
    'Stool analysis',
  'تم التسجيل':
    'Registered',
  'تواصل معنا':
    'Contact us',
  'حجز وتسجيل':
    'Booking and registration',
  'حجم الكرية':
    'MCV',
  'دخول حسابي':
    'Open my account',
  'سحب العينة':
    'Sample collection',
  'فصيلة الدم':
    'Blood type',
  'نوع العينة':
    'Sample type',
  'احجز موعد':
    'Book an appointment',
  'الطفيليات':
    'Parasites',
  'تحليل بول':
    'Urine analysis',
  'دهون الدم':
    'Lipid profile',
  'رقم الحجز':
    'Booking number',
  'رقم الطلب':
    'Order number',
  'رقم الملف':
    'File number',
  'عن المعمل':
    'About the laboratory',
  'فيتامين د':
    'Vitamin D',
  'مزرعة بول':
    'Urine culture',
  'وظائف كبد':
    'Liver function',
  'وظائف كلى':
    'Kidney function',
  'اتعمل في':
    'Done at',
  'البروتين':
    'Protein',
  'البولينا':
    'Urea',
  'التحاليل':
    'Tests',
  'الرئيسية':
    'Home',
  'الصوديوم':
    'Sodium',
  'الكلوريد':
    'Chloride',
  'الميكروب':
    'Organism',
  'تحب تحجز':
    'Would you like to book',
  'سكر صائم':
    'Fasting glucose',
  'كيف نعمل':
    'How it works',
  'مش متأكد':
    'Not sure',
  'استشارة':
    'Consultation',
  'الباقات':
    'Panels',
  'التاريخ':
    'Date',
  'التحليل':
    'Test',
  'التصنيف':
    'Category',
  'العنوان':
    'Address',
  'المطلوب':
    'Requested',
  'النتيجة':
    'Result',
  'دم كامل':
    'Whole blood',
  'ملاحظات':
    'Notes',
  'مواعيدك':
    'Your visits',
  'الحالة':
    'Status',
  'المظهر':
    'Appearance',
  'الوحدة':
    'Unit',
  'بلازما':
    'Plasma',
  'راجعها':
    'reviewed it',
  'نتايجك':
    'Your results',
  'إنزيم':
    'Enzyme',
  'إيرزا':
    'ERZA',
  'الاسم':
    'Name',
  'السبت':
    'Saturday',
  'السكر':
    'Glucose',
  'الفحص':
    'Examination',
  'القسم':
    'Department',
  'اللون':
    'Colour',
  'النوع':
    'Type',
  'تحليل':
    'Test',
  'جاهزة':
    'Ready',
  'صفحتك':
    'Your page',
  'أنثى':
    'Female',
  'اختر':
    'Select',
  'الدم':
    'Blood',
  'براز':
    'Stool',
  'حساب':
    'Account',
  'خروج':
    'Sign out',
  'دخول':
    'Sign in',
  'رجوع':
    'Back',
  'ساعة':
    'hour',
  'سيرم':
    'Serum',
  'مرضى':
    'Patients',
  'مريض':
    'Patient',
  'بحث':
    'Search',
  'بول':
    'Urine',
  'ذكر':
    'Male',
  'عرض':
    'View',
  '؟':
    '?',
  'الاستقبال':
    'Reception',
  'فني المعمل':
    'Laboratory technician',
  'الدكتور / المسؤول':
    'Doctor / Administrator',
  'التسجيل والمدفوعات':
    'Registration & payments',
  'العينات والنتائج':
    'Specimens & results',
  'المراجعة والتقارير':
    'Verification & reports',
  'إدارة المعمل من الطلب لحد التقرير الموقّع.':
    'Laboratory management, from request to signed report.',
  'نظام واحد للاستقبال والمعمل والطبيب: تسجيل المرضى، متابعة العينات، إدخال النتائج، المراجعة والتقارير والحسابات.':
    'One system for the reception desk, the bench and the pathologist: patient registration, specimen tracking, result entry, verification, reporting and billing.',
  'رقم تسلسلي وباركود لكل عينة':
    'Barcoded accession numbers for every specimen',
  'مدى طبيعي لكل تحليل وتنبيه للقيم المرتفعة والمنخفضة':
    'Reference ranges with automatic high and low flags',
  'تقارير موقّعة وسجل مدفوعات كامل':
    'Signed reports and a complete payment trail',
  '18 شارع النصر، مدينة نصر، القاهرة':
    '18 El Nasr Street, Nasr City, Cairo',
  'ادخل بحساب المعمل بتاعك.':
    'Use your laboratory account.',
  'بيتم الدخول…':
    'Signing in…',
  'حسابات للتجربة':
    'Demo accounts',
  'حجز من الموقع':
    'Booked on the site',
  'زيارة':
    'Visit',
  'زيارة منزلية':
    'Home visit',
  'ميعاد في نفس اليوم أو في أقرب وقت يناسبك، وسحب عينة من المنزل داخل مدينة نصر والمناطق المجاورة، ونتيجتك تصلك موقّعة من الطبيب المختص.':
    'A same-day appointment or the earliest time that suits you, home sample collection inside Nasr City and the nearby areas, and your result signed by the specialist doctor.',
  'العينة تُسحب وتُحلَّل داخل المعمل نفسه، ولكل عينة رقم تسلسلي واحد من السحب حتى التقرير، مع مدى طبيعي لكل تحليل وتنبيه للقيم المرتفعة والمنخفضة. مواعيد العمل: السبت – الخميس 07:30 – 22:00، والجمعة 10:00 – 18:00.':
    'Samples are collected and analysed in our own laboratory. Each sample carries one serial number from collection to report, every test has its normal range, and high and low values are flagged. Opening hours: Saturday to Thursday 07:30 - 22:00, Friday 10:00 - 18:00.'
};

/* English that comes from the database, and the month names the dates use. */
export const EN_TO_AR = {
  // test names
  'Complete Blood Count': 'صورة دم كاملة',
  'Erythrocyte Sedimentation Rate': 'سرعة ترسيب الدم',
  'Fasting Blood Glucose': 'سكر صائم',
  'Glycated Hemoglobin (HbA1c)': 'السكر التراكمي',
  'Lipid Profile': 'دهون الدم',
  'Liver Function Test': 'وظائف الكبد',
  'Kidney Function Test': 'وظائف الكلى',
  'Serum Electrolytes': 'أملاح الدم',
  'Thyroid Stimulating Hormone': 'هرمون الغدة المنشطة',
  'Free Thyroxine (FT4)': 'الثيروكسين الحر',
  'Vitamin D (25-OH)': 'فيتامين د',
  'Vitamin B12': 'فيتامين ب12',
  'C-Reactive Protein': 'بروتين سي التفاعلي',
  'Urine Analysis': 'تحليل بول',
  'Stool Analysis': 'تحليل براز',
  'Urine Culture & Sensitivity': 'مزرعة بول وحساسية',
  // categories
  'Hematology': 'أمراض الدم',
  'Biochemistry': 'الكيمياء الحيوية',
  'Endocrinology': 'الغدد الصماء',
  'Serology': 'الأمصال والمناعة',
  'Clinical Pathology': 'الباثولوجيا الإكلينيكية',
  'Microbiology': 'الميكروبيولوجي',
  // sample types
  'Whole Blood': 'دم كامل',
  'Serum': 'سيرم',
  'Plasma': 'بلازما',
  'Urine': 'بول',
  'Stool': 'براز',
  // analytes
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
  'Total Bilirubin': 'البيليروبين الكلي',
  'Albumin': 'الألبيومين',
  'Creatinine': 'الكرياتينين',
  'Urea': 'البولينا',
  'Uric Acid': 'حمض اليوريك',
  'Sodium': 'الصوديوم',
  'Potassium': 'البوتاسيوم',
  'Chloride': 'الكلوريد',
  'Free T4': 'الثيروكسين الحر',
  'Vitamin D': 'فيتامين د',
  'Specific Gravity': 'الكثافة النوعية',
  'Colour': 'اللون',
  'Protein': 'البروتين',
  'Glucose': 'السكر',
  'Blood': 'الدم',
  'Leukocytes': 'كرات الدم البيضاء',
  'Appearance': 'المظهر',
  'Occult Blood': 'الدم الخفي',
  'Parasites': 'الطفيليات',
  'Organism': 'الميكروب',
  // result words
  'Negative': 'سلبي',
  'Positive': 'إيجابي',
  'Yellow': 'أصفر',
  'Formed': 'متكون',
  'Not seen': 'غير موجود',
  'No growth after 48 hours': 'لا يوجد نمو بعد 48 ساعة',
  // statuses and priorities
  'Pending': 'قيد الانتظار',
  'In process': 'قيد التنفيذ',
  'Resulted': 'النتائج جاهزة',
  'Approved': 'معتمد',
  'Released': 'تم الإصدار',
  'Collected': 'تم سحب العينة',
  'Booked': 'محجوز',
  'Cancelled': 'ملغي',
  'Paid': 'مدفوع',
  'Unpaid': 'غير مدفوع',
  'Partial': 'مدفوع جزء منه',
  'Routine': 'عادي',
  'Urgent': 'مستعجل',
  // people and roles
  'Male': 'ذكر',
  'Female': 'أنثى',
  // months, so a date reads naturally in Arabic
  'Jan': 'يناير', 'Feb': 'فبراير', 'Mar': 'مارس', 'Apr': 'أبريل',
  'May': 'مايو', 'Jun': 'يونيو', 'Jul': 'يوليو', 'Aug': 'أغسطس',
  'Sep': 'سبتمبر', 'Oct': 'أكتوبر', 'Nov': 'نوفمبر', 'Dec': 'ديسمبر'
};
