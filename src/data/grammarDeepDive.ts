export interface GrammarDeepDive {
  sections: Array<{ title: string; body: string; pattern?: string }>;
  examples: Array<{ es: string; fa: string; noteFa: string }>;
  commonMistakes: Array<{ wrong: string; correct: string; why: string }>;
  practice: Array<{ question: string; prompt?: string; answer: string; translation: string; explanation: string }>;
}

export const GRAMMAR_DEEP_DIVE: Record<string, GrammarDeepDive> = {
  'gr-a1-ser-estar': {
    sections: [
      { title: '۱) معنی اصلی هر فعل را بفهم', body: 'در اسپانیایی هر دو فعل ser و estar معمولاً به «بودن» ترجمه می‌شوند، اما از دو زاویه متفاوت به موضوع نگاه می‌کنند. Ser هویت، تعریف، دسته‌بندی یا ویژگی را معرفی می‌کند: چه کسی است؟ چیست؟ اهل کجاست؟ چه شغلی دارد؟ Estar وضعیت، حالت یا جای چیزی را بیان می‌کند: کجاست؟ چه احساسی دارد؟ الان در چه وضعی است؟\nاین قانون را به شکل «دائمی در برابر موقت» حفظ نکن؛ این میان‌بُر همیشه درست نیست. مثلاً محل برگزاری رویداد با ser بیان می‌شود: El concierto es en Madrid.' },
      { title: '۲) صرف حال ساده را یاد بگیر', body: 'SER: yo soy، tú eres، él/ella es، nosotros somos، vosotros sois، ellos son.\nESTAR: yo estoy، tú estás، él/ella está، nosotros estamos، vosotros estáis، ellos están.\nاین دو فعل بی‌قاعده‌اند و باید جداگانه حفظ شوند. در اسپانیا، vosotros برای خطاب غیررسمی به چند نفر بسیار رایج است.' },
      { title: '۳) صفت می‌تواند معنی را عوض کند', body: 'با بعضی صفت‌ها انتخاب فعل معنا را تغییر می‌دهد: ser aburrido یعنی آدم یا چیزی خسته‌کننده است؛ estar aburrido یعنی حوصله‌اش سر رفته. ser listo یعنی باهوش؛ estar listo یعنی آماده. ser bueno یعنی خوب بودن از نظر ویژگی؛ estar bueno می‌تواند یعنی خوش‌مزه یا در مورد شخص، جذاب/سرحال بودن.' },
      { title: '۴) کاربردها را دسته‌بندی کن', body: 'SER: هویت، شغل، ملیت و مبدأ، ساعت و تاریخ، جنس و ماده، ویژگی تعریف‌کننده و محل برگزاری رویداد.\nESTAR: مکان اشخاص و اشیا، احساس و وضعیت، نتیجه یک تغییر، و زمان‌های استمراری مثل estoy estudiando.\nبرای معرفی شغل معمولاً حرف تعریف نمی‌آید: Soy artista.' }
    ],
    examples: [
      { es: 'Soy iraní y vivo en Teherán.', fa: 'ایرانی هستم و در تهران زندگی می‌کنم.', noteFa: 'ملیت با ser و مکان زندگی با vivir بیان شده است.' },
      { es: 'Mis padres están en casa, pero mi hermana es estudiante.', fa: 'والدینم در خانه هستند، اما خواهرم دانشجو است.', noteFa: 'مکان با estar و نقش/هویت با ser.' },
      { es: 'La reunión es en la biblioteca y la biblioteca está en el centro.', fa: 'جلسه در کتابخانه برگزار می‌شود و کتابخانه در مرکز شهر قرار دارد.', noteFa: 'محل رویداد با ser؛ مکان ساختمان با estar.' }
    ],
    commonMistakes: [
      { wrong: 'Madrid es en España.', correct: 'Madrid está en España.', why: 'مکان یک شهر یا شخص با estar بیان می‌شود.' },
      { wrong: 'Estoy artista.', correct: 'Soy artista.', why: 'شغل و هویت با ser می‌آید.' }
    ],
    practice: [
      { question: 'جای خالی را با صرف درست فعل پر کن: «امروز خسته‌ام، اما شغلم هنرمند است.»', prompt: 'Hoy ___ cansada, pero ___ artista.', answer: 'Hoy estoy cansada, pero soy artista.', translation: 'امروز خسته‌ام، اما هنرمندم.', explanation: 'خستگی وضعیت فعلی است؛ شغل هویت حرفه‌ای را نشان می‌دهد.' },
      { question: 'دو جمله بساز: یکی مکان شخص و دیگری محل برگزاری کنسرت.', answer: 'Estoy en casa. El concierto es en Madrid.', translation: 'در خانه هستم. کنسرت در مادرید برگزار می‌شود.', explanation: 'برای مکان شخص از estar و برای محل رویداد از ser استفاده می‌کنیم.' }
    ]
  },
  'gr-a1-articulos': {
    sections: [
      { title: '۱) جنسیت اسم را همراه خود اسم یاد بگیر', body: 'هر اسم در اسپانیایی جنس دستوری دارد. بسیاری از اسم‌های ختم‌شده به -o مذکر و بسیاری از اسم‌های ختم‌شده به -a مؤنث‌اند، اما این فقط یک الگوست. پایان‌های -ción، -sión، -dad و -tad اغلب مؤنث‌اند: la información، la televisión، la ciudad، la libertad.\nاستثناهای پرتکرار: el día، el mapa، el problema، el sistema، el tema. واژه را همراه حرف تعریف حفظ کن: el problema، نه فقط problema.' },
      { title: '۲) معین و نامعین را از هم جدا کن', body: 'حروف معین el، la، los، las به چیزی مشخص یا شناخته‌شده اشاره می‌کنند. حروف نامعین un، una، unos، unas برای معرفی یا اشاره غیرمشخص‌اند. در جمع، unos/unas می‌توانند معنی «چند تا» بدهند. معمولاً پیش از اسم مفرد قابل‌شمارش در جمله به حرف تعریف یا تعیین‌کننده نیاز داریم.' },
      { title: '۳) صفت با اسم هماهنگ می‌شود', body: 'حرف تعریف و صفت باید با جنس و شمار اسم هماهنگ باشند: el libro rojo، la casa roja، los libros rojos، las casas rojas. بیشتر صفت‌های ختم‌شده به -o شکل مؤنث -a می‌گیرند؛ صفت‌های ختم‌شده به -e معمولاً برای مذکر و مؤنث یکسان‌اند: el coche grande، la casa grande.' },
      { title: '۴) دو ترکیب مهم', body: 'a + el = al و de + el = del: Voy al museo؛ Vengo del trabajo. این ادغام با la/los/las انجام نمی‌شود.' }
    ],
    examples: [
      { es: 'La información es importante.', fa: 'اطلاعات مهم است.', noteFa: 'کلمه‌های ختم‌شده به -ción معمولاً مؤنث‌اند.' },
      { es: 'Tengo unos libros y una revista.', fa: 'چند کتاب و یک مجله دارم.', noteFa: 'unos جمع مذکر و una مفرد مؤنث است.' },
      { es: 'Vamos al cine después del trabajo.', fa: 'بعد از کار به سینما می‌رویم.', noteFa: 'al و del از ادغام حرف اضافه با el ساخته شده‌اند.' }
    ],
    commonMistakes: [
      { wrong: 'La problema es difícil.', correct: 'El problema es difícil.', why: 'problema با وجود پایان -a مذکر است.' },
      { wrong: 'La casas blancas.', correct: 'Las casas blancas.', why: 'حرف تعریف و صفت باید با اسم مؤنث جمع هماهنگ شوند.' }
    ],
    practice: [
      { question: 'حرف تعریف و صفت را درست کن: «خانه‌های سفید».', prompt: '___ casas ___', answer: 'Las casas blancas.', translation: 'خانه‌های سفید.', explanation: 'casa مؤنث است؛ در جمع، las و blancas می‌آیند.' },
      { question: 'دو جمله را با al و del کامل کن.', prompt: 'Voy ___ museo. Vengo ___ supermercado.', answer: 'Voy al museo. Vengo del supermercado.', translation: 'به موزه می‌روم. از سوپرمارکت می‌آیم.', explanation: 'a + el برابر al و de + el برابر del است.' }
    ]
  },
  'gr-a1-hay-estar': {
    sections: [
      { title: '۱) Hay برای معرفی وجود استفاده می‌شود', body: 'Hay شکل ثابت فعل haber در حال است؛ برای مفرد و جمع تغییر نمی‌کند. وقتی چیزی را برای اولین بار معرفی می‌کنی یا می‌گویی در جایی وجود دارد، از hay استفاده کن: Hay una farmacia؛ Hay dos estaciones. معمولاً بعد از hay اسم نامعین، عدد یا مقدار می‌آید.' },
      { title: '۲) Estar مکان چیز مشخص را می‌گوید', body: 'وقتی شنونده می‌داند درباره کدام چیز حرف می‌زنی و می‌خواهی مکانش را بگویی، از estar استفاده کن: La farmacia está al lado del banco. صرف مهم: está برای مفرد و están برای جمع.' },
      { title: '۳) ترتیب جمله کمک می‌کند', body: 'در معرفی وجود معمولاً ابتدا مکان و سپس hay و اسم می‌آید: En el barrio hay un parque. در توصیف مکان یک چیز مشخص، اسم مشخص در آغاز جمله می‌آید: El parque está cerca del metro.\nبرای پرسیدن وجود: ¿Hay una farmacia?؛ برای پرسیدن مکان چیز مشخص: ¿Dónde está la farmacia?' }
    ],
    examples: [
      { es: '¿Hay una parada de autobús por aquí?', fa: 'اینجا اطراف ایستگاه اتوبوس وجود دارد؟', noteFa: 'پرسش درباره وجود یک ایستگاه با hay.' },
      { es: 'Sí, la parada está enfrente del hotel.', fa: 'بله، ایستگاه روبه‌روی هتل است.', noteFa: 'اکنون ایستگاه مشخص است؛ پس مکانش را می‌گوییم.' },
      { es: 'En esta ciudad hay muchos museos y algunos están en el centro.', fa: 'در این شهر موزه‌های زیادی وجود دارد و بعضی از آن‌ها در مرکزند.', noteFa: 'معرفی جمع با hay؛ مکان موارد مشخص با están.' }
    ],
    commonMistakes: [
      { wrong: 'En mi barrio están un parque.', correct: 'En mi barrio hay un parque.', why: 'برای معرفی وجود یک پارک از hay استفاده می‌شود.' },
      { wrong: '¿Dónde hay la estación?', correct: '¿Dónde está la estación?', why: 'وقتی ایستگاه مشخصی مدنظر است، مکان آن را با estar می‌پرسیم.' }
    ],
    practice: [
      { question: 'وجود را معرفی و بعد مکان همان مورد را بگو.', prompt: 'En la calle ___ una cafetería. La cafetería ___ cerca.', answer: 'En la calle hay una cafetería. La cafetería está cerca.', translation: 'در خیابان یک کافه وجود دارد. کافه نزدیک است.', explanation: 'hay برای معرفی و está برای مکان مورد مشخص.' },
      { question: 'به اسپانیایی بپرس: «آیا در این محله داروخانه‌ای وجود دارد؟»', answer: '¿Hay una farmacia en este barrio?', translation: 'آیا در این محله داروخانه‌ای وجود دارد؟', explanation: 'پرسش درباره وجود با ¿Hay ...? ساخته می‌شود.' }
    ]
  },
  'gr-a1-preposiciones-lugar': {
    sections: [
      { title: '۱) A مقصد و جهت را نشان می‌دهد', body: 'A با فعل‌های حرکت برای مقصد می‌آید: ir a Madrid، llegar al trabajo، volver a casa. برای ساعت دقیق نیز از a استفاده می‌کنیم: a las ocho. با شخص به‌عنوان مفعول مستقیم، a شخصی داریم: Veo a Marta؛ این a معنی مقصد ندارد. a + el به al تبدیل می‌شود.' },
      { title: '۲) En مکان ثابت یا وسیله را بیان می‌کند', body: 'En برای قرار داشتن در یک مکان: Estoy en casa، el libro está en la mesa. برای وسیله حمل‌ونقل عمومی معمولاً en می‌آید: en autobús، en tren. اما «پیاده» به شکل a pie گفته می‌شود.' },
      { title: '۳) De مبدأ، مالکیت و جنس را می‌رساند', body: 'De برای مبدأ: Soy de Irán؛ مالکیت: el libro de Ana؛ جنس: una mesa de madera؛ و بازه زمانی: de lunes a viernes. de + el به del تبدیل می‌شود.' },
      { title: '۴) حرف اضافه را با فعل یاد بگیر', body: 'ترکیب‌های پرتکرار: llegar a، pensar en، depender de، salir de، entrar en. این ترکیب‌ها را همراه فعل حفظ کن؛ ترجمه مستقیم فارسی همیشه جواب نمی‌دهد.' }
    ],
    examples: [
      { es: 'Mañana voy al centro en metro.', fa: 'فردا با مترو به مرکز شهر می‌روم.', noteFa: 'al مقصد و en وسیله را نشان می‌دهد.' },
      { es: 'Este cuaderno es de mi hermana.', fa: 'این دفتر متعلق به خواهرم است.', noteFa: 'de مالکیت را بیان می‌کند.' },
      { es: 'Llegamos a casa a las nueve.', fa: 'ساعت نه به خانه رسیدیم.', noteFa: 'a برای مقصد و ساعت دقیق.' }
    ],
    commonMistakes: [
      { wrong: 'Voy en Madrid.', correct: 'Voy a Madrid.', why: 'برای مقصد حرکت از a استفاده کن؛ en مکان ثابت را نشان می‌دهد.' },
      { wrong: 'Soy a Irán.', correct: 'Soy de Irán.', why: 'برای بیان کشور مبدأ از de استفاده می‌شود.' }
    ],
    practice: [
      { question: 'جای خالی‌ها را با a، en یا de کامل کن.', prompt: 'Voy ___ Valencia ___ tren y soy ___ Irán.', answer: 'Voy a Valencia en tren y soy de Irán.', translation: 'با قطار به والنسیا می‌روم و اهل ایران هستم.', explanation: 'a مقصد، en وسیله و de مبدأ را مشخص می‌کند.' },
      { question: 'جمله «کتاب آنا روی میز است» را بساز.', answer: 'El libro de Ana está en la mesa.', translation: 'کتاب آنا روی میز است.', explanation: 'de برای مالکیت و en برای مکان.' }
    ]
  },
  'gr-a2-gustar': {
    sections: [
      { title: '۱) در Gustar، چیزی که دوست داری فاعل دستوری است', body: 'منطق gustar نزدیک به «موسیقی برای من خوشایند است» است. me/te/le/... شخصی را نشان می‌دهد که چیزی برای او خوشایند است؛ خودِ چیز تعیین می‌کند gusta مفرد باشد یا gustan جمع. Me gusta el café؛ Me gustan los libros.' },
      { title: '۲) ضمیر غیرمستقیم را درست انتخاب کن', body: 'me = برای من، te = برای تو، le = برای او/شما رسمی، nos = برای ما، os = برای شماها در اسپانیا، les = برای آن‌ها/شماها رسمی. برای رفع ابهام می‌توان a mí، a ti، a ella، a nosotros، a vosotros، a ellos را اضافه کرد. تأکید، ضمیر اصلی را حذف نمی‌کند: A mí me gusta el arte.' },
      { title: '۳) Gusta یا gustan؟', body: 'با اسم مفرد و با مصدر از gusta استفاده کن: Me gusta la pintura؛ Me gusta dibujar. با اسم جمع از gustan: Me gustan las películas. اگر چند مصدر با هم بیاید نیز معمولاً gusta می‌آید: Me gusta leer y escribir.' },
      { title: '۴) پاسخ طبیعی و فعل‌های مشابه', body: 'برای موافقت: A mí también؛ برای مخالفت با جمله مثبت: A mí no؛ برای موافقت با جمله منفی: A mí tampoco. فعل‌های encantar، interesar و fascinar نیز مانند gustar عمل می‌کنند.' }
    ],
    examples: [
      { es: 'A mi hermana le gusta escuchar música.', fa: 'خواهرم دوست دارد موسیقی گوش کند.', noteFa: 'مصدر escuchar باعث می‌شود gusta مفرد بماند.' },
      { es: 'A nosotros nos gustan las ciudades pequeñas.', fa: 'ما شهرهای کوچک را دوست داریم.', noteFa: 'فاعل دستوری جمله las ciudades جمع است؛ پس gustan.' },
      { es: '¿Te gusta el café? — Sí, a mí también.', fa: 'قهوه دوست داری؟ بله، من هم همین‌طور.', noteFa: 'a mí برای تأکید است و me همچنان لازم است.' }
    ],
    commonMistakes: [
      { wrong: 'Me gustan el chocolate.', correct: 'Me gusta el chocolate.', why: 'chocolate مفرد است، پس gusta می‌آید.' },
      { wrong: 'Yo gusto la música.', correct: 'Me gusta la música.', why: 'شخص با ضمیر غیرمستقیم معرفی می‌شود.' }
    ],
    practice: [
      { question: 'جمله را کامل کن: «من نقاشی و موسیقی را دوست دارم.»', prompt: 'Me ___ la pintura y la música.', answer: 'Me gustan la pintura y la música.', translation: 'من نقاشی و موسیقی را دوست دارم.', explanation: 'دو اسم با هم فاعل جمع‌اند؛ بنابراین gustan.' },
      { question: 'بگو: «خواهرم یادگیری زبان‌ها را دوست دارد.»', answer: 'A mi hermana le gusta aprender idiomas.', translation: 'خواهرم یادگیری زبان‌ها را دوست دارد.', explanation: 'بعد از gustar + مصدر، فعل gustar به شکل gusta می‌آید.' }
    ]
  },
  'gr-a2-reflexivos': {
    sections: [
      { title: '۱) معنی انعکاسی چیست؟', body: 'وقتی فاعل کاری را روی خودش انجام می‌دهد، ضمیر انعکاسی به کار می‌رود: lavarse = خود را شستن؛ peinarse = موهای خود را شانه کردن. مصدر این فعل‌ها به -se ختم می‌شود؛ هنگام صرف، se جدا و ضمیر متناسب قبل از فعل می‌آید. ضمیرها: me، te، se، nos، os، se.' },
      { title: '۲) صرف فعل را از ضمیر جدا کن', body: 'lavarse: yo me lavo، tú te lavas، él/ella se lava، nosotros nos lavamos، vosotros os laváis، ellos se lavan. پایان فعل بر اساس گروه -ar/-er/-ir و فاعل تغییر می‌کند.' },
      { title: '۳) ضمیر کنار فعل صرف‌شده یا مصدر', body: 'در زمان ساده: Me levanto temprano. با فعل کمکی و مصدر دو جایگاه ممکن است: Me voy a duchar یا Voy a ducharme. در امر مثبت ضمیر به انتهای فعل می‌چسبد: ¡Siéntate! در امر منفی پیش از فعل می‌آید: No te sientes.' },
      { title: '۴) همه فعل‌های -se معنی «خود» ندارند', body: 'برخی فعل‌ها با se معنی ویژه‌ای پیدا می‌کنند: irse یعنی ترک کردن، quedarse یعنی ماندن، acordarse de یعنی به یاد آوردن. این‌ها را همراه معنی و حرف اضافه یاد بگیر.' }
    ],
    examples: [
      { es: 'Me despierto a las siete, pero me levanto a las ocho.', fa: 'ساعت هفت بیدار می‌شوم، اما ساعت هشت از تخت بلند می‌شوم.', noteFa: 'دو فعل با معنی متفاوت؛ هر دو انعکاسی.' },
      { es: 'Mi hermana se está preparando para salir.', fa: 'خواهرم دارد برای بیرون رفتن آماده می‌شود.', noteFa: 'ضمیر پیش از فعل صرف‌شده آمده است.' },
      { es: 'Voy a lavarme las manos antes de comer.', fa: 'قبل از غذا می‌خواهم دست‌هایم را بشویم.', noteFa: 'ضمیر به انتهای مصدر چسبیده است.' }
    ],
    commonMistakes: [
      { wrong: 'No preocúpate.', correct: 'No te preocupes.', why: 'در امر منفی، ضمیر پیش از فعل می‌آید و فعل در subjuntivo صرف می‌شود.' },
      { wrong: 'Me voy duchar.', correct: 'Me voy a duchar. / Voy a ducharme.', why: 'ساختار ir + a + infinitivo به حرف اضافه a نیاز دارد.' }
    ],
    practice: [
      { question: 'جمله را برای «ما ساعت هفت بیدار می‌شویم» کامل کن.', prompt: 'Nosotros ___ a las siete.', answer: 'Nosotros nos despertamos a las siete.', translation: 'ما ساعت هفت بیدار می‌شویم.', explanation: 'برای nosotros از ضمیر nos استفاده می‌شود.' },
      { question: 'دو جایگاه درست ضمیر را برای «می‌خواهم لباس بپوشم» بنویس.', answer: 'Me voy a vestir. / Voy a vestirme.', translation: 'می‌خواهم لباس بپوشم.', explanation: 'ضمیر پیش از فعل صرف‌شده یا متصل به مصدر می‌آید.' }
    ]
  },
  'gr-a2-preposiciones-tiempo': {
    sections: [
      { title: '۱) Desde نقطه شروع را نشان می‌دهد', body: 'Desde پاسخ «از چه زمانی؟» است: Vivo aquí desde 2022؛ Trabajo desde las nueve. برای بازه‌ای با ابتدا و انتها می‌توان از de ... a ... استفاده کرد: de lunes a viernes.' },
      { title: '۲) Hasta پایان یا مهلت را مشخص می‌کند', body: 'Hasta یعنی «تا»: Trabajo hasta las cinco؛ La tienda está abierta hasta el sábado. Hasta ahora یعنی تا الان؛ hasta mañana یعنی تا فردا.' },
      { title: '۳) Durante مدت انجام کار را می‌گوید', body: 'Durante برابر «در طول / به مدت» است: Estudié durante dos horas. با desde اشتباه نکن: desde hace dos años یعنی از دو سال پیش تا الان؛ durante dos años یعنی به مدت دو سال.' },
      { title: '۴) مدتِ ادامه‌دار تا اکنون', body: 'دو ساختار مهم: Hace + مدت + que + فعل حال؛ یا فعل حال + desde hace + مدت. مثال: Hace tres años que estudio español؛ Estudio español desde hace tres años. هر دو برای کاری‌اند که هنوز ادامه دارد.' }
    ],
    examples: [
      { es: 'Vivo en Madrid desde septiembre.', fa: 'از سپتامبر در مادرید زندگی می‌کنم.', noteFa: 'desde نقطه آغاز را بیان می‌کند.' },
      { es: 'La biblioteca abre hasta las ocho.', fa: 'کتابخانه تا ساعت هشت باز است.', noteFa: 'hasta پایان بازه را مشخص می‌کند.' },
      { es: 'Ayer trabajé durante dos horas.', fa: 'دیروز به مدت دو ساعت کار کردم.', noteFa: 'durante مدت کار کامل‌شده را نشان می‌دهد.' }
    ],
    commonMistakes: [
      { wrong: 'Estudio español durante hace dos años.', correct: 'Estudio español desde hace dos años.', why: 'برای مدتِ ادامه‌دار تا اکنون از desde hace استفاده کن.' },
      { wrong: 'Trabajo desde las nueve hasta dos horas.', correct: 'Trabajo desde las nueve hasta las cinco.', why: 'برای نقطه پایان ساعت، hasta + زمان می‌آید.' }
    ],
    practice: [
      { question: 'بگو «سه سال است اسپانیایی می‌خوانم».', answer: 'Estudio español desde hace tres años. / Hace tres años que estudio español.', translation: 'سه سال است اسپانیایی می‌خوانم.', explanation: 'هر دو ساختار مدتِ ادامه‌دار تا اکنون را می‌رسانند.' },
      { question: 'بگو «دیروز به مدت دو ساعت کار کردم».', answer: 'Ayer trabajé durante dos horas.', translation: 'دیروز دو ساعت کار کردم.', explanation: 'برای مدتِ عمل کامل‌شده در گذشته از durante استفاده می‌شود.' }
    ]
  },
  'gr-a2-perfecto-indefinido': {
    sections: [
      { title: '۱) Pretérito Perfecto را بساز', body: 'ساخت: haber در حال + participio. صرف haber: he، has، ha، hemos، habéis، han. برای فعل باقاعده، -ar به -ado و -er/-ir به -ido تبدیل می‌شود: hablar → hablado، comer → comido، vivir → vivido. برای تجربه زندگی و بازه هنوز باز یا مرتبط با اکنون کاربرد دارد.' },
      { title: '۲) Pretérito Indefinido برای بازه بسته', body: 'Indefinido اتفاق کامل‌شده را در یک بازه گذشته و بسته روایت می‌کند: ayer، anoche، la semana pasada، en 2020، hace dos días. پایان باقاعده -ar: é, aste, ó, amos, asteis, aron؛ -er/-ir: í, iste, ió, imos, isteis, ieron.' },
      { title: '۳) کاربرد رایج در اسپانیای اسپانیا', body: 'در بسیاری از موقعیت‌های اسپانیای اسپانیا: Hoy he hablado con Ana؛ Esta semana hemos trabajado. با بازه بسته: Ayer hablé con Ana؛ La semana pasada trabajamos. فقط به واژه نشانه تکیه نکن؛ منطقه و نگاه گوینده نیز مؤثر است. کاربرد این دو زمان در بخش‌هایی از آمریکای لاتین متفاوت است.' },
      { title: '۴) Participio بی‌قاعده', body: 'شکل‌های پرتکرار: hacer → hecho، ver → visto، escribir → escrito، decir → dicho، poner → puesto، volver → vuelto، abrir → abierto، romper → roto، morir → muerto. بعد از haber، participio با جنس و شمار هماهنگ نمی‌شود: Ella ha escrito.' }
    ],
    examples: [
      { es: 'Hoy he terminado dos ejercicios.', fa: 'امروز دو تمرین را تمام کرده‌ام.', noteFa: 'امروز هنوز بازه جاری است؛ کاربرد رایج perfecto در اسپانیا.' },
      { es: 'Ayer terminé los deberes a las ocho.', fa: 'دیروز تکالیف را ساعت هشت تمام کردم.', noteFa: 'دیروز بازه بسته است؛ indefinido.' },
      { es: '¿Has estado alguna vez en Sevilla?', fa: 'تا به حال در سویا بوده‌ای؟', noteFa: 'پرسش درباره تجربه تا این لحظه.' }
    ],
    commonMistakes: [
      { wrong: 'Ayer he visto a Marta.', correct: 'Ayer vi a Marta.', why: 'در الگوی رایج اسپانیای اسپانیا، ayer بازه بسته و با indefinido است.' },
      { wrong: 'Ella ha escribida una carta.', correct: 'Ella ha escrito una carta.', why: 'بعد از haber، participio تغییر جنس و شمار نمی‌کند.' }
    ],
    practice: [
      { question: 'بگو «این هفته سه کتاب خوانده‌ام».', prompt: 'Esta semana ___ tres libros.', answer: 'Esta semana he leído tres libros.', translation: 'این هفته سه کتاب خوانده‌ام.', explanation: 'esta semana اگر هنوز ادامه دارد، معمولاً perfecto می‌گیرد.' },
      { question: 'بگو «سال گذشته به گرانادا سفر کردم».', answer: 'El año pasado viajé a Granada.', translation: 'سال گذشته به گرانادا سفر کردم.', explanation: 'el año pasado بازه تمام‌شده است؛ indefinido.' }
    ]
  },
  'gr-b1-preterito-imperfecto': {
    sections: [
      { title: '۱) Imperfecto صحنه و عادت گذشته را می‌سازد', body: 'برای عادت تکراری، توصیف ظاهر و شرایط، سن، ساعت، آب‌وهوا و وضعیت ادامه‌دار در گذشته از imperfecto استفاده می‌کنیم. پایان -ar: aba، abas، aba، ábamos، abais، aban؛ پایان -er/-ir: ía، ías، ía، íamos، íais، ían.' },
      { title: '۲) Indefinido رویداد را جلو می‌برد', body: 'Indefinido اتفاقی است که در روایت به‌عنوان رویدادی کامل و محدود دیده می‌شود: Ayer compré un libro. پایان‌های imperfecto فقط سه فعل بی‌قاعده ser (era)، ir (iba) و ver (veía) دارند.' },
      { title: '۳) پس‌زمینه و رویداد ناگهانی', body: 'الگوی رایج: Mientras + imperfecto و indefinido برای اتفاقی که در میان آن رخ می‌دهد: Mientras leía, sonó el teléfono. خواندن پس‌زمینه است و زنگ تلفن رویداد مشخص.' },
      { title: '۴) زاویه نگاه را مقایسه کن', body: 'De niño viví en Valencia dos años یک دوره محدود و کامل‌شده را خلاصه می‌کند. De niño vivía en Valencia صحنه یا وضعیت زندگی در آن زمان را توصیف می‌کند. هر دو ممکن‌اند، اما زاویه روایت فرق دارد.' }
    ],
    examples: [
      { es: 'Cuando era pequeña, iba al parque cada tarde.', fa: 'وقتی کوچک بودم، هر عصر به پارک می‌رفتم.', noteFa: 'عادت تکراری با imperfecto.' },
      { es: 'Ayer iba al trabajo cuando empezó a llover.', fa: 'دیروز در راه کار بودم که باران شروع شد.', noteFa: 'حرکت پس‌زمینه و شروع باران به‌عنوان رویداد.' },
      { es: 'La casa era antigua y tenía un jardín enorme.', fa: 'خانه قدیمی بود و باغ بزرگی داشت.', noteFa: 'توصیف در گذشته.' }
    ],
    commonMistakes: [
      { wrong: 'Cuando era niña, jugué todos los días.', correct: 'Cuando era niña, jugaba todos los días.', why: 'عادت تکرارشونده گذشته با imperfecto طبیعی‌تر است.' },
      { wrong: 'Mientras estudié, sonó el móvil.', correct: 'Mientras estudiaba, sonó el móvil.', why: 'فعالیت ادامه‌دار پس‌زمینه با imperfecto می‌آید.' }
    ],
    practice: [
      { question: 'بگو «وقتی وارد شدم، آن‌ها تلویزیون تماشا می‌کردند».', prompt: 'Cuando entré, ellos ___ la televisión.', answer: 'Cuando entré, ellos veían la televisión.', translation: 'وقتی وارد شدم، آن‌ها تلویزیون تماشا می‌کردند.', explanation: 'ورود رویداد مشخص و تماشاکردن پس‌زمینه ادامه‌دار است.' },
      { question: 'بگو «در کودکی هر تابستان به دریا می‌رفتیم».', answer: 'De pequeños, íbamos al mar todos los veranos.', translation: 'در کودکی هر تابستان به دریا می‌رفتیم.', explanation: 'تکرار و عادت در گذشته با imperfecto بیان می‌شود.' }
    ]
  },
  'gr-b1-por-para': {
    sections: [
      { title: '۱) Para به سمت هدف یا مقصد نگاه می‌کند', body: 'کاربردهای para: مقصد حرکت (Salgo para Madrid)، گیرنده (Este regalo es para Ana)، هدف (Estudio para aprender)، مهلت (Lo necesito para el lunes)، و دیدگاه (Para mí, es importante). برای هدف همراه فعل، معمولاً para + مصدر می‌آید.' },
      { title: '۲) Por مسیر، علت یا وسیله را نشان می‌دهد', body: 'کاربردهای por: علت (Lo hice por ti)، مسیر عبور (Paseamos por el centro)، مدت در برخی ساختارها، وسیله ارتباط (Te lo envío por correo)، مبادله یا قیمت (Lo compré por veinte euros)، و عامل مجهول (Fue escrito por Cervantes).' },
      { title: '۳) با پرسش ذهنی انتخاب کن', body: '«برای چه هدفی/به مقصد چه کسی؟» معمولاً para. «به چه علت/از چه مسیری/در ازای چه چیزی/از چه راهی؟» معمولاً por. ترکیب‌های ثابت را نیز حفظ کن: gracias por، por ejemplo، por fin، servir para.' },
      { title: '۴) جمله‌های مشابه، معنی متفاوت', body: 'Trabajo para una empresa یعنی برای یک شرکت کار می‌کنم. Trabajo por dinero یعنی به‌خاطر پول کار می‌کنم. Salimos para Madrid یعنی مقصد حرکت مادرید است؛ paseamos por Madrid یعنی در مادرید گشت زدیم.' }
    ],
    examples: [
      { es: 'He comprado flores para mi madre.', fa: 'برای مادرم گل خریده‌ام.', noteFa: 'گیرنده هدیه با para.' },
      { es: 'Gracias por ayudarme con el ejercicio.', fa: 'ممنون که در تمرین کمکم کردی.', noteFa: 'بعد از gracias از por استفاده می‌شود.' },
      { es: 'Pasamos por el centro para visitar el museo.', fa: 'از مرکز شهر عبور کردیم تا از موزه دیدن کنیم.', noteFa: 'مسیر با por و هدف با para.' }
    ],
    commonMistakes: [
      { wrong: 'Este regalo es por ti.', correct: 'Este regalo es para ti.', why: 'برای مشخص‌کردن گیرنده هدیه از para استفاده می‌شود.' },
      { wrong: 'Gracias para venir.', correct: 'Gracias por venir.', why: 'ترکیب ثابت gracias por + اسم یا مصدر است.' }
    ],
    practice: [
      { question: 'با por یا para کامل کن.', prompt: 'Este tren sale ___ Sevilla. Gracias ___ venir.', answer: 'Este tren sale para Sevilla. Gracias por venir.', translation: 'این قطار به مقصد سویا حرکت می‌کند. ممنون که آمدی.', explanation: 'مقصد با para و ساختار تشکر با por.' },
      { question: 'در یک جمله از هر دو حرف اضافه استفاده کن: مسیر و هدف.', answer: 'Caminamos por el parque para hacer ejercicio.', translation: 'برای ورزش در پارک قدم زدیم.', explanation: 'por مسیر و para هدف را بیان می‌کند.' }
    ]
  },
  'gr-b1-porque-conectores': {
    sections: [
      { title: '۱) چهار شکل را با هم اشتباه نگیر', body: 'porque بدون آکسان و یک‌کلمه‌ای: چون، برای بیان علت. por qué جدا با آکسان: چرا، در سؤال مستقیم یا غیرمستقیم. el porqué اسم مذکر و به معنی دلیل است. por que ترکیبی کم‌کاربردتر است.\nمثال: No salgo porque llueve؛ ¿Por qué no sales?؛ No entiendo el porqué.' },
      { title: '۲) اتصال‌دهنده‌ها رابطه منطقی می‌سازند', body: 'además = علاوه بر این؛ también = همچنین؛ sin embargo = با این حال؛ aunque = اگرچه؛ por eso = به همین دلیل؛ por lo tanto = بنابراین؛ en cambio = در عوض؛ primero/después/finalmente = ابتدا/سپس/در نهایت. اتصال‌دهنده را بر اساس رابطه معنا انتخاب کن.' },
      { title: '۳) نشانه‌گذاری مهم است', body: 'sin embargo معمولاً بین دو جمله با نقطه یا نقطه‌ویرگول می‌آید و پس از آن ویرگول می‌گذاریم: Quería salir; sin embargo, estaba cansada. además نیز در آغاز جمله اغلب با ویرگول می‌آید.' },
      { title: '۴) جمله ساده را منسجم کن', body: 'Estudio español. Quiero vivir en España. → Estudio español porque quiero vivir en España. سپس تضاد اضافه کن: A veces es difícil; sin embargo, sigo practicando.' }
    ],
    examples: [
      { es: '¿Por qué estudias español? Porque quiero ir a la universidad en España.', fa: 'چرا اسپانیایی می‌خوانی؟ چون می‌خواهم در دانشگاهی در اسپانیا درس بخوانم.', noteFa: 'در سؤال por qué و در پاسخ porque.' },
      { es: 'Además de estudiar, trabajo desde casa.', fa: 'علاوه بر درس خواندن، از خانه کار می‌کنم.', noteFa: 'además اطلاعات تکمیلی می‌افزاید.' },
      { es: 'No tenía tiempo; por eso, terminé más tarde.', fa: 'وقت نداشتم؛ به همین دلیل دیرتر تمام کردم.', noteFa: 'por eso نتیجه را معرفی می‌کند.' }
    ],
    commonMistakes: [
      { wrong: 'No sé porque estás triste.', correct: 'No sé por qué estás triste.', why: 'سؤال غیرمستقیم «نمی‌دانم چرا» نیز por qué جدا می‌خواهد.' },
      { wrong: '¿Porque llegas tarde?', correct: '¿Por qué llegas tarde?', why: 'در سؤال مستقیم «چرا» باید جدا و با آکسان نوشته شود.' }
    ],
    practice: [
      { question: 'دو جای خالی را با شکل درست پر کن.', prompt: '¿___ no vienes? ___ estoy enferma.', answer: '¿Por qué no vienes? Porque estoy enferma.', translation: 'چرا نمی‌آیی؟ چون بیمارم.', explanation: 'سؤال با por qué و علت با porque نوشته می‌شود.' },
      { question: 'با sin embargo دو جمله متضاد بساز.', answer: 'Quiero viajar; sin embargo, no tengo dinero.', translation: 'می‌خواهم سفر کنم؛ با این حال پول ندارم.', explanation: 'sin embargo تضاد دو گزاره را نشان می‌دهد.' }
    ]
  },
  'gr-b1-imperativo': {
    sections: [
      { title: '۱) امر مثبت tú را بساز', body: 'برای فعل‌های باقاعده، امر مثبت tú مانند سوم‌شخص مفرد حال است: hablar → habla، comer → come، vivir → vive. امر مثبت بی‌قاعده: decir → di، hacer → haz، ir → ve، poner → pon، salir → sal، ser → sé، tener → ten، venir → ven.' },
      { title: '۲) امر منفی از Subjuntivo می‌آید', body: 'برای منفی‌کردن امر، no + presente de subjuntivo می‌آید: no hables، no comas، no vivas. همین قاعده برای شکل رسمی و جمع نیز کاربرد دارد: no hable، no habléis، no hablen.' },
      { title: '۳) چهار مخاطب رایج', body: 'tú غیررسمی مفرد: habla؛ usted رسمی: hable؛ vosotros غیررسمی جمع: hablad؛ ustedes جمع رسمی: hablen. برای منفی: no hables، no hable، no habléis، no hablen. در اسپانیا vosotros برای جمع دوستانه رایج است.' },
      { title: '۴) جای ضمیر در امر', body: 'در امر مثبت، ضمیر به انتهای فعل می‌چسبد: Dime، cómpralo، levántate. در امر منفی، ضمیر پیش از فعل قرار می‌گیرد: No me digas، No lo compres، No te levantes.' },
      { title: '۵) درخواست طبیعی و مؤدبانه', body: 'por favor امر را نرم‌تر می‌کند: Siéntate, por favor. برای درخواست مؤدبانه‌تر می‌توان از ¿Puedes...? یا ¿Podrías...? استفاده کرد.' }
    ],
    examples: [
      { es: 'Dime la verdad, por favor.', fa: 'لطفاً حقیقت را به من بگو.', noteFa: 'امر مثبت di + ضمیر me.' },
      { es: 'No te preocupes; todo va a salir bien.', fa: 'نگران نباش؛ همه‌چیز خوب پیش می‌رود.', noteFa: 'امر منفی با no + subjuntivo.' },
      { es: 'Chicos, abrid los libros y leed el texto.', fa: 'بچه‌ها، کتاب‌ها را باز کنید و متن را بخوانید.', noteFa: 'امر مثبت vosotros در اسپانیای اسپانیا.' }
    ],
    commonMistakes: [
      { wrong: 'No habla tan rápido.', correct: 'No hables tan rápido.', why: 'امر منفی tú از subjuntivo ساخته می‌شود.' },
      { wrong: 'Me di la respuesta.', correct: 'Dime la respuesta.', why: 'در امر مثبت، ضمیر به انتهای فعل می‌چسبد.' }
    ],
    practice: [
      { question: 'امر مثبت tú فعل hacer و امر منفی فعل hablar را بنویس.', answer: '¡Haz los deberes! / ¡No hables tan rápido!', translation: 'تکالیف را انجام بده! / این‌قدر سریع صحبت نکن!', explanation: 'hacer در امر مثبت haz است؛ امر منفی از subjuntivo می‌آید.' },
      { question: 'به چند دوست در اسپانیا بگو «گوش کنید».', answer: 'Escuchad.', translation: 'گوش کنید.', explanation: 'برای جمع غیررسمی در اسپانیا از vosotros استفاده می‌شود.' }
    ]
  },
  'gr-b2-pronombres': {
    sections: [
      { title: '۱) مفعول مستقیم و غیرمستقیم را تشخیص بده', body: 'مفعول مستقیم پاسخ «چه چیزی را؟ / چه کسی را؟» است: Compro el libro → Lo compro. ضمیرها: me، te، lo/la، nos، os، los/las. مفعول غیرمستقیم دریافت‌کننده است: Doy el libro a Ana → Le doy el libro. ضمیرها: me، te، le، nos، os، les.' },
      { title: '۲) ترتیب دو ضمیر', body: 'ترتیب معمول: ضمیر غیرمستقیم + ضمیر مستقیم + فعل. مثال: Te lo explico؛ Me la han enviado؛ Nos los compraron. وقتی le یا les پیش از lo، la، los یا las بیاید، به se تبدیل می‌شود: Se lo doy.' },
      { title: '۳) جای ضمیر با مصدر، gerundio و امر', body: 'زمان ساده: La veo. زمان مرکب: La he visto. با مصدر: Quiero comprarlo / Lo quiero comprar. با gerundio: Estoy leyéndolo / Lo estoy leyendo. امر مثبت: Explícamelo؛ امر منفی: No me lo expliques.' },
      { title: '۴) نکته کاربردی در اسپانیا', body: 'در اسپانیای اسپانیا گاهی leísmo برای مفعول مستقیم انسان مذکر مفرد شنیده می‌شود. برای یادگیری یک الگوی روشن، lo را برای مفعول مستقیم مذکر و le را برای مفعول غیرمستقیم یاد بگیر؛ le جایگزین آزاد lo/la نیست.' }
    ],
    examples: [
      { es: '¿Has comprado las entradas? Sí, las he comprado.', fa: 'بلیط‌ها را خریده‌ای؟ بله، خریده‌ام.', noteFa: 'entradas مؤنث جمع است؛ پس las.' },
      { es: 'Le he enviado el documento a Marta. → Se lo he enviado.', fa: 'سند را برای مارتا فرستاده‌ام. ← آن را برایش فرستاده‌ام.', noteFa: 'le پیش از lo به se تبدیل می‌شود.' },
      { es: 'No me lo digas ahora; explícamelo mañana.', fa: 'الان آن را به من نگو؛ فردا برایم توضیح بده.', noteFa: 'در امر منفی ضمیر قبل از فعل و در مثبت متصل به آن است.' }
    ],
    commonMistakes: [
      { wrong: 'Le lo explico.', correct: 'Se lo explico.', why: 'le/les پیش از lo/la/los/las به se تبدیل می‌شود.' },
      { wrong: 'He visto la película y he visto la dos veces.', correct: 'He visto la película y la he visto dos veces.', why: 'ضمیر مفعولی قبل از فعل صرف‌شده قرار می‌گیرد.' }
    ],
    practice: [
      { question: 'جمله را با دو ضمیر جایگزین کن: «Doy el móvil a Carlos».', answer: 'Se lo doy.', translation: 'آن را به کارلوس می‌دهم.', explanation: 'el móvil → lo و a Carlos → le؛ سپس le + lo به se lo تبدیل می‌شود.' },
      { question: 'دو شکل درست با مصدر بنویس: «می‌خواهم آن را بخوانم».', answer: 'Quiero leerlo. / Lo quiero leer.', translation: 'می‌خواهم آن را بخوانم.', explanation: 'ضمیر می‌تواند به مصدر بچسبد یا پیش از فعل صرف‌شده بیاید.' }
    ]
  },
  'gr-b2-condicional': {
    sections: [
      { title: '۱) ساخت شرطی ساده', body: 'برای ساخت condicional simple، پسوندها به کل مصدر اضافه می‌شوند و برای سه گروه یکسان‌اند: -ía، -ías، -ía، -íamos، -íais، -ían. مثال: hablaría، comerías، viviríamos. آکسان روی í را فراموش نکن.' },
      { title: '۲) ریشه‌های بی‌قاعده', body: 'پسوندها ثابت‌اند اما ریشه بعضی مصدرها عوض می‌شود: tener → tendr-، salir → saldr-، venir → vendr-، poner → pondr-، poder → podr-، saber → sabr-، hacer → har-، decir → dir-. مثال: tendría، podrías، haríamos.' },
      { title: '۳) کاربردهای روزمره', body: 'درخواست محترمانه: ¿Podrías ayudarme? خواسته مؤدبانه: Me gustaría un café. توصیه نرم: Yo hablaría con el profesor. حدس درباره گذشته: Serían las diez یعنی احتمالاً ساعت ده بوده است.' },
      { title: '۴) شرط فرضی نوع دوم', body: 'الگوی رایج: Si + imperfecto de subjuntivo، condicional simple. مثال: Si tuviera tiempo, viajaría más. پس از si در این شرط فرضی، condicional نگذار: Si tendría tiempo نادرست است.' }
    ],
    examples: [
      { es: '¿Podrías repetir la última frase, por favor?', fa: 'ممکن است لطفاً جمله آخر را تکرار کنی؟', noteFa: 'درخواست محترمانه با podrías.' },
      { es: 'Me gustaría estudiar en una universidad española.', fa: 'دوست دارم در یک دانشگاه اسپانیایی تحصیل کنم.', noteFa: 'بیان علاقه با me gustaría.' },
      { es: 'Si viviera cerca, iría andando.', fa: 'اگر نزدیک زندگی می‌کردم، پیاده می‌رفتم.', noteFa: 'شرط فرضی و نتیجه با condicional.' }
    ],
    commonMistakes: [
      { wrong: 'Si tendría dinero, viajaría.', correct: 'Si tuviera dinero, viajaría.', why: 'پس از si در شرط فرضی از imperfecto de subjuntivo استفاده می‌شود.' },
      { wrong: 'Yo podería ayudarte.', correct: 'Yo podría ayudarte.', why: 'ریشه poder در شرطی به podr- تبدیل می‌شود.' }
    ],
    practice: [
      { question: 'درخواست مؤدبانه «می‌توانی آهسته‌تر صحبت کنی؟» را بنویس.', answer: '¿Podrías hablar más despacio?', translation: 'ممکن است آهسته‌تر صحبت کنی؟', explanation: 'poder ریشه بی‌قاعده podr- و پسوند -ías می‌گیرد.' },
      { question: 'نتیجه شرط فرضی را کامل کن: «اگر وقت داشتم، بیشتر می‌خواندم».', prompt: 'Si tuviera tiempo, ___ más.', answer: 'Si tuviera tiempo, leería más.', translation: 'اگر وقت داشتم، بیشتر می‌خواندم.', explanation: 'نتیجه شرط فرضی با condicional simple ساخته می‌شود.' }
    ]
  },
  'gr-b2-subjuntivo': {
    sections: [
      { title: '۱) Subjuntivo زمان نیست؛ وجه است', body: 'Presente de subjuntivo نشان می‌دهد گوینده موضوع را به شکل آرزو، خواسته، احساس، توصیه، شک یا ارزیابی مطرح می‌کند. معمولاً پس از que می‌آید و اغلب دو فاعل متفاوت داریم: Quiero que tú vengas. اگر فاعل یکی باشد، معمولاً مصدر می‌آید: Quiero venir.' },
      { title: '۲) روش ساخت فعل‌های باقاعده', body: 'برای بسیاری از فعل‌ها، شکل yo در حال ساده را بگیر، -o را حذف کن و پایان مخالف اضافه کن. برای -ar: e، es، e، emos، éis، en. برای -er/-ir: a، as، a، amos، áis، an.\nhablar → hable، hables، hable، hablemos، habléis، hablen؛ comer → coma، comas، coma، comamos، comáis، coman.' },
      { title: '۳) بی‌قاعده‌های مهم', body: 'ser: sea، seas، sea، seamos، seáis، sean؛ estar: esté، estés، esté، estemos، estéis، estén؛ ir: vaya، vayas، vaya، vayamos، vayáis، vayan؛ haber: haya؛ tener: tenga؛ hacer: haga؛ decir: diga؛ poder: pueda؛ venir: venga.' },
      { title: '۴) محرک‌های رایج', body: 'خواستن: querer que؛ امید: esperar que؛ توصیه: recomendar que؛ احساس: alegrarse de que؛ ضرورت: es importante que؛ شک و انکار: no creer que، dudar que. در مقابل، creo que و es verdad que معمولاً با indicativo می‌آیند، مگر آنکه جمله منفی یا دارای بافت تردید باشد.' },
      { title: '۵) تفاوت فاعل را بررسی کن', body: 'Espero que vengas: من امیدوارم تو بیایی؛ فاعل دو بخش متفاوت است، پس subjuntivo. Espero venir: امیدوارم خودم بیایم؛ فاعل یکسان است، پس مصدر. تشخیص فاعل از حفظ فهرست محرک‌ها مهم‌تر است.' }
    ],
    examples: [
      { es: 'Espero que tengas un buen viaje.', fa: 'امیدوارم سفر خوبی داشته باشی.', noteFa: 'امید + que و فاعل متفاوت.' },
      { es: 'Es importante que practiquéis todos los días.', fa: 'مهم است که هر روز تمرین کنید.', noteFa: 'ارزیابی ضرورت؛ vosotros در اسپانیا.' },
      { es: 'No creo que él pueda venir esta tarde.', fa: 'فکر نمی‌کنم او بتواند امروز بعدازظهر بیاید.', noteFa: 'شک با no creo que و pueda.' },
      { es: 'Quiero aprender español porque me gusta la lengua.', fa: 'می‌خواهم اسپانیایی یاد بگیرم چون این زبان را دوست دارم.', noteFa: 'وقتی فاعل هر دو بخش یکی است، مصدر می‌آید.' }
    ],
    commonMistakes: [
      { wrong: 'Quiero que vienes mañana.', correct: 'Quiero que vengas mañana.', why: 'پس از خواسته با دو فاعل متفاوت، presente de subjuntivo می‌آید.' },
      { wrong: 'Espero que venir pronto.', correct: 'Espero venir pronto.', why: 'اگر فاعل هر دو بخش یکی باشد، مصدر می‌آید و que حذف می‌شود.' }
    ],
    practice: [
      { question: 'فعل venir را درست صرف کن: «امیدوارم فردا بیایی».', prompt: 'Espero que ___ mañana.', answer: 'Espero que vengas mañana.', translation: 'امیدوارم فردا بیایی.', explanation: 'فاعل‌ها متفاوت‌اند؛ venir در subjuntivo به vengas تبدیل می‌شود.' },
      { question: 'با فاعل یکسان بگو: «می‌خواهم اسپانیایی یاد بگیرم».', answer: 'Quiero aprender español.', translation: 'می‌خواهم اسپانیایی یاد بگیرم.', explanation: 'وقتی فاعل querer و aprender یکی است، از مصدر استفاده می‌کنیم.' }
    ]
  }
};