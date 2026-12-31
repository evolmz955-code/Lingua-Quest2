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
    summaryFa: 'تطبیق صفت توصیفی با اسم از نظر جنس دستوری و شمار.',
    explanationFa: 'صفت توصیفی از نظر جنس و شمار با اسمی که توصیف می‌کند هماهنگ می‌شود. بعضی صفت‌ها برای مذکر و مؤنث یک شکل دارند و برخی تغییر می‌کنند؛ صفت‌های ملیت و شکل‌های جمع نیز باید جداگانه تمرین شوند.',
    rules: [
      { label: 'مذکر و مؤنث', formulaEs: 'un chico alto · una chica alta', meaningFa: 'صفت‌های ختم‌شده به -o معمولاً برای مؤنث به -a تبدیل می‌شوند.' },
      { label: 'جمع', formulaEs: 'libros rojos · casas rojas', meaningFa: 'صفت نیز مانند اسم جمع بسته می‌شود.' },
      { label: 'صفت ختم‌شده به -e یا همخوان', formulaEs: 'un libro interesante · unas casas grandes', meaningFa: 'بسیاری از صفت‌های ختم‌شده به -e یا همخوان برای مذکر و مؤنث شکل یکسان دارند؛ جمع آن‌ها معمولاً -s یا -es است.' },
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
    titleFa: "واژه‌های پرسشی و سؤال مستقیم و غیرمستقیم",
    titleEs: "Interrogativos",
    summaryFa: "ساخت سؤال‌های بله/خیر و پرسش با qué، quién، cuál، dónde، cuándo، cómo و cuánto.",
    explanationFa: "واژه‌های پرسشی در نقش پرسشی یا تعجبی علامت تکیه می‌گیرند. سؤال مستقیم با ¿ آغاز می‌شود؛ در سؤال غیرمستقیم علامت سؤال نمی‌آید اما تکیهٔ واژهٔ پرسشی حفظ می‌شود.",
    rules: [{"label":"شخص و چیز","formulaEs":"¿Quién? · ¿Quiénes? · ¿Qué? · ¿Cuál?","meaningFa":"پرسش دربارهٔ شخص، چیستی یا انتخاب."},{"label":"مکان و جهت","formulaEs":"¿Dónde? · ¿Adónde? · ¿De dónde?","meaningFa":"پرسش دربارهٔ مکان، مقصد و مبدأ."},{"label":"زمان، روش و مقدار","formulaEs":"¿Cuándo? · ¿Cómo? · ¿Cuánto/a/os/as?","meaningFa":"پرسش دربارهٔ زمان، شیوه و مقدار."},{"label":"سؤال غیرمستقیم","formulaEs":"No sé dónde vive.","meaningFa":"بدون علامت سؤال، اما با تکیه روی واژهٔ پرسشی."}],
    examples: [{"es":"¿De dónde eres y dónde vives?","fa":"اهل کجا هستی و کجا زندگی می‌کنی؟","noteFa":"هر دو واژهٔ پرسشی تکیه دارند."},{"es":"No sé qué quieres.","fa":"نمی‌دانم چه می‌خواهی.","noteFa":"سؤال غیرمستقیم است؛ علامت سؤال ندارد."},{"es":"¿Cuál prefieres: el té o el café?","fa":"کدام را ترجیح می‌دهی: چای یا قهوه؟","noteFa":"cuál برای انتخاب از میان گزینه‌هاست."}],
    quiz: [{"questionFa":"املای درست «چرا؟» را انتخاب کن.","promptEs":"¿___ estudias español?","options":["Porque","Por qué","Porqué","Por que"],"correctIndex":1,"explanationFa":"در سؤال مستقیم por qué دو کلمه و دارای تکیه است."},{"questionFa":"جملهٔ غیرمستقیم را کامل کن.","promptEs":"No sé ___ vive Marta.","options":["donde","dónde","adonde","cuando"],"correctIndex":1,"explanationFa":"در سؤال غیرمستقیم نیز dónde تکیه دارد."}],
    sections: [{"title":"۱) سؤال مستقیم","body":"سؤال مستقیم با علامت آغازین ¿ و پایانی ? نوشته می‌شود. برای سؤال بله/خیر می‌توان همان ترتیب جمله را با آهنگ پرسشی به کار برد: ¿Hablas español?"},{"title":"۲) واژه‌های پرسشی","body":"qué چه، quién/quiénes چه کسی/چه کسانی، cuál/cuáles کدام، dónde کجا، adónde به کجا، de dónde از کجا، cuándo چه وقت، cómo چگونه و cuánto چقدر."},{"title":"۳) سؤال غیرمستقیم","body":"در No sé dónde vive یا Dime qué necesitas علامت سؤال نمی‌آید، اما واژهٔ پرسشی همچنان تکیه دارد."}],
    commonMistakes: [{"wrong":"No sé donde vive.","correct":"No sé dónde vive.","why":"واژهٔ پرسشی در سؤال غیرمستقیم هم علامت تکیه دارد."},{"wrong":"¿Porque estudias español?","correct":"¿Por qué estudias español?","why":"در پرسش علت، por qué دو کلمه و دارای تکیه است."}],
    practice: [{"question":"بپرس «خواهرت کجا کار می‌کند؟»","answer":"¿Dónde trabaja tu hermana?","translation":"خواهرت کجا کار می‌کند؟","explanation":"dónde واژهٔ پرسشی دارای تکیه است."},{"question":"بگو «نمی‌دانم چه می‌خواهی».","answer":"No sé qué quieres.","translation":"نمی‌دانم چه می‌خواهی.","explanation":"در سؤال غیرمستقیم علامت سؤال نمی‌آید."}],
  },
  {
    id: 'gr-a1-possessives-demonstratives',
    level: 'A1',
    titleFa: "صفت‌ها و ضمیرهای ملکی",
    titleEs: "Posesivos",
    summaryFa: "بیان مالکیت با mi, tu, su, nuestro و صورت‌های مستقل mío, tuyo و suyo.",
    explanationFa: "صفت‌های ملکی کوتاه پیش از اسم می‌آیند و با شمار اسم هماهنگ می‌شوند؛ صورت‌های بلند می‌توانند مستقل بیایند یا پس از اسم قرار بگیرند و با جنس و شمار اسم هماهنگ می‌شوند.",
    rules: [{"label":"صورت کوتاه","formulaEs":"mi/mis · tu/tus · su/sus","meaningFa":"پیش از اسم؛ هماهنگی فقط با شمار اسم."},{"label":"چند مالک","formulaEs":"nuestro/a/os/as · vuestro/a/os/as","meaningFa":"با جنس و شمار اسم هماهنگ می‌شوند."},{"label":"صورت مستقل","formulaEs":"Este libro es mío. · ¿Dónde está el tuyo?","meaningFa":"صورت بلند می‌تواند مستقل یا همراه حرف تعریف بیاید."}],
    examples: [{"es":"Mi hermana vive con nuestros padres.","fa":"خواهرم با والدینمان زندگی می‌کند.","noteFa":"mi با hermana مفرد و nuestros با padres مذکر جمع هماهنگ است."},{"es":"Esta mochila es mía, pero ese cuaderno es tuyo.","fa":"این کوله‌پشتی مال من است، اما آن دفتر مال توست.","noteFa":"mía و tuyo صورت‌های مستقل ملکی‌اند."},{"es":"El libro de Ana está aquí; el suyo está en la mesa.","fa":"کتاب آنا اینجاست؛ کتاب او روی میز است.","noteFa":"su/suyo می‌تواند مالکیت چند شخص را نشان دهد؛ در صورت ابهام از de + شخص استفاده کن."}],
    quiz: [{"questionFa":"شکل ملکی درست را انتخاب کن.","promptEs":"___ libros están aquí. (من)","options":["Mi","Mis","Mío","Mías"],"correctIndex":1,"explanationFa":"libros جمع است؛ بنابراین mis لازم است."},{"questionFa":"جمله را با صورت مستقل کامل کن.","promptEs":"Este bolso es ___. (مال من)","options":["mi","mío","mis","mía"],"correctIndex":1,"explanationFa":"پس از ser از صورت مستقل mío استفاده می‌شود."}],
    sections: [{"title":"۱) صورت کوتاه","body":"mi, tu, su پیش از اسم می‌آیند و فقط با شمار اسم هماهنگ می‌شوند: mi libro، mis libros، mi casa، mis casas. آن‌ها با حرف تعریف کوتاه هم‌زمان نمی‌آیند: Mi hermana، نه La mi hermana."},{"title":"۲) مالکیت ما و شماها","body":"nuestro/a/os/as و vuestro/a/os/as با جنس و شمار اسم هماهنگ می‌شوند: nuestro piso، nuestras llaves. در اسپانیای اسپانیا، vuestro برای خطاب جمع غیررسمی رایج است."},{"title":"۳) صورت‌های مستقل","body":"mío/a/os/as، tuyo/a/os/as و suyo/a/os/as می‌توانند پس از اسم یا به‌جای آن بیایند: un amigo mío؛ el mío. su و suyo ممکن است مبهم باشند؛ در صورت نیاز بگو el libro de Ana."}],
    commonMistakes: [{"wrong":"La mi hermana vive aquí.","correct":"Mi hermana vive aquí.","why":"صفت ملکی کوتاه با حرف تعریف معین پیش از یک اسم نمی‌آید."},{"wrong":"Este libro es mi.","correct":"Este libro es mío.","why":"پس از فعل ser صورت مستقل ملکی لازم است."}],
    practice: [{"question":"بگو «این کلیدها مال ما هستند».","answer":"Estas llaves son nuestras.","translation":"این کلیدها مال ما هستند.","explanation":"صورت مستقل ملکی با llaves مؤنث جمع هماهنگ می‌شود."},{"question":"بگو «یک دوست من در مادرید زندگی می‌کند».","answer":"Un amigo mío vive en Madrid.","translation":"یک دوست من در مادرید زندگی می‌کند.","explanation":"صورت بلند ملکی پس از اسم می‌آید."}],
  },
  {
    id: 'gr-a1-prepositions-contractions',
    level: 'A1',
    titleFa: "ترکیب‌های al و del",
    titleEs: "Contracciones al y del",
    summaryFa: "ترکیب اجباری a + el و de + el در اسپانیایی.",
    explanationFa: "در کاربرد عادی، a + el به al و de + el به del تبدیل می‌شود. این قاعده با la، los و las رخ نمی‌دهد؛ نام‌های رسمی مکان که El جزئی از نامشان است استثنا هستند.",
    rules: [{"label":"a + el","formulaEs":"a + el → al","meaningFa":"رفتن به مقصد یا اتصال به اسم مذکر مفرد."},{"label":"de + el","formulaEs":"de + el → del","meaningFa":"بیان مبدأ، مالکیت یا ارتباط."},{"label":"عدم ترکیب با مؤنث و جمع","formulaEs":"a la · de la · a los · de las","meaningFa":"این شکل‌ها جدا نوشته می‌شوند."},{"label":"نام خاص","formulaEs":"a El Escorial · de El Salvador","meaningFa":"اگر El بخشی از نام رسمی باشد، ترکیب انجام نمی‌شود."}],
    examples: [{"es":"Mañana vamos al teatro.","fa":"فردا به تئاتر می‌رویم.","noteFa":"a + el teatro به al teatro تبدیل شده است."},{"es":"La llave del estudio está en mi bolso.","fa":"کلید استودیو در کیف من است.","noteFa":"de + el estudio به del estudio تبدیل شده است."},{"es":"Voy a la biblioteca y después al museo.","fa":"به کتابخانه می‌روم و بعد به موزه.","noteFa":"a la جدا می‌ماند، اما a + el به al تبدیل می‌شود."}],
    quiz: [{"questionFa":"شکل درست را انتخاب کن.","promptEs":"Voy ___ supermercado.","options":["a el","al","del","de el"],"correctIndex":1,"explanationFa":"a + el به al تبدیل می‌شود."},{"questionFa":"کدام شکل درست است؟","promptEs":"Vengo ___ trabajo.","options":["de el","del","a el","al"],"correctIndex":1,"explanationFa":"de + el به del تبدیل می‌شود."}],
    sections: [{"title":"۱) دو ترکیب","body":"a + el همیشه به al و de + el به del تبدیل می‌شود: Voy al cine؛ Vengo del trabajo."},{"title":"۲) با دیگر حرف‌های تعریف","body":"با la، los و las ترکیب نداریم: a la universidad، de los amigos، a las ocho."},{"title":"۳) نام‌های خاص","body":"اگر El بخشی از نام رسمی باشد، ترکیب انجام نمی‌شود: a El Escorial و de El Salvador."}],
    commonMistakes: [{"wrong":"Voy a el museo.","correct":"Voy al museo.","why":"a + el باید به al تبدیل شود."},{"wrong":"Vengo de el trabajo.","correct":"Vengo del trabajo.","why":"de + el باید به del تبدیل شود."}],
    practice: [{"question":"بگو «از بازار برمی‌گردم».","answer":"Vuelvo del mercado.","translation":"از بازار برمی‌گردم.","explanation":"de + el mercado به del تبدیل می‌شود."},{"question":"بگو «به موزه می‌روم».","answer":"Voy al museo.","translation":"به موزه می‌روم.","explanation":"a + el museo به al تبدیل می‌شود."}],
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
    titleFa: 'ضمیرهای موصولی پیشرفته: el que، el cual و lo que',
    titleEs: 'Relativos avanzados: el que, el cual y lo que',
    summaryFa: 'کاربرد el que، el cual، lo que و lo cual برای مرجع‌های مشخص و ارجاع به یک ایدهٔ کامل؛ cuyo فقط در یادداشت تکمیلیِ فراتر از B2 معرفی می‌شود.',
    explanationFa: 'در سطح پیشرفته، فقط que و quien کافی نیستند. el que و el cual و صورت‌های جنس و شمار آن‌ها در بافت‌های رسمی و به‌ویژه پس از حرف اضافه به کار می‌روند؛ lo que و lo cual به یک مفهوم یا کل جمله اشاره می‌کنند. ضمیر ملکی موصولی cuyo در PCIC در سطح C1 بررسی می‌شود و نباید به‌عنوان الزام B2 ارزیابی شود.',
    rules: [
      { label: 'صورت‌های el que', formulaEs: 'el que · la que · los que · las que', meaningFa: 'برای اشخاص و چیزها، به‌ویژه پس از حرف اضافه.' },
      { label: 'صورت‌های el cual', formulaEs: 'el cual · la cual · los cuales · las cuales', meaningFa: 'در بافت رسمی و جمله‌های توضیحی یا پس از حرف اضافه.' },
      { label: 'ارجاع به کل ایده', formulaEs: 'lo que + oración · lo cual + oración', meaningFa: 'برای اشاره به یک مفهوم یا کل گزارهٔ پیشین.' },
      { label: 'حفظ حرف اضافه', formulaEs: 'la persona con quien trabajo · el tema del que hablamos', meaningFa: 'حرف اضافهٔ موردنیاز فعل در جملهٔ موصولی باقی می‌ماند.' },
    ],
    examples: [
      { es: 'La propuesta sobre la cual hablamos ayer sigue vigente.', fa: 'پیشنهادی که دیروز درباره‌اش صحبت کردیم همچنان معتبر است.', noteFa: 'la cual با اسم مؤنث مفرد propuesta هماهنگ شده است.' },
      { es: 'No entendí lo que querías decir.', fa: 'متوجه نشدم منظورت چه بود.', noteFa: 'lo que به محتوای نامشخص جملهٔ وابسته اشاره می‌کند.' },
      { es: 'El proyecto, el cual presentamos ayer, ha sido aprobado.', fa: 'پروژه‌ای که دیروز ارائه کردیم تأیید شده است.', noteFa: 'el cual در جملهٔ توضیحی رسمی به کار رفته است.' },
    ],
    quiz: [
      { questionFa: 'برای اسم مؤنث مفرد پس از حرف اضافه، شکل درست را انتخاب کن.', promptEs: 'La propuesta sobre ___ hablamos...', options: ['el cual', 'la cual', 'lo que', 'quien'], correctIndex: 1, explanationFa: 'la cual با مرجع مؤنث مفرد propuesta هماهنگ می‌شود.' },
      { questionFa: 'برای اشاره به کل ایده، کدام درست است؟', promptEs: 'No recuerdo ___ me contaste.', options: ['lo que', 'el cual', 'la que', 'quien'], correctIndex: 0, explanationFa: 'lo que به معنی «آنچه» به کل محتوای گفته‌شده اشاره می‌کند.' },
    ],
    sections: [
      { title: '۱) el que و صورت‌های آن', body: 'el que، la que، los que و las que با مرجع از نظر جنس و شمار هماهنگ می‌شوند و به‌ویژه پس از حرف اضافه کاربرد دارند: la persona con la que trabajo؛ el tema del que hablamos.' },
      { title: '۲) el cual و صورت‌هایش', body: 'el cual، la cual، los cuales و las cuales در زبان رسمی‌تر، جمله‌های توضیحی یا پس از حرف اضافه می‌آیند: el proyecto sobre el cual hablamos. شکل آن با مرجع هماهنگ است.' },
      { title: '۳) lo que و lo cual', body: 'lo que به محتوای نامشخص اشاره می‌کند: No entiendo lo que dices. lo cual معمولاً به کل گزارهٔ پیشین ارجاع می‌دهد: Llegó tarde, lo cual nos sorprendió.' },
      { title: '۴) نکتهٔ فراتر از B2', body: 'cuyo/a/os/as ضمیر موصولی ملکی است و با اسم بعد از خود هماهنگ می‌شود. این ساختار را می‌توان به‌عنوان آشنایی تکمیلی دید، اما در این دوره جزو اهداف الزامی B2 نیست و در PCIC در سطح بالاتر بررسی می‌شود.' },
    ],
    commonMistakes: [
      { wrong: 'La propuesta sobre que hablamos.', correct: 'La propuesta sobre la que hablamos.', why: 'پس از حرف اضافه، صورت هماهنگ‌شدهٔ el que یا el cual به کار می‌رود.' },
      { wrong: 'No entiendo el que dices.', correct: 'No entiendo lo que dices.', why: 'برای ارجاع به یک محتوای نامشخص از lo que استفاده می‌کنیم.' },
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
  },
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

  {
    id: 'gr-a1-demonstratives',
    level: 'A1',
    titleFa: "صفت‌ها و ضمیرهای اشاره",
    titleEs: "Demostrativos",
    summaryFa: "اشاره به افراد و اشیا نزدیک، میانه یا دور و استفاده از شکل‌های خنثی.",
    explanationFa: "اشاره‌گرها پیش از اسم با جنس و شمار آن هماهنگ می‌شوند. شکل‌های خنثی esto، eso و aquello به موضوع یا چیز نامشخص اشاره می‌کنند و پیش از اسم نمی‌آیند.",
    rules: [{"label":"نزدیک","formulaEs":"este · esta · estos · estas","meaningFa":"نزدیک گوینده."},{"label":"فاصلهٔ میانه","formulaEs":"ese · esa · esos · esas","meaningFa":"نزدیک مخاطب یا در فاصلهٔ میانه."},{"label":"دور","formulaEs":"aquel · aquella · aquellos · aquellas","meaningFa":"دور از گوینده و مخاطب."},{"label":"خنثی","formulaEs":"esto · eso · aquello","meaningFa":"اشاره به موضوع یا چیز نامشخص؛ بدون اسم پس از خود."}],
    examples: [{"es":"Esta mochila es nueva y aquellos zapatos son caros.","fa":"این کوله‌پشتی نو است و آن کفش‌های دور گران هستند.","noteFa":"اشاره‌گر با جنس و شمار اسم هماهنگ می‌شود."},{"es":"¿Qué es eso que tienes en la mano?","fa":"آن چیزی که در دستت داری چیست؟","noteFa":"eso شکل خنثی است و پیش از اسم نمی‌آید."},{"es":"Aquel edificio es el museo.","fa":"آن ساختمان دور موزه است.","noteFa":"aquel برای اسم مذکر مفرد به کار می‌رود."}],
    quiz: [{"questionFa":"برای «این خانه» کدام درست است؟","promptEs":"___ casa es antigua.","options":["Este","Esta","Esto","Estos"],"correctIndex":1,"explanationFa":"casa مؤنث مفرد است؛ esta درست است."},{"questionFa":"کدام شکل خنثی است؟","promptEs":"No entiendo ___.","options":["ese","esa","eso","esos"],"correctIndex":2,"explanationFa":"برای اشاره به یک موضوع نامشخص از eso استفاده می‌کنیم."}],
    sections: [{"title":"۱) سه فاصله","body":"este/esta برای نزدیک گوینده، ese/esa برای نزدیک مخاطب یا فاصلهٔ میانه و aquel/aquella برای دورتر است. شکل‌ها با اسم از نظر جنس و شمار هماهنگ می‌شوند."},{"title":"۲) شکل‌های خنثی","body":"esto، eso و aquello به ایده، موقعیت یا شیء نامشخص اشاره می‌کنند: ¿Qué es eso?؛ Esto es importante. آن‌ها پیش از اسم نمی‌آیند."},{"title":"۳) اشارهٔ زمانی و متنی","body":"اشاره‌گرها می‌توانند زمان یا مرجع قبلی را نیز نشان دهند: esta tarde، aquel día؛ Luis llamó a Ana, pero esta no contestó."}],
    commonMistakes: [{"wrong":"Esto libro es interesante.","correct":"Este libro es interesante.","why":"esto خنثی است و پیش از اسم نمی‌آید."},{"wrong":"Esta libros son caros.","correct":"Estos libros son caros.","why":"libros مذکر جمع است؛ estos لازم است."}],
    practice: [{"question":"بگو «آن خانهٔ دور سفید است».","answer":"Aquella casa es blanca.","translation":"آن خانهٔ دور سفید است.","explanation":"aquella با casa مؤنث مفرد هماهنگ می‌شود."},{"question":"بگو «این چیست؟» و به چیزی نامشخص اشاره کن.","answer":"¿Qué es esto?","translation":"این چیست؟","explanation":"esto شکل خنثی اشاره است."}],
  },
  {
    id: 'gr-a1-negation',
    level: 'A1',
    titleFa: "منفی‌سازی و واژه‌های منفی",
    titleEs: "Negación",
    summaryFa: "منفی‌کردن جمله با no و استفاده از nada، nadie، nunca، tampoco و ni.",
    explanationFa: "در اسپانیایی معیار، واژهٔ منفی پس از فعل معمولاً با no همراه می‌شود؛ اگر واژهٔ منفی پیش از فعل بیاید، no نمی‌آید. این الگو منفی دوگانهٔ دستوری است و خطا محسوب نمی‌شود.",
    rules: [{"label":"منفی پایه","formulaEs":"no + verbo","meaningFa":"no پیش از فعل صرف‌شده می‌آید."},{"label":"منفی پس از فعل","formulaEs":"No veo a nadie. · No tengo nada.","meaningFa":"no همراه با واژهٔ منفی پس از فعل."},{"label":"منفی پیش از فعل","formulaEs":"Nadie viene. · Nunca fumo.","meaningFa":"اگر واژهٔ منفی پیش از فعل بیاید، no حذف می‌شود."},{"label":"موافقت منفی","formulaEs":"Yo tampoco.","meaningFa":"برای گفتن «من هم نه»."}],
    examples: [{"es":"Hoy no trabajo.","fa":"امروز کار نمی‌کنم.","noteFa":"no پیش از فعل آمده است."},{"es":"No conozco a nadie en esta ciudad.","fa":"در این شهر کسی را نمی‌شناسم.","noteFa":"no و nadie با هم منفی دوگانه می‌سازند."},{"es":"Nunca desayuno tarde.","fa":"هیچ‌وقت دیر صبحانه نمی‌خورم.","noteFa":"وقتی nunca پیش از فعل بیاید، no لازم نیست."}],
    quiz: [{"questionFa":"جمله را منفی کن.","promptEs":"___ tengo nada.","options":["No","Nunca no","Nada no","No tengo no"],"correctIndex":0,"explanationFa":"الگوی درست no + فعل + nada است."},{"questionFa":"کدام جمله درست است؟","promptEs":"___ viene hoy.","options":["Nadie","No nadie","Nunca no","Nada"],"correctIndex":0,"explanationFa":"وقتی nadie پیش از فعل می‌آید، no نمی‌آید."}],
    sections: [{"title":"۱) no پیش از فعل","body":"برای منفی‌کردن ساده، no را بلافاصله پیش از فعل صرف‌شده قرار بده: No entiendo؛ No vivimos aquí."},{"title":"۲) واژه‌های منفی","body":"nada (هیچ‌چیز)، nadie (هیچ‌کس)، nunca/jamás (هرگز)، tampoco (هم نه) و ni (نه... و نه...). پس از فعل: No veo a nadie؛ پیش از فعل: Nadie viene."},{"title":"۳) منفی دوگانه","body":"در اسپانیایی، وجود no و یک واژهٔ منفی در یک جمله معمولاً ساختار استاندارد است: No he visto nada. این ساختار را با منفی‌سازی انگلیسی اشتباه نگیر."}],
    commonMistakes: [{"wrong":"Veo nadie.","correct":"No veo a nadie.","why":"برای منفی‌کردن جمله، no لازم است و nadie پس از فعل می‌آید؛ مفعول شخص نیز a می‌گیرد."},{"wrong":"Nunca no voy.","correct":"Nunca voy.","why":"وقتی واژهٔ منفی پیش از فعل قرار می‌گیرد، no حذف می‌شود."}],
    practice: [{"question":"بگو «هیچ‌کس اینجا زندگی نمی‌کند».","answer":"Nadie vive aquí.","translation":"هیچ‌کس اینجا زندگی نمی‌کند.","explanation":"nadie پیش از فعل آمده و no لازم نیست."},{"question":"بگو «امروز هیچ‌چیز نمی‌خرم».","answer":"Hoy no compro nada.","translation":"امروز هیچ‌چیز نمی‌خرم.","explanation":"no پیش از فعل و nada پس از آن می‌آید."}],
  },
  {
    id: 'gr-a1-personal-a',
    level: 'A1',
    titleFa: "حرف a شخصی برای مفعول مستقیم",
    titleEs: "La a personal",
    summaryFa: "تشخیص حرف a پیش از مفعول مستقیم شخص مشخص از a مقصد حرکت.",
    explanationFa: "در اسپانیایی، مفعول مستقیمِ شخص مشخص معمولاً با a معرفی می‌شود. این a با حرف اضافهٔ مقصد یکسان نیست. با اشیا به‌طور معمول نمی‌آید و در برخی کاربردها با حیوانات و اشخاص نامشخص محدودیت‌ها و استثناهایی دارد.",
    rules: [{"label":"شخص مشخص","formulaEs":"Veo a Marta. · Conozco al profesor.","meaningFa":"a پیش از مفعول مستقیم شخص مشخص می‌آید."},{"label":"شیء","formulaEs":"Veo la casa.","meaningFa":"برای شیء معمولاً a شخصی به کار نمی‌رود."},{"label":"ضمیر مفعولی","formulaEs":"La veo. · Lo conozco.","meaningFa":"وقتی مفعول با ضمیر مستقیم بیان شود، a تکرار نمی‌شود."}],
    examples: [{"es":"Ayer vi a tu hermana.","fa":"دیروز خواهرت را دیدم.","noteFa":"tu hermana شخص مشخص و مفعول مستقیم است."},{"es":"Conozco al profesor de español.","fa":"استاد اسپانیایی را می‌شناسم.","noteFa":"a + el در اینجا به al تبدیل می‌شود."},{"es":"Veo la estación desde aquí.","fa":"از اینجا ایستگاه را می‌بینم.","noteFa":"برای یک مکان/شیء به‌عنوان مفعول مستقیم a شخصی نمی‌آید."}],
    quiz: [{"questionFa":"جمله را کامل کن.","promptEs":"Conozco ___ profesora.","options":["a la","al","de la","en la"],"correctIndex":0,"explanationFa":"مفعول مستقیم شخص مشخص با a + la می‌آید."},{"questionFa":"کدام جمله درست است؟","promptEs":"___ veo todos los días. (Marta)","options":["La","A la","Le","Al"],"correctIndex":0,"explanationFa":"وقتی ضمیر مفعولی مستقیم la استفاده می‌شود، a شخصی جداگانه نمی‌آید."}],
    sections: [{"title":"۱) کاربرد اصلی","body":"پیش از مفعول مستقیمِ شخص مشخص a می‌آید: Veo a Ana؛ Busco al médico. این a نشانگر مفعول مستقیم است، نه مقصد."},{"title":"۲) تفاوت با مقصد","body":"Voy a Madrid یعنی مقصد حرکت؛ Veo a Marta یعنی شخصی که می‌بینم. هر دو a دارند اما نقش دستوری متفاوت است."},{"title":"۳) محدودیت‌ها","body":"برای اشیا معمولاً a نمی‌آید. با حیوانات، گروه‌های نامشخص و فعل‌هایی مثل tener کاربرد وابسته به معنا و مشخص‌بودن است؛ قاعدهٔ «هر انسان همیشه a می‌گیرد» بیش از حد ساده‌سازی است."}],
    commonMistakes: [{"wrong":"Veo la Marta.","correct":"Veo a Marta.","why":"نام شخص مشخص به‌عنوان مفعول مستقیم با a می‌آید."},{"wrong":"Veo a la casa.","correct":"Veo la casa.","why":"a شخصی برای مفعول مستقیمِ شیء معمولاً استفاده نمی‌شود."}],
    practice: [{"question":"بگو «مارتا را می‌شناسم».","answer":"Conozco a Marta.","translation":"مارتا را می‌شناسم.","explanation":"a پیش از مفعول مستقیم شخص مشخص می‌آید."},{"question":"بگو «کتاب را می‌بینم».","answer":"Veo el libro.","translation":"کتاب را می‌بینم.","explanation":"برای مفعول مستقیم شیء a شخصی نمی‌آید."}],
  },
  {
    id: 'gr-a1-noun-gender',
    level: 'A1',
    titleFa: 'جنس دستوری اسم‌ها',
    titleEs: 'El género de los sustantivos',
    summaryFa: 'شناخت اسم‌های مذکر و مؤنث، الگوهای رایج و استثناهای مهم.',
    explanationFa: 'اسم‌های اسپانیایی جنس دستوری دارند و باید همراه حرف تعریف یاد گرفته شوند. پایان -o اغلب مذکر و -a اغلب مؤنث است، اما این فقط یک راهنمای اولیه است و استثناهای زیادی دارد.',
    rules: [
      { label: 'الگوی رایج', formulaEs: 'el libro · la casa', meaningFa: 'بسیاری از اسم‌های -o مذکر و بسیاری از اسم‌های -a مؤنث‌اند.' },
      { label: 'مذکرهای ختم‌شده به -ma', formulaEs: 'el problema · el sistema · el tema', meaningFa: 'بسیاری از واژه‌های یونانی‌تبارِ ختم‌شده به -ma مذکرند.' },
      { label: 'مؤنث‌های ختم‌شده به -o', formulaEs: 'la mano · la foto · la moto', meaningFa: 'برخی استثناهای پرکاربرد مؤنث‌اند.' },
      { label: 'جنس مشترک', formulaEs: 'el artista · la artista', meaningFa: 'برای بعضی اسم‌های اشخاص، حرف تعریف جنس را مشخص می‌کند.' }
    ],
    examples: [
      { es: 'El problema es difícil, pero la solución es sencilla.', fa: 'مسئله دشوار است، اما راه‌حل ساده است.', noteFa: 'problema مذکر و solución مؤنث است.' },
      { es: 'La mano derecha está fría.', fa: 'دست راست سرد است.', noteFa: 'mano با وجود پایان -o مؤنث است.' },
      { es: 'Mi hermana es artista y mi hermano también es artista.', fa: 'خواهرم هنرمند است و برادرم هم هنرمند است.', noteFa: 'اسم artista تغییر نمی‌کند؛ حرف تعریف یا مرجع جنس را روشن می‌کند.' }
    ],
    quiz: [
      { questionFa: 'حرف تعریف درست را انتخاب کن.', promptEs: '___ problema es urgente.', options: ['La', 'El', 'Una', 'Las'], correctIndex: 1, explanationFa: 'problema مذکر است: el problema.' },
      { questionFa: 'کدام اسم مؤنث است؟', promptEs: '___ mano está limpia.', options: ['El', 'La', 'Los', 'Un'], correctIndex: 1, explanationFa: 'mano یک استثنای مؤنثِ ختم‌شده به -o است.' }
    ],
    sections: [
      { title: '۱) اسم را با حرف تعریف حفظ کن', body: 'به‌جای حفظ‌کردن libro به‌تنهایی، el libro را یاد بگیر. حرف تعریف جنس دستوری را روشن می‌کند و به حافظه کمک می‌کند.' },
      { title: '۲) الگوها راهنما هستند، نه قانون قطعی', body: 'پایان -o معمولاً مذکر و -a معمولاً مؤنث است؛ اما el día و el mapa مذکرند و la mano و la foto مؤنث‌اند. واژه‌های ختم‌شده به -e یا همخوان ممکن است هر دو جنس را داشته باشند.' },
      { title: '۳) اسم‌های اشخاص', body: 'بعضی اسم‌ها با تغییر پایان جنس را نشان می‌دهند: el profesor / la profesora. بعضی شکل ثابتی دارند و حرف تعریف تعیین‌کننده است: el artista / la artista.' }
    ],
    commonMistakes: [
      { wrong: 'la problema', correct: 'el problema', why: 'problema از اسم‌های مذکرِ ختم‌شده به -ma است.' },
      { wrong: 'el mano', correct: 'la mano', why: 'mano یک استثنای مؤنث است.' }
    ],
    practice: [
      { question: 'جنس اسم‌ها را با حرف تعریف بنویس: problema، mano، ciudad.', answer: 'el problema · la mano · la ciudad', translation: 'مسئله · دست · شهر', explanation: 'جنس اسم را همراه واژه حفظ کن.' },
      { question: 'یک جمله با el artista و یک جمله با la artista بساز.', answer: 'El artista trabaja aquí. / La artista trabaja aquí.', translation: 'هنرمند مرد اینجا کار می‌کند. / هنرمند زن اینجا کار می‌کند.', explanation: 'اسم artista تغییر نمی‌کند؛ حرف تعریف جنس را نشان می‌دهد.' }
    ]
  },
  {
    id: 'gr-a1-adjective-position',
    level: 'A1',
    titleFa: 'جایگاه صفت در جمله',
    titleEs: 'La posición del adjetivo',
    summaryFa: 'جای معمول صفت پس از اسم و آشنایی با تفاوت معنایی در برخی صفت‌های پیش از اسم.',
    explanationFa: 'در اسپانیایی، صفت توصیفی در کاربرد خنثی معمولاً پس از اسم می‌آید. بعضی صفت‌های پرکاربرد می‌توانند پیش از اسم قرار بگیرند و در برخی موارد معنا، تأکید یا برداشت گوینده را تغییر دهند.',
    rules: [
      { label: 'جای معمول', formulaEs: 'una casa blanca · un libro interesante', meaningFa: 'صفت توصیفی معمولاً پس از اسم می‌آید.' },
      { label: 'صفت پیش از اسم', formulaEs: 'un buen día · una gran idea', meaningFa: 'برخی صفت‌های رایج پیش از اسم می‌آیند و شکل کوتاه می‌گیرند.' },
      { label: 'تفاوت معنا', formulaEs: 'un viejo amigo · un amigo viejo', meaningFa: 'جای صفت گاهی برداشت معنایی را تغییر می‌دهد.' }
    ],
    examples: [
      { es: 'Vivo en una ciudad pequeña.', fa: 'در شهری کوچک زندگی می‌کنم.', noteFa: 'صفت توصیفی پس از اسم آمده است.' },
      { es: 'Hoy es un buen día.', fa: 'امروز روز خوبی است.', noteFa: 'bueno پیش از اسم مذکر مفرد به buen تبدیل شده است.' },
      { es: 'Es una gran oportunidad.', fa: 'این فرصت بزرگی است.', noteFa: 'grande پیش از اسم مفرد معمولاً به gran کوتاه می‌شود.' }
    ],
    quiz: [
      { questionFa: 'جای طبیعی صفت را انتخاب کن.', promptEs: 'Es una película ___.', options: ['interesante', 'interesantes', 'interesanto', 'interesanta'], correctIndex: 0, explanationFa: 'صفت پس از اسم می‌آید و با آن از نظر شمار هماهنگ است.' },
      { questionFa: 'شکل کوتاه درست را انتخاب کن.', promptEs: 'Fue un ___ día.', options: ['bueno', 'buen', 'buena', 'buenos'], correctIndex: 1, explanationFa: 'bueno پیش از اسم مذکر مفرد به buen تبدیل می‌شود.' }
    ],
    sections: [
      { title: '۱) صفت پس از اسم', body: 'در توصیف خنثی معمولاً اسم اول و صفت بعد از آن می‌آید: una mesa redonda، un coche nuevo، unas calles estrechas.' },
      { title: '۲) بعضی صفت‌ها پیش از اسم', body: 'bueno و malo پیش از اسم مذکر مفرد به buen و mal تبدیل می‌شوند: un buen amigo، un mal día. grande پیش از اسم مفرد معمولاً به gran تبدیل می‌شود: una gran artista.' },
      { title: '۳) جابه‌جایی می‌تواند معنا را تغییر دهد', body: 'un viejo amigo معمولاً یعنی دوست قدیمی؛ un amigo viejo یعنی دوستی که سن بالایی دارد. جایگاه صفت را فقط با ترجمهٔ فارسی حدس نزن.' }
    ],
    commonMistakes: [
      { wrong: 'un bueno amigo', correct: 'un buen amigo', why: 'bueno پیش از اسم مذکر مفرد به buen کوتاه می‌شود.' }
    ],
    practice: [
      { question: 'با buen بگو «یک دوست خوب».', answer: 'un buen amigo', translation: 'یک دوست خوب', explanation: 'bueno پیش از اسم مذکر مفرد کوتاه می‌شود.' },
      { question: 'جمله را با صفت پس از اسم بساز: «یک خانهٔ بزرگ».', answer: 'una casa grande', translation: 'یک خانهٔ بزرگ', explanation: 'جای خنثی و رایج صفت پس از اسم است.' }
    ]
  },
  {
    "id": "gr-a1-el-tiempo",
    "level": "A1",
    "titleFa": "آب‌وهوا و توصیف وضعیت هوا",
    "titleEs": "El tiempo atmosférico: describir y preguntar",
    "summaryFa": "پرسیدن وضعیت هوا و صحبت درباره آفتاب، باران، باد، دما، فصل‌ها و پیش‌بینی ساده.",
    "explanationFa": "برای صحبت درباره آب‌وهوا در اسپانیایی از چند ساخت غیرشخصی استفاده می‌کنیم. Hace برای دما و برخی پدیده‌ها (hace frío، hace viento)، está برای وضعیت فعلی آسمان یا فرایند در جریان (está nublado، está lloviendo) و hay برای وجود پدیده‌ها (hay niebla، hay tormenta) به کار می‌رود. برای پرسیدن می‌گوییم ¿Qué tiempo hace? و برای پیش‌بینی می‌توان از ir a + infinitivo استفاده کرد.",
    "rules": [
      {
        "label": "پرسیدن وضعیت هوا",
        "formulaEs": "¿Qué tiempo hace hoy? · ¿Cómo está el tiempo?",
        "meaningFa": "هر دو سؤال برای پرسیدن وضعیت فعلی هوا طبیعی‌اند."
      },
      {
        "label": "ساخت hace",
        "formulaEs": "hace sol · hace frío · hace calor · hace viento · hace buen/mal tiempo",
        "meaningFa": "برای آفتاب، دما، باد و خوب یا بد بودن هوا از hace استفاده می‌شود."
      },
      {
        "label": "ساخت está",
        "formulaEs": "está nublado · está despejado · está lloviendo · está nevando",
        "meaningFa": "برای وضعیت آسمان و بعضی کارهای در حال وقوع از estar استفاده می‌کنیم."
      },
      {
        "label": "ساخت hay",
        "formulaEs": "hay niebla · hay nubes · hay tormenta",
        "meaningFa": "برای گفتن اینکه پدیده‌ای در محیط وجود دارد از hay استفاده می‌شود."
      },
      {
        "label": "پیش‌بینی نزدیک",
        "formulaEs": "Mañana va a llover. · ¿Qué tiempo va a hacer?",
        "meaningFa": "ir a + مصدر برای پیش‌بینی نزدیک یا برنامه آینده کاربرد دارد."
      }
    ],
    "examples": [
      {
        "es": "¿Qué tiempo hace hoy en Madrid?",
        "fa": "امروز در مادرید هوا چطور است؟",
        "noteFa": "سؤال رایج برای پرسیدن وضعیت هوا."
      },
      {
        "es": "Hace bastante frío y está lloviendo.",
        "fa": "هوا نسبتاً سرد است و باران می‌بارد.",
        "noteFa": "برای سرما از hace و برای بارانِ در حال باریدن از está استفاده شده است."
      },
      {
        "es": "Mañana va a hacer sol, pero por la tarde habrá tormenta.",
        "fa": "فردا هوا آفتابی خواهد بود، اما بعدازظهر طوفان می‌شود.",
        "noteFa": "پیش‌بینی آینده با va a hacer و habrá."
      }
    ],
    "quiz": [
      {
        "questionFa": "برای گفتن «هوا سرد است» کدام عبارت طبیعی است؟",
        "promptEs": "En invierno ___ frío.",
        "options": [
          "está",
          "hace",
          "hay"
        ],
        "correctIndex": 1,
        "explanationFa": "برای دمای هوا از hace frío استفاده می‌کنیم."
      },
      {
        "questionFa": "جمله را با ساخت درست کامل کن.",
        "promptEs": "Ahora ___ lloviendo.",
        "options": [
          "hay",
          "hace",
          "está"
        ],
        "correctIndex": 2,
        "explanationFa": "برای عمل در حال وقوع از estar + gerundio استفاده می‌شود: está lloviendo."
      },
      {
        "questionFa": "کدام سؤال برای پرسیدن وضعیت هوا درست است؟",
        "promptEs": "___",
        "options": [
          "¿Qué tiempo hace?",
          "¿Cuánto tiempo tienes?",
          "¿Qué hora hace?"
        ],
        "correctIndex": 0,
        "explanationFa": "¿Qué tiempo hace? یعنی «هوا چطور است؟»؛ ¿Cuánto tiempo tienes? درباره زمانِ در اختیار است."
      }
    ],
    "sections": [
      {
        "title": "۱) سه ساخت اصلی را از هم جدا کن",
        "body": "Hace frío، hace calor، hace viento و hace sol را به‌عنوان عبارت‌های ثابت یاد بگیر. برای آسمان می‌گویی está nublado یا está despejado. برای پدیده‌ای که وجود دارد می‌گویی hay niebla، hay nubes یا hay tormenta."
      },
      {
        "title": "۲) درباره باران و برف صحبت کن",
        "body": "برای وضعیت در جریان از estar + gerundio استفاده کن: Está lloviendo؛ Está nevando. برای پیش‌بینی می‌توانی بگویی Va a llover یا Va a nevar. دقت کن: está lloviendo یعنی الان باران می‌بارد؛ va a llover یعنی قرار است باران ببارد."
      },
      {
        "title": "۳) سؤال‌های طبیعی درباره هوا",
        "body": "¿Qué tiempo hace hoy?، ¿Qué tiempo va a hacer mañana?، ¿Hace mucho frío? و ¿Va a llover este fin de semana? از سؤال‌های روزمره‌اند. برای پاسخ می‌توانی از bastante، un poco، mucho و nada استفاده کنی."
      },
      {
        "title": "۴) فصل و دما",
        "body": "فصل‌ها: la primavera، el verano، el otoño، el invierno. برای گفتن اینکه در فصلی هوا معمولاً چگونه است: En verano hace calor؛ En otoño suele llover. برای دما: Hay 20 grados؛ Estamos a 20 grados."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "Está frío hoy.",
        "correct": "Hace frío hoy.",
        "why": "برای توصیف دمای هوا از hace frío استفاده می‌کنیم. اما El café está frío درست است، چون درباره دمای یک شیء مشخص حرف می‌زنیم."
      },
      {
        "wrong": "Hace lloviendo.",
        "correct": "Está lloviendo.",
        "why": "برای عمل در حال وقوع از estar + gerundio استفاده می‌شود."
      },
      {
        "wrong": "¿Cómo tiempo hace?",
        "correct": "¿Qué tiempo hace?",
        "why": "عبارت پرسشی ثابت و رایج ¿Qué tiempo hace? است."
      }
    ],
    "practice": [
      {
        "question": "بگو «امروز هوا آفتابی است، اما فردا باران می‌بارد».",
        "answer": "Hoy hace sol, pero mañana va a llover.",
        "translation": "امروز هوا آفتابی است، اما فردا باران خواهد بارید.",
        "explanation": "برای آفتابی بودن از hace sol و برای پیش‌بینی از va a + infinitivo استفاده می‌شود."
      },
      {
        "question": "بپرس «آخر هفته هوا چطور خواهد بود؟».",
        "answer": "¿Qué tiempo va a hacer este fin de semana?",
        "translation": "آخر هفته هوا چطور خواهد بود؟",
        "explanation": "برای پیش‌بینی آینده از va a hacer استفاده کن."
      }
    ]
  },
  {
    "id": "gr-a1-pedir-ayuda",
    "level": "A1",
    "titleFa": "درخواست کمک و پیشنهاد کمک",
    "titleEs": "Pedir y ofrecer ayuda",
    "summaryFa": "درخواست مؤدبانه کمک، پیشنهاد کمک به دیگران و پاسخ مثبت یا منفی طبیعی.",
    "explanationFa": "برای درخواست کمک می‌توانی از poder + infinitivo استفاده کنی: ¿Puedes ayudarme? یا ¿Me puedes ayudar? ضمیر مفعولی me پیش از فعل صرف‌شده می‌آید یا به مصدر می‌چسبد. برای خطاب رسمی از usted و صرف سوم‌شخص استفاده می‌شود: ¿Puede ayudarme? برای پیشنهاد کمک از ¿Te ayudo? و ¿Necesitas ayuda? استفاده کن.",
    "rules": [
      {
        "label": "درخواست غیررسمی",
        "formulaEs": "¿Me puedes ayudar? · ¿Puedes ayudarme?",
        "meaningFa": "ضمیر me می‌تواند پیش از فعل صرف‌شده یا به مصدر متصل شود."
      },
      {
        "label": "درخواست رسمی",
        "formulaEs": "¿Puede ayudarme, por favor? · ¿Me puede ayudar?",
        "meaningFa": "برای usted فعل در سوم‌شخص مفرد صرف می‌شود."
      },
      {
        "label": "پیشنهاد کمک",
        "formulaEs": "¿Te ayudo? · ¿Necesitas ayuda? · ¿Quieres que te ayude?",
        "meaningFa": "دو عبارت اول ساده و مناسب A1 هستند؛ ساخت سوم یک نمونه پیشرفته‌تر با subjuntivo است."
      },
      {
        "label": "پاسخ مؤدبانه",
        "formulaEs": "Sí, gracias. · Muchas gracias. · Lo siento, ahora no puedo.",
        "meaningFa": "تشکر یا رد مؤدبانه درخواست را طبیعی‌تر می‌کند."
      }
    ],
    "examples": [
      {
        "es": "Perdona, ¿me puedes ayudar con esta maleta?",
        "fa": "ببخشید، می‌توانی برای این چمدان کمکم کنی؟",
        "noteFa": "درخواست غیررسمی با poder و ضمیر me."
      },
      {
        "es": "Disculpe, ¿puede decirme dónde está la estación?",
        "fa": "ببخشید، ممکن است به من بگویید ایستگاه کجاست؟",
        "noteFa": "خطاب رسمی usted با puede."
      },
      {
        "es": "¿Necesitas ayuda? Puedo llevar esas cajas.",
        "fa": "کمک لازم داری؟ می‌توانم آن جعبه‌ها را ببرم.",
        "noteFa": "پیشنهاد کمک و توانایی با puedo."
      }
    ],
    "quiz": [
      {
        "questionFa": "شکل طبیعی درخواست کمک را انتخاب کن.",
        "promptEs": "¿___ ayudarme, por favor?",
        "options": [
          "Puedes",
          "Puede de",
          "Tienes"
        ],
        "correctIndex": 0,
        "explanationFa": "برای درخواست غیررسمی از ¿Puedes ayudarme? استفاده می‌کنیم."
      },
      {
        "questionFa": "برای خطاب رسمی کدام گزینه درست است؟",
        "promptEs": "Disculpe, ¿___ ayudarme?",
        "options": [
          "puedes",
          "puede",
          "podéis"
        ],
        "correctIndex": 1,
        "explanationFa": "در خطاب رسمی usted فعل به شکل سوم‌شخص مفرد می‌آید: puede."
      },
      {
        "questionFa": "کدام عبارت پیشنهاد کمک می‌دهد؟",
        "promptEs": "",
        "options": [
          "¿Te ayudo?",
          "No lo sé.",
          "¿Qué hora es?"
        ],
        "correctIndex": 0,
        "explanationFa": "¿Te ayudo? یعنی «کمکت کنم؟»"
      }
    ],
    "sections": [
      {
        "title": "۱) دو جایگاه درست برای ضمیر",
        "body": "هر دو جمله درست‌اند: ¿Me puedes ayudar? و ¿Puedes ayudarme? وقتی دو فعل داریم، ضمیر مفعولی می‌تواند پیش از فعل صرف‌شده بیاید یا به مصدر متصل شود. همین الگو را در Quiero ayudarte و Te quiero ayudar نیز می‌بینی."
      },
      {
        "title": "۲) رسمی و غیررسمی را تشخیص بده",
        "body": "با دوست یا فرد هم‌سن می‌توانی بگویی ¿Puedes ayudarme? در موقعیت رسمی یا هنگام صحبت با فرد ناآشنا، ¿Puede ayudarme, por favor? مناسب‌تر است. در اسپانیا، vosotros برای چند دوست و ustedes برای خطاب محترمانه جمع استفاده می‌شود."
      },
      {
        "title": "۳) خودت هم کمک پیشنهاد بده",
        "body": "¿Te ayudo? یعنی «کمکت کنم؟»؛ ¿Necesitas ayuda? یعنی «کمک لازم داری؟»؛ ¿Quieres que te ayude? یعنی «می‌خواهی کمکت کنم؟» در ساخت سوم، بعد از querer que از presente de subjuntivo یعنی ayude استفاده شده است."
      },
      {
        "title": "۴) پاسخ را کامل و طبیعی کن",
        "body": "پاسخ مثبت: Sí, por favor؛ Muchas gracias؛ Te lo agradezco. پاسخ منفی مؤدبانه: Gracias, pero puedo hacerlo solo/a؛ Lo siento, ahora no puedo. با por favor و gracias لحن درخواست را نرم‌تر کن."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "¿Puedes me ayudar?",
        "correct": "¿Me puedes ayudar? / ¿Puedes ayudarme?",
        "why": "ضمیر me پیش از فعل صرف‌شده می‌آید یا به مصدر متصل می‌شود؛ بین puedes و مصدر قرار نمی‌گیرد."
      },
      {
        "wrong": "¿Puede ayudarme? (به دوست صمیمی)",
        "correct": "¿Puedes ayudarme?",
        "why": "برای tú از puedes و برای usted از puede استفاده می‌شود."
      }
    ],
    "practice": [
      {
        "question": "به یک دوست بگو «می‌توانی کمکم کنی؟» و یک شکل دوم هم بساز.",
        "answer": "¿Me puedes ayudar? / ¿Puedes ayudarme?",
        "translation": "می‌توانی کمکم کنی؟",
        "explanation": "هر دو جایگاه ضمیر مفعولی در این ساخت درست‌اند."
      },
      {
        "question": "به یک فرد ناآشنا مؤدبانه بگو «ببخشید، ممکن است به من کمک کنید؟».",
        "answer": "Disculpe, ¿puede ayudarme, por favor?",
        "translation": "ببخشید، ممکن است لطفاً به من کمک کنید؟",
        "explanation": "Disculpe و puede برای خطاب رسمی usted به کار می‌روند."
      }
    ]
  },
  {
    "id": "gr-a1-pedir-aclaraciones",
    "level": "A1",
    "titleFa": "درخواست تکرار، توضیح و آهسته‌تر صحبت کردن",
    "titleEs": "Pedir que repitan, aclaren o hablen más despacio",
    "summaryFa": "عبارت‌ها و ساخت‌های پایه برای وقتی چیزی را نمی‌فهمی، می‌خواهی تکرار شود یا املای کلمه‌ای را بدانی.",
    "explanationFa": "در مکالمه لازم نیست وانمود کنی همه‌چیز را فهمیده‌ای. با ¿Puedes repetirlo?، ¿Puede hablar más despacio? و No entiendo می‌توانی مکالمه را ادامه دهی. برای پرسیدن معنی، املا و تلفظ از qué significa، cómo se escribe و cómo se pronuncia استفاده می‌شود.",
    "rules": [
      {
        "label": "درخواست تکرار",
        "formulaEs": "¿Puedes repetirlo, por favor? · ¿Puede repetirlo?",
        "meaningFa": "ضمیر lo به چیزی اشاره می‌کند که می‌خواهی تکرار شود."
      },
      {
        "label": "درخواست آهسته‌تر صحبت کردن",
        "formulaEs": "¿Puedes hablar más despacio? · Más despacio, por favor.",
        "meaningFa": "despacio قید است و نحوه صحبت کردن را توصیف می‌کند."
      },
      {
        "label": "بیان نفهمیدن",
        "formulaEs": "No entiendo. · No lo entiendo. · No sé qué significa.",
        "meaningFa": "برای بیان نفهمیدن از entender و برای اشاره به موضوع از lo استفاده می‌شود."
      },
      {
        "label": "پرسیدن معنی، املا و تلفظ",
        "formulaEs": "¿Qué significa...? · ¿Cómo se escribe...? · ¿Cómo se pronuncia...?",
        "meaningFa": "این سؤال‌ها برای یادگیری واژه و روشن کردن اطلاعات کاربرد دارند."
      }
    ],
    "examples": [
      {
        "es": "Perdona, no entiendo. ¿Puedes repetirlo más despacio?",
        "fa": "ببخشید، متوجه نمی‌شوم. می‌توانی آهسته‌تر تکرار کنی؟",
        "noteFa": "درخواست تکرار همراه با قید más despacio."
      },
      {
        "es": "¿Qué significa esta palabra y cómo se escribe?",
        "fa": "این کلمه چه معنی می‌دهد و چطور نوشته می‌شود؟",
        "noteFa": "برای پرسیدن معنی و املا."
      },
      {
        "es": "No he entendido la última frase. ¿Puede repetirla?",
        "fa": "جمله آخر را متوجه نشدم. ممکن است آن را تکرار کنید؟",
        "noteFa": "No he entendido نمونه‌ای از pretérito perfecto و درخواست رسمی."
      }
    ],
    "quiz": [
      {
        "questionFa": "برای درخواست «آهسته‌تر صحبت کن» کدام طبیعی است؟",
        "promptEs": "¿Puedes hablar más ___?",
        "options": [
          "despacio",
          "despaciado",
          "lento de"
        ],
        "correctIndex": 0,
        "explanationFa": "más despacio عبارت رایج برای «آهسته‌تر» است."
      },
      {
        "questionFa": "برای پرسیدن معنی یک کلمه چه می‌گویی؟",
        "promptEs": "¿Qué ___ esta palabra?",
        "options": [
          "escribe",
          "significa",
          "pronuncia"
        ],
        "correctIndex": 1,
        "explanationFa": "¿Qué significa esta palabra? یعنی «این کلمه چه معنی می‌دهد؟»"
      },
      {
        "questionFa": "کدام عبارت درخواست تکرار است؟",
        "promptEs": "",
        "options": [
          "¿Puedes repetirlo?",
          "¿Dónde vives?",
          "Tengo sueño."
        ],
        "correctIndex": 0,
        "explanationFa": "repetirlo یعنی «آن را تکرار کردن»."
      }
    ],
    "sections": [
      {
        "title": "۱) مکالمه را متوقف نکن؛ درخواست کن",
        "body": "وقتی متوجه نمی‌شوی، بگو Perdona، No entiendo یا No he entendido. برای تکرار: ¿Puedes repetirlo? برای تکرار رسمی: ¿Puede repetirlo, por favor?"
      },
      {
        "title": "۲) سرعت و وضوح را درخواست کن",
        "body": "Más despacio, por favor یعنی آهسته‌تر، لطفاً. ¿Puedes hablar más despacio? کمی کامل‌تر و مؤدبانه‌تر است. También puedes decir: ¿Puedes hablar un poco más alto? یعنی می‌توانی کمی بلندتر صحبت کنی؟"
      },
      {
        "title": "۳) واژه و عبارت را روشن کن",
        "body": "¿Qué significa...? معنی را می‌پرسد؛ ¿Cómo se escribe...? املا را؛ ¿Cómo se pronuncia...? تلفظ را؛ ¿Puedes deletrearlo? یعنی می‌توانی آن را حرف‌به‌حرف هجی کنی؟"
      },
      {
        "title": "۴) ضمیرها را فراموش نکن",
        "body": "در ¿Puedes repetirlo? ضمیر lo به جمله یا عبارت اشاره می‌کند. در ¿Puedes explicármelo? دو ضمیر me و lo به انتهای مصدر متصل شده‌اند. شکل ساده‌تر و طبیعی‌تر برای سطح A1 معمولاً ¿Puedes repetirlo? است."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "¿Puedes repetir me?",
        "correct": "¿Puedes repetirme eso? / ¿Puedes repetirlo?",
        "why": "ضمیر به مصدر می‌چسبد یا پیش از فعل صرف‌شده قرار می‌گیرد؛ جدا نوشته نمی‌شود."
      },
      {
        "wrong": "Habla más lento por favor.",
        "correct": "Habla más despacio, por favor.",
        "why": "برای درخواست رایجِ آهسته‌تر صحبت کردن، más despacio طبیعی‌تر است."
      }
    ],
    "practice": [
      {
        "question": "بگو «ببخشید، متوجه نشدم. می‌شود تکرار کنید؟».",
        "answer": "Perdona, no he entendido. ¿Puede repetirlo, por favor?",
        "translation": "ببخشید، متوجه نشدم. ممکن است لطفاً تکرار کنید؟",
        "explanation": "No he entendido تجربه‌ای تا زمان حال را بیان می‌کند و puede درخواست رسمی است."
      },
      {
        "question": "بپرس «این کلمه چطور نوشته می‌شود؟».",
        "answer": "¿Cómo se escribe esta palabra?",
        "translation": "این کلمه چطور نوشته می‌شود؟",
        "explanation": "برای پرسیدن املا از ¿Cómo se escribe...? استفاده کن."
      }
    ]
  },
  {
    "id": "gr-a2-pedir-direcciones",
    "level": "A2",
    "titleFa": "مسیرپرسیدن و راهنمایی کردن",
    "titleEs": "Pedir y dar indicaciones",
    "summaryFa": "پرسیدن راه، توضیح مسیر و استفاده از امر، حروف اضافه مکان و عبارت‌های جهت.",
    "explanationFa": "برای پرسیدن مسیر از ¿Cómo puedo llegar a...? و ¿Dónde está...? استفاده می‌کنیم. در پاسخ، فعل‌های امر مانند sigue، gira، cruza و toma و عبارت‌های مکانی مانند a la derecha، enfrente de و al lado de کاربرد دارند. در موقعیت رسمی، شکل usted مثل siga و gire به کار می‌رود.",
    "rules": [
      {
        "label": "پرسیدن مسیر",
        "formulaEs": "¿Cómo puedo llegar a la estación? · ¿Dónde está el museo?",
        "meaningFa": "puedo + مصدر برای پرسیدن راه رسیدن و dónde está برای مکان مقصد مشخص."
      },
      {
        "label": "امر غیررسمی برای راهنمایی",
        "formulaEs": "sigue · gira · cruza · toma · baja",
        "meaningFa": "این شکل‌ها برای راهنمایی یک نفر با tú به کار می‌روند."
      },
      {
        "label": "امر رسمی",
        "formulaEs": "siga · gire · cruce · tome · baje",
        "meaningFa": "برای usted، شکل امر از presente de subjuntivo ساخته می‌شود."
      },
      {
        "label": "عبارت‌های مکان",
        "formulaEs": "a la derecha · a la izquierda · todo recto · enfrente de · al lado de · hasta",
        "meaningFa": "این عبارت‌ها جهت، موقعیت و نقطه پایان مسیر را مشخص می‌کنند."
      }
    ],
    "examples": [
      {
        "es": "Perdona, ¿cómo puedo llegar a la estación de tren?",
        "fa": "ببخشید، چطور می‌توانم به ایستگاه قطار برسم؟",
        "noteFa": "پرسیدن مسیر با cómo puedo llegar a."
      },
      {
        "es": "Sigue todo recto y gira a la derecha en el semáforo.",
        "fa": "مستقیم برو و سر چراغ راهنمایی به راست بپیچ.",
        "noteFa": "دو دستور غیررسمی با sigue و gira."
      },
      {
        "es": "Disculpe, siga hasta la plaza y cruce la calle.",
        "fa": "ببخشید، تا میدان ادامه دهید و از خیابان عبور کنید.",
        "noteFa": "امر رسمی usted با siga و cruce."
      }
    ],
    "quiz": [
      {
        "questionFa": "برای راهنمایی غیررسمی به یک دوست کدام شکل درست است؟",
        "promptEs": "___ a la izquierda.",
        "options": [
          "Gira",
          "Gire",
          "Giras"
        ],
        "correctIndex": 0,
        "explanationFa": "امر tú از girar برابر gira است."
      },
      {
        "questionFa": "برای پرسیدن «چطور به موزه برسم؟» کدام درست است؟",
        "promptEs": "¿Cómo puedo ___ al museo?",
        "options": [
          "llego",
          "llegar",
          "llegas"
        ],
        "correctIndex": 1,
        "explanationFa": "بعد از puedo، مصدر می‌آید: puedo llegar."
      },
      {
        "questionFa": "کدام عبارت به معنی «روبروی بانک» است؟",
        "promptEs": "",
        "options": [
          "enfrente del banco",
          "debajo al banco",
          "al banco enfrente"
        ],
        "correctIndex": 0,
        "explanationFa": "enfrente de + اسم برای روبه‌روی چیزی بودن به کار می‌رود."
      }
    ],
    "sections": [
      {
        "title": "۱) اول مقصد را مشخص کن",
        "body": "¿Dónde está la estación? وقتی مکان مقصد را می‌پرسی. ¿Cómo puedo llegar a la estación? وقتی مسیر رسیدن را می‌خواهی. همچنین می‌توانی بپرسی ¿Está lejos? یا ¿Se puede ir andando?"
      },
      {
        "title": "۲) مسیر را با چند فعل ساده توضیح بده",
        "body": "sigue todo recto یعنی مستقیم ادامه بده؛ gira a la derecha/izquierda یعنی به راست/چپ بپیچ؛ cruza la calle یعنی از خیابان عبور کن؛ toma la segunda calle یعنی خیابان دوم را بگیر؛ baja/sube por esta calle یعنی در این خیابان پایین/بالا برو."
      },
      {
        "title": "۳) رسمی و غیررسمی",
        "body": "برای دوست: sigue، gira، cruza، toma. برای یک فرد ناآشنا با usted: siga، gire، cruce، tome. در راهنمایی جمع دوستانه در اسپانیا: seguid، girad، cruzad، tomad."
      },
      {
        "title": "۴) موقعیت را دقیق توصیف کن",
        "body": "al lado de یعنی کنار؛ enfrente de یعنی روبه‌رو؛ detrás de یعنی پشت؛ delante de یعنی جلوی؛ entre A y B یعنی بین؛ cerca de و lejos de یعنی نزدیک و دور؛ hasta la plaza یعنی تا میدان."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "¿Cómo puedo llego al centro?",
        "correct": "¿Cómo puedo llegar al centro?",
        "why": "بعد از فعل صرف‌شده poder، فعل دوم به صورت مصدر می‌آید."
      },
      {
        "wrong": "Gira a la derecho.",
        "correct": "Gira a la derecha.",
        "why": "عبارت ثابت جهت، a la derecha است و derecha مؤنث است."
      }
    ],
    "practice": [
      {
        "question": "به یک دوست بگو «مستقیم برو و در خیابان بعدی به چپ بپیچ».",
        "answer": "Sigue todo recto y gira a la izquierda en la próxima calle.",
        "translation": "مستقیم برو و در خیابان بعدی به چپ بپیچ.",
        "explanation": "برای دستور به tú از sigue و gira استفاده می‌شود."
      },
      {
        "question": "به‌صورت رسمی بگو «از خیابان عبور کنید و تا میدان ادامه دهید».",
        "answer": "Cruce la calle y siga hasta la plaza.",
        "translation": "از خیابان عبور کنید و تا میدان ادامه دهید.",
        "explanation": "برای usted از امر رسمی cruce و siga استفاده می‌شود."
      }
    ]
  },
  {
    "id": "gr-a2-salud-farmacia",
    "level": "A2",
    "titleFa": "صحبت درباره سلامتی، علائم و داروخانه",
    "titleEs": "Hablar de la salud, los síntomas y la farmacia",
    "summaryFa": "شرح درد و علائم، مدت بیماری، درخواست توصیه و توضیح مشکل به پزشک یا داروساز.",
    "explanationFa": "برای بیان درد معمولاً از ساخت me duele + اسم مفرد و me duelen + اسم جمع استفاده می‌کنیم. برای علائم دیگر از tener مثل tengo fiebre و tengo tos و از estar مثل estoy resfriado/a استفاده می‌شود. برای مدت زمان می‌توان گفت desde hace dos días و برای توصیه از ¿Qué me recomienda? یا debería + مصدر.",
    "rules": [
      {
        "label": "بیان درد",
        "formulaEs": "Me duele la cabeza. · Me duelen los pies.",
        "meaningFa": "فعل doler با چیزی که درد می‌کند هماهنگ می‌شود: مفرد duele و جمع duelen."
      },
      {
        "label": "بیان علائم",
        "formulaEs": "Tengo fiebre/tos/mareo. · Estoy resfriado/a.",
        "meaningFa": "برای تب، سرفه و سرگیجه معمولاً tener؛ برای سرماخورده بودن estar."
      },
      {
        "label": "مدت زمان",
        "formulaEs": "Desde hace dos días. · Llevo tres días con tos.",
        "meaningFa": "desde hace و llevar + مدت برای بیان مدت ادامه یک وضعیت."
      },
      {
        "label": "درخواست توصیه",
        "formulaEs": "¿Qué me recomienda? · ¿Qué debería tomar?",
        "meaningFa": "برای پرسیدن توصیه پزشکی یا دارویی از این ساخت‌ها استفاده می‌شود."
      }
    ],
    "examples": [
      {
        "es": "Me duele la garganta y tengo fiebre desde ayer.",
        "fa": "گلویم درد می‌کند و از دیروز تب دارم.",
        "noteFa": "doler برای درد و tener برای تب."
      },
      {
        "es": "Me duelen las piernas después de caminar.",
        "fa": "بعد از پیاده‌روی پاهایم درد می‌کنند.",
        "noteFa": "فاعل دستوری جمع است: las piernas؛ پس duelen."
      },
      {
        "es": "Buenos días, ¿qué me recomienda para la tos?",
        "fa": "صبح بخیر، برای سرفه چه چیزی توصیه می‌کنید؟",
        "noteFa": "درخواست توصیه از داروساز یا پزشک."
      }
    ],
    "quiz": [
      {
        "questionFa": "شکل درست doler را انتخاب کن.",
        "promptEs": "Me ___ la espalda.",
        "options": [
          "duelen",
          "duele",
          "duelo"
        ],
        "correctIndex": 1,
        "explanationFa": "la espalda مفرد است؛ پس me duele."
      },
      {
        "questionFa": "جمله را با شکل درست کامل کن.",
        "promptEs": "Me ___ los ojos.",
        "options": [
          "duele",
          "duelen",
          "dolor"
        ],
        "correctIndex": 1,
        "explanationFa": "los ojos جمع است؛ پس duelen."
      },
      {
        "questionFa": "برای گفتن «دو روز است سرفه دارم» کدام درست است؟",
        "promptEs": "",
        "options": [
          "Tengo tos desde hace dos días.",
          "Soy tos para dos días.",
          "Estoy tos desde dos días."
        ],
        "correctIndex": 0,
        "explanationFa": "برای مدت زمانِ ادامه وضعیت از desde hace + مدت استفاده می‌کنیم."
      }
    ],
    "sections": [
      {
        "title": "۱) درد را با doler بیان کن",
        "body": "در Me duele la cabeza، چیزی که درد می‌کند la cabeza است؛ me شخصی را نشان می‌دهد که درد را احساس می‌کند. اگر عضو جمع باشد، فعل جمع می‌شود: Me duelen los pies، Me duelen las muelas. این ساخت را با منطق gustar مقایسه کن."
      },
      {
        "title": "۲) علائم را دسته‌بندی کن",
        "body": "tengo fiebre، tengo tos، tengo náuseas، tengo mareo؛ estoy resfriado/a، estoy mareado/a؛ me encuentro mal یعنی حالم خوب نیست. برای شرح شدت از mucho، bastante، un poco و muy استفاده کن."
      },
      {
        "title": "۳) زمان شروع و مدت",
        "body": "Me duele la garganta desde ayer یعنی از دیروز گلویم درد می‌کند. Tengo tos desde hace tres días یعنی سه روز است سرفه دارم. Llevo dos días con fiebre هم همین معنی را می‌رساند."
      },
      {
        "title": "۴) در داروخانه یا مطب سؤال کن",
        "body": "¿Tiene algo para el dolor de cabeza?، ¿Necesito receta?، ¿Cuántas veces al día?، ¿Qué me recomienda? و ¿Debo tomarlo antes o después de comer? عبارت‌های مفیدی‌اند. این درس برای زبان روزمره است و جایگزین تشخیص پزشکی نیست."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "Me duele los pies.",
        "correct": "Me duelen los pies.",
        "why": "فاعل دستوری los pies جمع است؛ بنابراین فعل duelen می‌شود."
      },
      {
        "wrong": "Estoy fiebre.",
        "correct": "Tengo fiebre.",
        "why": "در اسپانیایی برای داشتن تب از tener fiebre استفاده می‌شود."
      }
    ],
    "practice": [
      {
        "question": "بگو «از سه روز پیش گوشم درد می‌کند».",
        "answer": "Me duele el oído desde hace tres días.",
        "translation": "از سه روز پیش گوشم درد می‌کند.",
        "explanation": "el oído مفرد است، پس duele می‌آید؛ مدت با desde hace بیان می‌شود."
      },
      {
        "question": "در داروخانه بپرس «برای گلودرد چه چیزی پیشنهاد می‌کنید؟».",
        "answer": "¿Qué me recomienda para el dolor de garganta?",
        "translation": "برای گلودرد چه چیزی پیشنهاد می‌کنید؟",
        "explanation": "برای درخواست توصیه مؤدبانه از ¿Qué me recomienda? استفاده کن."
      }
    ]
  },
  {
    "id": "gr-a2-compras-pedidos",
    "level": "A2",
    "titleFa": "خرید، سفارش غذا و تعویض کالا",
    "titleEs": "Comprar, pedir y devolver productos",
    "summaryFa": "سؤال درباره قیمت و اندازه، سفارش در کافه و رستوران، پرداخت و درخواست تعویض یا پس‌دادن کالا.",
    "explanationFa": "در خرید و سفارش، عبارت‌های مؤدبانه‌ای مثل quisiera و me gustaría رایج‌اند. برای پرسیدن قیمت از ¿Cuánto cuesta? و برای اندازه و موجودی از ¿Lo tiene en otra talla? استفاده می‌شود. ضمیرهای مفعولی در پاسخ‌های طبیعی مثل me lo llevo یا quiero devolverlo کمک می‌کنند.",
    "rules": [
      {
        "label": "درخواست مؤدبانه",
        "formulaEs": "Quisiera un café. · Me gustaría probarme esta chaqueta.",
        "meaningFa": "quisiera و me gustaría درخواست را نرم‌تر از دستور مستقیم می‌کنند."
      },
      {
        "label": "قیمت و موجودی",
        "formulaEs": "¿Cuánto cuesta? · ¿Lo tiene en otra talla? · ¿Hay otro color?",
        "meaningFa": "برای پرسیدن قیمت، سایز یا رنگ."
      },
      {
        "label": "سفارش در رستوران",
        "formulaEs": "Para mí, una ensalada. · ¿Me pone un café, por favor?",
        "meaningFa": "در اسپانیای اسپانیا me pone برای سفارش در کافه و رستوران رایج است."
      },
      {
        "label": "ضمیر مفعولی",
        "formulaEs": "Me lo llevo. · Quiero devolverlo. · ¿Puedo cambiarla?",
        "meaningFa": "ضمیر با جنس اسم هماهنگ می‌شود: lo برای اسم مذکر و la برای مؤنث."
      }
    ],
    "examples": [
      {
        "es": "Buenas tardes, ¿tiene esta camisa en una talla más grande?",
        "fa": "عصر بخیر، این پیراهن را در یک سایز بزرگ‌تر دارید؟",
        "noteFa": "پرسیدن موجودی و اندازه."
      },
      {
        "es": "Para mí, una tortilla y una botella de agua, por favor.",
        "fa": "برای من یک املت اسپانیایی و یک بطری آب، لطفاً.",
        "noteFa": "سفارش غذا با para mí."
      },
      {
        "es": "No me queda bien. ¿Puedo devolverla?",
        "fa": "اندازه‌ام نیست. می‌توانم آن را پس بدهم؟",
        "noteFa": "la به camisa اشاره می‌کند و به اسم مؤنث برمی‌گردد."
      }
    ],
    "quiz": [
      {
        "questionFa": "برای درخواست مؤدبانه یک قهوه کدام مناسب‌تر است؟",
        "promptEs": "",
        "options": [
          "Quisiera un café, por favor.",
          "Dame un café ahora.",
          "Tengo un café."
        ],
        "correctIndex": 0,
        "explanationFa": "quisiera یک درخواست مؤدبانه و طبیعی است."
      },
      {
        "questionFa": "جای خالی را با ضمیر درست پر کن.",
        "promptEs": "La chaqueta me gusta. ___ voy a comprar.",
        "options": [
          "Lo",
          "La",
          "Le"
        ],
        "correctIndex": 1,
        "explanationFa": "la به chaqueta مؤنث برمی‌گردد: la voy a comprar."
      },
      {
        "questionFa": "برای پرسیدن قیمت کدام درست است؟",
        "promptEs": "",
        "options": [
          "¿Cuánto cuesta?",
          "¿Cuánto pesa usted?",
          "¿Qué cuesta de hora?"
        ],
        "correctIndex": 0,
        "explanationFa": "¿Cuánto cuesta? یعنی «قیمتش چقدر است؟»"
      }
    ],
    "sections": [
      {
        "title": "۱) با ادب درخواست کن",
        "body": "Quisiera un café، Me gustaría probarme estos zapatos و ¿Me pone una botella de agua? عبارت‌های بسیار کاربردی‌اند. می‌توانی درخواست را با por favor تمام کنی و بعد از دریافت کالا بگویی Gracias."
      },
      {
        "title": "۲) درباره کالا سؤال کن",
        "body": "¿Cuánto cuesta? قیمت را می‌پرسد؛ ¿Lo tiene en otra talla? سایز دیگر را؛ ¿Hay otro color? رنگ دیگر را؛ ¿Puedo probármelo? اجازه پرو کردن را. برای لباس، el probador اتاق پرو است."
      },
      {
        "title": "۳) ضمیر را به اسم درست وصل کن",
        "body": "اگر درباره el abrigo حرف می‌زنی: Me lo llevo؛ اگر درباره la camisa حرف می‌زنی: Me la llevo. با مصدر می‌توانی بگویی Quiero devolverlo یا Quiero cambiarla. ضمیر را با جنس اسم مرجع هماهنگ کن."
      },
      {
        "title": "۴) پرداخت و پس‌دادن",
        "body": "La cuenta, por favor برای درخواست صورت‌حساب؛ ¿Se puede pagar con tarjeta? برای پرداخت با کارت؛ Quisiera devolver este producto برای پس‌دادن؛ ¿Podría cambiarlo por otro? برای تعویض مؤدبانه."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "La voy a comprarlo.",
        "correct": "La voy a comprar. / Voy a comprarla.",
        "why": "برای یک اسم مؤنث از la استفاده می‌شود؛ دو ضمیر مفعولی برای یک مرجع را بی‌دلیل تکرار نکن."
      },
      {
        "wrong": "Quiero una café.",
        "correct": "Quisiera un café, por favor.",
        "why": "café مذکر است؛ برای درخواست مؤدبانه می‌توان از quisiera استفاده کرد."
      }
    ],
    "practice": [
      {
        "question": "در کافه سفارش بده: «یک قهوه با شیر و یک آب، لطفاً».",
        "answer": "Quisiera un café con leche y una botella de agua, por favor.",
        "translation": "یک قهوه با شیر و یک بطری آب، لطفاً.",
        "explanation": "quisiera درخواست مؤدبانه است و por favor آن را نرم‌تر می‌کند."
      },
      {
        "question": "بگو «این کفش‌ها را دوست دارم؛ آن‌ها را می‌خرم».",
        "answer": "Me gustan estos zapatos; me los llevo.",
        "translation": "این کفش‌ها را دوست دارم؛ آن‌ها را می‌خرم.",
        "explanation": "zapatos مذکر جمع است؛ پس ضمیر مفعولی los می‌آید."
      }
    ]
  },
  {
    "id": "gr-a2-invitaciones-planes",
    "level": "A2",
    "titleFa": "دعوت کردن، پیشنهاد دادن و برنامه‌ریزی",
    "titleEs": "Invitar, proponer planes y quedar",
    "summaryFa": "دعوت دوستانه، پیشنهاد فعالیت، قبول یا رد دعوت و هماهنگ کردن روز، ساعت و مکان قرار.",
    "explanationFa": "برای دعوت و پیشنهاد می‌توان از ¿Quieres + infinitivo?، ¿Te apetece + infinitivo?، ¿Vamos a + infinitivo? و ¿Qué te parece si + presente? استفاده کرد. برای هماهنگی قرار از quedar و عبارت‌هایی مثل ¿Te viene bien el sábado? استفاده می‌شود. پاسخ مثبت، منفی یا پیشنهاد زمان دیگر نیز بخش مهم مکالمه است.",
    "rules": [
      {
        "label": "دعوت و پیشنهاد",
        "formulaEs": "¿Quieres ir al cine? · ¿Te apetece tomar algo?",
        "meaningFa": "پس از querer و apetecer در این ساخت، مصدر می‌آید."
      },
      {
        "label": "پیشنهاد مشترک",
        "formulaEs": "¿Vamos a cenar? · ¿Qué te parece si quedamos el viernes?",
        "meaningFa": "برای پیشنهاد برنامه‌ای مشترک."
      },
      {
        "label": "هماهنگ کردن قرار",
        "formulaEs": "¿Te viene bien a las ocho? · Quedamos delante del museo.",
        "meaningFa": "برای سنجیدن زمان مناسب و مشخص کردن محل قرار."
      },
      {
        "label": "پاسخ و جایگزین",
        "formulaEs": "¡Claro! · Me encantaría, pero no puedo. · ¿Y el domingo?",
        "meaningFa": "دعوت را می‌توان پذیرفت، مؤدبانه رد کرد یا زمان دیگری پیشنهاد داد."
      }
    ],
    "examples": [
      {
        "es": "¿Te apetece ir a una exposición este sábado?",
        "fa": "دوست داری این شنبه به یک نمایشگاه برویم؟",
        "noteFa": "دعوت با te apetece + مصدر."
      },
      {
        "es": "¡Claro! ¿A qué hora quedamos?",
        "fa": "حتماً! چه ساعتی قرار بگذاریم؟",
        "noteFa": "پاسخ مثبت و پرسیدن ساعت قرار."
      },
      {
        "es": "El sábado no puedo. ¿Qué te parece si quedamos el domingo?",
        "fa": "شنبه نمی‌توانم. نظرت چیست یکشنبه قرار بگذاریم؟",
        "noteFa": "رد مؤدبانه و پیشنهاد زمان جایگزین."
      }
    ],
    "quiz": [
      {
        "questionFa": "کدام ساخت برای دعوت کردن درست است؟",
        "promptEs": "¿Te apetece ___ un café?",
        "options": [
          "tomar",
          "tomas",
          "tomando"
        ],
        "correctIndex": 0,
        "explanationFa": "بعد از te apetece در این ساخت، مصدر می‌آید: tomar."
      },
      {
        "questionFa": "برای پرسیدن زمان قرار کدام طبیعی است؟",
        "promptEs": "",
        "options": [
          "¿A qué hora quedamos?",
          "¿Qué hora tienes años?",
          "¿Cuánto cuesta quedar?"
        ],
        "correctIndex": 0,
        "explanationFa": "¿A qué hora quedamos? یعنی «چه ساعتی قرار بگذاریم؟»"
      },
      {
        "questionFa": "کدام گزینه پیشنهاد جایگزین می‌دهد؟",
        "promptEs": "El viernes no puedo. ¿___ el sábado?",
        "options": [
          "Y si",
          "Qué tal",
          "Y qué"
        ],
        "correctIndex": 1,
        "explanationFa": "¿Qué tal el sábado? یک پیشنهاد طبیعی برای زمان جایگزین است."
      }
    ],
    "sections": [
      {
        "title": "۱) سه راه ساده برای دعوت",
        "body": "¿Quieres venir conmigo?، ¿Te apetece salir? و ¿Vamos a tomar un café? سه ساخت طبیعی‌اند. بعد از querer و apetecer در این مثال‌ها مصدر می‌آید."
      },
      {
        "title": "۲) نظر طرف مقابل را بپرس",
        "body": "¿Qué te parece ir al cine? یعنی نظرت درباره رفتن به سینما چیست؟ ¿Qué te parece si quedamos el viernes? یعنی نظرت چیست جمعه قرار بگذاریم؟ در ساخت si + presente، فعل در حال ساده می‌آید."
      },
      {
        "title": "۳) زمان و مکان را هماهنگ کن",
        "body": "quedar یعنی قرار گذاشتن یا ملاقات کردن. ¿Dónde quedamos? کجا قرار بگذاریم؟ ¿A qué hora? چه ساعتی؟ ¿Te viene bien a las seis? ساعت شش برایت مناسب است؟ Quedamos delante de la estación یعنی جلوی ایستگاه قرار می‌گذاریم."
      },
      {
        "title": "۴) طبیعی قبول یا رد کن",
        "body": "قبول: Sí, claro؛ ¡Genial!؛ Me parece perfecto. رد مؤدبانه: Lo siento, no puedo؛ Me encantaría, pero trabajo. زمان دیگر: ¿Y el sábado?؛ ¿Te viene bien mañana? لازم نیست فقط بگویی no."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "¿Te apetece tomas un café?",
        "correct": "¿Te apetece tomar un café?",
        "why": "بعد از te apetece در این ساخت مصدر می‌آید."
      },
      {
        "wrong": "Quedamos a el museo.",
        "correct": "Quedamos en el museo. / Quedamos delante del museo.",
        "why": "برای محل ملاقات از en یا delante de استفاده می‌شود؛ a مقصد حرکت را نشان می‌دهد."
      }
    ],
    "practice": [
      {
        "question": "یک دوست را به سینما دعوت کن و ساعت را بپرس.",
        "answer": "¿Te apetece ir al cine esta noche? ¿A qué hora quedamos?",
        "translation": "دوست داری امشب به سینما برویم؟ چه ساعتی قرار بگذاریم؟",
        "explanation": "دعوت با te apetece + مصدر و هماهنگی قرار با quedar."
      },
      {
        "question": "دعوت جمعه را رد کن و شنبه را پیشنهاد بده.",
        "answer": "Lo siento, el viernes no puedo. ¿Qué te parece si quedamos el sábado?",
        "translation": "ببخشید، جمعه نمی‌توانم. نظرت چیست شنبه قرار بگذاریم؟",
        "explanation": "رد مؤدبانه با پیشنهاد جایگزین."
      }
    ]
  },
  {
    "id": "gr-a2-pedir-cita-por-telefono",
    "level": "A2",
    "titleFa": "تلفن زدن، وقت گرفتن و هماهنگ کردن قرار",
    "titleEs": "Llamar por teléfono y pedir una cita",
    "summaryFa": "شروع و پایان مکالمه تلفنی، درخواست وقت، پرسیدن زمان خالی و تأیید اطلاعات.",
    "explanationFa": "در تماس تلفنی ابتدا خودت را معرفی کن و دلیل تماس را بگو: Llamo para pedir una cita. برای درخواست وقت می‌توانی بگویی Quería pedir cita یا ¿Tiene hora para el martes? برای پرسیدن اطلاعات از سؤال غیرمستقیم مثل ¿Puede decirme si hay citas disponibles? استفاده می‌شود.",
    "rules": [
      {
        "label": "شروع مکالمه",
        "formulaEs": "Buenos días, soy... · Llamo para...",
        "meaningFa": "برای معرفی خود و بیان دلیل تماس."
      },
      {
        "label": "درخواست وقت",
        "formulaEs": "Quería pedir una cita. · ¿Tiene hora para el jueves?",
        "meaningFa": "Quería در این کاربرد درخواست را نرم و مؤدبانه می‌کند."
      },
      {
        "label": "پرسیدن زمان خالی",
        "formulaEs": "¿Hay alguna cita disponible por la tarde? · ¿A qué hora?",
        "meaningFa": "برای پرسیدن زمان‌های آزاد."
      },
      {
        "label": "سؤال غیرمستقیم",
        "formulaEs": "¿Puede decirme si hay citas disponibles?",
        "meaningFa": "در سؤال غیرمستقیم، ترتیب جمله خبری حفظ می‌شود و si برای سؤال بله/خیر می‌آید."
      },
      {
        "label": "تأیید و پایان تماس",
        "formulaEs": "Entonces, el martes a las diez. · Muchas gracias. Hasta luego.",
        "meaningFa": "زمان و تاریخ را تکرار کن تا مطمئن شوی درست شنیده‌ای."
      }
    ],
    "examples": [
      {
        "es": "Buenos días, llamo para pedir una cita con la doctora.",
        "fa": "صبح بخیر، تماس می‌گیرم تا با پزشک وقت بگیرم.",
        "noteFa": "بیان هدف تماس با llamar para + مصدر."
      },
      {
        "es": "¿Tiene alguna cita disponible el jueves por la mañana?",
        "fa": "پنجشنبه صبح وقت خالی دارید؟",
        "noteFa": "پرسیدن زمان خالی به شکل مؤدبانه."
      },
      {
        "es": "Entonces, quedamos el martes a las once. Muchas gracias.",
        "fa": "پس سه‌شنبه ساعت یازده قرار داریم. خیلی ممنون.",
        "noteFa": "تأیید تاریخ و ساعت پیش از پایان تماس."
      }
    ],
    "quiz": [
      {
        "questionFa": "برای گفتن «تماس می‌گیرم تا وقت بگیرم» کدام درست است؟",
        "promptEs": "Llamo para ___ una cita.",
        "options": [
          "pedir",
          "pido",
          "pidiendo"
        ],
        "correctIndex": 0,
        "explanationFa": "بعد از para در این ساخت مصدر می‌آید: pedir."
      },
      {
        "questionFa": "سؤال غیرمستقیم درست را انتخاب کن.",
        "promptEs": "¿Puede decirme ___ hay citas mañana?",
        "options": [
          "que",
          "si",
          "dónde de"
        ],
        "correctIndex": 1,
        "explanationFa": "برای سؤال غیرمستقیم بله/خیر از si استفاده می‌شود."
      },
      {
        "questionFa": "کدام عبارت برای پرسیدن وقت خالی است؟",
        "promptEs": "",
        "options": [
          "¿Tiene hora disponible?",
          "¿Tiene años disponible?",
          "¿Hace hora disponible?"
        ],
        "correctIndex": 0,
        "explanationFa": "¿Tiene hora disponible? یک عبارت رایج برای پرسیدن وقت خالی است."
      }
    ],
    "sections": [
      {
        "title": "۱) تماس را روشن و کوتاه شروع کن",
        "body": "Buenos días، soy Zara و Llamo para pedir una cita از جمله‌های شروع تماس‌اند. اگر به نام فرد یا بخش خاصی نیاز داری، می‌توانی بپرسی ¿Podría hablar con la doctora, por favor?"
      },
      {
        "title": "۲) وقت و زمان را دقیق بپرس",
        "body": "¿Tiene alguna cita disponible?؛ ¿Hay algo por la tarde?؛ ¿Puede ser el miércoles?؛ ¿A qué hora le viene bien? این جمله‌ها برای هماهنگی وقت در مطب، اداره یا خدمات کاربرد دارند."
      },
      {
        "title": "۳) سؤال غیرمستقیم بساز",
        "body": "مستقیم: ¿Hay citas mañana? غیرمستقیم: ¿Puede decirme si hay citas mañana? در سؤال غیرمستقیم بله/خیر، si می‌آید و ترتیب جمله خبری می‌ماند: si hay، نه si hay...?"
      },
      {
        "title": "۴) اطلاعات را تکرار و تأیید کن",
        "body": "پس از گرفتن وقت بگو Entonces, el martes a las diez؛ ¿Correcto?؛ Perfecto, muchas gracias. اگر متوجه نشدی، ¿Puede repetir la hora, por favor? را بپرس."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "Llamo para pido una cita.",
        "correct": "Llamo para pedir una cita.",
        "why": "پس از para در این ساخت فعل به صورت مصدر می‌آید."
      },
      {
        "wrong": "¿Puede decirme si hay mañana citas?",
        "correct": "¿Puede decirme si hay citas mañana?",
        "why": "در سؤال غیرمستقیم، ترتیب معمول جمله خبری حفظ می‌شود."
      }
    ],
    "practice": [
      {
        "question": "برای گرفتن وقت دندان‌پزشکی تماس بگیر و صبح چهارشنبه را بپرس.",
        "answer": "Buenos días, llamo para pedir una cita con el dentista. ¿Tiene alguna hora disponible el miércoles por la mañana?",
        "translation": "صبح بخیر، برای گرفتن وقت دندان‌پزشکی تماس می‌گیرم. چهارشنبه صبح وقت خالی دارید؟",
        "explanation": "هدف تماس با para + infinitivo و درخواست وقت با tiene hora disponible."
      },
      {
        "question": "وقت را تأیید کن: جمعه ساعت ۱۲.",
        "answer": "Perfecto, entonces el viernes a las doce. Muchas gracias.",
        "translation": "عالی است، پس جمعه ساعت دوازده. خیلی ممنون.",
        "explanation": "تکرار اطلاعات قرار جلوی اشتباه در زمان را می‌گیرد."
      }
    ]
  },
  {
    "id": "gr-b1-opiniones-acuerdo",
    "level": "B1",
    "titleFa": "بیان نظر، موافقت و مخالفت",
    "titleEs": "Expresar opiniones, acuerdo y desacuerdo",
    "summaryFa": "بیان دیدگاه، تأیید یا رد نظر دیگران و انتخاب اخباری یا التزامی در جمله‌های وابسته.",
    "explanationFa": "برای بیان نظر از creo que، pienso que، considero que و me parece que استفاده می‌کنیم. وقتی گوینده نظر را تأیید می‌کند، معمولاً indicativo می‌آید: Creo que es importante. در نفی باور یا تردید، subjuntivo رایج است: No creo que sea fácil. برای موافقت و مخالفت از estar de acuerdo، no estar de acuerdo و matizar استفاده می‌شود.",
    "rules": [
      {
        "label": "نظر مثبت و اخباری",
        "formulaEs": "Creo que es una buena idea. · Me parece que funciona.",
        "meaningFa": "در تأیید نظر یا باور، معمولاً indicativo می‌آید."
      },
      {
        "label": "نفی باور و التزامی",
        "formulaEs": "No creo que sea fácil. · No me parece que tenga razón.",
        "meaningFa": "پس از نفی باور، subjuntivo معمولاً مناسب است."
      },
      {
        "label": "موافقت و مخالفت",
        "formulaEs": "Estoy de acuerdo contigo. · No estoy de acuerdo con esa idea.",
        "meaningFa": "de acuerdo con برای بیان موافقت با شخص یا نظر به کار می‌رود."
      },
      {
        "label": "توضیح و تضاد",
        "formulaEs": "porque · además · sin embargo · por un lado / por otro lado",
        "meaningFa": "این اتصال‌دهنده‌ها دلیل، افزودن ایده و تضاد را منظم می‌کنند."
      }
    ],
    "examples": [
      {
        "es": "Estoy de acuerdo contigo porque el transporte público es importante.",
        "fa": "با تو موافقم، چون حمل‌ونقل عمومی مهم است.",
        "noteFa": "موافقت همراه با دلیل."
      },
      {
        "es": "No creo que esta solución sea suficiente.",
        "fa": "فکر نمی‌کنم این راه‌حل کافی باشد.",
        "noteFa": "نفی باور با subjuntivo: sea."
      },
      {
        "es": "Me parece que la idea es interesante; sin embargo, es bastante cara.",
        "fa": "به نظرم ایده جالب است؛ با این حال نسبتاً گران است.",
        "noteFa": "نظر مثبت همراه با تضاد."
      }
    ],
    "quiz": [
      {
        "questionFa": "وجه درست بعد از no creo que را انتخاب کن.",
        "promptEs": "No creo que la propuesta ___ buena.",
        "options": [
          "es",
          "sea",
          "será"
        ],
        "correctIndex": 1,
        "explanationFa": "پس از no creo que معمولاً presente de subjuntivo می‌آید: sea."
      },
      {
        "questionFa": "کدام عبارت به معنی «با نظرت موافقم» است؟",
        "promptEs": "",
        "options": [
          "Estoy de acuerdo con tu opinión.",
          "Estoy acuerdo de tu opinión.",
          "Tengo acuerdo tu opinión."
        ],
        "correctIndex": 0,
        "explanationFa": "ساخت ثابت estar de acuerdo con است."
      },
      {
        "questionFa": "برای افزودن تضاد کدام اتصال‌دهنده مناسب است؟",
        "promptEs": "La idea es interesante; ___, cuesta mucho.",
        "options": [
          "además",
          "sin embargo",
          "porque"
        ],
        "correctIndex": 1,
        "explanationFa": "sin embargo تضاد میان دو گزاره را نشان می‌دهد."
      }
    ],
    "sections": [
      {
        "title": "۱) نظر خودت را معرفی کن",
        "body": "Creo que...، Pienso que...، En mi opinión...، Desde mi punto de vista... و Me parece que... شروع‌های طبیعی برای بیان دیدگاه‌اند. اگر جمله را با باور مثبت معرفی کنی، معمولاً فعل بعد از que در indicativo می‌آید."
      },
      {
        "title": "۲) نفی باور و subjuntivo",
        "body": "مقایسه کن: Creo que es útil (باور را تأیید می‌کنم)؛ No creo que sea útil (باور را تأیید نمی‌کنم). همین‌طور: Me parece que funciona؛ No me parece que funcione. انتخاب وجه به معنای جمله بستگی دارد."
      },
      {
        "title": "۳) موافقت را دقیق بیان کن",
        "body": "Estoy de acuerdo contigo یعنی با تو موافقم؛ Estoy de acuerdo con esa propuesta یعنی با آن پیشنهاد موافقم؛ Estoy de acuerdo en que es necesario cambiarlo یعنی موافقم که تغییرش لازم است. برای مخالفت ملایم: No estoy del todo de acuerdo."
      },
      {
        "title": "۴) مخالفت را با دلیل همراه کن",
        "body": "به‌جای فقط نه گفتن، دلیل بیاور: No estoy de acuerdo porque...؛ Entiendo tu punto de vista, pero...؛ Por un lado...; por otro lado...؛ Sin embargo... . این ساخت‌ها پاسخ را منسجم‌تر و طبیعی‌تر می‌کنند."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "No creo que es una buena idea.",
        "correct": "No creo que sea una buena idea.",
        "why": "در نفی باور با no creo que معمولاً subjuntivo می‌آید."
      },
      {
        "wrong": "Estoy de acuerdo a ti.",
        "correct": "Estoy de acuerdo contigo.",
        "why": "ترکیب درست estar de acuerdo con است؛ با ضمیر tú از contigo استفاده می‌شود."
      }
    ],
    "practice": [
      {
        "question": "بگو «به نظرم این ایده خوب است، اما گران است».",
        "answer": "Me parece que esta idea es buena, pero es cara.",
        "translation": "به نظرم این ایده خوب است، اما گران است.",
        "explanation": "me parece que برای بیان نظر مثبت با indicativo می‌آید."
      },
      {
        "question": "بگو «فکر نمی‌کنم این راه‌حل کار کند».",
        "answer": "No creo que esta solución funcione.",
        "translation": "فکر نمی‌کنم این راه‌حل کار کند.",
        "explanation": "no creo que معمولاً presente de subjuntivo می‌گیرد: funcione."
      }
    ]
  },
  {
    "id": "gr-b1-dar-consejos",
    "level": "B1",
    "titleFa": "توصیه، پیشنهاد و بیان ضرورت",
    "titleEs": "Dar consejos, hacer recomendaciones y expresar necesidad",
    "summaryFa": "توصیه کردن، پیشنهاد راه‌حل و بیان اینکه چه کاری بهتر یا ضروری است.",
    "explanationFa": "برای توصیه می‌توان از deberías + مصدر، podrías + مصدر و lo mejor sería + مصدر استفاده کرد. پس از عبارت‌هایی مثل te recomiendo que و es importante que، وقتی درباره کاری می‌گوییم که شخص باید انجام دهد، معمولاً presente de subjuntivo می‌آید. برای پیشنهاد ملایم‌تر می‌توان از ¿Por qué no...? و quizá convendría... استفاده کرد.",
    "rules": [
      {
        "label": "توصیه مستقیم",
        "formulaEs": "Deberías descansar. · Tendrías que hablar con ella.",
        "meaningFa": "deberías و tendrías que با مصدر می‌آیند و توصیه یا ضرورت را می‌رسانند."
      },
      {
        "label": "پیشنهاد ملایم",
        "formulaEs": "Podrías probar otra opción. · ¿Por qué no llamas mañana?",
        "meaningFa": "podrías و ¿por qué no...? پیشنهاد را ملایم‌تر می‌کنند."
      },
      {
        "label": "توصیه همراه que",
        "formulaEs": "Te recomiendo que descanses. · Es importante que practiques.",
        "meaningFa": "پس از توصیه و ضرورت با que، subjuntivo رایج است."
      },
      {
        "label": "الگوی فرضی",
        "formulaEs": "Si yo fuera tú, hablaría con el profesor.",
        "meaningFa": "برای توصیه فرضی: si + imperfecto de subjuntivo و سپس condicional."
      }
    ],
    "examples": [
      {
        "es": "Si yo fuera tú, pediría una cita con el médico.",
        "fa": "اگر جای تو بودم، از پزشک وقت می‌گرفتم.",
        "noteFa": "توصیه فرضی با fuera و pediría."
      },
      {
        "es": "Te recomiendo que practiques un poco cada día.",
        "fa": "توصیه می‌کنم هر روز کمی تمرین کنی.",
        "noteFa": "recomendar que + presente de subjuntivo."
      },
      {
        "es": "Podrías hablar con tu profesora antes del examen.",
        "fa": "می‌توانی پیش از امتحان با استادت صحبت کنی.",
        "noteFa": "podrías + مصدر برای پیشنهاد ملایم."
      }
    ],
    "quiz": [
      {
        "questionFa": "وجه درست بعد از te recomiendo que کدام است؟",
        "promptEs": "Te recomiendo que ___ más agua.",
        "options": [
          "bebes",
          "bebas",
          "beberás"
        ],
        "correctIndex": 1,
        "explanationFa": "پس از توصیه همراه que معمولاً subjuntivo می‌آید: bebas."
      },
      {
        "questionFa": "کدام گزینه توصیه فرضی درست است؟",
        "promptEs": "Si yo fuera tú, ___ con ella.",
        "options": [
          "hablo",
          "hablaría",
          "hablaré"
        ],
        "correctIndex": 1,
        "explanationFa": "در شرط فرضی، si + imperfecto de subjuntivo و سپس condicional simple می‌آید."
      },
      {
        "questionFa": "برای پیشنهاد ملایم کدام طبیعی‌تر است؟",
        "promptEs": "",
        "options": [
          "Podrías probar otra opción.",
          "Debes probaste otra opción.",
          "Puedes que pruebas otra opción."
        ],
        "correctIndex": 0,
        "explanationFa": "podrías + مصدر یک پیشنهاد مؤدبانه و ملایم است."
      }
    ],
    "sections": [
      {
        "title": "۱) از شدت‌های مختلف توصیه استفاده کن",
        "body": "Deberías descansar توصیه مستقیم؛ Podrías descansar پیشنهاد ملایم؛ Lo mejor sería descansar پیشنهادی با احتیاط؛ Tienes que descansar ضرورت قوی‌تر را بیان می‌کند. انتخاب آن‌ها به رابطه و موقعیت بستگی دارد."
      },
      {
        "title": "۲) بعد از recomendar que، subjuntivo بیاور",
        "body": "Te recomiendo que hables con Ana؛ El médico recomienda que descanses؛ Es importante que duermas bien. وقتی شخصی را به انجام کاری توصیه می‌کنی، بعد از que معمولاً subjuntivo می‌آید."
      },
      {
        "title": "۳) توصیه فرضی را بساز",
        "body": "Si yo fuera tú, lo hablaría con calma. اگر جای تو بودم، با آرامش درباره‌اش حرف می‌زدم. بعد از si در این شرط فرضی از imperfecto de subjuntivo و در نتیجه از condicional simple استفاده کن."
      },
      {
        "title": "۴) دلیل و گزینه جایگزین بده",
        "body": "توصیه خوب فقط دستور نیست: Yo descansaría porque estás cansado؛ Podrías pedir ayuda o cambiar de horario. با porque دلیل بده و با o انتخاب‌های جایگزین معرفی کن."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "Te recomiendo que practicas más.",
        "correct": "Te recomiendo que practiques más.",
        "why": "پس از recomendar que برای توصیه به عمل، subjuntivo می‌آید."
      },
      {
        "wrong": "Si yo sería tú...",
        "correct": "Si yo fuera tú...",
        "why": "در شرط فرضی، پس از si از condicional استفاده نمی‌شود؛ imperfecto de subjuntivo می‌آید."
      }
    ],
    "practice": [
      {
        "question": "به دوستت بگو «توصیه می‌کنم با مدیر صحبت کنی».",
        "answer": "Te recomiendo que hables con el gerente.",
        "translation": "توصیه می‌کنم با مدیر صحبت کنی.",
        "explanation": "recomendar que + presente de subjuntivo."
      },
      {
        "question": "بگو «اگر جای تو بودم، کمی استراحت می‌کردم».",
        "answer": "Si yo fuera tú, descansaría un poco.",
        "translation": "اگر جای تو بودم، کمی استراحت می‌کردم.",
        "explanation": "شرط فرضی با fuera و نتیجه با descansaría."
      }
    ]
  },
  {
    "id": "gr-b1-reclamaciones",
    "level": "B1",
    "titleFa": "بیان مشکل، شکایت مؤدبانه و درخواست راه‌حل",
    "titleEs": "Expresar problemas, presentar quejas y pedir soluciones",
    "summaryFa": "توضیح مشکل در فروشگاه، هتل، رستوران یا خدمات و درخواست اصلاح یا جبران به شکل مؤدبانه.",
    "explanationFa": "برای بیان مشکل از hay un problema con...، no funciona، falta... و me han cobrado... استفاده می‌شود. برای درخواست راه‌حل می‌توان گفت quisiera poner una reclamación، ¿podrían solucionarlo? یا ¿sería posible cambiarlo? شرطی ساده به درخواست لحن مؤدبانه می‌دهد. بهتر است ابتدا واقعیت را توضیح دهی، سپس اثر مشکل را بگویی و در پایان راه‌حل مورد انتظار را مشخص کنی.",
    "rules": [
      {
        "label": "شرح مشکل",
        "formulaEs": "Hay un problema con... · No funciona. · Falta una pieza.",
        "meaningFa": "برای توضیح روشن مشکل از جمله‌های مستقیم و مشخص استفاده کن."
      },
      {
        "label": "بیان اتفاق رخ‌داده",
        "formulaEs": "Me han cobrado dos veces. · La reserva no aparece.",
        "meaningFa": "pretérito perfecto برای اتفاقی که اثرش اکنون مهم است."
      },
      {
        "label": "درخواست مؤدبانه راه‌حل",
        "formulaEs": "¿Podrían solucionarlo? · ¿Sería posible cambiarlo?",
        "meaningFa": "condicional simple لحن درخواست را مؤدبانه‌تر می‌کند."
      },
      {
        "label": "ثبت شکایت",
        "formulaEs": "Quisiera poner una reclamación. · Me gustaría presentar una queja.",
        "meaningFa": "برای ثبت رسمی شکایت از quisiera و me gustaría استفاده می‌شود."
      }
    ],
    "examples": [
      {
        "es": "Hay un problema con la habitación: la calefacción no funciona.",
        "fa": "اتاق مشکلی دارد: سیستم گرمایش کار نمی‌کند.",
        "noteFa": "شرح روشن مشکل با hay un problema و no funciona."
      },
      {
        "es": "Me han cobrado dos veces por la misma compra.",
        "fa": "برای یک خرید دو بار از من پول گرفته‌اند.",
        "noteFa": "گذشته نقلی برای اتفاقی با اثر فعلی."
      },
      {
        "es": "¿Sería posible cambiar el producto o devolver el dinero?",
        "fa": "آیا امکان دارد کالا را عوض کنید یا پول را پس بدهید؟",
        "noteFa": "درخواست مؤدبانه با condicional simple."
      }
    ],
    "quiz": [
      {
        "questionFa": "کدام گزینه درخواست مؤدبانه‌تری برای راه‌حل است؟",
        "promptEs": "",
        "options": [
          "¿Podrían solucionarlo, por favor?",
          "Soluciónalo ahora.",
          "Tú solucionas."
        ],
        "correctIndex": 0,
        "explanationFa": "podrían یک درخواست رسمی و مؤدبانه است."
      },
      {
        "questionFa": "جمله را با ساخت طبیعی کامل کن.",
        "promptEs": "Me han ___ dos veces.",
        "options": [
          "cobrado",
          "cobra",
          "cobrando"
        ],
        "correctIndex": 0,
        "explanationFa": "pretérito perfecto از haber + participio ساخته می‌شود: han cobrado."
      },
      {
        "questionFa": "برای گفتن «می‌خواهم شکایت رسمی ثبت کنم» کدام مناسب‌تر است؟",
        "promptEs": "",
        "options": [
          "Quisiera poner una reclamación.",
          "Quiero queja poner.",
          "Estoy queja."
        ],
        "correctIndex": 0,
        "explanationFa": "quisiera poner una reclamación عبارت مؤدبانه و طبیعی است."
      }
    ],
    "sections": [
      {
        "title": "۱) مشکل را دقیق توضیح بده",
        "body": "به‌جای گفتن فقط No está bien، جزئیات بده: Hay un problema con la reserva؛ La habitación está sucia؛ El pedido está incompleto؛ El aparato no funciona. جمله کوتاه و دقیق، احتمال حل سریع‌تر مشکل را بالا می‌برد."
      },
      {
        "title": "۲) اتفاق را به نتیجه اکنون وصل کن",
        "body": "Me han cobrado dos veces یعنی دوبار از من پول گرفته‌اند و این موضوع اکنون مهم است. He perdido el recibo یعنی رسید را گم کرده‌ام و اکنون آن را ندارم. برای بازه بسته می‌توانی از indefinido هم استفاده کنی: Ayer pagué en efectivo."
      },
      {
        "title": "۳) راه‌حل را مؤدبانه درخواست کن",
        "body": "¿Podrían revisar la factura?؛ ¿Sería posible cambiar la habitación?؛ ¿Podría hablar con el encargado?؛ Quisiera poner una reclamación. شرطی simple مثل podrían، sería و podría درخواست را از دستور مستقیم مؤدبانه‌تر می‌کند."
      },
      {
        "title": "۴) ترتیب شکایت مؤثر",
        "body": "۱) سلام و معرفی موضوع؛ ۲) شرح واقعیت و زمان؛ ۳) بیان نتیجه یا ناراحتی؛ ۴) درخواست مشخص؛ ۵) تشکر و نگه داشتن لحن محترمانه. مثلاً: Buenas tardes. Hay un error en la factura. Me han cobrado dos veces. ¿Podrían revisarla, por favor? Gracias."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "¿Sería posible que me cambian la habitación?",
        "correct": "¿Sería posible que me cambiaran la habitación? / ¿Sería posible cambiar la habitación?",
        "why": "پس از درخواست فرضی با que، اگر فعل در گذشته/شرطی هماهنگ باشد imperfecto de subjuntivo طبیعی است؛ ساخت مصدر نیز ساده‌تر است."
      },
      {
        "wrong": "Me han cobró dos veces.",
        "correct": "Me han cobrado dos veces.",
        "why": "pretérito perfecto با haber صرف‌شده و participio ساخته می‌شود؛ پس از han شکل cobrado می‌آید."
      }
    ],
    "practice": [
      {
        "question": "در هتل بگو «سیستم گرمایش کار نمی‌کند. ممکن است اتاق را عوض کنید؟».",
        "answer": "La calefacción no funciona. ¿Sería posible cambiar de habitación, por favor?",
        "translation": "سیستم گرمایش کار نمی‌کند. ممکن است لطفاً اتاق را عوض کنید؟",
        "explanation": "ابتدا مشکل را توضیح می‌دهیم و سپس با condicional درخواست راه‌حل می‌کنیم."
      },
      {
        "question": "در فروشگاه بگو «برای این کالا دو بار از من پول گرفته‌اند؛ ممکن است فاکتور را بررسی کنید؟».",
        "answer": "Me han cobrado dos veces por este producto. ¿Podrían revisar la factura, por favor?",
        "translation": "برای این کالا دو بار از من پول گرفته‌اند. ممکن است لطفاً فاکتور را بررسی کنید؟",
        "explanation": "اتفاق با pretérito perfecto و درخواست مؤدبانه با podrían بیان می‌شود."
      }
    ]
  }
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
