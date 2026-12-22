import type { GrammarLesson } from '../types';
import type { GrammarDeepDive } from './grammarDeepDive';

type FoundationTopic = GrammarLesson & {
  sections: GrammarDeepDive['sections'];
  commonMistakes: GrammarDeepDive['commonMistakes'];
  practice: GrammarDeepDive['practice'];
};

const TOPICS: FoundationTopic[] = [
  {
    id: 'gr-a1-present-indicativo',
    level: 'A1',
    titleFa: 'ضمیرهای فاعلی و صرف حال ساده',
    titleEs: 'Pronombres sujeto y presente de indicativo',
    summaryFa: 'ضمیرهای فاعلی اسپانیایی، حذف طبیعی آن‌ها و صرف فعل‌های باقاعدهٔ -ar، -er و -ir در زمان حال.',
    explanationFa: 'در اسپانیایی پایان فعل معمولاً شخص و شمار فاعل را مشخص می‌کند؛ بنابراین ضمیر فاعلی را اغلب می‌توان حذف کرد. ابتدا الگوی سه گروه باقاعده را یاد بگیر و سپس چند فعل بسیار پرکاربرد بی‌قاعده را جداگانه حفظ کن.',
    rules: [
      { label: 'فعل‌های -ar', formulaEs: 'hablo, hablas, habla, hablamos, habláis, hablan', meaningFa: 'پسوندهای حال ساده برای شش شخص در فعل‌های -ar.' },
      { label: 'فعل‌های -er', formulaEs: 'como, comes, come, comemos, coméis, comen', meaningFa: 'پسوندهای حال ساده برای شش شخص در فعل‌های -er.' },
      { label: 'فعل‌های -ir', formulaEs: 'vivo, vives, vive, vivimos, vivís, viven', meaningFa: 'پسوندهای حال ساده برای شش شخص در فعل‌های -ir.' },
      { label: 'ضمیرهای فاعلی', formulaEs: 'yo · tú · él/ella/usted · nosotros/as · vosotros/as · ellos/ellas/ustedes', meaningFa: 'در اسپانیا vosotros برای خطاب غیررسمی به چند نفر رایج است؛ ustedes رسمی یا جمع محترمانه است.' },
      { label: 'چند فعل بی‌قاعدهٔ پایه', formulaEs: 'ser: soy · estar: estoy · ir: voy · tener: tengo · hacer: hago', meaningFa: 'این فعل‌ها را با صرفشان یاد بگیر؛ همه از الگوی باقاعده پیروی نمی‌کنند.' },
    ],
    examples: [
      { es: 'Trabajo en un estudio de arte.', fa: 'در یک استودیوی هنری کار می‌کنم.', noteFa: 'ضمیر yo حذف شده، چون پایان -o شخص اول مفرد را نشان می‌دهد.' },
      { es: '¿Vosotros vivís en Madrid o en Valencia?', fa: 'شماها در مادرید زندگی می‌کنید یا والنسیا؟', noteFa: 'vosotros و پایان -ís برای خطاب غیررسمی جمع در اسپانیا.' },
      { es: 'Mi hermana tiene veinte años y estudia diseño.', fa: 'خواهرم بیست سال دارد و طراحی می‌خواند.', noteFa: 'tener بی‌قاعده است؛ estudiar باقاعدهٔ -ar است.' },
    ],
    quiz: [
      { questionFa: 'صرف درست فعل hablar برای nosotros را انتخاب کن.', promptEs: 'Nosotros ___ español en clase.', options: ['hablamos', 'hablan', 'habláis', 'hablo'], correctIndex: 0, explanationFa: 'برای nosotros در فعل‌های -ar پایان -amos می‌آید: hablamos.' },
      { questionFa: 'جمله را با شکل درست فعل tener کامل کن.', promptEs: 'Mi padre ___ dos hermanos.', options: ['tena', 'tiene', 'tienes', 'tenemos'], correctIndex: 1, explanationFa: 'فاعل سوم‌شخص مفرد است و tener در حال ساده به شکل tiene می‌آید.' },
      { questionFa: 'کدام جمله در اسپانیای اسپانیا برای «شماها کتاب می‌خوانید» درست است؟', promptEs: 'Vosotros ___ libros.', options: ['leéis', 'leen', 'lees', 'leemos'], correctIndex: 0, explanationFa: 'برای vosotros از پایان -éis استفاده می‌شود: leéis.' },
    ],
    sections: [
      { title: '۱) ضمیر فاعلی را بشناس', body: 'yo من؛ tú تو؛ él او (مذکر)؛ ella او (مؤنث)؛ usted شما (رسمی مفرد)؛ nosotros/nosotras ما؛ vosotros/vosotras شماها (غیررسمی جمع در اسپانیا)؛ ellos/ellas آن‌ها؛ ustedes شماها. در اسپانیا، vosotros برای دوستان و گروه غیررسمی و ustedes در موقعیت رسمی به کار می‌رود. در بسیاری از کشورهای آمریکای لاتین ustedes جای vosotros را گرفته است.' },
      { title: '۲) پایان فعل را پیدا کن', body: 'مصدر را به ریشه و پایان تقسیم کن: habl-ar، com-er، viv-ir. برای حال ساده، پایان مصدر حذف و پایان متناسب با شخص اضافه می‌شود. در -ar: -o, -as, -a, -amos, -áis, -an؛ در -er: -o, -es, -e, -emos, -éis, -en؛ در -ir: -o, -es, -e, -imos, -ís, -en.' },
      { title: '۳) ضمیر همیشه لازم نیست', body: 'به‌جای Yo trabajo، معمولاً فقط Trabajo می‌گوییم. ضمیر را وقتی برای تضاد، تأکید یا رفع ابهام لازم است می‌آوریم: Yo trabajo en casa, pero mi hermana trabaja en una oficina. در صرف فعل، vosotros و ustedes را با هم اشتباه نکن.' },
      { title: '۴) الگوهای مهم بی‌قاعده', body: 'ser: soy, eres, es, somos, sois, son؛ estar: estoy, estás, está, estamos, estáis, están؛ ir: voy, vas, va, vamos, vais, van. tener: tengo, tienes, tiene, tenemos, tenéis, tienen. در افعال تغییر ریشه مثل querer → quiero، تغییر معمولاً در شکل‌های yo/tú/él/ellos رخ می‌دهد و nosotros/vosotros غالباً ریشهٔ اصلی را حفظ می‌کنند.' },
    ],
    commonMistakes: [
      { wrong: 'Yo habla español.', correct: 'Yo hablo español.', why: 'فاعل yo به پایان -o نیاز دارد؛ habla برای él/ella/usted است.' },
      { wrong: 'Vosotros viven aquí.', correct: 'Vosotros vivís aquí.', why: 'در اسپانیای اسپانیا برای vosotros پایان فعل -ís در فعل‌های -ir می‌آید.' },
    ],
    practice: [
      { question: 'بگو: «ما در مرکز شهر زندگی می‌کنیم».', answer: 'Vivimos en el centro.', translation: 'ما در مرکز شهر زندگی می‌کنیم.', explanation: 'فعل vivir برای nosotros به شکل vivimos صرف می‌شود و ضمیر می‌تواند حذف شود.' },
      { question: 'بگو: «آن‌ها هر روز کار می‌کنند».', answer: 'Trabajan todos los días.', translation: 'آن‌ها هر روز کار می‌کنند.', explanation: 'فعل trabajar برای ellos به پایان -an نیاز دارد.' },
    ],
  },
  {
    id: 'gr-a1-plural-nouns',
    level: 'A1',
    titleFa: 'مفرد و جمع اسم‌ها',
    titleEs: 'El número de los sustantivos',
    summaryFa: 'ساخت جمع اسم‌ها با -s و -es و شناخت اسم‌هایی که در جمع تغییر نمی‌کنند.',
    explanationFa: 'برای تبدیل اسم مفرد به جمع، به پایان واژه توجه کن. بیشتر اسم‌هایی که به واکه ختم می‌شوند -s می‌گیرند و بسیاری از اسم‌های ختم‌شده به همخوان -es می‌گیرند. چند الگوی خاص مانند lunes نیز باید جداگانه یاد گرفته شوند.',
    rules: [
      { label: 'پایان واکه', formulaEs: 'casa → casas · libro → libros', meaningFa: 'معمولاً پس از واکهٔ بی‌تکیه -s اضافه می‌شود.' },
      { label: 'پایان همخوان', formulaEs: 'papel → papeles · ciudad → ciudades', meaningFa: 'معمولاً پس از همخوان -es اضافه می‌شود.' },
      { label: 'پایان -z', formulaEs: 'lápiz → lápices · luz → luces', meaningFa: 'z در جمع به c تبدیل می‌شود و -es می‌آید.' },
      { label: 'اسم‌های ختم‌شده به -s', formulaEs: 'el lunes → los lunes', meaningFa: 'بسیاری از اسم‌های چندهجایی با تکیهٔ غیرپایانی که به -s ختم می‌شوند، در جمع تغییر نمی‌کنند.' },
    ],
    examples: [
      { es: 'Tengo dos libros y tres cuadernos.', fa: 'دو کتاب و سه دفتر دارم.', noteFa: 'اسم‌های ختم‌شده به واکه -s می‌گیرند.' },
      { es: 'Las ciudades españolas son muy diferentes.', fa: 'شهرهای اسپانیا بسیار متفاوت‌اند.', noteFa: 'ciudad با -es جمع بسته می‌شود.' },
      { es: 'Los lunes estudio por la tarde.', fa: 'دوشنبه‌ها بعدازظهر درس می‌خوانم.', noteFa: 'lunes در جمع شکل نوشتاری یکسانی دارد؛ حرف تعریف شمار را مشخص می‌کند.' },
    ],
    quiz: [
      { questionFa: 'جمع درست lápiz چیست؟', promptEs: 'Hay tres ___.', options: ['lápizs', 'lápizes', 'lápices', 'lápice'], correctIndex: 2, explanationFa: 'در واژه‌های ختم‌شده به z، حرف z به c تبدیل می‌شود و -es می‌گیرد: lápices.' },
      { questionFa: 'شکل جمع papel را انتخاب کن.', promptEs: 'Necesito dos ___.', options: ['papels', 'papeles', 'papelies', 'papel'], correctIndex: 1, explanationFa: 'اسم ختم‌شده به همخوان معمولاً -es می‌گیرد: papeles.' },
    ],
    sections: [
      { title: '۱) اسم‌های ختم‌شده به واکه', body: 'اگر اسم به واکهٔ معمولی ختم شود، معمولاً -s اضافه کن: casa/casas، libro/libros، café/cafés، menú/menús. شکل جمع و حرف تعریف باید با هم هماهنگ باشند: el libro → los libros.' },
      { title: '۲) اسم‌های ختم‌شده به همخوان', body: 'اگر اسم به بیشتر همخوان‌ها ختم شود، -es می‌آید: papel/papeles، mujer/mujeres، ciudad/ciudades. اسم‌های ختم‌شده به -z آن را به c تغییر می‌دهند: lápiz/lápices، pez/peces.' },
      { title: '۳) واژه‌های ختم‌شده به -s یا -x', body: 'بسیاری از اسم‌های چندهجایی با تکیه روی هجای ماقبل آخر که به -s یا -x ختم می‌شوند در جمع تغییر نمی‌کنند: el lunes/los lunes، la crisis/las crisis. در برخی موارد دیگر -es اضافه می‌شود؛ پس همهٔ واژه‌های ختم‌شده به s یک قاعده ندارند.' },
    ],
    commonMistakes: [
      { wrong: 'dos ciudad', correct: 'dos ciudades', why: 'بعد از عدد بیشتر از یک، اسم باید جمع باشد؛ ciudad به ciudades تبدیل می‌شود.' },
    ],
    practice: [
      { question: 'جمع واژهٔ flor را بنویس.', answer: 'flores', translation: 'گل‌ها', explanation: 'flor به همخوان r ختم شده و -es می‌گیرد.' },
      { question: 'جمع el autobús را بنویس.', answer: 'los autobuses', translation: 'اتوبوس‌ها', explanation: 'اسم تک‌هجایی یا با تکیهٔ پایانیِ ختم‌شده به -s معمولاً -es می‌گیرد.' },
    ],
  },
  {
    id: 'gr-a1-adjective-agreement',
    level: 'A1',
    titleFa: 'هماهنگی جنس و شمار صفت با اسم',
    titleEs: 'Concordancia del adjetivo',
    summaryFa: 'تطبیق صفت با اسم مذکر/مؤنث و مفرد/جمع و جایگاه معمول صفت.',
    explanationFa: 'صفت توصیفی معمولاً از نظر جنس و شمار با اسمی که توصیف می‌کند هماهنگ می‌شود. جای معمول بسیاری از صفت‌های توصیفی بعد از اسم است؛ بعضی صفت‌ها با جابه‌جایی جایگاه معنی یا لحن متفاوتی پیدا می‌کنند که بعداً دقیق‌تر بررسی می‌شود.',
    rules: [
      { label: 'مذکر و مؤنث', formulaEs: 'un chico alto · una chica alta', meaningFa: 'صفت‌های ختم‌شده به -o معمولاً برای مؤنث به -a تبدیل می‌شوند.' },
      { label: 'جمع', formulaEs: 'libros rojos · casas rojas', meaningFa: 'صفت نیز مانند اسم جمع بسته می‌شود.' },
      { label: 'صفت ختم‌شده به -e یا همخوان', formulaEs: 'un libro interesante · unas casas grandes', meaningFa: 'بسیاری از صفت‌های ختم‌شده به -e یا همخوان برای مذکر و مؤنث شکل یکسان دارند؛ جمع آن‌ها معمولاً -s یا -es است.' },
      { label: 'جایگاه رایج', formulaEs: 'una película interesante · una casa blanca', meaningFa: 'در توصیف عادی، صفت غالباً پس از اسم می‌آید.' },
    ],
    examples: [
      { es: 'Tengo una mesa pequeña y dos sillas cómodas.', fa: 'یک میز کوچک و دو صندلی راحت دارم.', noteFa: 'pequeña با mesa و cómodas با sillas هماهنگ شده است.' },
      { es: 'Mis amigos son españoles y simpáticos.', fa: 'دوستانم اسپانیایی و خوش‌برخورد هستند.', noteFa: 'هر دو صفت با اسم مذکر جمع هماهنگ‌اند.' },
      { es: 'La ciudad tiene calles estrechas.', fa: 'شهر خیابان‌های باریکی دارد.', noteFa: 'estrechas مؤنث جمع است و با calles هماهنگ می‌شود.' },
    ],
    quiz: [
      { questionFa: 'صفت درست را انتخاب کن.', promptEs: 'Una película ___.', options: ['interesante', 'interesantes', 'interesanto', 'interesanta'], correctIndex: 0, explanationFa: 'interesante برای مذکر و مؤنث مفرد یک شکل دارد.' },
      { questionFa: 'جمله را کامل کن.', promptEs: 'Los edificios son muy ___.', options: ['alto', 'alta', 'altos', 'altas'], correctIndex: 2, explanationFa: 'edificios مذکر جمع است؛ پس altos می‌آید.' },
    ],
    sections: [
      { title: '۱) صفت‌های -o/-a', body: 'برای اسم مذکر معمولاً -o و برای اسم مؤنث -a می‌آید: un chico alto، una chica alta. در جمع: chicos altos، chicas altas.' },
      { title: '۲) صفت‌های بدون تغییر جنسیتی', body: 'بسیاری از صفت‌هایی که به -e یا همخوان ختم می‌شوند برای مذکر و مؤنث یکسان‌اند: un libro interesante، una película interesante؛ un chico feliz، una chica feliz. در جمع: interesantes، felices.' },
      { title: '۳) صفت‌های ملیت', body: 'بسیاری از صفت‌های ملیت با جنس و شمار هماهنگ می‌شوند: español/española/españoles/españolas؛ francés/francesa/franceses/francesas. برخی صفت‌ها مانند iraní برای هر دو جنس یک شکل دارند: una artista iraní، dos artistas iraníes.' },
      { title: '۴) جای صفت', body: 'جای معمول صفت توصیفی پس از اسم است: una casa bonita. برخی صفت‌های کوتاه و پرکاربرد می‌توانند قبل از اسم بیایند و گاهی معنا یا تأکید تغییر می‌کند؛ این تفاوت‌ها را در سطح‌های بالاتر یاد می‌گیری.' },
    ],
    commonMistakes: [
      { wrong: 'una casa blanco', correct: 'una casa blanca', why: 'casa مؤنث مفرد است؛ صفت باید مؤنث باشد.' },
    ],
    practice: [
      { question: 'صفت grande را با coches هماهنگ کن.', answer: 'coches grandes', translation: 'ماشین‌های بزرگ', explanation: 'grande برای هر دو جنس یکسان است؛ در جمع -s می‌گیرد.' },
      { question: 'عبارت «دو هنرمند ایرانی» را بنویس.', answer: 'dos artistas iraníes', translation: 'دو هنرمند ایرانی', explanation: 'artista از نظر جنس با حرف تعریف مشخص می‌شود و iraní در جمع iraníes می‌شود.' },
    ],
  },
  {
    id: 'gr-a1-interrogatives-negation',
    level: 'A1',
    titleFa: 'جملهٔ پرسشی، واژه‌های پرسشی و منفی‌سازی',
    titleEs: 'Interrogativos y negación',
    summaryFa: 'ساخت سؤال مستقیم با علامت‌های ¿؟، واژه‌های پرسشی و منفی‌کردن جمله با no.',
    explanationFa: 'در سؤال مستقیم اسپانیایی از علامت آغازین ¿ و پایانی ? استفاده می‌شود. واژه‌های پرسشی مانند qué، quién، dónde و cuándo علامت تکیه دارند. برای منفی‌کردن جمله معمولاً no پیش از فعل صرف‌شده می‌آید.',
    rules: [
      { label: 'چه و کدام', formulaEs: '¿Qué? · ¿Cuál? · ¿Cuáles?', meaningFa: 'qué برای پرسیدن چیستی/نوع؛ cuál برای انتخاب از میان گزینه‌ها.' },
      { label: 'چه کسی و کجا', formulaEs: '¿Quién? · ¿Quiénes? · ¿Dónde? · ¿Adónde?', meaningFa: 'پرسیدن دربارهٔ شخص، مکان و مقصد.' },
      { label: 'چطور، چه وقت و چرا', formulaEs: '¿Cómo? · ¿Cuándo? · ¿Por qué?', meaningFa: 'پرسیدن شیوه، زمان و دلیل.' },
      { label: 'منفی ساده', formulaEs: 'No + verbo: No trabajo hoy.', meaningFa: 'no پیش از فعل صرف‌شده می‌آید.' },
      { label: 'واژه‌های منفی', formulaEs: 'No veo a nadie. · Nunca fumo.', meaningFa: 'در اسپانیایی معیار، no همراه nadie/nada/nunca پس از فعل می‌تواند به‌صورت منفی دوگانه بیاید.' },
    ],
    examples: [
      { es: '¿De dónde eres y dónde vives?', fa: 'اهل کجا هستی و کجا زندگی می‌کنی؟', noteFa: 'واژه‌های پرسشی با تکیه نوشته می‌شوند و سؤال با ¿ آغاز می‌شود.' },
      { es: '¿Cuánto cuesta este cuaderno?', fa: 'این دفتر چقدر قیمت دارد؟', noteFa: 'cuánto در نقش پرسشی علامت تکیه دارد.' },
      { es: 'No conozco a nadie en esta ciudad.', fa: 'در این شهر کسی را نمی‌شناسم.', noteFa: 'منفی دوگانه با no و nadie پس از فعل.' },
    ],
    quiz: [
      { questionFa: 'برای پرسیدن «چرا؟» کدام املای درست است؟', promptEs: '¿___ estudias español?', options: ['Porque', 'Por qué', 'Porqué', 'Por que'], correctIndex: 1, explanationFa: 'در پرسش مستقیم یا غیرمستقیم، por qué دو کلمه و با تکیه نوشته می‌شود.' },
      { questionFa: 'کدام جمله منفی درست است؟', promptEs: '___ tengo nada.', options: ['No', 'Nunca no', 'Nada no', 'No tengo no'], correctIndex: 0, explanationFa: 'الگوی عادی no + فعل + nada است: No tengo nada.' },
      { questionFa: 'واژهٔ پرسشی «چه کسی؟» برای چند نفر کدام است؟', promptEs: '¿___ son tus profesores?', options: ['Quién', 'Quiénes', 'Qué', 'Dónde'], correctIndex: 1, explanationFa: 'برای پرسیدن دربارهٔ چند شخص، quiénes به کار می‌رود.' },
    ],
    sections: [
      { title: '۱) علامت سؤال اسپانیایی', body: 'سؤال مستقیم با ¿ آغاز و با ? تمام می‌شود: ¿Cómo te llamas? اگر فقط بخشی از جمله پرسشی باشد، علامت‌ها همان بخش را در بر می‌گیرند. در سؤال‌های غیرمستقیم علامت سؤال نمی‌آید: No sé dónde vive.' },
      { title: '۲) واژه‌های پرسشی را با تکیه حفظ کن', body: 'qué چه؛ quién/quiénes چه کسی/چه کسانی؛ cuál/cuáles کدام؛ dónde کجا؛ adónde به کجا؛ de dónde از کجا؛ cuándo چه وقت؛ cómo چگونه؛ cuánto/a/os/as چقدر/چند؛ por qué چرا. در نقش پرسشی یا تعجبی علامت تکیه دارند: No sé qué quieres.' },
      { title: '۳) ساخت منفی', body: 'الگوی پایه no + فعل است: No entiendo. اگر واژهٔ منفی پس از فعل بیاید، no نیز معمولاً لازم است: No veo a nadie؛ No tengo nada؛ No voy nunca. اگر واژهٔ منفی پیش از فعل بیاید، no حذف می‌شود: Nadie viene؛ Nunca estudio aquí.' },
      { title: '۴) پرسش بله/خیر و ترتیب واژه‌ها', body: 'برای سؤال بله/خیر معمولاً همان ترتیب جمله با آهنگ پرسشی به کار می‌رود: ¿Hablas español? همچنین می‌توان فاعل را پس از فعل آورد: ¿Dónde vive tu hermana? ضمیر فاعلی اغلب حذف می‌شود.' },
    ],
    commonMistakes: [
      { wrong: 'No sé donde vive.', correct: 'No sé dónde vive.', why: 'در سؤال غیرمستقیم نیز واژهٔ پرسشی علامت تکیه می‌گیرد.' },
      { wrong: 'Veo nadie.', correct: 'No veo a nadie.', why: 'برای شخص به‌عنوان مفعول مستقیم معمولاً personal a می‌آید و در منفی‌سازی این الگو no + فعل + a nadie است.' },
    ],
    practice: [
      { question: 'به اسپانیایی بپرس: «خواهرت کجا کار می‌کند؟»', answer: '¿Dónde trabaja tu hermana?', translation: 'خواهرت کجا کار می‌کند؟', explanation: 'واژهٔ پرسشی dónde با تکیه می‌آید و سؤال مستقیم با ¿ آغاز می‌شود.' },
      { question: 'بگو: «امروز هیچ‌چیز نمی‌خرم».', answer: 'Hoy no compro nada.', translation: 'امروز هیچ‌چیز نمی‌خرم.', explanation: 'الگوی منفی دوگانهٔ رایج: no + فعل + nada.' },
    ],
  },
  {
    id: 'gr-a1-possessives-demonstratives',
    level: 'A1',
    titleFa: 'صفت‌های ملکی و اشاره‌ای',
    titleEs: 'Posesivos y demostrativos',
    summaryFa: 'گفتن مال من/تو/او و اشاره به اشیای نزدیک یا دور با este، ese و aquel.',
    explanationFa: 'صفت‌های ملکی پیش از اسم می‌آیند و با شمار اسم هماهنگ می‌شوند. اشاره‌گرها فاصلهٔ مکانی یا ذهنی از گوینده و مخاطب را نشان می‌دهند و با جنس و شمار اسم هماهنگ‌اند؛ شکل‌های خنثی esto، eso و aquello پیش از اسم نمی‌آیند.',
    rules: [
      { label: 'ملکی‌های کوتاه', formulaEs: 'mi/mis · tu/tus · su/sus', meaningFa: 'با اسم از نظر شمار هماهنگ می‌شوند، نه با جنس صاحب.' },
      { label: 'ملکی‌های nosotros/vosotros', formulaEs: 'nuestro/a/os/as · vuestro/a/os/as', meaningFa: 'هم از نظر جنس و هم شمار با اسم هماهنگ می‌شوند.' },
      { label: 'اشاره به نزدیک/میانه/دور', formulaEs: 'este libro · ese libro · aquel libro', meaningFa: 'este نزدیک گوینده، ese نزدیک مخاطب یا فاصلهٔ میانه، aquel دور از هر دو.' },
      { label: 'شکل‌های خنثی', formulaEs: 'esto · eso · aquello', meaningFa: 'برای اشاره به موضوع یا چیز نامشخص؛ بدون اسم پس از خود.' },
    ],
    examples: [
      { es: 'Mi hermana vive con nuestros padres.', fa: 'خواهرم با والدینمان زندگی می‌کند.', noteFa: 'mi با اسم مفرد و nuestros با padres مذکر جمع هماهنگ است.' },
      { es: 'Esta mochila es mía, pero ese cuaderno es tuyo.', fa: 'این کوله‌پشتی مال من است، اما آن دفتر مال توست.', noteFa: 'esta/ese با جنس و شمار اسم هماهنگ‌اند؛ mía و tuyo شکل‌های مستقل ملکی‌اند.' },
      { es: '¿Qué es eso que tienes en la mano?', fa: 'آن چیزی که در دستت داری چیست؟', noteFa: 'eso شکل اشاره‌ای خنثی است و پیش از اسم نمی‌آید.' },
    ],
    quiz: [
      { questionFa: 'شکل درست ملکی را انتخاب کن.', promptEs: '___ libros están en la mesa. (من)', options: ['Mi', 'Mis', 'Mío', 'Mías'], correctIndex: 1, explanationFa: 'libros جمع است؛ صورت کوتاه ملکی اول‌شخص مفرد برای جمع mis است.' },
      { questionFa: 'برای «این خانه» کدام درست است؟', promptEs: '___ casa es muy antigua.', options: ['Este', 'Esta', 'Estos', 'Esto'], correctIndex: 1, explanationFa: 'casa مؤنث مفرد است؛ esta می‌آید.' },
    ],
    sections: [
      { title: '۱) ملکی‌های کوتاه پیش از اسم', body: 'mi/mis مال من، tu/tus مال تو، su/sus مال او/آن‌ها/شما رسمی؛ nuestro/a/os/as مال ما؛ vuestro/a/os/as مال شماها در اسپانیا. شکل‌های mi، tu و su با جنس اسم تغییر نمی‌کنند؛ فقط شمار مهم است: mi libro، mis libros، mi casa، mis casas.' },
      { title: '۲) مالک مبهم su', body: 'su می‌تواند به معنای مال او، آن‌ها یا شما رسمی باشد. برای رفع ابهام از de + شخص استفاده کن: el libro de Ana، la casa de ellos. در اسپانیا vuestro برای مالکیت جمع دوستانه رایج است.' },
      { title: '۳) اشاره‌گرها', body: 'este/esta/estos/estas برای نزدیک گوینده؛ ese/esa/esos/esas برای نزدیک مخاطب یا فاصلهٔ میانه؛ aquel/aquella/aquellos/aquellas برای دورتر. شکل خنثی esto/eso/aquello به موضوعی اشاره می‌کند که اسم مشخصی برایش نمی‌آوریم.' },
      { title: '۴) ملکی مستقل', body: 'پس از فعل یا به‌جای اسم می‌توان از mío/a/os/as، tuyo/a/os/as، suyo/a/os/as استفاده کرد: Este libro es mío؛ ¿Cuál es el tuyo? با حرف تعریف نیز می‌آیند: el mío، la nuestra.' },
    ],
    commonMistakes: [
      { wrong: 'La mi hermana', correct: 'Mi hermana', why: 'صفت ملکی کوتاه پیش از اسم با حرف تعریف معین هم‌زمان نمی‌آید.' },
      { wrong: 'Esto libro', correct: 'Este libro', why: 'esto خنثی است و پیش از اسم قرار نمی‌گیرد؛ برای اسم مذکر مفرد este لازم است.' },
    ],
    practice: [
      { question: 'بگو: «این کلیدها مال ما هستند».', answer: 'Estas llaves son nuestras.', translation: 'این کلیدها مال ما هستند.', explanation: 'estas با llaves مؤنث جمع هماهنگ است و nuestras نیز به همین شکل هماهنگ می‌شود.' },
      { question: 'بگو: «آن خانهٔ دور، خانهٔ آن‌هاست».', answer: 'Aquella casa es suya.', translation: 'آن خانهٔ دور، خانهٔ آن‌هاست.', explanation: 'aquella برای casa مؤنث مفرد است؛ suya ملکی مستقل است.' },
    ],
  },
  {
    id: 'gr-a1-prepositions-contractions',
    level: 'A1',
    titleFa: 'ترکیب al و del و حرف اضافهٔ a برای اشخاص',
    titleEs: 'Contracciones al y del y la a personal',
    summaryFa: 'کاربرد al و del و تشخیص a مقصد از a شخص به‌عنوان مفعول مستقیم.',
    explanationFa: 'در اسپانیایی a + el به al و de + el به del تبدیل می‌شود. حرف اضافهٔ a همچنین پیش از مفعول مستقیمِ شخص مشخص می‌آید؛ این کاربرد با a مقصد حرکت یکی نیست.',
    rules: [
      { label: 'ترکیب a + el', formulaEs: 'a + el → al: Voy al museo.', meaningFa: 'حرف اضافهٔ a با حرف تعریف el ترکیب می‌شود.' },
      { label: 'ترکیب de + el', formulaEs: 'de + el → del: Vengo del centro.', meaningFa: 'حرف اضافهٔ de با حرف تعریف el ترکیب می‌شود.' },
      { label: 'a شخصی', formulaEs: 'Veo a Marta. · Conozco al profesor.', meaningFa: 'پیش از مفعول مستقیمِ شخص مشخص معمولاً a می‌آید؛ a + el در اینجا به al تبدیل می‌شود.' },
      { label: 'استثنای نام خاص', formulaEs: 'Viajamos a El Escorial. · Soy de El Salvador.', meaningFa: 'اگر el بخشی از نام رسمی و ثابت مکان باشد، ترکیب al/del انجام نمی‌شود.' },
    ],
    examples: [
      { es: 'Mañana vamos al teatro con nuestros amigos.', fa: 'فردا با دوستانمان به تئاتر می‌رویم.', noteFa: 'a + el teatro به al teatro تبدیل شده است.' },
      { es: 'La llave del estudio está en mi bolso.', fa: 'کلید استودیو در کیف من است.', noteFa: 'de + el estudio به del estudio تبدیل شده است.' },
      { es: 'Ayer vi a tu hermana y saludé al profesor.', fa: 'دیروز خواهرت را دیدم و به استاد سلام کردم.', noteFa: 'a برای شخص مشخص به‌عنوان مفعول مستقیم به کار رفته است.' },
    ],
    quiz: [
      { questionFa: 'شکل درست را انتخاب کن.', promptEs: 'Voy ___ supermercado.', options: ['a el', 'al', 'del', 'de el'], correctIndex: 1, explanationFa: 'a + el به al تبدیل می‌شود: voy al supermercado.' },
      { questionFa: 'جمله را با حرف اضافهٔ شخصی کامل کن.', promptEs: 'Conozco ___ profesora de español.', options: ['a la', 'al', 'de la', 'en la'], correctIndex: 0, explanationFa: 'برای مفعول مستقیم شخص مشخص از a + حرف تعریف مؤنث la استفاده می‌کنیم؛ این دو با هم ترکیب نمی‌شوند.' },
    ],
    sections: [
      { title: '۱) دو ترکیب اجباری', body: 'a + el همیشه در کاربرد عادی به al تبدیل می‌شود: Voy al cine. de + el نیز به del تبدیل می‌شود: Vengo del trabajo. این ترکیب فقط با el انجام می‌شود؛ a la، de la، a los و de las جدا نوشته می‌شوند.' },
      { title: '۲) حرف a پیش از شخص', body: 'مفعول مستقیمِ شخص مشخص معمولاً a می‌گیرد: Veo a Ana؛ Conozco al médico. اما این حرف اضافه برای همهٔ اشیا نمی‌آید: Veo la casa. برای حیوانات بسته به مشخص‌بودن و رابطهٔ شخصی/کارکرد جمله ممکن است بیاید.' },
      { title: '۳) نام‌های خاص با El', body: 'وقتی El بخشی از نام رسمی مکان باشد، ترکیب انجام نمی‌شود: a El Escorial، de El Salvador. این مورد را با حرف تعریف معمولی اشتباه نگیر.' },
    ],
    commonMistakes: [
      { wrong: 'Voy a el museo.', correct: 'Voy al museo.', why: 'a + el در اسپانیایی به al تبدیل می‌شود.' },
      { wrong: 'Veo la Marta.', correct: 'Veo a Marta.', why: 'پیش از نام شخص مشخص به‌عنوان مفعول مستقیم، a شخصی لازم است.' },
    ],
    practice: [
      { question: 'بگو: «از بازار برمی‌گردم».', answer: 'Vuelvo del mercado.', translation: 'از بازار برمی‌گردم.', explanation: 'de + el mercado به del mercado تبدیل می‌شود.' },
      { question: 'بگو: «دکتر را می‌شناسم».', answer: 'Conozco al médico.', translation: 'دکتر را می‌شناسم.', explanation: 'مفعول مستقیم شخص مشخص با a می‌آید؛ a + el به al تبدیل می‌شود.' },
    ],
  },
  {
    id: 'gr-a1-coordination',
    level: 'A1',
    titleFa: 'حروف ربط ساده: و، یا، اما',
    titleEs: 'Conjunciones coordinantes básicas',
    summaryFa: 'وصل‌کردن واژه‌ها و جمله‌های ساده با y/e، o/u، pero و ni.',
    explanationFa: 'حروف ربط هم‌پایه واژه‌ها یا جمله‌هایی را که نقش دستوری مشابه دارند به هم وصل می‌کنند. شکل y و o پیش از بعضی صداها برای روانی تلفظ تغییر می‌کند.',
    rules: [
      { label: 'افزودن', formulaEs: 'y: Ana y Luis · e: madre e hija', meaningFa: 'y به معنی «و» است و پیش از صدای /i/ به e تبدیل می‌شود.' },
      { label: 'انتخاب', formulaEs: 'o: té o café · u: siete u ocho', meaningFa: 'o به معنی «یا» است و پیش از صدای /o/ به u تبدیل می‌شود.' },
      { label: 'تضاد ساده', formulaEs: 'pero: Es caro, pero bonito.', meaningFa: 'برای افزودن ایدهٔ متضاد یا محدودکننده.' },
      { label: 'دو منفی', formulaEs: 'No tengo hermanos ni hermanas.', meaningFa: 'ni برای افزودن مورد منفی به کار می‌رود.' },
    ],
    examples: [
      { es: 'Estudio español e inglés.', fa: 'اسپانیایی و انگلیسی می‌خوانم.', noteFa: 'y پیش از صدای /i/ به e تبدیل شده است.' },
      { es: '¿Quieres agua o zumo?', fa: 'آب می‌خواهی یا آب‌میوه؟', noteFa: 'برای انتخاب از o استفاده شده است.' },
      { es: 'La película es larga, pero interesante.', fa: 'فیلم طولانی اما جالب است.', noteFa: 'pero تضاد میان دو ویژگی را نشان می‌دهد.' },
    ],
    quiz: [
      { questionFa: 'شکل درست حرف ربط را انتخاب کن.', promptEs: 'Necesito un bolígrafo ___ un lápiz.', options: ['y', 'e', 'o', 'pero'], correctIndex: 2, explanationFa: 'برای انتخاب بین دو چیز از o استفاده می‌شود.' },
      { questionFa: 'کدام شکل پیش از صدای /i/ می‌آید؟', promptEs: 'Padre ___ hijo.', options: ['y', 'e', 'o', 'u'], correctIndex: 1, explanationFa: 'y پیش از صدای /i/ به e تبدیل می‌شود: padre e hijo.' },
    ],
    sections: [
      { title: '۱) y و e', body: 'y واژه‌ها و بندها را اضافه می‌کند: pan y queso. پیش از واژه‌ای که با صدای /i/ آغاز می‌شود، معمولاً e می‌آید: madre e hija، español e inglés. اگر i بخشی از صدای /y/ یا یک دیفتونگ باشد، ممکن است y حفظ شود؛ معیار صداست، نه فقط حرف نوشتاری.' },
      { title: '۲) o و u', body: 'o برای انتخاب است: café o té. پیش از واژه‌ای که با صدای /o/ آغاز می‌شود، به u تغییر می‌کند: siete u ocho. این تغییر برای روانی تلفظ است.' },
      { title: '۳) pero و ni', body: 'pero تضاد یا محدودیت ساده می‌سازد: Quiero ir, pero no puedo. ni چند مورد منفی را وصل می‌کند: No tengo tiempo ni dinero. اگر یک جمله با no منفی شده، آوردن ni پیش از مورد دوم طبیعی است.' },
    ],
    commonMistakes: [
      { wrong: 'español y inglés', correct: 'español e inglés', why: 'y پیش از صدای /i/ به e تبدیل می‌شود.' },
    ],
    practice: [
      { question: 'بگو: «قهوه یا چای؟»', answer: '¿Café o té?', translation: 'قهوه یا چای؟', explanation: 'برای انتخاب از o استفاده می‌شود.' },
      { question: 'بگو: «وقت و پول ندارم».', answer: 'No tengo tiempo ni dinero.', translation: 'وقت و پول ندارم.', explanation: 'ni مورد دوم را به جملهٔ منفی وصل می‌کند.' },
    ],
  },
  {
    id: 'gr-a2-imperfecto',
    level: 'A2',
    titleFa: 'گذشتهٔ توصیفی و عادتی (Imperfecto)',
    titleEs: 'Pretérito imperfecto',
    summaryFa: 'ساخت و کاربرد پایهٔ گذشتهٔ استمراری برای عادت، توصیف، سن، ساعت و پس‌زمینهٔ گذشته.',
    explanationFa: 'Imperfecto گذشته‌ای را نشان می‌دهد که از درون به‌عنوان عادت، وضعیت، توصیف یا روندِ در جریان به آن نگاه می‌کنیم؛ تمرکز بر نقطهٔ شروع و پایان نیست. این درس ساخت و کاربرد پایه را معرفی می‌کند؛ مقایسهٔ دقیق آن با Indefinido در درس B1 جداگانه انجام می‌شود.',
    rules: [
      { label: 'فعل‌های -ar', formulaEs: 'hablaba · hablabas · hablaba · hablábamos · hablabais · hablaban', meaningFa: 'ریشهٔ مصدر + پسوندهای -aba.' },
      { label: 'فعل‌های -er و -ir', formulaEs: 'comía · comías · comía · comíamos · comíais · comían', meaningFa: 'ریشهٔ مصدر + پسوندهای -ía.' },
      { label: 'سه فعل بی‌قاعده', formulaEs: 'ser: era · ir: iba · ver: veía', meaningFa: 'در Imperfecto فقط ser، ir و ver بی‌قاعده‌اند.' },
      { label: 'کاربردهای پایه', formulaEs: 'De pequeña dibujaba mucho. · Eran las ocho.', meaningFa: 'عادت گذشته و ساعت/توصیف در گذشته.' },
    ],
    examples: [
      { es: 'Cuando era pequeña, dibujaba todos los días.', fa: 'وقتی کوچک بودم، هر روز نقاشی می‌کشیدم.', noteFa: 'عادت تکراری در گذشته.' },
      { es: 'La casa era grande y tenía un jardín.', fa: 'خانه بزرگ بود و باغی داشت.', noteFa: 'توصیف و وضعیت در گذشته.' },
      { es: 'A las nueve todavía dormíamos.', fa: 'ساعت نه هنوز خواب بودیم.', noteFa: 'وضعیت در جریان در زمان گذشته.' },
    ],
    quiz: [
      { questionFa: 'شکل درست Imperfecto از vivir برای yo چیست؟', promptEs: 'Antes yo ___ en Teherán.', options: ['vivía', 'viví', 'vivo', 'viviré'], correctIndex: 0, explanationFa: 'vivir در imperfecto برای yo به شکل vivía می‌آید.' },
      { questionFa: 'فعل بی‌قاعدهٔ ir در imperfecto برای nosotros کدام است؟', promptEs: 'Nosotros ___ al parque cada domingo.', options: ['íbamos', 'vamos', 'fuimos', 'iremos'], correctIndex: 0, explanationFa: 'ir در imperfecto: iba, ibas, iba, íbamos, ibais, iban.' },
    ],
    sections: [
      { title: '۱) ساخت فعل‌های -ar', body: 'پسوندها عبارت‌اند از -aba، -abas، -aba، -ábamos، -abais، -aban: hablar → hablaba، hablabas، hablaba، hablábamos، hablabais، hablaban. به آکسان -ábamos دقت کن.' },
      { title: '۲) ساخت فعل‌های -er/-ir', body: 'پسوندها عبارت‌اند از -ía، -ías، -ía، -íamos، -íais، -ían: comer → comía؛ vivir → vivía. همهٔ صیغه‌ها آکسان روی í دارند.' },
      { title: '۳) سه بی‌قاعده', body: 'ser: era، eras، era، éramos، erais، eran؛ ir: iba، ibas، iba، íbamos، ibais، iban؛ ver: veía، veías، veía، veíamos، veíais، veían. سایر افعال از الگوی باقاعده استفاده می‌کنند.' },
      { title: '۴) چه وقت از Imperfecto استفاده می‌کنیم؟', body: 'برای عادت‌های گذشته (Antes iba al colegio andando)، توصیف اشخاص و مکان‌ها (La ciudad era tranquila)، سن و ساعت (Tenía diez años؛ Eran las cinco) و کاری که در پس‌زمینه در جریان بود (Leía cuando llamaste). در B1 یاد می‌گیری چگونه آن را با Indefinido مقایسه کنی.' },
    ],
    commonMistakes: [
      { wrong: 'Cuando era niña, jugué todos los días.', correct: 'Cuando era niña, jugaba todos los días.', why: 'برای عادت تکراری و پس‌زمینه در گذشته، imperfecto طبیعی است.' },
    ],
    practice: [
      { question: 'بگو: «قبلاً هر تابستان به دریا می‌رفتیم».', answer: 'Antes íbamos al mar todos los veranos.', translation: 'قبلاً هر تابستان به دریا می‌رفتیم.', explanation: 'عادت تکراری در گذشته با imperfecto بیان می‌شود.' },
      { question: 'بگو: «هوا سرد بود و باران می‌بارید».', answer: 'Hacía frío y llovía.', translation: 'هوا سرد بود و باران می‌بارید.', explanation: 'توصیف هوا و شرایط پس‌زمینه در گذشته با imperfecto می‌آید.' },
    ],
  },
  {
    id: 'gr-a2-ir-a-infinitive',
    level: 'A2',
    titleFa: 'آیندهٔ نزدیک با ir a + مصدر',
    titleEs: 'Ir a + infinitivo',
    summaryFa: 'بیان برنامه، قصد و پیش‌بینی نزدیک با صرف ir در زمان حال و مصدر فعل اصلی.',
    explanationFa: 'برای گفتن اینکه قصد انجام کاری را داریم یا اتفاقی به‌زودی رخ می‌دهد، از شکل صرف‌شدهٔ ir + a + مصدر استفاده می‌کنیم. مصدر اصلی تغییر نمی‌کند.',
    rules: [
      { label: 'ساختار', formulaEs: 'ir (presente) + a + infinitivo', meaningFa: 'فعل ir برای فاعل صرف می‌شود؛ فعل اصلی به شکل مصدر باقی می‌ماند.' },
      { label: 'صرف ir', formulaEs: 'voy · vas · va · vamos · vais · van', meaningFa: 'صرف فعل بی‌قاعدهٔ ir در زمان حال.' },
      { label: 'قصد یا برنامه', formulaEs: 'Mañana voy a estudiar.', meaningFa: 'قصد انجام کار در آینده.' },
      { label: 'پیش‌بینی نزدیک', formulaEs: '¡Va a llover!', meaningFa: 'پیش‌بینی بر اساس نشانهٔ حاضر.' },
    ],
    examples: [
      { es: 'Este fin de semana vamos a visitar Toledo.', fa: 'این آخر هفته قصد داریم از تولدو دیدن کنیم.', noteFa: 'برنامهٔ آینده با vamos a + مصدر.' },
      { es: '¿Qué vas a hacer después de clase?', fa: 'بعد از کلاس چه کار خواهی کرد؟', noteFa: 'فعل ir برای tú صرف شده و hacer به شکل مصدر مانده است.' },
      { es: 'Mira esas nubes: va a llover.', fa: 'به آن ابرها نگاه کن: قرار است باران ببارد.', noteFa: 'پیش‌بینی نزدیک بر پایهٔ نشانه‌های قابل مشاهده.' },
    ],
    quiz: [
      { questionFa: 'جمله را با صرف درست ir کامل کن.', promptEs: 'Yo ___ a comprar pan.', options: ['voy', 'va', 'vamos', 'van'], correctIndex: 0, explanationFa: 'ir برای yo به شکل voy صرف می‌شود: voy a comprar.' },
      { questionFa: 'مصدر درست را انتخاب کن.', promptEs: 'Ellos van a ___ una película.', options: ['ven', 'ver', 'viendo', 'vieron'], correctIndex: 1, explanationFa: 'پس از ir a، مصدر می‌آید: van a ver.' },
    ],
    sections: [
      { title: '۱) الگوی ساخت', body: 'ir را صرف کن، سپس a و مصدر بیاور: voy a hablar، vas a comer، va a vivir، vamos a salir، vais a estudiar، van a venir. فعل دوم مصدر می‌ماند و با فاعل صرف نمی‌شود.' },
      { title: '۲) کاربردها', body: 'برای برنامه یا قصد: Voy a buscar trabajo. برای پیش‌بینی بر پایهٔ نشانهٔ حاضر: Mira el cielo, va a nevar. در فارسی گاهی به «قرار است» و گاهی به آیندهٔ نزدیک ترجمه می‌شود.' },
      { title: '۳) فرق با فعل حرکت', body: 'Voy a Madrid یعنی «به مادرید می‌روم»؛ a Madrid مقصد است و پس از ir اسم می‌آید. Voy a estudiar یعنی «قصد دارم درس بخوانم»؛ پس از a مصدر آمده و ساختار آیندهٔ نزدیک ساخته شده است.' },
    ],
    commonMistakes: [
      { wrong: 'Voy a estudio.', correct: 'Voy a estudiar.', why: 'پس از ir a در ساختار آینده، مصدر لازم است؛ نه فعل صرف‌شده.' },
    ],
    practice: [
      { question: 'بگو: «امشب قرار است فیلم ببینم».', answer: 'Esta noche voy a ver una película.', translation: 'امشب قرار است فیلم ببینم.', explanation: 'voy a + مصدر ver برای قصد در آینده.' },
      { question: 'بگو: «آن‌ها قرار است خانه‌شان را عوض کنند».', answer: 'Van a cambiar de casa.', translation: 'آن‌ها قرار است خانه‌شان را عوض کنند.', explanation: 'ir برای ellos به شکل van می‌آید.' },
    ],
  },
  {
    id: 'gr-a2-comparatives',
    level: 'A2',
    titleFa: 'مقایسهٔ برتری، برابری و کم‌تری',
    titleEs: 'Comparativos básicos',
    summaryFa: 'مقایسهٔ صفت، قید، اسم و مقدار با más، menos، tan و tanto؛ همراه با mejor و peor.',
    explanationFa: 'برای مقایسه باید تشخیص بدهی بعد از ساختار صفت/قید می‌آید یا اسم. tan با صفت و قید، tanto با اسم و فعل، و más/menos در ساختارهای برتری و کم‌تری به کار می‌روند.',
    rules: [
      { label: 'برتری و کم‌تری صفت', formulaEs: 'más/menos + adjetivo + que', meaningFa: 'بزرگ‌تر/کمتر جالب‌تر از؛ برای مقایسهٔ ویژگی.' },
      { label: 'برابری صفت یا قید', formulaEs: 'tan + adjetivo/adverbio + como', meaningFa: 'به همان اندازه ... مثل.' },
      { label: 'مقدار اسم', formulaEs: 'más/menos/tanto/a/os/as + sustantivo + que/como', meaningFa: 'مقایسهٔ تعداد یا مقدار؛ tanto با اسم از نظر جنس و شمار هماهنگ می‌شود.' },
      { label: 'صفت‌های مقایسه‌ای ویژه', formulaEs: 'bueno → mejor · malo → peor · grande → mayor · pequeño → menor', meaningFa: 'شکل‌های رایج و بی‌قاعدهٔ مقایسه‌ای.' },
    ],
    examples: [
      { es: 'Madrid es más grande que Toledo.', fa: 'مادرید از تولدو بزرگ‌تر است.', noteFa: 'más + صفت + que.' },
      { es: 'Esta habitación es tan luminosa como la otra.', fa: 'این اتاق به‌اندازهٔ اتاق دیگر پرنور است.', noteFa: 'tan پیش از صفت و como پس از آن می‌آید.' },
      { es: 'Tengo tantos libros como mi hermana, pero menos tiempo.', fa: 'به‌اندازهٔ خواهرم کتاب دارم، اما وقت کم‌تری دارم.', noteFa: 'tantos با libros مذکر جمع هماهنگ است.' },
    ],
    quiz: [
      { questionFa: 'ساختار برابری صفت را کامل کن.', promptEs: 'Este ejercicio es ___ difícil como el anterior.', options: ['tanto', 'tan', 'más', 'tanta'], correctIndex: 1, explanationFa: 'قبل از صفت از tan + adjetivo + como استفاده می‌کنیم.' },
      { questionFa: 'شکل مقایسه‌ای درست bueno کدام است؟', promptEs: 'Este restaurante es ___ que el otro.', options: ['más bueno', 'mejor', 'tan bueno', 'bueno más'], correctIndex: 1, explanationFa: 'برای مقایسهٔ کیفیت معمولاً mejor به کار می‌رود.' },
      { questionFa: 'اسم مؤنث جمع را با tanto هماهنگ کن.', promptEs: 'Hay ___ personas como ayer.', options: ['tanto', 'tanta', 'tantas', 'tan'], correctIndex: 2, explanationFa: 'personas مؤنث جمع است؛ پس tantas می‌آید.' },
    ],
    sections: [
      { title: '۱) más و menos', body: 'برای برتری و کم‌تری: más alto que، menos caro que. برای مقدار اسم: más libros que، menos agua que. با مقدار فعل نیز می‌توان گفت: Trabajo más que antes.' },
      { title: '۲) tan در برابر tanto', body: 'tan پیش از صفت یا قید می‌آید: tan rápido como tú. tanto/a/os/as پیش از اسم می‌آید و با آن هماهنگ می‌شود: tanta paciencia como Ana، tantos días como tú. با فعل، tanto بدون تغییر می‌آید: No estudio tanto como antes.' },
      { title: '۳) شکل‌های ویژه', body: 'mejor و peor برای کیفیت، mayor و menor برای سن/اندازه/رتبه یا اهمیت. برای مقایسهٔ سن طبیعی است: Mi hermana es mayor que yo. برای اندازهٔ فیزیکی در بسیاری از بافت‌ها más grande رایج‌تر است.' },
      { title: '۴) برترین درجه', body: 'ساخت پایه: el/la/los/las más + صفت + de: Es la ciudad más bonita de la región. شکل مطلق با muy نیز ممکن است: muy interesante. در برخی صفت‌ها -ísimo/a/os/as می‌آید: facilísimo, buenísimo.' },
    ],
    commonMistakes: [
      { wrong: 'Tengo tan libros como tú.', correct: 'Tengo tantos libros como tú.', why: 'پیش از اسم از tanto/a/os/as استفاده می‌شود و باید با اسم هماهنگ شود.' },
      { wrong: 'Mi hermana es más mayor que yo.', correct: 'Mi hermana es mayor que yo.', why: 'برای mayor در مقایسهٔ معمولی más اضافه نمی‌کنیم.' },
    ],
    practice: [
      { question: 'بگو: «این کتاب از آن یکی جالب‌تر است».', answer: 'Este libro es más interesante que aquel.', translation: 'این کتاب از آن یکی جالب‌تر است.', explanation: 'más + صفت + que.' },
      { question: 'بگو: «به‌اندازهٔ تو وقت ندارم».', answer: 'No tengo tanto tiempo como tú.', translation: 'به‌اندازهٔ تو وقت ندارم.', explanation: 'tanto پیش از اسم مذکر مفرد tiempo می‌آید.' },
    ],
  },
  {
    id: 'gr-a2-quantifiers-adverbs',
    level: 'A2',
    titleFa: 'کمیت‌نماها و قیدهای بسامد و شیوه',
    titleEs: 'Cuantificadores y adverbios',
    summaryFa: 'کاربرد mucho، poco، bastante، demasiado، algo، nada و قیدهای بسامد و ساخت -mente.',
    explanationFa: 'کمیت‌نماها مقدار اسم یا شدت فعل و صفت را مشخص می‌کنند. بعضی با اسم هماهنگ می‌شوند؛ todo نیز با اسم هماهنگ است. nada و nadie در جمله‌های منفی به کار می‌روند و با no می‌توانند ساختار منفی دوگانه بسازند. قیدهایی مانند muy و bastante پیش از صفت یا قید می‌آیند.',
    rules: [
      { label: 'کمیت‌نما با اسم', formulaEs: 'muchos libros · mucha agua · pocas horas', meaningFa: 'mucho، poco، bastante و demasiado در نقش تعیین‌کننده با اسم هماهنگ می‌شوند.' },
      { label: 'کمیت‌نمای کلی', formulaEs: 'todo el día · todas las semanas · todos mis amigos', meaningFa: 'todo/a/os/as با اسم و تعیین‌کنندهٔ آن هماهنگ می‌شود.' },
      { label: 'نامعین مثبت', formulaEs: 'alguien · algo · algo de agua', meaningFa: 'alguien برای شخص و algo برای چیز یا مقدار نامشخص.' },
      { label: 'کمیت‌نمای منفی', formulaEs: 'No conozco a nadie. · No tengo nada.', meaningFa: 'nadie برای اشخاص و nada برای اشیا/مقدار؛ در جایگاه پس از فعل، no نیز می‌آید.' },
      { label: 'قید شدت', formulaEs: 'muy interesante · bastante lejos · demasiado rápido', meaningFa: 'muy و قیدهای شدت شکل جنس و شمار نمی‌گیرند.' },
      { label: 'قیدهای بسامد', formulaEs: 'siempre · normalmente · a menudo · a veces · casi nunca · nunca', meaningFa: 'برای بیان اینکه کاری هر چند وقت انجام می‌شود.' },
      { label: 'قیدهای -mente', formulaEs: 'rápido → rápidamente · fácil → fácilmente', meaningFa: 'بسیاری از صفت‌ها با -mente به قید شیوه تبدیل می‌شوند.' },
    ],
    examples: [
      { es: 'Bebo mucha agua, pero tomo poco café.', fa: 'آب زیادی می‌نوشم، اما قهوهٔ کمی می‌خورم.', noteFa: 'mucho با agua مؤنث و poco با café مذکر هماهنگ شده است.' },
      { es: 'Normalmente trabajo por la mañana y descanso por la tarde.', fa: 'معمولاً صبح کار می‌کنم و بعدازظهر استراحت می‌کنم.', noteFa: 'normalmente قید بسامد است.' },
      { es: 'La profesora explica claramente y habla muy despacio.', fa: 'معلم واضح توضیح می‌دهد و خیلی آهسته صحبت می‌کند.', noteFa: 'claramente قید شیوه و muy قید شدت برای despacio است.' },
      { es: 'Trabajo todo el día, pero no conozco a nadie en la oficina.', fa: 'تمام روز کار می‌کنم، اما در اداره کسی را نمی‌شناسم.', noteFa: 'todo با el día هماهنگ است؛ nadie بعد از فعل با no می‌آید.' },
      { es: '¿Quieres algo de agua o prefieres un café?', fa: 'کمی آب می‌خواهی یا قهوه ترجیح می‌دهی؟', noteFa: 'algo de پیش از اسم غیرقابل‌شمارش برای بیان مقدار نامشخص می‌آید.' },
    ],
    quiz: [
      { questionFa: 'کمیت‌نمای درست را انتخاب کن.', promptEs: 'Tengo ___ amigas en Valencia.', options: ['mucho', 'muchas', 'muy', 'mucha'], correctIndex: 1, explanationFa: 'amigas مؤنث جمع است؛ muchas می‌آید.' },
      { questionFa: 'قید شدت درست کدام است؟', promptEs: 'La película es ___ interesante.', options: ['mucha', 'muy', 'muchas', 'mucho'], correctIndex: 1, explanationFa: 'muy پیش از صفت می‌آید و تغییر جنس و شمار ندارد.' },
      { questionFa: 'قید درست از fácil کدام است؟', promptEs: 'Lo explicó ___.', options: ['fácil', 'facilidad', 'fácilmente', 'fáciles'], correctIndex: 2, explanationFa: 'برای ساخت قید شیوه از شکل مؤنث صفت + mente استفاده می‌شود: fácil → fácilmente (با حفظ تکیهٔ نوشتاری).' },
      { questionFa: 'جمله را با کمیت‌نمای کلی کامل کن.', promptEs: 'Estudio español ___ los días.', options: ['todo', 'toda', 'todos', 'todas'], correctIndex: 2, explanationFa: 'días مذکر جمع است؛ ساختار درست todos los días است.' },
      { questionFa: 'برای پرسیدن دربارهٔ مقدار نامشخص آب کدام درست است؟', promptEs: '¿Quieres ___ de agua?', options: ['algo', 'alguien', 'ninguno', 'nunca'], correctIndex: 0, explanationFa: 'algo de + اسم برای مقدار نامشخص به کار می‌رود.' },
      { questionFa: 'برای «کسی را نمی‌شناسم» کدام درست است؟', promptEs: 'No conozco a ___.', options: ['nada', 'nadie', 'ningún', 'nunca'], correctIndex: 1, explanationFa: 'برای اشخاص از nadie و برای اشیا از nada استفاده می‌شود.' },
    ],
    sections: [
      { title: '۱) مقدار اسم', body: 'mucho/a/os/as، poco/a/os/as، bastante(s)، demasiado/a/os/as و algún/alguna/algunos/algunas پیش از اسم می‌آیند و با آن هماهنگ می‌شوند: muchos amigos، poca leche، bastantes libros، demasiadas preguntas.' },
      { title: '۲) قید شدت', body: 'muy، bastante، demasiado، tan پیش از صفت یا قید می‌آیند و تغییر جنس/شمار ندارند: muy caro، bastante lejos، demasiado tarde. mucho بعد از فعل یا برای مقایسهٔ مقدار می‌آید: Trabajo mucho؛ No estudio tanto.' },
      { title: '۳) بسامد', body: 'siempre، casi siempre، normalmente، a menudo، a veces، casi nunca و nunca میزان تکرار را نشان می‌دهند. معمولاً پیش از فعل صرف‌شده می‌آیند: A veces voy al cine. Nunca fumo. اگر nunca پس از فعل بیاید، no نیز می‌آید: No voy nunca.' },
      { title: '۴) قیدهای -mente', body: 'بسیاری از صفت‌ها با افزودن -mente به شکل مؤنث به قید تبدیل می‌شوند: lento → lentamente، clara → claramente. اگر صفت از ابتدا به -e یا همخوان ختم شود، همان شکل + mente می‌آید: fácil → fácilmente. آکسان صفت در قید حفظ می‌شود.' },
    ],
    commonMistakes: [
      { wrong: 'Estoy muy hambre.', correct: 'Tengo mucha hambre.', why: 'hambre اسم مؤنث است و در بیان گرسنگی از tener hambre استفاده می‌شود.' },
    ],
    practice: [
      { question: 'بگو: «تقریباً هرگز تلویزیون نمی‌بینم».', answer: 'Casi nunca veo la televisión.', translation: 'تقریباً هرگز تلویزیون نمی‌بینم.', explanation: 'casi nunca قید بسامد است و پیش از فعل آمده است.' },
      { question: 'قید شیوه از lento را بساز.', answer: 'lentamente', translation: 'به‌آرامی', explanation: 'صفت مؤنث lenta + mente: lentamente.' },
    ],
  },
  {
    id: 'gr-b1-temporal-subjunctive',
    level: 'B1',
    titleFa: 'جمله‌های زمانی و Subjuntivo برای آینده',
    titleEs: 'Oraciones temporales y subjuntivo',
    summaryFa: 'انتخاب Indicativo یا Subjuntivo پس از cuando، en cuanto، hasta que، antes de que و después de que.',
    explanationFa: 'در بندهای زمانی، اگر دربارهٔ رویداد انجام‌شده یا عادت/واقعیت حرف می‌زنیم، معمولاً indicativo می‌آید. اگر رویداد هنوز در آینده رخ نداده باشد، پس از بسیاری از رابط‌های زمانی presente de subjuntivo به کار می‌رود؛ زمان آینده را در این بندها با futuro صرف نکن.',
    rules: [
      { label: 'رویداد آینده', formulaEs: 'cuando / en cuanto + presente de subjuntivo', meaningFa: 'وقتی اتفاق در آینده هنوز رخ نداده است.' },
      { label: 'پیش از وقوع', formulaEs: 'antes de que + subjuntivo', meaningFa: 'قبل از اینکه؛ با فعل صرف‌شده معمولاً subjuntivo.' },
      { label: 'عادت یا واقعیت گذشته', formulaEs: 'Cuando llego, te llamo. · Cuando llegué, te llamé.', meaningFa: 'برای اتفاق عادت‌شده یا انجام‌شده، indicativo می‌آید.' },
      { label: 'پرهیز از آینده در بند زمانی', formulaEs: 'Cuando llegues, te llamaré. (نه: cuando llegarás)', meaningFa: 'فعل اصلی می‌تواند آینده باشد، اما بند زمانی futuro نمی‌گیرد.' },
    ],
    examples: [
      { es: 'Cuando termine el trabajo, te llamaré.', fa: 'وقتی کار را تمام کنم، به تو زنگ می‌زنم.', noteFa: 'اتمام کار در آینده هنوز رخ نداده؛ termine در subjuntivo است.' },
      { es: 'Siempre me ducho antes de que llegue mi familia.', fa: 'همیشه پیش از رسیدن خانواده‌ام دوش می‌گیرم.', noteFa: 'رویداد رسیدن هنوز در هر بار آینده است؛ llegue می‌آید.' },
      { es: 'Cuando vivía en Madrid, iba al museo los domingos.', fa: 'وقتی در مادرید زندگی می‌کردم، یکشنبه‌ها به موزه می‌رفتم.', noteFa: 'عادت گذشته با indicativo در بند زمانی.' },
    ],
    quiz: [
      { questionFa: 'رویداد آینده را با وجه درست کامل کن.', promptEs: 'Te escribiré en cuanto ___ a casa.', options: ['llego', 'llegue', 'llegaré', 'llegaba'], correctIndex: 1, explanationFa: 'پس از en cuanto برای رویداد آینده از presente de subjuntivo استفاده می‌شود.' },
      { questionFa: 'ساختار درست را انتخاب کن.', promptEs: 'Avísame antes de que ___ la reunión.', options: ['empieza', 'empiece', 'empezará', 'empezó'], correctIndex: 1, explanationFa: 'antes de que بند وابستهٔ نیازمند subjuntivo می‌سازد.' },
    ],
    sections: [
      { title: '۱) وقتی رویداد آینده است', body: 'پس از cuando، en cuanto، apenas، tan pronto como، hasta que و موارد مشابه، si el evento es futuro y todavía no ha sucedido، presente de subjuntivo: Cuando llegues, avísame؛ Me quedaré hasta que termines. از futuro simple در بند زمانی استفاده نکن.' },
      { title: '۲) وقتی رویداد واقعیت یا گذشته است', body: 'برای عادت یا واقعیت عمومی، indicativo می‌آید: Cuando llego a casa, descanso. برای رویداد کامل‌شده در گذشته نیز indicativo: Cuando llegué, todos dormían.' },
      { title: '۳) antes de que و después de que', body: 'antes de que معمولاً subjuntivo می‌گیرد: Sal antes de que llueva. después de que می‌تواند بسته به زمان و معنا با indicativo یا subjuntivo بیاید؛ در اشاره به آینده، subjuntivo رایج است: Lo haré después de que vuelvas.' },
      { title: '۴) فرق antes de + مصدر', body: 'اگر فاعل دو بخش یکسان باشد، antes de + infinitivo طبیعی است: Me ducho antes de salir. اگر فاعل متفاوت باشد، antes de que + subjuntivo: Me ducho antes de que llegues.' },
    ],
    commonMistakes: [
      { wrong: 'Cuando llegarás, te llamaré.', correct: 'Cuando llegues, te llamaré.', why: 'در بند زمانی با معنی آینده، presente de subjuntivo به کار می‌رود.' },
    ],
    practice: [
      { question: 'بگو: «وقتی برگردی، شام را آماده می‌کنم».', answer: 'Cuando vuelvas, prepararé la cena.', translation: 'وقتی برگردی، شام را آماده می‌کنم.', explanation: 'رویداد بازگشت در آینده است؛ vuelvas در subjuntivo.' },
      { question: 'بگو: «قبل از بیرون رفتن قهوه می‌نوشم».', answer: 'Tomo un café antes de salir.', translation: 'قبل از بیرون رفتن قهوه می‌نوشم.', explanation: 'فاعل دو عمل یکسان است؛ قبل از مصدر از antes de + infinitivo استفاده می‌شود.' },
    ],
  },
  {
    id: 'gr-b1-obligation-permission',
    level: 'B1',
    titleFa: 'الزام، توصیه، اجازه و ممنوعیت',
    titleEs: 'Obligación, permiso y prohibición',
    summaryFa: 'ساختارهای tener que، deber، hay que، poder، se puede و estar prohibido.',
    explanationFa: 'برای بیان الزام شخصی، ضرورت عمومی، توصیه، اجازه یا ممنوعیت از ساختارهای متفاوت استفاده می‌کنیم. تفاوت deber و deber de در آموزش سنتی رایج است، اما در کاربرد واقعی معیار امروز این تمایز همیشه مطلق و بدون هم‌پوشانی نیست.',
    rules: [
      { label: 'الزام شخصی', formulaEs: 'tener que + infinitivo', meaningFa: 'باید؛ الزام یا ضرورت برای شخص مشخص.' },
      { label: 'الزام/توصیه', formulaEs: 'deber + infinitivo', meaningFa: 'باید؛ برای الزام، توصیه یا وظیفه.' },
      { label: 'ضرورت عمومی', formulaEs: 'hay que + infinitivo', meaningFa: 'لازم است؛ بدون ذکر فاعل مشخص.' },
      { label: 'اجازه و امکان', formulaEs: 'poder + infinitivo · se puede + infinitivo', meaningFa: 'توانستن یا مجاز بودن؛ با se می‌تواند قانون/اجازهٔ عمومی را بیان کند.' },
      { label: 'ممنوعیت', formulaEs: 'no se permite + infinitivo · está prohibido + infinitivo', meaningFa: 'اجازه داده نمی‌شود / ممنوع است.' },
    ],
    examples: [
      { es: 'Tengo que entregar el proyecto mañana.', fa: 'باید فردا پروژه را تحویل بدهم.', noteFa: 'الزام شخصی با tener que.' },
      { es: 'Para entrar, hay que enseñar el documento.', fa: 'برای ورود باید مدرک را نشان داد.', noteFa: 'قاعدهٔ عمومی و بدون فاعل مشخص با hay que.' },
      { es: 'Aquí no se puede aparcar.', fa: 'اینجا نمی‌توان/اجازه نیست پارک کرد.', noteFa: 'ممنوعیت یا نبود اجازه به شکل غیرشخصی.' },
    ],
    quiz: [
      { questionFa: 'برای ضرورت عمومی کدام ساختار مناسب است؟', promptEs: 'En esta biblioteca ___ hablar en voz baja.', options: ['hay que', 'tengo que', 'puedo que', 'está que'], correctIndex: 0, explanationFa: 'hay que + مصدر ضرورت عمومی را بیان می‌کند.' },
      { questionFa: 'جمله را با ساختار ممنوعیت کامل کن.', promptEs: 'En este edificio no se ___ fumar.', options: ['permite', 'debe', 'tiene', 'puede que'], correctIndex: 0, explanationFa: 'no se permite + مصدر به معنی «اجازه داده نمی‌شود» است.' },
      { questionFa: 'الزام شخصی را کامل کن.', promptEs: 'Mañana yo ___ levantarme temprano.', options: ['tengo que', 'hay que', 'se puede', 'está prohibido'], correctIndex: 0, explanationFa: 'برای الزام فاعل مشخص yo از tengo que + مصدر استفاده می‌کنیم.' },
    ],
    sections: [
      { title: '۱) تفاوت ساختارها', body: 'tener que + infinitivo الزام شخص مشخص است: Tengo que estudiar. hay que + infinitivo ضرورت عمومی است: Hay que estudiar. deber + infinitivo الزام یا توصیه را بیان می‌کند: Debes descansar. در کاربردهای واقعی deber گاهی برای حدس هم استفاده می‌شود؛ معنا را از بافت بفهم.' },
      { title: '۲) اجازه و ممنوعیت', body: 'poder + infinitivo توانایی یا اجازه را می‌رساند: ¿Puedo entrar?؛ No puedes fumar aquí. se puede + مصدر بیشتر قانون یا امکان عمومی را بیان می‌کند: Se puede pagar con tarjeta. ممنوعیت: No se permite fumar؛ Está prohibido aparcar.' },
      { title: '۳) deber و deber de', body: 'در آموزش سنتی، deber + مصدر برای الزام و deber de + مصدر برای احتمال معرفی می‌شود: Debes estudiar؛ Debe de estar en casa. اما در اسپانیایی معاصر این مرزبندی همیشه مطلق نیست و deber بدون de نیز می‌تواند حدس را بیان کند. برای نوشتار دقیق و بدون ابهام، ساختار را با توجه به معنا انتخاب کن.' },
      { title: '۴) فرق با tener que', body: 'tener que معمولاً الزام یا ضرورت قوی و مشخص را می‌رساند: Tengo que ir al médico. debería برای توصیهٔ ملایم‌تر مناسب است: Deberías dormir más. No hace falta que و no es necesario que راه‌های دیگری برای بیان عدم ضرورت‌اند؛ آن‌ها با subjuntivo می‌آیند.' },
    ],
    commonMistakes: [
      { wrong: 'Hay que estudias.', correct: 'Hay que estudiar.', why: 'پس از hay que مصدر می‌آید، نه فعل صرف‌شده.' },
    ],
    practice: [
      { question: 'بگو: «اینجا اجازهٔ عکس‌گرفتن نیست».', answer: 'Aquí no se permite hacer fotos.', translation: 'اینجا اجازهٔ عکس‌گرفتن نیست.', explanation: 'no se permite + infinitivo ممنوعیت یا نبود اجازه را نشان می‌دهد.' },
      { question: 'بگو: «باید بیشتر استراحت کنی».', answer: 'Deberías descansar más.', translation: 'باید/بهتر است بیشتر استراحت کنی.', explanation: 'deberías توصیهٔ ملایم و مؤدبانه است.' },
    ],
  },
  {
    id: 'gr-b2-relative-pronouns',
    level: 'B2',
    titleFa: 'ضمیرهای موصولی پیشرفته: cuyo، el cual و lo que',
    titleEs: 'Relativos avanzados: cuyo, el cual y lo que',
    summaryFa: 'استفاده از ضمیرهای موصولی برای مالکیت، مرجع‌های جمله و ارجاع به یک ایدهٔ کامل.',
    explanationFa: 'در سطح پیشرفته، فقط que و quien کافی نیستند. cuyo مالکیت را بیان می‌کند و با اسم پس از خود از نظر جنس و شمار هماهنگ می‌شود؛ el cual و صورت‌های آن در بافت‌های رسمی و پس از حرف اضافه به کار می‌روند؛ lo que به یک مفهوم یا کل جمله اشاره می‌کند.',
    rules: [
      { label: 'مالکیت', formulaEs: 'cuyo/a/os/as + sustantivo', meaningFa: 'cuyo با اسمِ پس از خودش هماهنگ می‌شود، نه با صاحب آن.' },
      { label: 'صورت‌های el cual', formulaEs: 'el cual · la cual · los cuales · las cuales', meaningFa: 'در توضیح‌های رسمی، پس از حروف اضافه و برای رفع ابهام.' },
      { label: 'ارجاع به کل ایده', formulaEs: 'lo que + oración', meaningFa: 'برای اشاره به آنچه گفته شد یا یک مفهوم نامشخص.' },
      { label: 'el que و ترکیب با حرف اضافه', formulaEs: 'el que · la que · los que · las que', meaningFa: 'برای شخص یا چیز مشخص، اغلب پس از حرف اضافه.' },
    ],
    examples: [
      { es: 'Conocí a una escritora cuya novela ganó un premio.', fa: 'با نویسنده‌ای آشنا شدم که رمانش جایزه برده بود.', noteFa: 'cuyo مؤنث مفرد است چون با novela هماهنگ می‌شود.' },
      { es: 'La propuesta, sobre la cual hablamos ayer, sigue vigente.', fa: 'پیشنهادی که دیروز درباره‌اش صحبت کردیم همچنان معتبر است.', noteFa: 'la cual با اسم مؤنث مفرد propuesta هماهنگ شده است.' },
      { es: 'No entendí lo que querías decir.', fa: 'متوجه نشدم منظورت چه بود.', noteFa: 'lo que به محتوای نامشخص جملهٔ وابسته اشاره می‌کند.' },
    ],
    quiz: [
      { questionFa: 'cuyo را با اسم پس از آن هماهنگ کن.', promptEs: 'Es una artista ___ obras son famosas.', options: ['cuyo', 'cuya', 'cuyos', 'cuyas'], correctIndex: 3, explanationFa: 'obras مؤنث جمع است؛ پس cuyas می‌آید.' },
      { questionFa: 'برای اشاره به کل ایده، کدام درست است؟', promptEs: 'No recuerdo ___ me contaste.', options: ['lo que', 'el cual', 'cuyo', 'quien'], correctIndex: 0, explanationFa: 'lo que به معنی «آنچه» به کل محتوای گفته‌شده اشاره می‌کند.' },
    ],
    sections: [
      { title: '۱) cuyo مالکیت را نشان می‌دهد', body: 'cuyo/a/os/as معادل «که ...ش» است: un autor cuyo libro؛ una mujer cuya hija؛ unas personas cuyos hijos. این واژه با اسم بعد از خود هماهنگ می‌شود، نه با صاحب. پس از cuyo حرف تعریف نمی‌آید: cuyo libro، نه cuyo el libro.' },
      { title: '۲) el cual و صورت‌هایش', body: 'el cual، la cual، los cuales و las cuales معمولاً در زبان رسمی‌تر، جمله‌های توضیحی یا پس از حرف اضافه می‌آیند: el proyecto sobre el cual hablamos. شکل آن با مرجع هماهنگ است.' },
      { title: '۳) lo que', body: 'lo que به یک گزاره یا محتوای نامشخص اشاره می‌کند: No entiendo lo que dices؛ Lo que me preocupa es el precio. آن را با el que که به اسم مذکر مفرد مشخص اشاره می‌کند اشتباه نگیر.' },
      { title: '۴) مرجع و حرف اضافه', body: 'پس از حرف اضافه، برای شخص quien یا el que/la que قابل استفاده است: la persona con quien trabajo؛ el tema del que hablamos. در نثر رسمی el cual نیز به کار می‌رود.' },
    ],
    commonMistakes: [
      { wrong: 'una escritora cuyo novelas', correct: 'una escritora cuyas novelas', why: 'cuyo با اسم پس از خودش هماهنگ می‌شود؛ novelas مؤنث جمع است.' },
    ],
    practice: [
      { question: 'بگو: «موزه‌ای که درباره‌اش حرف زدیم بسته است».', answer: 'El museo del que hablamos está cerrado.', translation: 'موزه‌ای که درباره‌اش حرف زدیم بسته است.', explanation: 'حرف اضافهٔ de با el que ترکیب می‌شود: del que.' },
      { question: 'بگو: «این همان چیزی است که می‌خواستم توضیح بدهم».', answer: 'Esto es lo que quería explicar.', translation: 'این همان چیزی است که می‌خواستم توضیح بدهم.', explanation: 'lo que به محتوای کامل بند وابسته اشاره دارد.' },
    ],
  },
  {
    id: 'gr-b2-verbos-de-cambio',
    level: 'B2',
    titleFa: 'فعل‌های تغییر حالت و هویت',
    titleEs: 'Verbos de cambio',
    summaryFa: 'تفاوت ponerse، quedarse، hacerse، volverse، convertirse en و llegar a ser برای بیان دگرگونی.',
    explanationFa: 'در اسپانیایی چند فعل برای «شدن» وجود دارد و نمی‌توان همه را با یک معادل فارسی جایگزین کرد. انتخاب فعل به نوع تغییر، سرعت آن، نتیجه، ارادی یا تدریجی بودن و نوع مکمل بستگی دارد. این تفاوت‌ها را با عبارت کامل و مثال یاد بگیر، نه با یک قانون سادهٔ دائمی/موقتی.',
    rules: [
      { label: 'تغییر حالت یا احساس', formulaEs: 'ponerse + adjetivo', meaningFa: 'اغلب تغییر نسبتاً سریع در حالت جسمی یا احساسی: ponerse nervioso, rojo, enfermo.' },
      { label: 'رسیدن به یک وضعیت/نتیجه', formulaEs: 'quedarse + adjetivo / sin + sustantivo', meaningFa: 'وضعیت حاصل‌شده پس از یک تغییر: quedarse dormido, quedarse sin trabajo.' },
      { label: 'تغییر تدریجی، نقش یا جایگاه', formulaEs: 'hacerse + profesión / ideología / adjetivo', meaningFa: 'تغییر تدریجی یا انتخاب‌شده: hacerse médica, hacerse vegetariano, hacerse famoso.' },
      { label: 'تغییر ویژگی یا شخصیت', formulaEs: 'volverse + adjetivo', meaningFa: 'تغییر محسوس در ویژگی یا شخصیت، اغلب ناخواسته یا پایدارتر: volverse desconfiado.' },
      { label: 'تبدیل به چیز دیگر', formulaEs: 'convertirse en + sustantivo', meaningFa: 'تبدیل‌شدن به موجودیت یا چیز دیگر؛ en پیش از اسم می‌آید.' },
      { label: 'رسیدن به جایگاه پس از فرایند', formulaEs: 'llegar a ser + sustantivo / adjetivo', meaningFa: 'رسیدن به یک جایگاه یا نتیجه پس از تلاش/فرایند.' },
    ],
    examples: [
      { es: 'Antes de hablar en público, siempre me pongo nerviosa.', fa: 'قبل از صحبت در جمع، همیشه عصبی می‌شوم.', noteFa: 'ponerse nervioso تغییر حالت احساسی را نشان می‌دهد.' },
      { es: 'Después del viaje se quedó dormido en el sofá.', fa: 'بعد از سفر روی مبل خوابش برد و همان‌طور ماند.', noteFa: 'quedarse dormido وضعیت حاصل‌شده را برجسته می‌کند.' },
      { es: 'Con los años, mi tía se hizo una artista muy conocida.', fa: 'با گذشت سال‌ها، خاله‌ام به هنرمندی بسیار شناخته‌شده تبدیل شد.', noteFa: 'hacerse بر تغییر تدریجی جایگاه/شهرت تأکید دارد.' },
      { es: 'Tras varias decepciones, se volvió muy desconfiado.', fa: 'پس از چندین ناامیدی، بسیار بی‌اعتماد شد.', noteFa: 'volverse برای تغییر محسوس در ویژگی شخصیتی.' },
      { es: 'La pequeña empresa se convirtió en una marca internacional.', fa: 'شرکت کوچک به برندی بین‌المللی تبدیل شد.', noteFa: 'convertirse en با اسمِ نتیجه می‌آید.' },
      { es: 'Con mucho esfuerzo, llegó a ser directora del museo.', fa: 'با تلاش زیاد، مدیر موزه شد.', noteFa: 'llegar a ser رسیدن به جایگاه پس از یک مسیر را نشان می‌دهد.' },
    ],
    quiz: [
      { questionFa: 'برای تغییر سریع حالت عصبی کدام فعل طبیعی است؟', promptEs: 'Al oír la noticia, Marta se ___ muy nerviosa.', options: ['puso', 'hizo', 'convirtió', 'llegó'], correctIndex: 0, explanationFa: 'ponerse + صفت برای تغییر حالت احساسی مناسب است: se puso nerviosa.' },
      { questionFa: 'کدام ساختار به معنی «تبدیل‌شدن به یک شرکت بزرگ» است؟', promptEs: 'La tienda se convirtió ___ una empresa grande.', options: ['de', 'a', 'en', 'por'], correctIndex: 2, explanationFa: 'ساختار ثابت convertirse en + اسم است.' },
      { questionFa: 'برای رسیدن به جایگاه شغلی پس از سال‌ها تلاش کدام مناسب‌تر است؟', promptEs: 'Después de muchos años, llegó a ___ directora.', options: ['estar', 'ser', 'ponerse', 'quedarse'], correctIndex: 1, explanationFa: 'llegar a ser برای رسیدن به جایگاه یا نتیجه پس از فرایند به کار می‌رود.' },
    ],
    sections: [
      { title: '۱) یک ترجمهٔ فارسی، چند ساختار اسپانیایی', body: 'همهٔ این فعل‌ها ممکن است در فارسی «شدن» ترجمه شوند، اما تصویر معنایی آن‌ها متفاوت است. برای انتخاب درست، از خودت بپرس: تغییر ناگهانیِ احساس است؟ نتیجهٔ باقی‌مانده است؟ تغییر هویت یا شغل است؟ یا تبدیل‌شدن به چیز دیگری؟' },
      { title: '۲) ponerse در برابر quedarse', body: 'ponerse معمولاً آغاز یک حالت را برجسته می‌کند: Se puso triste؛ Se puso rojo. quedarse بیشتر نتیجه یا وضعیتی را نشان می‌دهد که پس از رویداد باقی مانده: Se quedó tranquilo؛ Se quedó sin dinero؛ Se quedó dormida. بعضی ترکیب‌ها باید به‌صورت عبارت ثابت یاد گرفته شوند.' },
      { title: '۳) hacerse در برابر volverse', body: 'hacerse اغلب با نقش، عقیده، جایگاه یا تغییری تدریجی می‌آید: Se hizo médica؛ Se hizo vegetariano؛ Se hizo famoso. volverse بیشتر تغییر ویژگی یا شخصیت را می‌رساند: Se volvió egoísta؛ Se volvió muy reservado. این تفاوت گرایش معنایی است، نه یک قانون بدون استثنا.' },
      { title: '۴) convertirse en و llegar a ser', body: 'convertirse en روی تبدیل از یک ماهیت/وضعیت به چیز دیگر تمرکز دارد: El agua se convirtió en hielo. llegar a ser رسیدن به یک جایگاه یا نتیجه را برجسته می‌کند: Llegó a ser una gran pintora. بعد از convertirse معمولاً en + اسم و بعد از llegar a مصدر ser می‌آید.' },
      { title: '۵) فعل را همراه مکملش حفظ کن', body: 'به‌جای حفظ «ponerse = شدن»، ترکیب کامل یاد بگیر: ponerse nervioso، quedarse dormido، hacerse médico، volverse desconfiado، convertirse en una artista، llegar a ser directora. جنس و شمار صفت/اسم با مرجع خود هماهنگ می‌شود.' },
    ],
    commonMistakes: [
      { wrong: 'Se convirtió una artista famosa.', correct: 'Se convirtió en una artista famosa.', why: 'convertirse برای معرفی نتیجهٔ اسمی به حرف اضافهٔ en نیاز دارد.' },
      { wrong: 'Se puso médico después de estudiar.', correct: 'Se hizo médico después de estudiar.', why: 'برای شغل یا جایگاه حرفه‌ای، hacerse médico طبیعی است؛ ponerse médico معمولاً این معنا را نمی‌دهد.' },
      { wrong: 'Se quedó nervioso al escuchar la noticia. (وقتی منظور تغییر ناگهانی احساس است)', correct: 'Se puso nervioso al escuchar la noticia.', why: 'برای شروع یک حالت احساسی معمولاً ponerse به کار می‌رود؛ quedarse بیشتر روی وضعیتِ باقی‌مانده یا نتیجه تأکید می‌کند.' },
    ],
    practice: [
      { question: 'بگو: «بعد از شنیدن خبر، خیلی خوشحال شد».', answer: 'Después de oír la noticia, se puso muy contenta.', translation: 'بعد از شنیدن خبر، خیلی خوشحال شد.', explanation: 'ponerse + صفت برای تغییر حالت احساسی؛ contenta با فاعل مؤنث هماهنگ است.' },
      { question: 'بگو: «او پس از سال‌ها تلاش به یک نویسندهٔ مشهور تبدیل شد».', answer: 'Después de años de esfuerzo, llegó a ser una escritora famosa.', translation: 'او پس از سال‌ها تلاش به یک نویسندهٔ مشهور تبدیل شد.', explanation: 'llegar a ser برای نتیجه یا جایگاه به‌دست‌آمده پس از فرایند.' },
    ],
  },
  {
    id: 'gr-b2-se-accidental',
    level: 'B2',
    titleFa: 'ساختارهای رخداد ناخواسته با se me / se te',
    titleEs: 'Se accidental y dativo de persona afectada',
    summaryFa: 'بیان اتفاقی که ناخواسته رخ داده و شخصی را تحت‌تأثیر قرار داده است؛ همراه با تطابق فعل با چیزِ اتفاق‌دیده.',
    explanationFa: 'در ساختارهایی مثل Se me rompió el vaso، گوینده لزوماً خودش را عامل عمدی معرفی نمی‌کند؛ ضمیر me شخصِ درگیر یا متأثر را نشان می‌دهد و اسمِ چیزِ اتفاق‌دیده فاعل دستوری است. به همین دلیل فعل با آن اسم مفرد یا جمع هماهنگ می‌شود.',
    rules: [
      { label: 'ساختار پایه', formulaEs: 'se + pronombre de objeto indirecto + verbo + sujeto', meaningFa: 'se + me/te/le/nos/os/les + فعل؛ فاعل دستوری معمولاً پس از فعل می‌آید.' },
      { label: 'فاعل مفرد', formulaEs: 'Se me rompió el vaso.', meaningFa: 'vaso مفرد است؛ فعل سوم‌شخص مفرد می‌آید.' },
      { label: 'فاعل جمع', formulaEs: 'Se me rompieron los vasos.', meaningFa: 'vasos جمع است؛ فعل سوم‌شخص جمع می‌آید.' },
      { label: 'تفاوت با انجام عمدی', formulaEs: 'Rompí el vaso. / Se me rompió el vaso.', meaningFa: 'اولی فاعل را عامل مستقیم معرفی می‌کند؛ دومی رخداد ناخواسته را برجسته می‌کند.' },
      { label: 'تفاوت با se مجهول', formulaEs: 'Se venden pisos. / Se me perdió el móvil.', meaningFa: 'در اولی se مجهول و فعل با pisos هماهنگ است؛ در دومی ضمیر me شخص متأثر را نشان می‌دهد.' },
    ],
    examples: [
      { es: 'Se me rompió el vaso al lavar los platos.', fa: 'وقتی ظرف‌ها را می‌شستم، لیوان از دستم شکست.', noteFa: 'el vaso فاعل دستوری مفرد است؛ me شخص متأثر را نشان می‌دهد.' },
      { es: 'Se nos olvidaron las llaves en casa.', fa: 'کلیدها را در خانه جا گذاشتیم/یادمان رفت.', noteFa: 'las llaves جمع است؛ به همین دلیل فعل olvidaron جمع آمده است.' },
      { es: 'A Laura se le cayó el móvil en el metro.', fa: 'موبایل لورا در مترو از دستش افتاد.', noteFa: 'le به شخص متأثر اشاره می‌کند؛ el móvil فاعل دستوری مفرد است.' },
      { es: 'Se me ha perdido la cartera; no sé dónde está.', fa: 'کیف پولم گم شده؛ نمی‌دانم کجاست.', noteFa: 'ساختار برای بیان رخداد ناخواسته، نه عمل عمدیِ گم‌کردن.' },
      { es: 'Se te mancharon los pantalones con pintura.', fa: 'شلوارت با رنگ لک شد.', noteFa: 'los pantalones جمع است؛ فعل mancharon نیز جمع آمده است.' },
    ],
    quiz: [
      { questionFa: 'فاعل دستوری جمع است؛ فعل را درست انتخاب کن.', promptEs: 'Se me ___ las gafas.', options: ['rompió', 'rompieron', 'rompo', 'rompía'], correctIndex: 1, explanationFa: 'las gafas فاعل دستوری جمع است؛ بنابراین rompieron می‌آید.' },
      { questionFa: 'ضمیر متأثرِ «به او» را انتخاب کن.', promptEs: 'A Pablo se ___ perdió el pasaporte.', options: ['me', 'te', 'le', 'nos'], correctIndex: 2, explanationFa: 'برای شخص سوم‌شخص مفرد از le استفاده می‌کنیم: A Pablo se le perdió...' },
      { questionFa: 'ساختار رخداد ناخواسته را انتخاب کن.', promptEs: '___ cayó el café encima.', options: ['Me se', 'Se me', 'Yo se', 'Se yo'], correctIndex: 1, explanationFa: 'ترتیب درست se + ضمیر مفعول غیرمستقیم است: Se me cayó...' },
    ],
    sections: [
      { title: '۱) چرا se me می‌گوییم؟', body: 'این ساختار معمولاً رخداد را از زاویهٔ شخصی روایت می‌کند که از اتفاق متأثر شده است. در Se me rompió el vaso، me به معنی «برای من/به من» است؛ اما فاعل دستوری جمله vaso است. بنابراین جمله الزاماً نمی‌گوید شخص عمداً لیوان را شکسته است.' },
      { title: '۲) فعل با چیزِ اتفاق‌دیده هماهنگ می‌شود', body: 'مفرد: Se me cayó el móvil؛ جمع: Se me cayeron las llaves. اگر اسم پس از فعل جمع باشد، فعل هم جمع می‌شود. ضمیر me/te/le/nos/os/les با شخص متأثر هماهنگ است، نه با تعداد اشیا.' },
      { title: '۳) ترتیب ضمیرها', body: 'se پیش از ضمیر مفعول غیرمستقیم می‌آید: Se me perdió؛ Se te olvidó؛ Se le rompieron. شکل‌هایی مثل «Me se cayó» در زبان معیار درست نیستند.' },
      { title: '۴) تفاوت با مجهول se', body: 'Se venden entradas یعنی بلیت‌ها فروخته می‌شوند؛ se اینجا ساختار مجهول می‌سازد. Se me olvidaron las entradas رخداد ناخواسته را بیان می‌کند و me شخص متأثر را نشان می‌دهد. وجود ضمیر me/te/le و نقش معنایی آن را بررسی کن.' },
      { title: '۵) تفاوت با جملهٔ عمدی', body: 'Rompí el vaso می‌گوید «من لیوان را شکستم» و فاعل مستقیم عمل را برجسته می‌کند. Se me rompió el vaso بیشتر روی اتفاقی که برای گوینده پیش آمد تمرکز می‌کند. انتخاب ساختار به زاویهٔ دید و میزان برجسته‌کردن عامل بستگی دارد.' },
    ],
    commonMistakes: [
      { wrong: 'Me se cayó el móvil.', correct: 'Se me cayó el móvil.', why: 'ترتیب معیار se + ضمیر غیرمستقیم است.' },
      { wrong: 'Se me rompieron el vaso.', correct: 'Se me rompió el vaso.', why: 'vaso مفرد است؛ فعل باید سوم‌شخص مفرد باشد.' },
      { wrong: 'Se nos olvidó las llaves.', correct: 'Se nos olvidaron las llaves.', why: 'las llaves فاعل دستوری جمع است؛ فعل نیز جمع می‌شود.' },
    ],
    practice: [
      { question: 'بگو: «کلیدهایمان در خانه جا ماندند/یادمان رفت».', answer: 'Se nos olvidaron las llaves en casa.', translation: 'کلیدهایمان در خانه جا ماندند/یادمان رفت.', explanation: 'las llaves جمع است؛ ضمیر nos شخص متأثر را مشخص می‌کند و فعل با کلیدها جمع می‌شود.' },
      { question: 'بگو: «گوشی‌ام از دستم افتاد».', answer: 'Se me cayó el móvil.', translation: 'گوشی‌ام از دستم افتاد.', explanation: 'el móvil فاعل دستوری مفرد؛ me شخص متأثر؛ se ساختار رخداد ناخواسته.' },
    ],
  }

  {
    id: 'gr-a1-numerals',
    level: 'A1',
    titleFa: 'اعداد اصلی و ترتیبی پایه',
    titleEs: 'Numerales cardinales y ordinales',
    summaryFa: 'گفتن عدد، سن، قیمت و ترتیب با اعداد اصلی و ترتیبی تا دهم.',
    explanationFa: 'اعداد اصلی برای شمارش و مقدار و اعداد ترتیبی برای ترتیب به کار می‌روند. عدد یک پیش از اسم مذکر مفرد معمولاً به شکل un و پیش از اسم مؤنث به شکل una می‌آید؛ اعداد صدتایی نیز در موارد لازم با اسم از نظر جنس هماهنگ می‌شوند.',
    rules: [
      { label: 'اعداد اصلی', formulaEs: 'uno, dos, tres... veinte, treinta, cien, mil', meaningFa: 'برای شمارش، سن، قیمت و مقدار.' },
      { label: 'عدد یک پیش از اسم', formulaEs: 'veintiún libros · treinta y una casas', meaningFa: 'uno پیش از اسم مذکر مفرد به un و در مؤنث به una تبدیل می‌شود.' },
      { label: 'هماهنگی صدتایی‌ها', formulaEs: 'doscientos libros · doscientas páginas', meaningFa: 'اعدادی مانند doscientos با اسم از نظر جنس هماهنگ می‌شوند.' },
      { label: 'اعداد ترتیبی', formulaEs: 'primero, segundo, tercero... décimo', meaningFa: 'برای نشان‌دادن رتبه یا ترتیب؛ primero و tercero پیش از اسم مذکر مفرد به primer و tercer تبدیل می‌شوند.' },
    ],
    examples: [
      { es: 'Tengo veintitrés años y vivo en el tercer piso.', fa: 'بیست‌وسه سال دارم و در طبقهٔ سوم زندگی می‌کنم.', noteFa: 'veintitrés عدد اصلی است؛ tercero پیش از اسم مذکر مفرد به tercer تبدیل شده است.' },
      { es: 'La biblioteca tiene doscientas sillas.', fa: 'کتابخانه دویست صندلی دارد.', noteFa: 'doscientas با اسم مؤنث جمع sillas هماهنگ شده است.' },
      { es: 'Hoy es el primer día del curso.', fa: 'امروز اولین روز دوره است.', noteFa: 'primero پیش از اسم مذکر مفرد به primer کوتاه می‌شود.' },
    ],
    quiz: [
      { questionFa: 'شکل درست عدد یک پیش از اسم مذکر را انتخاب کن.', promptEs: 'Tengo ___ hermano.', options: ['uno', 'un', 'una', 'unos'], correctIndex: 1, explanationFa: 'uno پیش از اسم مذکر مفرد به un تبدیل می‌شود: un hermano.' },
      { questionFa: 'عدد صدتایی را با اسم مؤنث هماهنگ کن.', promptEs: 'Hay ___ personas en la sala.', options: ['doscientos', 'doscientas', 'doscientasos', 'doscientas de'], correctIndex: 1, explanationFa: 'personas مؤنث جمع است؛ doscientos به doscientas تبدیل می‌شود.' },
      { questionFa: 'شکل ترتیبی درست پیش از اسم مذکر مفرد کدام است؟', promptEs: 'Es el ___ capítulo.', options: ['primero', 'primer', 'primera', 'primero de'], correctIndex: 1, explanationFa: 'primero پیش از اسم مذکر مفرد به primer کوتاه می‌شود.' },
    ],
    sections: [
      { title: '۱) اعداد اصلی برای شمارش', body: 'اعداد اصلی مقدار را نشان می‌دهند: uno، dos، tres، diez، veinte، treinta، cien، mil. از ۳۱ به بالا معمولاً دهگان و یکان با y وصل می‌شوند: treinta y uno، cuarenta y dos. عددها برای سن نیز با فعل tener می‌آیند: Tengo treinta años.' },
      { title: '۲) uno پیش از اسم', body: 'وقتی uno مستقیماً پیش از اسم مذکر مفرد قرار می‌گیرد، به un تبدیل می‌شود: un libro، veintiún días، treinta y un estudiantes. برای مؤنث una می‌آید: una casa، veintiuna personas. این قاعده را با پاسخ مستقل «uno» اشتباه نکن.' },
      { title: '۳) صدتایی‌ها و جنس', body: 'اعداد مانند doscientos، trescientos و cuatrocientos با اسم از نظر جنس هماهنگ می‌شوند: doscientos euros، doscientas páginas. mil در این ساختار تغییر جنس ندارد: mil personas.' },
      { title: '۴) ترتیب و رتبه', body: 'اعداد ترتیبی پایه: primero/a، segundo/a، tercero/a، cuarto/a، quinto/a، sexto/a، séptimo/a، octavo/a، noveno/a، décimo/a. primero و tercero پیش از اسم مذکر مفرد به primer و tercer تبدیل می‌شوند: el primer día، el tercer libro.' },
    ],
    commonMistakes: [
      { wrong: 'Tengo uno hermano.', correct: 'Tengo un hermano.', why: 'uno پیش از اسم مذکر مفرد به un کوتاه می‌شود.' },
      { wrong: 'El primero capítulo.', correct: 'El primer capítulo.', why: 'primero پیش از اسم مذکر مفرد به primer تبدیل می‌شود.' },
    ],
    practice: [
      { question: 'بگو: «سی‌ویک کتاب دارم».', answer: 'Tengo treinta y un libros.', translation: 'سی‌ویک کتاب دارم.', explanation: 'uno پیش از اسم مذکر جمع نیز به un تبدیل می‌شود.' },
      { question: 'بگو: «این سومین روز من در مادرید است».', answer: 'Es mi tercer día en Madrid.', translation: 'این سومین روز من در مادرید است.', explanation: 'tercero پیش از اسم مذکر مفرد به tercer کوتاه می‌شود.' },
    ],
  },
  {
    id: 'gr-a1-tambien-tampoco',
    level: 'A1',
    titleFa: 'موافقت و مخالفت هم‌جهت: También و Tampoco',
    titleEs: 'También y tampoco',
    summaryFa: 'گفتن «من هم» و «من هم نه» و پاسخ‌دادن طبیعی به جمله‌های مثبت و منفی.',
    explanationFa: 'برای پیوستن به یک جملهٔ مثبت و نشان‌دادن موافقت از también و برای پیوستن به جملهٔ منفی از tampoco استفاده می‌کنیم. انتخاب این دو به مثبت یا منفی بودن جملهٔ قبلی بستگی دارد.',
    rules: [
      { label: 'هم در جملهٔ مثبت', formulaEs: 'Yo también. · A mí también.', meaningFa: 'برای گفتن اینکه همان موضوع دربارهٔ من هم صدق می‌کند.' },
      { label: 'هم در جملهٔ منفی', formulaEs: 'Yo tampoco. · A mí tampoco.', meaningFa: 'برای موافقت با یک جملهٔ منفی.' },
      { label: 'الگوی موافقت با gustar', formulaEs: 'Me gusta el arte. — A mí también.', meaningFa: 'با gustar از ضمیر غیرمستقیم مناسب استفاده می‌شود.' },
      { label: 'تفاوت با sí و no', formulaEs: 'también = هم؛ tampoco = هم نه', meaningFa: 'برای پاسخ کوتاه، جملهٔ قبلی را از نظر مثبت یا منفی بودن بررسی کن.' },
    ],
    examples: [
      { es: 'Me gusta la pintura. — A mí también.', fa: 'نقاشی را دوست دارم. — من هم همین‌طور.', noteFa: 'جملهٔ اول مثبت است؛ پاسخ با también می‌آید.' },
      { es: 'No tengo coche. — Yo tampoco.', fa: 'ماشین ندارم. — من هم ندارم.', noteFa: 'جملهٔ اول منفی است؛ پاسخ با tampoco می‌آید.' },
      { es: 'Estudio español y también aprendo inglés.', fa: 'اسپانیایی می‌خوانم و انگلیسی هم یاد می‌گیرم.', noteFa: 'también می‌تواند داخل جمله و پیش از بخش افزوده‌شده بیاید.' },
    ],
    quiz: [
      { questionFa: 'جملهٔ مثبت است؛ پاسخ هم‌جهت را انتخاب کن.', promptEs: '— Me encanta el cine. — A mí ___.', options: ['tampoco', 'también', 'nunca', 'nada'], correctIndex: 1, explanationFa: 'برای موافقت با جملهٔ مثبت از también استفاده می‌کنیم.' },
      { questionFa: 'جملهٔ منفی است؛ پاسخ هم‌جهت را انتخاب کن.', promptEs: '— No fumo. — Yo ___.', options: ['también', 'tampoco', 'sí', 'muy'], correctIndex: 1, explanationFa: 'برای موافقت با جملهٔ منفی از tampoco استفاده می‌کنیم.' },
      { questionFa: 'کدام جمله طبیعی و درست است؟', promptEs: 'No me gusta el café y a mi hermana ___ .', options: ['también', 'tampoco', 'muy', 'mucho'], correctIndex: 1, explanationFa: 'هر دو نفر قهوه را دوست ندارند؛ بنابراین tampoco مناسب است.' },
    ],
    sections: [
      { title: '۱) جملهٔ مثبت → también', body: 'اگر جملهٔ قبل مثبت باشد و بخواهی بگویی همان موضوع دربارهٔ تو نیز درست است، از también استفاده کن: Me gusta el arte. — A mí también. Vivo en Madrid. — Yo también.' },
      { title: '۲) جملهٔ منفی → tampoco', body: 'اگر جملهٔ قبل منفی باشد، برای موافقت از tampoco استفاده کن: No tengo hermanos. — Yo tampoco. No me gusta el frío. — A mí tampoco.' },
      { title: '۳) ساختارهای gustar', body: 'در پاسخ به جمله‌های gustar، ضمیر را حفظ کن: Me gusta el café. — A mí también؛ No me gusta el café. — A mí tampoco. گفتن A mí gusta نادرست است.' },
      { title: '۴) جایگاه در جمله', body: 'también و tampoco اغلب پیش از فعل یا بخش مورد تأکید قرار می‌گیرند: Yo también quiero ir؛ Tampoco tengo tiempo. در پاسخ کوتاه، معمولاً به شکل مستقل می‌آیند: Yo también؛ Yo tampoco.' },
    ],
    commonMistakes: [
      { wrong: 'No me gusta el té. — Yo también.', correct: 'No me gusta el té. — Yo tampoco.', why: 'جملهٔ اول منفی است؛ برای موافقت با آن باید از tampoco استفاده شود.' },
      { wrong: 'A mí gusta también.', correct: 'A mí también me gusta.', why: 'در ساختار gustar ضمیر me/te/le... ضروری است و جایگاه طبیعی también پیش از me gusta است.' },
    ],
    practice: [
      { question: 'به جملهٔ «Me gusta España» بگو «من هم».', answer: 'A mí también.', translation: 'من هم.', explanation: 'با جملهٔ مثبت از también استفاده می‌شود.' },
      { question: 'به جملهٔ «No entiendo la pregunta» بگو «من هم نه».', answer: 'Yo tampoco.', translation: 'من هم نمی‌فهمم.', explanation: 'با جملهٔ منفی از tampoco استفاده می‌شود.' },
    ],
  },
  {
    id: 'gr-a2-exclamatives',
    level: 'A2',
    titleFa: 'جمله‌های تعجبی با Qué، Cómo و Cuánto',
    titleEs: 'Oraciones exclamativas',
    summaryFa: 'بیان شگفتی، تحسین و شدت احساس با ساختارهای تعجبی و علامت‌های ¡ !.',
    explanationFa: 'جمله‌های تعجبی برای نشان‌دادن شگفتی، تحسین یا شدت احساس به کار می‌روند. واژه‌های تعجبی qué، cómo و cuánto در این کاربرد علامت تکیه دارند و جمله با ¡ آغاز می‌شود.',
    rules: [
      { label: 'چه + صفت/قید', formulaEs: '¡Qué bonito! · ¡Qué bien!', meaningFa: 'برای ابراز تحسین یا واکنش دربارهٔ کیفیت یا شیوه.' },
      { label: 'چه + اسم', formulaEs: '¡Qué sorpresa! · ¡Qué día tan largo!', meaningFa: 'برای واکنش دربارهٔ یک شخص، چیز یا موقعیت.' },
      { label: 'چه‌قدر + فعل', formulaEs: '¡Cómo llueve! · ¡Cuánto trabaja!', meaningFa: 'برای برجسته‌کردن شدت یک فعل.' },
      { label: 'تطبیق cuánto', formulaEs: '¡Cuánta gente! · ¡Cuántos libros!', meaningFa: 'وقتی cuánto پیش از اسم می‌آید، با جنس و شمار آن هماهنگ می‌شود.' },
    ],
    examples: [
      { es: '¡Qué bonito es este cuadro!', fa: 'این تابلو چه زیباست!', noteFa: 'qué پیش از صفت قرار گرفته و در کاربرد تعجبی تکیه دارد.' },
      { es: '¡Qué bien hablas español!', fa: 'چه خوب اسپانیایی صحبت می‌کنی!', noteFa: 'qué پیش از قید bien آمده است.' },
      { es: '¡Cuántas estrellas hay esta noche!', fa: 'امشب چه‌قدر ستاره هست!', noteFa: 'cuántas با اسم مؤنث جمع estrellas هماهنگ است.' },
    ],
    quiz: [
      { questionFa: 'برای تحسین یک نقاشی کدام درست است؟', promptEs: '¡___ bonito!', options: ['Que', 'Qué', 'Como', 'Cuanto'], correctIndex: 1, explanationFa: 'در جملهٔ تعجبی qué با علامت تکیه می‌آید: ¡Qué bonito!' },
      { questionFa: 'شکل درست را با اسم مؤنث جمع هماهنگ کن.', promptEs: '¡___ flores tan bonitas!', options: ['Cuánto', 'Cuánta', 'Cuántos', 'Cuántas'], correctIndex: 3, explanationFa: 'flores مؤنث جمع است؛ cuántas می‌آید.' },
      { questionFa: 'برای برجسته‌کردن شدت باران کدام طبیعی است؟', promptEs: '¡___ llueve!', options: ['Cómo', 'Qué', 'Cuánta', 'Cuál'], correctIndex: 0, explanationFa: 'cómo + فعل می‌تواند شدت یا شیوه را در جملهٔ تعجبی نشان دهد.' },
    ],
    sections: [
      { title: '۱) Qué با صفت و قید', body: 'برای واکنش به کیفیت یا شیوه: ¡Qué bonito!، ¡Qué interesante!، ¡Qué bien!، ¡Qué rápido! در این ساختار qué علامت تکیه دارد و جمله با علامت تعجب باز می‌شود.' },
      { title: '۲) Qué با اسم', body: 'برای واکنش دربارهٔ یک اسم: ¡Qué sorpresa!، ¡Qué casa tan grande!، ¡Qué día más bonito! بعد از اسم می‌توان از tan یا más برای شدت استفاده کرد.' },
      { title: '۳) Cómo با فعل', body: 'cómo + فعل می‌تواند شدت عمل را برجسته کند: ¡Cómo canta!، ¡Cómo llueve! در این کاربرد cómo با تکیه نوشته می‌شود.' },
      { title: '۴) Cuánto با اسم یا فعل', body: 'پیش از اسم با آن هماهنگ می‌شود: ¡Cuánta paciencia!، ¡Cuántos libros!؛ در کاربرد قیدی پیش از فعل، cuánto ثابت می‌ماند: ¡Cuánto trabaja! آن را با cuánto پرسشی از نظر نوشتار یکسان اما از نظر نقش جمله متفاوت بدان.' },
    ],
    commonMistakes: [
      { wrong: '¡Que bonito!', correct: '¡Qué bonito!', why: 'در جملهٔ تعجبی qué علامت تکیه دارد.' },
      { wrong: '¡Cuánto flores!', correct: '¡Cuántas flores!', why: 'cuánto پیش از اسم با جنس و شمار آن هماهنگ می‌شود.' },
    ],
    practice: [
      { question: 'بگو: «چه روز زیبایی!»', answer: '¡Qué día tan bonito!', translation: 'چه روز زیبایی!', explanation: 'qué + اسم + tan + صفت.' },
      { question: 'بگو: «چه‌قدر خوب آواز می‌خواند!»', answer: '¡Cómo canta!', translation: 'چه‌قدر خوب آواز می‌خواند!', explanation: 'cómo + فعل برای برجسته‌کردن شدت یا شیوه.' },
    ],
  },

  {
    id: 'gr-a1-impersonal-hacer',
    level: 'A1',
    titleFa: 'ساختارهای غیرشخصی با Hacer',
    titleEs: 'Construcciones impersonales con hacer',
    summaryFa: 'بیان آب‌وهوا، دما و گذشت زمان با ساختارهای ثابت hacer.',
    explanationFa: 'در بعضی عبارت‌های پرکاربرد، hacer بدون فاعل شخصی می‌آید و در سوم‌شخص مفرد صرف می‌شود. در توصیف هوا معمولاً زمان حال، و برای مدت سپری‌شده بسته به معنی از hace + مدت استفاده می‌کنیم.',
    rules: [
      { label: 'آب‌وهوا و دما', formulaEs: 'Hace frío · Hace calor · Hace viento', meaningFa: 'هوا سرد است، گرم است یا باد می‌آید.' },
      { label: 'آفتاب و باران', formulaEs: 'Hace sol · Hace buen tiempo', meaningFa: 'برای توصیف وضع هوا.' },
      { label: 'مدت سپری‌شده', formulaEs: 'Hace dos años que vivo aquí.', meaningFa: 'دو سال است که اینجا زندگی می‌کنم؛ فعل حال، استمرار تا اکنون را می‌رساند.' },
      { label: 'اتفاق در گذشته', formulaEs: 'Llegué hace dos días.', meaningFa: 'دو روز پیش رسیدم؛ hace پیش از مدت، فاصله تا اکنون را می‌دهد.' },
    ],
    examples: [
      { es: 'En invierno hace mucho frío en esta ciudad.', fa: 'در زمستان در این شهر خیلی سرد است.', noteFa: 'hacer در توصیف آب‌وهوا به شکل ثابت سوم‌شخص مفرد می‌آید.' },
      { es: 'Hace tres meses que estudio español.', fa: 'سه ماه است که اسپانیایی می‌خوانم.', noteFa: 'ساختار hace + مدت + que با فعل حال برای کاری است که هنوز ادامه دارد.' },
      { es: 'Empecé el curso hace una semana.', fa: 'یک هفته پیش دوره را شروع کردم.', noteFa: 'در اینجا hace فاصلهٔ زمانی تا اکنون را نشان می‌دهد.' },
    ],
    quiz: [
      { questionFa: 'برای توصیف هوای گرم کدام جمله درست است؟', promptEs: 'Hoy ___ mucho calor.', options: ['hacen', 'hace', 'está', 'hay'], correctIndex: 1, explanationFa: 'در عبارت غیرشخصی آب‌وهوا، hacer در سوم‌شخص مفرد می‌آید: hace calor.' },
      { questionFa: 'برای «دو سال پیش» کدام عبارت درست است؟', promptEs: 'Llegué a España ___ dos años.', options: ['hace', 'desde', 'durante', 'hasta'], correctIndex: 0, explanationFa: 'hace + مدت به معنی «... پیش» است.' },
    ],
    sections: [
      { title: '۱) عبارت‌های هواشناسی', body: 'عبارت‌های ثابت و رایج: hace frío، hace calor، hace viento، hace sol، hace buen/mal tiempo. در این عبارت‌ها فاعل شخصی نداریم و فعل همیشه به شکل hace می‌آید؛ نه hacen.' },
      { title: '۲) دو معنی متفاوت hace + مدت', body: 'Hace dos días llegué یعنی دو روز پیش رسیدم. Hace dos días que estoy aquí یعنی دو روز است اینجا هستم. جای que و زمان فعل، معنی را تغییر می‌دهد.' },
      { title: '۳) استمرار تا اکنون', body: 'برای کاری که در گذشته شروع شده و هنوز ادامه دارد: Hace tres años que vivo aquí یا Vivo aquí desde hace tres años. فعل معمولاً حال ساده است.' },
    ],
    commonMistakes: [
      { wrong: 'Hacen frío.', correct: 'Hace frío.', why: 'عبارت آب‌وهوا غیرشخصی است و فعل در سوم‌شخص مفرد می‌ماند.' },
      { wrong: 'Vivo aquí desde hace dos años atrás.', correct: 'Vivo aquí desde hace dos años.', why: 'desde hace خودش مدت را تا اکنون می‌رساند؛ atrás را اضافه نکن.' },
    ],
    practice: [
      { question: 'بگو: «امروز هوا آفتابی است».', answer: 'Hoy hace sol.', translation: 'امروز هوا آفتابی است.', explanation: 'برای توصیف آفتابی‌بودن هوا از hace sol استفاده می‌شود.' },
      { question: 'بگو: «یک ماه پیش به مادرید رسیدم».', answer: 'Llegué a Madrid hace un mes.', translation: 'یک ماه پیش به مادرید رسیدم.', explanation: 'زمان گذشته + hace + مدت.' },
    ],
  },
  {
    id: 'gr-a2-real-conditionals',
    level: 'A2',
    titleFa: 'شرط واقعی ساده با SI',
    titleEs: 'Condicionales reales con si',
    summaryFa: 'ساخت شرط‌های واقعی و محتمل با si + presente و نتیجه در حال، آینده یا امر.',
    explanationFa: 'برای شرطی که واقعی یا محتمل است، در بند شرط از presente de indicativo استفاده می‌کنیم. نتیجه می‌تواند در حال، آینده یا امر باشد. در این نوع شرط، پس از si از futuro یا condicional استفاده نمی‌کنیم.',
    rules: [
      { label: 'شرط و نتیجه در حال', formulaEs: 'Si + presente, presente', meaningFa: 'برای واقعیت‌ها و عادت‌ها.' },
      { label: 'شرط و نتیجه در آینده', formulaEs: 'Si + presente, futuro', meaningFa: 'اگر شرط رخ دهد، نتیجه در آینده اتفاق می‌افتد.' },
      { label: 'شرط و دستور', formulaEs: 'Si + presente, imperativo', meaningFa: 'اگر شرط برقرار بود، دستور یا پیشنهاد بده.' },
      { label: 'نکتهٔ مهم', formulaEs: 'Si tienes tiempo, vendrás. / Si puedes, llámame.', meaningFa: 'بعد از si در شرط واقعی، فعل بند شرط در presente می‌آید.' },
    ],
    examples: [
      { es: 'Si tengo tiempo, estudio un poco cada noche.', fa: 'اگر وقت داشته باشم، هر شب کمی درس می‌خوانم.', noteFa: 'شرط و نتیجه هر دو در حال ساده‌اند؛ عادت یا واقعیت.' },
      { es: 'Si mañana hace buen tiempo, iremos a la playa.', fa: 'اگر فردا هوا خوب باشد، به ساحل می‌رویم.', noteFa: 'در بند si، aunque el tiempo sea futuro، presente de indicativo می‌آید.' },
      { es: 'Si necesitas ayuda, llámame.', fa: 'اگر به کمک نیاز داشتی، به من زنگ بزن.', noteFa: 'نتیجهٔ شرط به شکل امر مثبت آمده است.' },
    ],
    quiz: [
      { questionFa: 'برای شرط محتمل در آینده، شکل درست فعل را انتخاب کن.', promptEs: 'Si mañana ___, iremos al parque.', options: ['llueve', 'lloverá', 'lloviera', 'llueva'], correctIndex: 0, explanationFa: 'بعد از si در شرط واقعی، presente de indicativo می‌آید: si llueve.' },
      { questionFa: 'جمله را با نتیجهٔ امری کامل کن.', promptEs: 'Si estás cansada, ___.', options: ['descansa', 'descansarás', 'descanses', 'descansabas'], correctIndex: 0, explanationFa: 'نتیجهٔ شرط واقعی می‌تواند امر باشد: Si estás cansada, descansa.' },
    ],
    sections: [
      { title: '۱) ساخت اصلی', body: 'Si + presente de indicativo، سپس نتیجه. نتیجه می‌تواند presente باشد: Si llueve, me quedo en casa؛ یا futuro: Si llueve, me quedaré en casa.' },
      { title: '۲) با امر', body: 'برای درخواست یا توصیه می‌توانی از امر در جملهٔ نتیجه استفاده کنی: Si tienes hambre, come algo؛ Si ves a Ana, salúdala.' },
      { title: '۳) پس از si چه نیاوریم؟', body: 'برای شرط واقعی آینده نمی‌گوییم Si mañana lloverá. شکل درست Si mañana llueve است. همچنین subjuntivo در شرط واقعی ساده جای presente de indicativo را نمی‌گیرد.' },
      { title: '۴) si و sí', body: 'si بدون آکسان حرف ربط شرطی است؛ sí با آکسان به معنی «بله» یا ضمیر بازتابی در بعضی ساختارهاست. ¿Vienes? Sí. / Si vienes, avísame.' },
    ],
    commonMistakes: [
      { wrong: 'Si tendré tiempo, te llamaré.', correct: 'Si tengo tiempo, te llamaré.', why: 'بعد از si برای شرط واقعی، presente de indicativo می‌آید، نه futuro.' },
      { wrong: 'Si llueva, no saldré.', correct: 'Si llueve, no saldré.', why: 'در شرط واقعی ساده، presente de indicativo استفاده می‌شود.' },
    ],
    practice: [
      { question: 'بگو: «اگر فردا وقت داشته باشم، به تو زنگ می‌زنم».', answer: 'Si mañana tengo tiempo, te llamaré.', translation: 'اگر فردا وقت داشته باشم، به تو زنگ می‌زنم.', explanation: 'بند si در حال ساده و نتیجه در آینده آمده است.' },
      { question: 'بگو: «اگر خسته‌ای، کمی استراحت کن».', answer: 'Si estás cansada, descansa un poco.', translation: 'اگر خسته‌ای، کمی استراحت کن.', explanation: 'در نتیجهٔ شرط از امر مثبت descansa استفاده می‌کنیم.' },
    ],
  },
  {
    id: 'gr-a2-infinitive-clauses',
    level: 'A2',
    titleFa: 'مصدر در جمله‌های وابسته و ساختارهای پایه',
    titleEs: 'El infinitivo en subordinadas básicas',
    summaryFa: 'مصدر به‌عنوان فاعل یا مفعول، پس از querer و gustar، و در ساختارهای hay que و para.',
    explanationFa: 'وقتی فاعل دو عمل یکسان است، در اسپانیایی اغلب از مصدر استفاده می‌کنیم: Quiero estudiar، Me gusta leer، Antes de salir. مصدر همچنین می‌تواند نقش فاعل جمله را داشته باشد. با hay que + مصدر ضرورت عمومی را بیان می‌کنیم.',
    rules: [
      { label: 'مصدر به‌عنوان فاعل', formulaEs: 'Estudiar español es útil.', meaningFa: 'اسپانیایی‌خواندن مفید است.' },
      { label: 'پس از خواستن یا دوست‌داشتن', formulaEs: 'Quiero viajar. · Me gusta dibujar.', meaningFa: 'وقتی گوینده هر دو عمل را انجام می‌دهد، مصدر می‌آید.' },
      { label: 'ضرورت عمومی', formulaEs: 'Hay que practicar cada día.', meaningFa: 'برای بیان ضرورت بدون فاعل مشخص.' },
      { label: 'هدف و توالی زمانی', formulaEs: 'Estudio para aprender. · Antes de salir...', meaningFa: 'para + مصدر برای هدف و antes de + مصدر برای عمل پیشین با فاعل یکسان.' },
    ],
    examples: [
      { es: 'Aprender español requiere paciencia.', fa: 'یادگرفتن اسپانیایی به صبر نیاز دارد.', noteFa: 'مصدر aprender در جایگاه فاعل آمده است.' },
      { es: 'Quiero visitar el Museo del Prado este verano.', fa: 'می‌خواهم تابستان امسال از موزهٔ پرادو دیدن کنم.', noteFa: 'فاعل querer و visitar یکی است؛ پس مصدر می‌آید.' },
      { es: 'Hay que escuchar y repetir las frases.', fa: 'باید جمله‌ها را گوش کرد و تکرار کرد.', noteFa: 'hay que + مصدر ضرورت عمومی را نشان می‌دهد.' },
      { es: 'Antes de acostarme, leo durante diez minutos.', fa: 'قبل از خوابیدن، ده دقیقه مطالعه می‌کنم.', noteFa: 'فاعل هر دو عمل یکسان است؛ قبل از مصدر از antes de استفاده می‌شود.' },
    ],
    quiz: [
      { questionFa: 'وقتی فاعل دو عمل یکی است، شکل درست را انتخاب کن.', promptEs: 'Me gusta ___ por la mañana.', options: ['caminar', 'camino', 'camine', 'caminaré'], correctIndex: 0, explanationFa: 'پس از me gusta، وقتی خود گوینده همان عمل را انجام می‌دهد، مصدر می‌آید.' },
      { questionFa: 'ساختار ضرورت عمومی را کامل کن.', promptEs: '___ que estudiar todos los días.', options: ['Hay', 'Tiene', 'Es', 'Está'], correctIndex: 0, explanationFa: 'الگوی غیرشخصی ضرورت: hay que + مصدر.' },
    ],
    sections: [
      { title: '۱) مصدر می‌تواند فاعل باشد', body: 'برای حرف‌زدن دربارهٔ خودِ یک فعالیت، مصدر در جایگاه فاعل می‌آید: Leer es importante؛ Viajar cuesta dinero. فعل اصلی معمولاً سوم‌شخص مفرد است.' },
      { title: '۲) پس از querer، preferir و gustar', body: 'اگر فاعل دو عمل یکی باشد، فعل دوم به مصدر می‌آید: Quiero aprender؛ Prefiero quedarme en casa؛ Me gusta pintar. برای بیان خواسته دربارهٔ شخص دیگر، از que + فعل صرف‌شده استفاده می‌کنیم: Quiero que vengas.' },
      { title: '۳) Hay que + مصدر', body: 'Hay que + مصدر ضرورت کلی و بدون فاعل مشخص را بیان می‌کند: Hay que estudiar. با tener que + مصدر تفاوت دارد: Tengo que estudiar یعنی من باید درس بخوانم.' },
      { title: '۴) para و antes de + مصدر', body: 'برای هدف با فاعل یکسان از para + مصدر استفاده کن: Estudio para aprobar. برای عمل پیشین نیز antes de + مصدر: Me lavo los dientes antes de acostarme. اگر فاعل‌ها متفاوت باشند، ساختار صرف‌شدهٔ que لازم می‌شود: Antes de que llegues, prepararé la cena.' },
    ],
    commonMistakes: [
      { wrong: 'Me gusta estudio español.', correct: 'Me gusta estudiar español.', why: 'پس از me gusta برای معرفی یک فعالیت، مصدر می‌آید.' },
      { wrong: 'Hay que estudias.', correct: 'Hay que estudiar.', why: 'پس از hay que مصدر لازم است.' },
    ],
    practice: [
      { question: 'بگو: «دوست دارم نقاشی بکشم».', answer: 'Me gusta pintar.', translation: 'دوست دارم نقاشی بکشم.', explanation: 'برای فعالیتی که فاعل آن همان شخص است، مصدر می‌آید.' },
      { question: 'بگو: «برای امتحان‌دادن درس می‌خوانم».', answer: 'Estudio para hacer el examen.', translation: 'برای امتحان‌دادن درس می‌خوانم.', explanation: 'هدف با para + مصدر بیان می‌شود.' },
    ],
  },

  {
    id: 'gr-a2-relativas-basicas',
    level: 'A2',
    titleFa: 'جمله‌های موصولی پایه با Que و Donde',
    titleEs: 'Oraciones de relativo básicas',
    summaryFa: 'وصل‌کردن جمله به اسم با que و معرفی مکان با donde در جمله‌های ساده.',
    explanationFa: 'جملهٔ موصولی اطلاعاتی دربارهٔ اسم پیش از خود می‌دهد. در سطح پایه، que برای اشخاص و چیزها و donde برای مکان پرکاربرد است. فعل جملهٔ موصولی با زمان و معنای موردنظر صرف می‌شود.',
    rules: [
      { label: 'Que برای شخص', formulaEs: 'La chica que vive aquí...', meaningFa: 'دختری که اینجا زندگی می‌کند.' },
      { label: 'Que برای چیز', formulaEs: 'El libro que compré...', meaningFa: 'کتابی که خریدم.' },
      { label: 'Donde برای مکان', formulaEs: 'La ciudad donde nací...', meaningFa: 'شهری که در آن متولد شدم.' },
      { label: 'زمان فعل', formulaEs: 'El libro que leo / que leí', meaningFa: 'زمان فعل در بند موصولی با زمان موردنظر هماهنگ می‌شود.' },
    ],
    examples: [
      { es: 'Tengo una amiga que habla japonés.', fa: 'دوستی دارم که ژاپنی صحبت می‌کند.', noteFa: 'que به اسم amiga اشاره می‌کند و اطلاعاتی دربارهٔ او می‌دهد.' },
      { es: 'Este es el libro que compré ayer.', fa: 'این همان کتابی است که دیروز خریدم.', noteFa: 'que به اسم libro اشاره می‌کند؛ فعل وابسته در گذشته آمده است.' },
      { es: 'Vivo en el barrio donde está el museo.', fa: 'در محله‌ای زندگی می‌کنم که موزه در آن قرار دارد.', noteFa: 'برای اشاره به مکان از donde استفاده می‌کنیم.' },
    ],
    quiz: [
      { questionFa: 'برای توصیف کتابی که خوانده‌ای کدام گزینه درست است؟', promptEs: 'El libro ___ leí es muy interesante.', options: ['que', 'quien', 'donde', 'cuyo'], correctIndex: 0, explanationFa: 'que برای وصل‌کردن اسم کتاب به جملهٔ توضیحی به کار می‌رود.' },
      { questionFa: 'برای اشاره به مکان کدام گزینه مناسب است؟', promptEs: 'La ciudad ___ vivo es tranquila.', options: ['que', 'quien', 'donde', 'cuyo'], correctIndex: 2, explanationFa: 'برای معرفی مکان از donde استفاده می‌کنیم.' },
    ],
    sections: [
      { title: '۱) مرجع اسم', body: 'اسم پیش از جملهٔ موصولی مرجع نام دارد. جملهٔ موصولی بدون تکرار اسم، دربارهٔ همان مرجع اطلاعات می‌دهد: Tengo un perro que duerme mucho.' },
      { title: '۲) que برای اشخاص و چیزها', body: 'que می‌تواند نقش فاعل یا مفعول را در جملهٔ وابسته داشته باشد: La mujer que trabaja aquí؛ La película que vimos. در سطح پایه، این دو کاربرد را با مثال‌های کوتاه تمرین کن.' },
      { title: '۳) donde برای مکان', body: 'برای توصیف مکانی که اتفاق در آن رخ می‌دهد: el parque donde juego، la casa donde vivía. در سطح بالاتر شکل‌هایی مانند en el que و en la que و ضمیرهای پس از حرف اضافه را می‌آموزی.' },
    ],
    commonMistakes: [
      { wrong: 'El libro quien compré.', correct: 'El libro que compré.', why: 'برای اشیا از que استفاده می‌شود؛ quien برای اشخاص است و معمولاً پس از حرف اضافه می‌آید.' },
    ],
    practice: [
      { question: 'بگو: «زنی که اینجا کار می‌کند، پزشک است».', answer: 'La mujer que trabaja aquí es médica.', translation: 'زنی که اینجا کار می‌کند، پزشک است.', explanation: 'que جملهٔ موصولی را به اسم la mujer وصل می‌کند.' },
      { question: 'بگو: «این رستورانی است که در آن غذا می‌خوریم».', answer: 'Este es el restaurante donde comemos.', translation: 'این رستورانی است که در آن غذا می‌خوریم.', explanation: 'donde برای معرفی مکانِ انجام عمل است.' },
    ],
  },

];

export const FOUNDATION_GRAMMAR_LESSONS: GrammarLesson[] = TOPICS.map((topic) => ({
  id: topic.id,
  level: topic.level,
  titleFa: topic.titleFa,
  titleEs: topic.titleEs,
  summaryFa: topic.summaryFa,
  explanationFa: topic.explanationFa,
  rules: topic.rules,
  examples: topic.examples,
  quiz: topic.quiz,
}));

export const FOUNDATION_GRAMMAR_DEEP_DIVE: Record<string, GrammarDeepDive> = Object.fromEntries(
  TOPICS.map((topic) => [
    topic.id,
    {
      sections: topic.sections,
      examples: topic.examples,
      commonMistakes: topic.commonMistakes,
      practice: topic.practice,
    },
  ])
);
