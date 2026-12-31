import type { GrammarLesson } from '../types';
import type { GrammarDeepDive } from './grammarDeepDive';

type Topic = {
  id: string;
  level: 'A2' | 'B1' | 'B2';
  titleFa: string;
  titleEs: string;
  summaryFa: string;
  explanationFa: string;
  rules: Array<{ label: string; formulaEs: string; meaningFa: string }>;
  examples: Array<{ es: string; fa: string; noteFa: string }>;
  quiz: Array<{ questionFa: string; promptEs: string; options: string[]; correctIndex: number; explanationFa: string }>;
  sections: Array<{ title: string; body: string; pattern?: string }>;
  commonMistakes: Array<{ wrong: string; correct: string; why: string }>;
  practice: Array<{ question: string; prompt?: string; answer: string; translation: string; explanation: string }>;
};

const TOPICS: Topic[] = [
  {
    id: 'gr-a2-gerundio',
    level: 'A2',
    titleFa: 'Gerundio و ساختار Estar + Gerundio',
    titleEs: 'Gerundio y Estar + Gerundio',
    summaryFa: 'ساخت شکل gerundio و گفتن کاری که همین حالا یا در یک بازهٔ موقت در جریان است.',
    explanationFa: 'Gerundio شکل غیرشخصی فعل برای بیان عمل در جریان یا شیوهٔ انجام کار است. برای عمل در حال انجام، estar را صرف می‌کنیم و سپس gerundio می‌آوریم. این درس بر شکل‌سازی و کاربرد پایه تمرکز دارد؛ کاربردهای پیشرفته‌تر و محدودیت‌های دستوری در درس جداگانهٔ B2 آمده‌اند.',
    rules: [
      { label: 'ساخت فعل‌های -ar', formulaEs: '-ar → -ando: hablar → hablando', meaningFa: 'پایان -ar به -ando تبدیل می‌شود.' },
      { label: 'ساخت فعل‌های -er / -ir', formulaEs: '-er / -ir → -iendo: comer → comiendo · vivir → viviendo', meaningFa: 'پایان -er و -ir به -iendo تبدیل می‌شود.' },
      { label: 'عمل در حال انجام', formulaEs: 'estar (presente) + gerundio', meaningFa: 'Estoy leyendo: دارم کتاب می‌خوانم.' },
      { label: 'چند شکل بی‌قاعدهٔ رایج', formulaEs: 'leer → leyendo · dormir → durmiendo · ir → yendo', meaningFa: 'این شکل‌های پرکاربرد را جداگانه یاد بگیر.' },
    ],
    examples: [
      { es: 'Ahora estoy estudiando español.', fa: 'الان دارم اسپانیایی می‌خوانم.', noteFa: 'estar در زمان حال صرف شده و بعد از آن gerundio آمده است.' },
      { es: 'Mi hermana está preparando la cena.', fa: 'خواهرم دارد شام آماده می‌کند.', noteFa: 'عمل در همین لحظه در جریان است.' },
      { es: '¿Qué estás haciendo? Estoy leyendo un libro.', fa: 'چه کار می‌کنی؟ دارم کتاب می‌خوانم.', noteFa: 'برای پرسیدن و پاسخ‌دادن دربارهٔ کار در حال انجام.' },
      { es: 'Estoy escribiéndole un mensaje a Ana.', fa: 'دارم برای آنا پیامی می‌نویسم.', noteFa: 'ضمیر مفعولی می‌تواند به gerundio بچسبد؛ همچنین می‌توان گفت: Le estoy escribiendo un mensaje.' },
    ],
    quiz: [
      { questionFa: 'شکل gerundio فعل hablar کدام است؟', promptEs: 'Estoy ___ con mi profesora.', options: ['hablar', 'hablando', 'hablado', 'hablé'], correctIndex: 1, explanationFa: 'فعل‌های -ar در gerundio پایان -ando می‌گیرند: hablando.' },
      { questionFa: 'ساختار درست برای «دارم می‌خوابم» کدام است؟', promptEs: 'Yo ___ durmiendo.', options: ['estoy', 'soy', 'tengo', 'hago'], correctIndex: 0, explanationFa: 'برای ساخت زمان استمراری از estar صرف‌شده + gerundio استفاده می‌کنیم: estoy durmiendo.' },
      { questionFa: 'شکل gerundio فعل leer کدام است؟', promptEs: 'Está ___ una novela.', options: ['leiendo', 'leyendo', 'leído', 'leer'], correctIndex: 1, explanationFa: 'فعل leer شکل املایی ویژهٔ leyendo دارد.' },
    ],
    sections: [
      { title: '۱) gerundio چگونه ساخته می‌شود؟', body: 'برای فعل‌های -ar پایان -ando می‌آید؛ برای فعل‌های -er و -ir پایان -iendo: hablar → hablando، comer → comiendo، vivir → viviendo.' },
      { title: '۲) estar + gerundio', body: 'estar را بر اساس فاعل و زمان صرف کن و بعد gerundio بیاور: estoy hablando، estás comiendo، estamos viviendo. این ساختار روی در جریان بودن عمل تأکید می‌کند.' },
      { title: '۳) شکل‌های پرکاربرد بی‌قاعده', body: 'leyendo، oyendo، yendo، durmiendo، pidiendo و diciendo از شکل‌های پرتکرارند. دقت کن که leer به شکل leiendo نوشته نمی‌شود.' },
      { title: '۴) جای ضمیر', body: 'ضمیر می‌تواند قبل از estar بیاید یا به gerundio بچسبد: Lo estoy leyendo / Estoy leyéndolo. در حالت دوم معمولاً آکسان نوشتاری لازم می‌شود.' },
    ],
    commonMistakes: [
      { wrong: 'Estoy leer un libro.', correct: 'Estoy leyendo un libro.', why: 'بعد از estar در ساختار استمراری، gerundio می‌آید نه مصدر.' },
      { wrong: 'Está leiendo.', correct: 'Está leyendo.', why: 'leer در gerundio شکل ویژهٔ leyendo دارد.' },
    ],
    practice: [
      { question: 'بگو «الان دارم غذا می‌پزم».', answer: 'Ahora estoy cocinando.', translation: 'الان دارم آشپزی می‌کنم.', explanation: 'estar در حال + gerundio.' },
      { question: 'با فعل escribir بگو «دارم برای دوستم می‌نویسم».', answer: 'Estoy escribiéndole a mi amigo. / Le estoy escribiendo a mi amigo.', translation: 'دارم برای دوستم می‌نویسم.', explanation: 'هر دو جایگاه ضمیر درست‌اند: چسبیده به gerundio یا پیش از estar.' },
    ],
  },
  {
    id: 'gr-b1-imperativo-negativo',
    level: 'B1',
    titleFa: 'امر منفی (Imperativo Negativo)',
    titleEs: 'Imperativo Negativo',
    summaryFa: 'ساخت دستورهای منفی با Presente de Subjuntivo و جایگاه ضمیرها.',
    explanationFa: 'برای منع یا درخواست منفی، از no به‌علاوهٔ Presente de Subjuntivo استفاده می‌کنیم. این الگو برای tú، vosotros، nosotros، usted و ustedes کاربرد دارد: no hables، no habléis، no hablemos، no hable، no hablen. برخلاف امر مثبت، ضمیرها در امر منفی پیش از فعل قرار می‌گیرند.',
    rules: [
      { label: 'امر منفی tú', formulaEs: 'no + presente de subjuntivo: no hables · no comas · no vivas', meaningFa: 'صحبت نکن · غذا نخور · زندگی نکن (به‌عنوان دستور منفی).' },
      { label: 'امر منفی vosotros', formulaEs: 'no habléis · no comáis · no viváis', meaningFa: 'برای خطاب جمع غیررسمی در اسپانیا.' },
      { label: 'امر منفی nosotros', formulaEs: 'no hablemos · no comamos · no vivamos', meaningFa: 'برای درخواست یا پیشنهاد منفی به گروهی که گوینده هم در آن است.' },
      { label: 'امر منفی رسمی', formulaEs: 'no hable (usted) · no hablen (ustedes)', meaningFa: 'برای خطاب رسمی مفرد و جمع.' },
      { label: 'جای ضمیر', formulaEs: 'No me lo digas.', meaningFa: 'ضمیرها قبل از فعل می‌آیند؛ به فعل نمی‌چسبند.' },
    ],
    examples: [
      { es: 'No te preocupes; todo va a salir bien.', fa: 'نگران نباش؛ همه‌چیز خوب پیش می‌رود.', noteFa: 'امر منفی tú با no + subjuntivo ساخته می‌شود.' },
      { es: 'No habléis todos a la vez, por favor.', fa: 'لطفاً همه با هم صحبت نکنید.', noteFa: 'امر منفی vosotros در اسپانیا: no habléis.' },
      { es: 'No me lo digas ahora; explícamelo mañana.', fa: 'الان آن را به من نگو؛ فردا برایم توضیح بده.', noteFa: 'در امر منفی، ضمیرها قبل از فعل می‌آیند؛ در امر مثبت به انتهای فعل می‌چسبند.' },
      { es: 'No entre todavía, señora; espere un momento.', fa: 'خانم، هنوز وارد نشوید؛ یک لحظه صبر کنید.', noteFa: 'امر منفی رسمی usted: no entre.' },
      { es: 'No hablemos de trabajo durante la cena.', fa: 'بیایید هنگام شام دربارهٔ کار صحبت نکنیم.', noteFa: 'امر منفی nosotros با no + presente de subjuntivo: no hablemos.' },
    ],
    quiz: [
      { questionFa: 'امر منفی tú فعل hablar را کامل کن.', promptEs: 'No ___ tan rápido.', options: ['habla', 'hables', 'hablas', 'habló'], correctIndex: 1, explanationFa: 'امر منفی tú از presente de subjuntivo می‌آید: no hables.' },
      { questionFa: 'در اسپانیا امر منفی vosotros فعل salir کدام است؟', promptEs: 'No ___ sin abrigo.', options: ['salid', 'salís', 'salgáis', 'salgan'], correctIndex: 2, explanationFa: 'امر منفی vosotros از subjuntivo می‌آید: no salgáis.' },
      { questionFa: 'جای ضمیر را در امر منفی درست انتخاب کن.', promptEs: 'No ___ lo digas todavía.', options: ['me', 'di', 'dime', 'te'], correctIndex: 0, explanationFa: 'ضمیر پیش از فعل قرار می‌گیرد: No me lo digas.' },
    ],
    sections: [
      { title: '۱) امر منفی از subjuntivo می‌آید', body: 'در امر مثبت tú می‌گوییم habla، اما برای منفی‌کردن می‌گوییم no hables. پایان فعل را بر اساس صرف presente de subjuntivo بساز؛ شکل امر مثبت را فقط با افزودن no منفی نکن.' , pattern: 'no + presente de subjuntivo' },
      { title: '۲) شکل‌های مخاطب را جدا تمرین کن', body: 'tú: no hables؛ vosotros: no habléis؛ usted: no hable؛ ustedes: no hablen. در اسپانیا vosotros برای جمع دوستانه به کار می‌رود؛ ustedes بیشتر رسمی است یا در بعضی مناطق رایج‌تر.' },
      { title: '۳) ضمیرها پیش از فعل می‌آیند', body: 'امر مثبت: Dímelo. امر منفی: No me lo digas. در منفی، ضمیرهای مستقیم و غیرمستقیم قبل از فعل صرف‌شده قرار می‌گیرند و به آن نمی‌چسبند.' },
      { title: '۴) امر منفی را با درخواست مؤدبانه اشتباه نگیر', body: 'No cierres la puerta یعنی در را نبند. برای درخواست مثبت و مؤدبانه می‌توانی بگویی ¿Puedes cerrar la puerta? یا ¿Podrías cerrar la puerta?؛ این‌ها ساختار شرطی یا پرسشی‌اند، نه امر.' },
    ],
    commonMistakes: [
      { wrong: 'No habla tan rápido.', correct: 'No hables tan rápido.', why: 'برای امر منفی tú باید presente de subjuntivo به کار رود.' },
      { wrong: 'No te levántate tan tarde.', correct: 'No te levantes tan tarde.', why: 'در امر منفی، ضمیر قبل از فعل صرف‌شده قرار می‌گیرد.' },
      { wrong: 'No salid todavía.', correct: 'No salgáis todavía.', why: 'امر منفی vosotros از presente de subjuntivo ساخته می‌شود.' },
    ],
    practice: [
      { question: 'به یک دوست بگو «نگران نباش».', answer: 'No te preocupes.', translation: 'نگران نباش.', explanation: 'برای tú از no + presente de subjuntivo استفاده می‌کنیم.' },
      { question: 'به چند دوست در اسپانیا بگو «هنوز نروید».', answer: 'No os vayáis todavía.', translation: 'هنوز نروید.', explanation: 'امر منفی vosotros از subjuntivo است و ضمیر os قبل از فعل می‌آید.' },
    ],
  },
  {
    id: 'gr-b1-conectores-discursivos',
    level: 'B1',
    titleFa: 'اتصال‌دهنده‌های متنی و گفتاری',
    titleEs: 'Conectores Discursivos',
    summaryFa: 'پیوند دادن ایده‌ها با ابزارهای افزودن، تضاد و نتیجه در گفتار و نوشتار.',
    explanationFa: 'اتصال‌دهنده‌ها رابطهٔ معنایی میان جمله‌ها را روشن می‌کنند. برای افزودن اطلاعات از además، برای نشان‌دادن تضاد از sin embargo و aun así، و برای بیان نتیجه از por eso و por lo tanto استفاده می‌کنیم. انتخاب اتصال‌دهنده باید با رابطهٔ واقعی دو ایده هماهنگ باشد.',
    rules: [
      { label: 'افزودن اطلاعات', formulaEs: 'además · también · de hecho', meaningFa: 'علاوه بر این · همچنین · در واقع.' },
      { label: 'تضاد', formulaEs: 'sin embargo · aun así · no obstante', meaningFa: 'بااین‌حال · با وجود این · بااین‌وجود.' },
      { label: 'نتیجه', formulaEs: 'por eso · por lo tanto · así que', meaningFa: 'به همین دلیل · بنابراین · پس.' },
    ],
    examples: [
      { es: 'No tengo mucho tiempo; sin embargo, practico diez minutos cada día.', fa: 'وقت زیادی ندارم؛ بااین‌حال هر روز ده دقیقه تمرین می‌کنم.', noteFa: 'sin embargo تضاد یا تقابل دو ایده را نشان می‌دهد.' },
      { es: 'La exposición es gratuita y, además, está abierta los domingos.', fa: 'نمایشگاه رایگان است و علاوه بر این، یکشنبه‌ها هم باز است.', noteFa: 'además اطلاعات دیگری به جمله اضافه می‌کند.' },
      { es: 'El tren estaba cancelado; por lo tanto, fuimos en autobús.', fa: 'قطار لغو شده بود؛ بنابراین با اتوبوس رفتیم.', noteFa: 'por lo tanto نتیجهٔ موقعیت قبلی را بیان می‌کند.' },
    ],
    quiz: [
      { questionFa: 'برای نشان‌دادن تضاد، کدام اتصال‌دهنده مناسب است؟', promptEs: 'Estaba cansada; ___, terminó el trabajo.', options: ['además', 'sin embargo', 'por lo tanto', 'porque'], correctIndex: 1, explanationFa: 'sin embargo تضاد میان خستگی و تمام‌کردن کار را نشان می‌دهد.' },
      { questionFa: 'برای بیان نتیجه، کدام عبارت درست است؟', promptEs: 'No había autobuses; ___, cogimos un taxi.', options: ['por lo tanto', 'sin embargo', 'además', 'aunque'], correctIndex: 0, explanationFa: 'por lo tanto نتیجهٔ نبودن اتوبوس‌ها را معرفی می‌کند.' },
    ],
    sections: [
      { title: '۱) افزودن اطلاعات', body: 'además و también برای اضافه‌کردن اطلاعات‌اند. además معمولاً در آغاز جمله یا پس از فعل می‌آید: Además, necesito comprar pan؛ También quiero visitar el museo.' },
      { title: '۲) تضاد و امتیاز', body: 'sin embargo و no obstante رسمی‌ترند؛ aun así یعنی «با وجود این». آن‌ها را با porque که دلیل می‌آورد اشتباه نکن: Quería salir; sin embargo, llovía.' },
      { title: '۳) رابطهٔ علت و نتیجه', body: 'por eso و por lo tanto نتیجه را معرفی می‌کنند؛ porque علت را بیان می‌کند. مقایسه کن: No salí porque llovía (علت)؛ Llovía; por eso no salí (نتیجه).' },
      { title: '۴) نشانه‌گذاری', body: 'اتصال‌دهنده‌هایی مانند sin embargo و por lo tanto اغلب با ویرگول از ادامهٔ جمله جدا می‌شوند. میان دو جملهٔ مستقل می‌توان از نقطه‌ویرگول یا نقطه استفاده کرد.' },
    ],
    commonMistakes: [
      { wrong: 'No tenía dinero, además no fui al concierto (وقتی رابطه نتیجه است).', correct: 'No tenía dinero; por eso, no fui al concierto.', why: 'por eso نتیجه را بیان می‌کند؛ además فقط اطلاعات اضافه می‌کند.' },
      { wrong: 'Quería salir porque estaba lloviendo (وقتی منظور تضاد است).', correct: 'Quería salir; sin embargo, estaba lloviendo.', why: 'sin embargo تضاد را نشان می‌دهد، اما porque دلیل را معرفی می‌کند.' },
    ],
    practice: [
      { question: 'دو جمله را با sin embargo به هم وصل کن: «باران می‌بارید؛ ما بیرون رفتیم».', answer: 'Llovía; sin embargo, salimos.', translation: 'باران می‌بارید؛ بااین‌حال بیرون رفتیم.', explanation: 'دو ایده با هم تضاد دارند؛ پس sin embargo مناسب است.' },
      { question: 'با por eso نتیجهٔ یک مشکل را بیان کن.', answer: 'Perdí el autobús; por eso, llegué tarde.', translation: 'اتوبوس را از دست دادم؛ به همین دلیل دیر رسیدم.', explanation: 'بخش دوم نتیجهٔ بخش اول است.' },
    ],
  },
  {
    id: 'gr-b1-oraciones-finales',
    level: 'B1',
    titleFa: 'جمله‌های هدف: Para و Para que',
    titleEs: 'Oraciones Finales: Para y Para que',
    summaryFa: 'بیان هدف با مصدر پس از para و با subjuntivo پس از para que.',
    explanationFa: 'برای گفتن اینکه کاری را با چه هدفی انجام می‌دهیم، از para و para que استفاده می‌کنیم. اگر فاعل هر دو بخش یکی باشد، معمولاً para + infinitivo می‌آید؛ اگر فاعل‌ها متفاوت باشند، para que + presente de subjuntivo به کار می‌رود.',
    rules: [
      { label: 'فاعل یکسان', formulaEs: 'para + infinitivo', meaningFa: 'وقتی فاعل دو بخش یک نفر یا یک چیز است.' },
      { label: 'فاعل متفاوت', formulaEs: 'para que + presente de subjuntivo', meaningFa: 'وقتی فاعل بند هدف با فاعل جملهٔ اصلی فرق دارد.' },
      { label: 'حالت رسمی‌تر', formulaEs: 'a fin de que + subjuntivo', meaningFa: 'هم‌معنی para que، با لحنی رسمی‌تر' },
    ],
    examples: [
      { es: 'Estudio para mejorar mi español.', fa: 'درس می‌خوانم تا اسپانیایی‌ام را بهتر کنم.', noteFa: 'فاعل هر دو بخش یک نفر است؛ پس مصدر می‌آید.' },
      { es: 'Te lo explico otra vez para que lo entiendas.', fa: 'یک بار دیگر برایت توضیح می‌دهم تا متوجه شوی.', noteFa: 'فاعل جملهٔ اصلی و بند هدف متفاوت است؛ para que + subjuntivo.' },
      { es: 'Hemos abierto una cuenta a fin de que puedas consultar los documentos.', fa: 'حسابی باز کرده‌ایم تا بتوانی اسناد را بررسی کنی.', noteFa: 'a fin de que رسمی‌تر از para que است و subjuntivo می‌گیرد.' },
      { es: 'He venido para hablar contigo.', fa: 'آمده‌ام تا با تو صحبت کنم.', noteFa: 'para + مصدر؛ فاعل هر دو بخش همان گوینده است.' },
    ],
    quiz: [
      { questionFa: 'فاعل دو بخش یکی است؛ ساختار درست را انتخاب کن.', promptEs: 'Ahorro dinero ___ comprar una bicicleta.', options: ['para', 'para que', 'porque', 'aunque'], correctIndex: 0, explanationFa: 'با فاعل یکسان از para + infinitivo استفاده می‌شود.' },
      { questionFa: 'فاعل بند هدف متفاوت است؛ فعل را کامل کن.', promptEs: 'Te envío el enlace para que lo ___.', options: ['puedes abrir', 'puedas abrir', 'podrás abrir', 'abrir'], correctIndex: 1, explanationFa: 'para que + presente de subjuntivo؛ فاعل تو با فاعل من در جملهٔ اصلی متفاوت است.' },
      { questionFa: 'کدام عبارت رسمی‌تر است و subjuntivo می‌گیرد؟', promptEs: 'Hemos cambiado la hora a fin de que todos ___ venir.', options: ['pueden', 'podrán', 'puedan', 'pudieron'], correctIndex: 2, explanationFa: 'a fin de que مانند para que با subjuntivo می‌آید.' },
    ],
    sections: [
      { title: '۱) اول فاعل‌ها را پیدا کن', body: 'در جملهٔ Estudio para mejorar، خودم درس می‌خوانم و خودم بهتر می‌شوم؛ پس para + infinitivo. در Te lo explico para que entiendas، من توضیح می‌دهم و تو متوجه می‌شوی؛ پس para que + subjuntivo.' },
      { title: '۲) para que زمان آینده نمی‌گیرد', body: 'پس از para que فعل صرف‌شده در subjuntivo می‌آید: Te llamo para que vengas. نه *para que vendrás و نه *para que vienes.' },
      { title: '۳) هدف را از علت جدا کن', body: 'Estudio porque tengo un examen دلیل را بیان می‌کند؛ Estudio para aprobar هدف را بیان می‌کند. این دو رابطه یکسان نیستند.' },
      { title: '۴) a fin de que', body: 'این ترکیب در متن‌های رسمی‌تر دیده می‌شود: Se ha creado una guía a fin de que los usuarios puedan resolver dudas.' },
    ],
    commonMistakes: [
      { wrong: 'Te llamo para que vienes.', correct: 'Te llamo para que vengas.', why: 'بعد از para que، فعل صرف‌شده در subjuntivo می‌آید.' },
      { wrong: 'Estudio para que mejorar.', correct: 'Estudio para mejorar.', why: 'وقتی فاعل هر دو بخش یکی است، مصدر پس از para می‌آید.' },
      { wrong: 'Me quedo en casa para estoy cansada.', correct: 'Me quedo en casa porque estoy cansada.', why: 'برای بیان علت از porque استفاده می‌شود، نه para.' },
    ],
    practice: [
      { question: 'دو جمله را با para que به هم وصل کن.', prompt: 'Bajo la música. Los niños pueden dormir.', answer: 'Bajo la música para que los niños puedan dormir.', translation: 'موسیقی را کم می‌کنم تا بچه‌ها بتوانند بخوابند.', explanation: 'دو فاعل متفاوت‌اند؛ پس para que + subjuntivo.' },
      { question: 'جمله را با para + infinitivo کامل کن.', prompt: 'Voy al centro. Quiero comprar un cuaderno.', answer: 'Voy al centro para comprar un cuaderno.', translation: 'به مرکز شهر می‌روم تا دفترچه‌ای بخرم.', explanation: 'فاعل هر دو بخش یکی است؛ پس مصدر می‌آید.' },
    ],
  },
  {
    id: 'gr-b1-pluscuamperfecto',
    level: 'B1',
    titleFa: 'گذشتهٔ بعید: کاری که پیش از گذشته‌ای دیگر انجام شده بود',
    titleEs: 'Pretérito Pluscuamperfecto',
    summaryFa: 'برای مرتب‌کردن دو اتفاق در گذشته و گفتن اینکه کدام‌یک زودتر رخ داده است.',
    explanationFa: 'وقتی دربارهٔ گذشته حرف می‌زنیم و لازم است نشان بدهیم یک اتفاق پیش از اتفاق گذشتهٔ دیگری انجام شده بود، از گذشتهٔ بعید استفاده می‌کنیم.',
    rules: [
      { label: 'ساختار', formulaEs: 'haber en imperfecto + participio', meaningFa: 'había / habías / había / habíamos / habíais / habían + اسم مفعول' },
      { label: 'کاربرد', formulaEs: 'Cuando llegué, ya habían cerrado.', meaningFa: 'وقتی رسیدم، آن‌ها قبلاً بسته بودند.' },
      { label: 'اسم مفعول بی‌قاعده', formulaEs: 'hecho · dicho · visto · escrito · puesto · vuelto', meaningFa: 'این شکل‌ها را جداگانه حفظ کن.' },
    ],
    examples: [
      { es: 'Nunca había probado un plato tan picante.', fa: 'هرگز غذایی به این تندی امتحان نکرده بودم.', noteFa: 'تجربه پیش از زمان مرجع در گذشته رخ نداده بود.' },
      { es: 'Cuando llamé a Laura, ya se había acostado.', fa: 'وقتی به لورا زنگ زدم، او قبلاً خوابیده بود.', noteFa: 'خوابیدن پیش از تماس اتفاق افتاده است.' },
      { es: 'No encontramos las llaves porque las habíamos dejado en casa.', fa: 'کلیدها را پیدا نکردیم چون آن‌ها را در خانه جا گذاشته بودیم.', noteFa: 'علتِ گذشته با گذشتهٔ بعید بیان شده است.' },
    ],
    quiz: [
      { questionFa: 'کدام گزینه نشان می‌دهد کار پیش از رسیدن انجام شده بود؟', promptEs: 'Cuando llegué, ellos ya ___ la cena.', options: ['prepararon', 'habían preparado', 'preparaban', 'han preparado'], correctIndex: 1, explanationFa: 'آماده‌کردن شام پیش از رسیدن اتفاق افتاده؛ پس había(n) + participio.' },
      { questionFa: 'شکل درست فعل escribir را انتخاب کن.', promptEs: 'Nunca ___ una carta tan larga.', options: ['había escribido', 'había escrito', 'he escrito', 'escribía'], correctIndex: 1, explanationFa: 'اسم مفعول escribir بی‌قاعده است: escrito.' },
    ],
    sections: [
      { title: '۱) اول خط زمانی را تصور کن', body: 'دو اتفاق در گذشته داریم. اتفاق زودتر با pluscuamperfecto و اتفاق بعدی معمولاً با indefinido یا imperfecto بیان می‌شود. این زمان به ما کمک می‌کند ترتیب را بدون توضیح طولانی روشن کنیم.' },
      { title: '۲) فرمول را تکه‌تکه بساز', body: 'haber در imperfecto صرف می‌شود: había, habías, había, habíamos, habíais, habían. بعد participio می‌آید و با فاعل از نظر جنس و شمار هماهنگ نمی‌شود: Las cartas que había escrito؛ نه escritas.' , pattern: 'había(n) + participio' },
      { title: '۳) تفاوتش با Pretérito Perfecto', body: 'He terminado یعنی تا زمان حال کار تمام شده است. Había terminado یعنی تا یک نقطهٔ مشخص در گذشته، کار قبلاً تمام شده بود. مرجع زمانی را پیدا کن: حال یا گذشته؟' },
      { title: '۴) نشانه‌های رایج', body: 'ya، todavía no، nunca، antes، hasta entonces و cuando اغلب در جمله‌هایی می‌آیند که ترتیب دو اتفاق گذشته مهم است؛ اما وجود آن‌ها به‌تنهایی زمان را تعیین نمی‌کند.' },
    ],
    commonMistakes: [
      { wrong: 'Cuando llegué, ya han salido.', correct: 'Cuando llegué, ya habían salido.', why: 'مرجع جمله «وقتی رسیدم» در گذشته است؛ برای اتفاق زودتر باید pluscuamperfecto بیاید.' },
      { wrong: 'Las había escritas.', correct: 'Las había escrito.', why: 'در زمان‌های مرکب participio با مفعول مستقیم هماهنگ نمی‌شود.' },
    ],
    practice: [
      { question: 'دو اتفاق را با گذشتهٔ بعید به هم وصل کن: من به ایستگاه رسیدم؛ قطار حرکت کرد.', prompt: 'Cuando llegué a la estación, ...', answer: 'Cuando llegué a la estación, el tren ya había salido.', translation: 'وقتی به ایستگاه رسیدم، قطار قبلاً حرکت کرده بود.', explanation: 'حرکت قطار زودتر از رسیدن من اتفاق افتاده است.' },
      { question: 'با nunca یک جمله دربارهٔ تجربه‌ای که تا آن زمان نداشتی بساز.', answer: 'Hasta aquel viaje, nunca había viajado sola.', translation: 'تا پیش از آن سفر، هرگز تنها سفر نکرده بودم.', explanation: 'نقطهٔ مرجع در گذشته است و تجربه قبل از آن رخ نداده بود.' },
    ],
  },
  {
    id: 'gr-b1-futuro-simple-perfecto',
    level: 'B1',
    titleFa: 'آیندهٔ ساده (Futuro Simple)',
    titleEs: 'Futuro Simple',
    summaryFa: 'پیش‌بینی و صحبت دربارهٔ آینده، و بیان حدس دربارهٔ وضعیت اکنون.',
    explanationFa: 'برای ساخت آیندهٔ ساده، پسوندهای ثابت را به مصدر کامل فعل اضافه می‌کنیم؛ این قاعده برای فعل‌های -ar، -er و -ir یکسان است. این زمان برای رویدادهای آینده و نیز حدس دربارهٔ زمان حال کاربرد دارد. ریشهٔ تعدادی از فعل‌ها بی‌قاعده است، اما پسوندها تغییر نمی‌کنند.',
    rules: [
      { label: 'ساخت با مصدر کامل', formulaEs: 'infinitivo + -é, -ás, -á, -emos, -éis, -án', meaningFa: 'پسوندهای آینده به مصدر کامل اضافه می‌شوند.' },
      { label: 'ریشه‌های بی‌قاعده', formulaEs: 'tener → tendr- · poder → podr- · hacer → har-', meaningFa: 'ریشه تغییر می‌کند، اما پسوندها همان پسوندهای آینده هستند.' },
      { label: 'پیش‌بینی آینده', formulaEs: 'Mañana lloverá.', meaningFa: 'فردا باران خواهد بارید.' },
      { label: 'حدس دربارهٔ حال', formulaEs: 'Estará en casa.', meaningFa: 'احتمالاً خانه است.' },
    ],
    examples: [
      { es: 'El próximo verano viajaremos por el norte de España.', fa: 'تابستان آینده در شمال اسپانیا سفر خواهیم کرد.', noteFa: 'برنامه یا پیش‌بینی دربارهٔ آینده.' },
      { es: 'No encuentro a Marta; estará en la biblioteca.', fa: 'مارتا را پیدا نمی‌کنم؛ احتمالاً در کتابخانه است.', noteFa: 'آیندهٔ ساده می‌تواند حدس دربارهٔ زمان حال را بیان کند.' },
      { es: 'Cuando termine el curso, buscaré un trabajo nuevo.', fa: 'وقتی دوره تمام شود، دنبال کار تازه‌ای خواهم گشت.', noteFa: 'برای رویداد اصلی آینده از futuro simple استفاده شده است.' },
    ],
    quiz: [
      { questionFa: 'پسوند درست آیندهٔ فعل vivir برای nosotros کدام است؟', promptEs: 'El año que viene nosotros ___ en otra ciudad.', options: ['vivimos', 'viviremos', 'viviríamos', 'hemos vivido'], correctIndex: 1, explanationFa: 'مصدر vivir با پسوند nosotros یعنی -emos ساخته می‌شود: viviremos.' },
      { questionFa: 'کدام گزینه ریشهٔ بی‌قاعدهٔ فعل tener را درست به کار می‌برد؟', promptEs: 'No sé dónde está Pablo; ___ en casa.', options: ['tendrá', 'tenerá', 'tendría', 'tuvo'], correctIndex: 0, explanationFa: 'ریشهٔ futuro فعل tener برابر tendr- است؛ tendrá می‌تواند احتمال دربارهٔ اکنون باشد.' },
    ],
    sections: [
      { title: '۱) پسوندها برای هر سه گروه یکسان‌اند', body: 'مصدر را کامل نگه دار و پسوند را به آن اضافه کن: hablaré، comerás، viviremos. برخلاف زمان حال، لازم نیست پایان مصدر را حذف کنی.' , pattern: 'infinitivo + é / ás / á / emos / éis / án' },
      { title: '۲) ریشه‌های بی‌قاعده را جداگانه یاد بگیر', body: 'مهم‌ترین ریشه‌ها: tendr-، vendr-، saldr-، pondr-، podr-، querr-، sabr-، har-، dir-، habr-، cabr- و valdr-. پسوند آینده بعد از این ریشه‌ها بدون تغییر می‌آید.' },
      { title: '۳) برای آینده و پیش‌بینی', body: 'Mañana hará frío؛ El tren llegará a las ocho. برای برنامهٔ قطعی و نزدیک، ir a + infinitivo نیز بسیار رایج است؛ آیندهٔ ساده بیشتر برای پیش‌بینی، وعده و بیان نسبتاً خنثی آینده به کار می‌رود.' },
      { title: '۴) برای حدس دربارهٔ اکنون', body: '¿Dónde estará Ana? یعنی «به نظرت آنا کجاست؟»؛ Serán las nueve یعنی «احتمالاً ساعت نه است». این کاربرد را با معنای واقعی آینده اشتباه نگیر.' },
    ],
    commonMistakes: [
      { wrong: 'Mañana hablare con ella.', correct: 'Mañana hablaré con ella.', why: 'پسوندهای futuro simple آکسان دارند؛ جای آکسان بخشی از املای درست فعل است.' },
      { wrong: 'Teneré más tiempo.', correct: 'Tendré más tiempo.', why: 'tener در آینده ریشهٔ بی‌قاعدهٔ tendr- می‌گیرد.' },
    ],
    practice: [
      { question: 'بگو سال آینده در اسپانیا زندگی خواهی کرد.', answer: 'El año que viene viviré en España.', translation: 'سال آینده در اسپانیا زندگی خواهم کرد.', explanation: 'مصدر vivir با پسوند اول‌شخص مفرد -é صرف می‌شود.' },
      { question: 'با futuro simple پیش‌بینی کن فردا هوا سرد خواهد بود.', answer: 'Mañana hará frío.', translation: 'فردا هوا سرد خواهد بود.', explanation: 'فعل hacer در آینده ریشهٔ بی‌قاعدهٔ har- می‌گیرد.' },
      { question: 'با آیندهٔ ساده حدس بزن دوستت احتمالاً خانه است.', answer: 'Tu amigo estará en casa.', translation: 'دوستت احتمالاً خانه است.', explanation: 'Estará در این جمله حدس دربارهٔ اکنون را بیان می‌کند.' },
      { question: 'بگو تا پایان هفته نتایج را اعلام خواهند کرد.', answer: 'Anunciarán los resultados antes del fin de semana.', translation: 'تا پایان هفته نتایج را اعلام خواهند کرد.', explanation: 'anunciarán آیندهٔ سادهٔ سوم‌شخص جمع است.' },
    ],
  },
  {
    id: 'gr-b2-futuro-perfecto',
    level: 'B2',
    titleFa: 'آیندهٔ کامل (Futuro Perfecto)',
    titleEs: 'Futuro Perfecto',
    summaryFa: 'بیان کاری که تا یک زمان مشخص در آینده کامل شده خواهد بود، و حدس دربارهٔ گذشته.',
    explanationFa: 'Futuro perfecto از صرف فعل haber در futuro simple به‌علاوهٔ participio ساخته می‌شود. از آن برای نگاه‌کردن از یک نقطهٔ آینده به عملی که تا آن زمان کامل شده است استفاده می‌کنیم؛ همچنین می‌تواند حدس دربارهٔ اتفاقی در گذشته را برساند.',
    rules: [
      { label: 'ساختار', formulaEs: 'habré / habrás / habrá / habremos / habréis / habrán + participio', meaningFa: 'فعل haber در آینده + اسم مفعول ثابت.' },
      { label: 'اتمام تا مهلت آینده', formulaEs: 'Para el viernes habré terminado.', meaningFa: 'تا جمعه کار را تمام کرده خواهم بود.' },
      { label: 'حدس دربارهٔ گذشته', formulaEs: 'Habrá perdido el tren.', meaningFa: 'احتمالاً قطار را از دست داده است.' },
    ],
    examples: [
      { es: 'Dentro de dos años habré terminado mis estudios.', fa: 'تا دو سال دیگر تحصیلاتم را تمام کرده خواهم بود.', noteFa: 'پایان تحصیل پیش از یک نقطهٔ مشخص در آینده.' },
      { es: 'A estas horas mañana ya habremos llegado a Valencia.', fa: 'فردا همین ساعت به والنسیا رسیده خواهیم بود.', noteFa: 'رسیدن پیش از زمان مرجع آینده انجام می‌شود.' },
      { es: 'No contesta; habrá perdido el autobús.', fa: 'جواب نمی‌دهد؛ احتمالاً اتوبوس را از دست داده است.', noteFa: 'حدس دربارهٔ یک اتفاق کامل‌شده در گذشته.' },
    ],
    quiz: [
      { questionFa: 'برای کاری که تا جمعه کامل شده خواهد بود، کدام زمان مناسب است؟', promptEs: 'Para el viernes ya ___ el informe.', options: ['terminaré', 'habré terminado', 'terminaba', 'he terminado'], correctIndex: 1, explanationFa: 'وقتی کامل‌شدن کار تا یک مهلت آینده مهم است، futuro perfecto می‌آید: habré terminado.' },
      { questionFa: 'کدام جمله حدس دربارهٔ کاری انجام‌شده در گذشته را بیان می‌کند؟', promptEs: 'No veo a Laura; ___ a casa.', options: ['habrá ido', 'irá', 'ha ido mañana', 'iría'], correctIndex: 0, explanationFa: 'habrá ido یعنی احتمالاً رفته است؛ futuro perfecto برای حدس دربارهٔ گذشته به کار می‌رود.' },
    ],
    sections: [
      { title: '۱) haber را در آینده صرف کن', body: 'تنها haber صرف می‌شود: habré، habrás، habrá، habremos، habréis، habrán. بعد از آن participio می‌آید و در ساختار مرکب با haber با جنس و شمار فاعل هماهنگ نمی‌شود.', pattern: 'haber en futuro + participio' },
      { title: '۲) از یک نقطهٔ آینده به عقب نگاه کن', body: 'Para junio habré aprobado el examen یعنی وقتی به ژوئن برسیم، امتحان از قبل قبول شده است. marcador زمانی مثل para el viernes یا a estas horas mañana معمولاً نقطهٔ مرجع را روشن می‌کند.' },
      { title: '۳) participio را درست بساز', body: 'بیشتر participioها با -ado و -ido ساخته می‌شوند. شکل‌های بی‌قاعدهٔ مهم عبارت‌اند از hecho، dicho، visto، escrito، puesto، vuelto، abierto و roto.' },
      { title: '۴) حدس دربارهٔ گذشته', body: 'Habrá perdido el tren یعنی احتمالاً قطار را از دست داده است. این کاربرد با futuro simple که معمولاً حدس دربارهٔ اکنون را می‌رساند تفاوت دارد.' },
    ],
    commonMistakes: [
      { wrong: 'Habré hacido la tarea.', correct: 'Habré hecho la tarea.', why: 'اسم مفعول hacer بی‌قاعده است: hecho.' },
      { wrong: 'Las cartas habrán escritas.', correct: 'Las cartas habrán sido escritas. / Habrán escrito las cartas.', why: 'با haber در زمان مرکب، participio تغییر نمی‌کند؛ برای مجهول به ser نیاز داریم.' },
    ],
    practice: [
      { question: 'با futuro perfecto بگو تا پایان سال سطح B2 را تمام کرده‌ای.', answer: 'Para finales de año habré terminado el nivel B2.', translation: 'تا پایان سال سطح B2 را تمام کرده خواهم بود.', explanation: 'یک کار کامل‌شده تا مهلت مشخص آینده.' },
      { question: 'برای دوستت که جواب نداده حدس بزن شاید خواب باشد.', answer: 'No responde; estará durmiendo.', translation: 'جواب نمی‌دهد؛ احتمالاً خواب است.', explanation: 'آیندهٔ ساده برای حدس دربارهٔ حال.' },
    ],
  },
  {
    id: 'gr-b1-perifrasis-verbales',
    level: 'B1',
    titleFa: 'ساختارهای فعلی پرکاربرد',
    titleEs: 'Perífrasis Verbales',
    summaryFa: 'بیان شروع، ادامه، پایان، تکرار، عادت، نزدیکی به وقوع و مدت یک عمل با دو فعل.',
    explanationFa: 'Perífrasis ترکیبی از فعل صرف‌شده و یک مصدر، gerundio یا participio است. فعل اول اطلاعاتی مثل زمان، قصد، عادت، آغاز، پایان، تکرار یا تداوم می‌دهد و فعل دوم معنای اصلی را حمل می‌کند. در این درس ساختارهای پایه‌ایِ بسیار رایج در اسپانیای اسپانیا را کنار هم یاد می‌گیری.',
    rules: [
      { label: 'شروع', formulaEs: 'empezar / ponerse a + infinitivo', meaningFa: 'شروع‌کردن به انجام کاری' },
      { label: 'تداوم و مدت', formulaEs: 'seguir + gerundio · llevar + مدت + gerundio', meaningFa: 'ادامه‌دادن یا بیان مدت استمرار عمل' },
      { label: 'عادت', formulaEs: 'soler + infinitivo', meaningFa: 'معمولاً کاری را انجام‌دادن؛ عادت تکراری' },
      { label: 'تکرار و توقف', formulaEs: 'volver a + infinitivo · dejar de + infinitivo', meaningFa: 'دوباره انجام‌دادن / دیگر انجام‌ندادن' },
      { label: 'نزدیکی و تازگی', formulaEs: 'estar a punto de + infinitivo · acabar de + infinitivo', meaningFa: 'در آستانهٔ انجام کاری بودن / همین الان کاری را انجام‌دادن' },
    ],
    examples: [
      { es: 'Llevo tres meses estudiando español.', fa: 'سه ماه است که اسپانیایی می‌خوانم.', noteFa: 'مدت زمان تا اکنون؛ llevar + مدت + gerundio.' },
      { es: 'Acabo de recibir tu mensaje.', fa: 'همین الان پیامت را دریافت کردم.', noteFa: 'acabar de + مصدر برای گذشتهٔ بسیار نزدیک.' },
      { es: 'Aunque estaba cansada, siguió trabajando.', fa: 'با اینکه خسته بود، به کارکردن ادامه داد.', noteFa: 'seguir + gerundio تداوم را نشان می‌دهد.' },
      { es: 'Suelo levantarme a las siete entre semana.', fa: 'روزهای کاری معمولاً ساعت هفت بیدار می‌شوم.', noteFa: 'soler + infinitivo برای عادت؛ soler در زمان حال صرف می‌شود.' },
      { es: 'Ha vuelto a llamar porque no ha recibido respuesta.', fa: 'چون پاسخی نگرفته، دوباره تماس گرفته است.', noteFa: 'volver a + infinitivo تکرار عمل را نشان می‌دهد.' },
      { es: 'Mi vecino dejó de fumar hace dos años.', fa: 'همسایه‌ام دو سال پیش سیگارکشیدن را ترک کرد.', noteFa: 'dejar de + infinitivo یعنی متوقف‌کردن یا ترک یک عمل.' },
      { es: 'Estamos a punto de salir; ¿vienes?', fa: 'در آستانهٔ بیرون‌رفتن هستیم؛ می‌آیی؟', noteFa: 'estar a punto de + infinitivo برای اتفاقی که به‌زودی رخ می‌دهد.' },
    ],
    quiz: [
      { questionFa: 'برای «سه سال است اینجا زندگی می‌کنم» کدام ساختار درست است؟', promptEs: '___ tres años viviendo aquí.', options: ['Llevo', 'Acabo', 'Dejo', 'Vuelvo'], correctIndex: 0, explanationFa: 'llevar + مدت زمان + gerundio مدت استمرار تا حال را می‌رساند.' },
      { questionFa: 'برای بیان عادت، کدام ساختار مناسب است؟', promptEs: 'Normalmente ___ levantarme temprano.', options: ['suelo', 'vuelvo', 'dejo', 'acabo'], correctIndex: 0, explanationFa: 'soler + infinitivo عادت را بیان می‌کند: suelo levantarme.' },
      { questionFa: 'برای گفتن «دوباره تماس گرفت» کدام ساختار درست است؟', promptEs: '___ a llamar.', options: ['Dejó', 'Volvió', 'Acabó de', 'Siguió'], correctIndex: 1, explanationFa: 'volver a + infinitivo تکرار عمل را می‌رساند: volvió a llamar.' },
    ],
    sections: [
      { title: '۱) چرا perífrasis مهم است؟', body: 'این ساختارها در گفتار طبیعی اسپانیا بسیار رایج‌اند. به‌جای حفظ ترجمهٔ تک‌تک، آن‌ها را بر اساس کارکرد دسته‌بندی کن: شروع، پایان، تداوم، تکرار، عادت، الزام و احتمال.' },
      { title: '۲) فعل دوم چه شکلی می‌گیرد؟', body: 'بعضی ساختارها مصدر می‌خواهند: volver a llamar، tener que estudiar. بعضی gerundio می‌خواهند: seguir estudiando، llevar viviendo. بعضی participio می‌خواهند: dejar hecho، tener preparado.' },
      { title: '۳) تفاوت‌های ظریف', body: 'Dejar de fumar یعنی ترک‌کردن سیگار؛ dejarlo para mañana یعنی موکول‌کردن آن به فردا. Volver a llamar یعنی دوباره تماس‌گرفتن؛ acabar de llamar یعنی همین الان تماس‌گرفتن.' },
      { title: '۴) عادت، تکرار و توقف', body: 'soler + infinitivo عادت را نشان می‌دهد: Suelo caminar después de cenar. volver a + infinitivo یعنی دوباره انجام‌دادن: Volvió a llamar. dejar de + infinitivo یعنی ترک‌کردن یا متوقف‌کردن: Dejó de fumar.' },
      { title: '۵) چیزی که نزدیک است رخ دهد', body: 'estar a punto de + infinitivo می‌گوید اتفاقی در آستانهٔ وقوع است: El tren está a punto de salir. آن را با acabar de + infinitivo اشتباه نگیر: Acabo de llegar یعنی همین الان رسیده‌ام؛ Estoy a punto de llegar یعنی به‌زودی می‌رسم.' },
      { title: '۶) زمان و فاعل را بررسی کن', body: 'فعل اول صرف می‌شود و زمان جمله را می‌سازد؛ فعل دوم معمولاً در شکل ثابت خود باقی می‌ماند. Me puse a estudiar، Seguiremos hablando، Había dejado de llover.' },
    ],
    commonMistakes: [
      { wrong: 'Llevo estudiar español tres meses.', correct: 'Llevo tres meses estudiando español.', why: 'پس از llevar در این معنی، gerundio می‌آید و مدت قبل از آن قرار می‌گیرد.' },
      { wrong: 'Acabo a llegar.', correct: 'Acabo de llegar.', why: 'ساختار ثابت acabar de + مصدر است.' },
      { wrong: 'Suelo levantándome temprano.', correct: 'Suelo levantarme temprano.', why: 'پس از soler مصدر می‌آید؛ ضمیر انعکاسی به مصدر می‌چسبد.' },
    ],
    practice: [
      { question: 'بگو دو هفته است منتظر جواب هستی.', answer: 'Llevo dos semanas esperando una respuesta.', translation: 'دو هفته است منتظر یک پاسخ هستم.', explanation: 'llevar + مدت + gerundio.' },
      { question: 'بگو او دوباره شروع کرد به تمرین‌کردن.', answer: 'Volvió a practicar.', translation: 'او دوباره تمرین‌کردن را شروع کرد.', explanation: 'volver a + infinitivo تکرار عمل است.' },
    ],
  },
  {
    id: 'gr-b1-relativos',
    level: 'B1',
    titleFa: 'ضمیرهای موصولی با حرف اضافه و انتخاب وجه',
    titleEs: 'Relativos con preposición y selección del modo',
    summaryFa: 'کاربرد quien و el que پس از حرف اضافه، جمله‌های توضیحی و تفاوت Indicativo/Subjuntivo.',
    explanationFa: 'در B1 باید بتوانی ضمیرهای موصولی را با حرف اضافه به‌درستی به کار ببری و جمله‌های موصولی محدودکننده را از توضیحی تشخیص بدهی. quien برای اشخاص و پس از حرف اضافه رایج است؛ el que و صورت‌های مؤنث/جمع نیز برای اشخاص و چیزها به کار می‌روند. انتخاب وجه در بند موصولی به مشخص یا نامشخص بودن مرجع و قصد گوینده بستگی دارد.',
    rules: [
      { label: 'شخص پس از حرف اضافه', formulaEs: 'La persona con quien trabajo...', meaningFa: 'quien پس از حرف اضافه برای اشاره به انسان.' },
      { label: 'چیز پس از حرف اضافه', formulaEs: 'El tema del que hablamos...', meaningFa: 'el que با مرجع مذکر مفرد؛ del ترکیب de + el است.' },
      { label: 'صورت‌های هماهنگ‌شونده', formulaEs: 'el que · la que · los que · las que', meaningFa: 'با مرجع از نظر جنس و شمار هماهنگ می‌شوند.' },
      { label: 'محدودکننده و توضیحی', formulaEs: 'Mi hermana, que vive en Madrid, es médica.', meaningFa: 'جملهٔ توضیحی دربارهٔ مرجع مشخص با ویرگول جدا می‌شود.' },
      { label: 'Indicativo یا Subjuntivo', formulaEs: 'Tengo un libro que explica / Busco un libro que explique...', meaningFa: 'مرجع مشخص و موجود در برابر مرجع نامشخص یا مورد جست‌وجو.' },
    ],
    examples: [
      { es: 'La persona con quien trabajo habla tres idiomas.', fa: 'شخصی که با او کار می‌کنم سه زبان صحبت می‌کند.', noteFa: 'quien پس از حرف اضافهٔ con برای شخص آمده است.' },
      { es: 'El asunto del que hablamos sigue abierto.', fa: 'موضوعی که درباره‌اش صحبت کردیم هنوز باز است.', noteFa: 'de + el que به del que تبدیل شده است.' },
      { es: 'Mi hermana, que vive en Madrid, trabaja en un museo.', fa: 'خواهرم که در مادرید زندگی می‌کند، در موزه کار می‌کند.', noteFa: 'جملهٔ توضیحی با دو ویرگول اطلاعات اضافه دربارهٔ مرجع مشخص می‌دهد.' },
      { es: 'Busco una habitación que tenga mucha luz.', fa: 'دنبال اتاقی می‌گردم که نور زیادی داشته باشد.', noteFa: 'اتاق هنوز مشخص نیست؛ برای مرجع نامشخص یا مورد جست‌وجو subjuntivo می‌آید.' },
    ],
    quiz: [
      { questionFa: 'برای اسم مذکر مفرد پس از حرف اضافه، شکل درست را انتخاب کن.', promptEs: 'El asunto del ___ te hablé es importante.', options: ['donde', 'que', 'quien', 'cuyo'], correctIndex: 1, explanationFa: 'del que = de + el que؛ برای asunto از صورت مذکر مفرد استفاده می‌شود.' },
      { questionFa: 'برای اشاره به شخص پس از حرف اضافه کدام درست است؟', promptEs: 'La mujer con ___ trabajo es arquitecta.', options: ['donde', 'lo que', 'quien', 'cuyo'], correctIndex: 2, explanationFa: 'quien پس از حرف اضافه برای اشاره به انسان به کار می‌رود: con quien.' },
      { questionFa: 'مرجع نامشخص و مورد جست‌وجو است؛ وجه درست را انتخاب کن.', promptEs: 'Busco una casa que ___ jardín.', options: ['tiene', 'tenga', 'tener', 'tenía'], correctIndex: 1, explanationFa: 'خانه هنوز مشخص نیست؛ در این بافت subjuntivo مناسب است: que tenga.' },
    ],
    sections: [
      { title: '۱) حرف اضافه را در جملهٔ موصولی حفظ کن', body: 'اگر فعل یا عبارت به حرف اضافه نیاز دارد، آن حرف اضافه پیش از ضمیر موصولی می‌آید: hablar de algo → el tema del que hablamos؛ trabajar con alguien → la persona con quien trabajo. حرف اضافه را از ترجمهٔ فارسی حدس نزن؛ ترکیب فعل را یاد بگیر.' },
      { title: '۲) quien و el que', body: 'quien/quienes معمولاً به انسان اشاره می‌کند و پس از حرف اضافه می‌آید: la persona con quien vivo. el que/la que/los que/las que با مرجع از نظر جنس و شمار هماهنگ می‌شوند: la decisión sobre la que hablamos؛ los documentos en los que trabajo.' },
      { title: '۳) ویرگول و نوع جملهٔ موصولی', body: 'جملهٔ محدودکننده مرجع را مشخص می‌کند و ویرگول ندارد: Los alumnos que estudian aprueban. جملهٔ توضیحی اطلاعات اضافه می‌دهد و با ویرگول جدا می‌شود: Mi hermana, que vive en Madrid, es médica.' },
      { title: '۴) Indicativo در برابر Subjuntivo', body: 'وقتی مرجع مشخص و موجود است، معمولاً indicativo می‌آید: Tengo un libro que explica esto. وقتی مرجع نامشخص، فرضی یا مورد جست‌وجو است، subjuntivo می‌تواند مناسب باشد: Busco un libro que explique esto. انتخاب وجه به معنای جمله وابسته است، نه فقط به خودِ ضمیر موصولی.' },
    ],
    commonMistakes: [
      { wrong: 'La persona que hablé ayer...', correct: 'La persona con quien hablé ayer...', why: 'فعل hablar برای شخصی که با او صحبت می‌کنیم به حرف اضافهٔ con نیاز دارد.' },
      { wrong: 'El tema que hablamos...', correct: 'El tema del que hablamos...', why: 'hablar de algo؛ حرف اضافهٔ de باید در جملهٔ موصولی باقی بماند.' },
      { wrong: 'Busco una casa que tiene jardín. (مرجع نامشخص)', correct: 'Busco una casa que tenga jardín.', why: 'در جست‌وجوی مرجع نامشخص، subjuntivo طبیعی است.' },
    ],
    practice: [
      { question: 'این دو بخش را به هم وصل کن: «La persona trabaja conmigo. La persona habla francés».', answer: 'La persona con quien trabajo habla francés.', translation: 'شخصی که با او کار می‌کنم فرانسوی صحبت می‌کند.', explanation: 'برای شخص پس از حرف اضافهٔ con از quien استفاده می‌شود.' },
      { question: 'جمله را با حرف اضافهٔ لازم بازنویسی کن: «Hablamos del tema».', answer: 'El tema del que hablamos es importante.', translation: 'موضوعی که درباره‌اش صحبت می‌کنیم مهم است.', explanation: 'حرف اضافهٔ de در ضمیر موصولی حفظ می‌شود: del que.' },
    ],
  },
  {
    id: 'gr-b2-imperfecto-subjuntivo',
    level: 'B1',
    titleFa: 'وجه التزامی گذشته: آرزو، فرض و فاصله‌گرفتن از واقعیت',
    titleEs: 'Imperfecto de Subjuntivo',
    summaryFa: 'برای فرض‌های غیرواقعی، خواسته‌های گذشته، تردید و هماهنگی زمان‌ها.',
    explanationFa: 'Imperfecto de subjuntivo معمولاً در جملهٔ وابسته پس از فعل یا عبارت نیازمند subjuntivo می‌آید، وقتی فعل اصلی در گذشته یا شرطی است؛ همچنین در siهای فرضی و درخواست‌های مؤدبانه کاربرد دارد.',
    rules: [
      { label: 'ساخت از سوم‌شخص جمع indefinido', formulaEs: 'hablaron → hablara / hablase', meaningFa: 'پایان -ron را حذف کن و -ra یا -se اضافه کن.' },
      { label: 'فعل‌های بی‌قاعده', formulaEs: 'tuvieron → tuviera · fueron → fuera · dijeron → dijera', meaningFa: 'ریشه از سوم‌شخص جمع گذشتهٔ ساده گرفته می‌شود.' },
      { label: 'فرض غیرواقعی', formulaEs: 'Si tuviera tiempo, viajaría.', meaningFa: 'اگر وقت داشتم، سفر می‌کردم.' },
    ],
    examples: [
      { es: 'Me gustaría que vinieras a la exposición.', fa: 'دوست داشتم به نمایشگاه می‌آمدی.', noteFa: 'خواستن مؤدبانه در شرطی + subjuntivo گذشته.' },
      { es: 'Si supiera la respuesta, te la diría.', fa: 'اگر جواب را می‌دانستم، آن را به تو می‌گفتم.', noteFa: 'فرض غیرواقعی حال: si + imperfecto de subjuntivo، condicional.' },
      { es: 'El profesor pidió que entregáramos el trabajo el lunes.', fa: 'استاد خواست که تکلیف را دوشنبه تحویل بدهیم.', noteFa: 'فعل اصلی در گذشته است؛ زمان وابسته هماهنگ می‌شود.' },
    ],
    quiz: [
      { questionFa: 'شکل درست برای فرض «اگر پول داشتم» را انتخاب کن.', promptEs: 'Si ___ más dinero, compraría una casa.', options: ['tengo', 'tuviera', 'tendré', 'tendría'], correctIndex: 1, explanationFa: 'در فرض غیرواقعی، بعد از si، imperfecto de subjuntivo می‌آید.' },
      { questionFa: 'کدام شکل از venir درست است؟', promptEs: 'Quería que vosotros ___ temprano.', options: ['veníais', 'vinierais', 'vendríais', 'vengáis'], correctIndex: 1, explanationFa: 'venir → vinieron → viniera/viniese؛ برای vosotros: vinierais.' },
    ],
    sections: [
      { title: '۱) ساخت را با یک قاعده یاد بگیر', body: 'صرف سوم‌شخص جمع Pretérito Indefinido را بردار، -ron را حذف کن و این پایان‌ها را اضافه کن: -ra, -ras, -ra, -ramos, -rais, -ran. شکل‌های -se هم وجود دارند و از نظر معنا معمولاً هم‌ارزند. در nosotros روی واکهٔ قبل از -ramos تکیه و علامت لازم است: habláramos.' , pattern: 'hablaron → habla- → hablara, hablaras, hablara...' },
      { title: '۲) در کنار فعل اصلی گذشته', body: 'Quiero que vengas در زمان حال است. Quería que vinieras در گذشته است. فعل خواستن/امیدواربودن/ترجیح‌دادن در گذشته، اغلب subjuntivo imperfecto را در جملهٔ وابسته می‌طلبد؛ به هماهنگی زمان‌ها توجه کن.' },
      { title: '۳) در شرطی نوع دوم', body: 'برای تصور یک وضعیت فرضی در حال یا آینده: Si + imperfecto de subjuntivo، condicional simple. مثال: Si viviera en España, hablaría español todos los días. بعد از si در این الگو condicional نگذار.' },
      { title: '۴) درخواست مؤدبانه و آرزو', body: 'Quisiera، pudiera و te agradecería que... برای درخواست نرم و مؤدبانه رایج‌اند. این ساختارها در ایمیل رسمی، مکالمه و بخش نوشتاری آزمون بسیار به‌درد می‌خورند.' },
    ],
    commonMistakes: [
      { wrong: 'Si tendría tiempo, viajaría.', correct: 'Si tuviera tiempo, viajaría.', why: 'در شرطی فرضی نوع دوم، بعد از si، imperfecto de subjuntivo می‌آید.' },
      { wrong: 'Quería que vienes.', correct: 'Quería que vinieras.', why: 'فعل اصلی در گذشته است و خواسته به انجام فاعل دیگری مربوط می‌شود.' },
    ],
    practice: [
      { question: 'این درخواست را مؤدبانه‌تر کن: ¿Puedes enviarme el documento?', answer: '¿Podrías enviarme el documento? / Te agradecería que me enviaras el documento.', translation: 'ممکن است سند را برایم بفرستی؟ / ممنون می‌شوم سند را برایم بفرستی.', explanation: 'condicional و imperfecto de subjuntivo لحن را مؤدبانه‌تر می‌کنند.' },
      { question: 'با si یک موقعیت خیالی دربارهٔ زندگی در اسپانیا بساز.', answer: 'Si viviera en España, iría a clases de español todos los días.', translation: 'اگر در اسپانیا زندگی می‌کردم، هر روز به کلاس اسپانیایی می‌رفتم.', explanation: 'si + imperfecto de subjuntivo؛ سپس condicional.' },
    ],
  },
  {
    id: 'gr-b2-perfecto-subjuntivo',
    level: 'B2',
    titleFa: 'وجه التزامی کامل: کاری که انجام شده اما ارزیابی‌اش هنوز مهم است',
    titleEs: 'Pretérito Perfecto de Subjuntivo',
    summaryFa: 'برای احساس، تردید یا قضاوت دربارهٔ کاری که تا اکنون انجام شده است.',
    explanationFa: 'وقتی به خودِ انجام‌شدن یک کار تا زمان حال اشاره داریم، اما جمله به subjuntivo نیاز دارد، از haya + participio استفاده می‌کنیم.',
    rules: [
      { label: 'ساختار', formulaEs: 'haya, hayas, haya, hayamos, hayáis, hayan + participio', meaningFa: 'صرف subjuntivo فعل haber + اسم مفعول' },
      { label: 'احساس دربارهٔ گذشتهٔ نزدیک', formulaEs: 'Me alegra que hayas venido.', meaningFa: 'خوشحالم که آمده‌ای.' },
      { label: 'تردید', formulaEs: 'No creo que hayan terminado.', meaningFa: 'فکر نمی‌کنم تمام کرده باشند.' },
    ],
    examples: [
      { es: 'Es posible que hayan cambiado de opinión.', fa: 'ممکن است نظرشان را عوض کرده باشند.', noteFa: 'احتمال دربارهٔ عملی کامل‌شده تا اکنون.' },
      { es: 'Me sorprende que no hayas recibido el correo.', fa: 'تعجب می‌کنم که ایمیل را دریافت نکرده‌ای.', noteFa: 'واکنش احساسی + subjuntivo perfecto.' },
      { es: 'Dudo que hayan encontrado una solución.', fa: 'شک دارم راه‌حلی پیدا کرده باشند.', noteFa: 'فعل تردید در جملهٔ وابسته subjuntivo می‌طلبد.' },
    ],
    quiz: [
      { questionFa: 'شکل درست haber را انتخاب کن.', promptEs: 'Espero que ___ llegado bien.', options: ['has', 'hayas', 'habías', 'habrás'], correctIndex: 1, explanationFa: 'پس از espero que به subjuntivo نیاز داریم: hayas llegado.' },
      { questionFa: 'کدام جمله ساختار کامل التزامی دارد؟', promptEs: 'Me alegra que ___ el examen.', options: ['apruebas', 'hayas aprobado', 'aprobaste', 'habrías aprobado'], correctIndex: 1, explanationFa: 'احساس در زمان حال دربارهٔ نتیجهٔ کامل‌شده: hayas aprobado.' },
    ],
    sections: [
      { title: '۱) دو سؤال از خودت بپرس', body: 'آیا جمله به subjuntivo نیاز دارد؟ آیا عمل تا زمان مرجع کامل شده است؟ اگر پاسخ هر دو بله باشد، perfecto de subjuntivo مناسب است.' },
      { title: '۲) haber را درست صرف کن', body: 'haya، hayas، haya، hayamos، hayáis، hayan را یاد بگیر و participio را ثابت نگه دار: haya hecho، hayan visto، hayamos escrito.' , pattern: 'haya(n) + participio' },
      { title: '۳) مقایسه با presente de subjuntivo', body: 'Me alegra que estés aquí یعنی از اینکه اینجا هستی خوشحالم. Me alegra que hayas venido یعنی از اینکه آمده‌ای خوشحالم؛ آمدن پیش از احساس کنونی کامل شده است.' },
      { title: '۴) با زمان جمله هماهنگ شو', body: 'با فعل اصلی در زمان حال یا آینده معمولاً perfecto de subjuntivo می‌آید. اگر مرجع اصلی در گذشته باشد، ممکن است pluscuamperfecto de subjuntivo لازم شود؛ آن را در درس بعد می‌بینیم.' },
    ],
    commonMistakes: [
      { wrong: 'Me alegra que has venido.', correct: 'Me alegra que hayas venido.', why: 'عبارت احساسی me alegra que به subjuntivo نیاز دارد.' },
      { wrong: 'Espero que hayas venida.', correct: 'Espero que hayas venido.', why: 'در زمان مرکب با haber، participio تغییر جنس و شمار نمی‌دهد.' },
    ],
    practice: [
      { question: 'بگو خوشحالی که دوستت به موقع رسیده است.', answer: 'Me alegra que mi amiga haya llegado a tiempo.', translation: 'خوشحالم که دوستم به‌موقع رسیده است.', explanation: 'احساس در حال + عمل کامل‌شده.' },
      { question: 'با dudo que بگو شک داری آن‌ها خبر را شنیده باشند.', answer: 'Dudo que hayan oído la noticia.', translation: 'شک دارم خبر را شنیده باشند.', explanation: 'dudar que در جملهٔ مثبت subjuntivo می‌طلبد.' },
    ],
  },
  {
    id: 'gr-b2-pluscuamperfecto-subjuntivo',
    level: 'B2',
    titleFa: 'وجه التزامی بعید: فرض‌های خلاف گذشته',
    titleEs: 'Pluscuamperfecto de Subjuntivo',
    summaryFa: 'برای حسرت، پشیمانی و شرطی‌های غیرواقعی دربارهٔ گذشته.',
    explanationFa: 'این زمان معمولاً برای اتفاقی به‌کار می‌رود که پیش از نقطه‌ای در گذشته رخ نداده یا خلاف واقع بوده است؛ در نتیجه اغلب با شرطی مرکب همراه می‌شود.',
    rules: [
      { label: 'ساختار', formulaEs: 'hubiera / hubiese + participio', meaningFa: 'شکل‌های -ra و -se هر دو درست‌اند.' },
      { label: 'شرطی غیرواقعی گذشته', formulaEs: 'Si lo hubiera sabido, habría ido.', meaningFa: 'اگر می‌دانستم، می‌رفتم.' },
      { label: 'حسرت', formulaEs: 'Ojalá hubiera estudiado más.', meaningFa: 'کاش بیشتر درس خوانده بودم.' },
    ],
    examples: [
      { es: 'Si hubiéramos salido antes, no habríamos perdido el tren.', fa: 'اگر زودتر راه افتاده بودیم، قطار را از دست نمی‌دادیم.', noteFa: 'شرط و نتیجه هر دو در گذشته و خلاف واقع‌اند.' },
      { es: 'Ojalá me hubieras avisado.', fa: 'کاش به من خبر داده بودی.', noteFa: 'آرزو دربارهٔ گذشته‌ای که تغییر نمی‌کند.' },
      { es: 'No imaginaba que hubieran vendido la casa.', fa: 'تصور نمی‌کردم خانه را فروخته باشند.', noteFa: 'عملی پیش از مرجع گذشته.' },
    ],
    quiz: [
      { questionFa: 'برای شرط خلاف واقع در گذشته، شکل درست را انتخاب کن.', promptEs: 'Si me lo ___, habría venido.', options: ['dices', 'dijeras', 'hubieras dicho', 'habrías dicho'], correctIndex: 2, explanationFa: 'در بخش si از pluscuamperfecto de subjuntivo استفاده می‌شود.' },
      { questionFa: 'کدام جمله حسرت دربارهٔ گذشته است؟', promptEs: 'Ojalá ___ antes.', options: ['llegue', 'llegara', 'hubiera llegado', 'llegaré'], correctIndex: 2, explanationFa: 'Ojalá + pluscuamperfecto de subjuntivo برای آرزوی خلاف واقع دربارهٔ گذشته.' },
    ],
    sections: [
      { title: '۱) گذشته‌ای که دیگر قابل تغییر نیست', body: 'این زمان به ما اجازه می‌دهد دربارهٔ چیزی که اتفاق نیفتاده یا متفاوت رخ داده، تصور و حسرت بسازیم. آن را با «اگر آن موقع...» در فارسی به‌خاطر بسپار.' },
      { title: '۲) فرمول', body: 'haber در imperfecto de subjuntivo + participio: hubiera/hubiese, hubieras/hubieses, ... و بعد escrito، visto، hecho و غیره.' , pattern: 'hubiera(n) + participio' },
      { title: '۳) شرطی نوع سوم', body: 'Si + pluscuamperfecto de subjuntivo، condicional compuesto. مثال: Si hubieras llamado, te habría esperado. در بخش si، habría نگذار.' },
      { title: '۴) ترکیب شرطی مختلط', body: 'گاهی شرط در گذشته است ولی نتیجه به حال مربوط می‌شود: Si hubiera aceptado aquel trabajo, ahora viviría en Sevilla. شرط گذشته، نتیجهٔ کنونی.' },
    ],
    commonMistakes: [
      { wrong: 'Si habría estudiado, habría aprobado.', correct: 'Si hubiera estudiado, habría aprobado.', why: 'در شرطی نوع سوم، پس از si، pluscuamperfecto de subjuntivo می‌آید.' },
      { wrong: 'Ojalá lo habría sabido.', correct: 'Ojalá lo hubiera sabido.', why: 'پس از ojalá برای حسرت گذشته، subjuntivo بعید می‌آید.' },
    ],
    practice: [
      { question: 'جملهٔ شرطی بساز: اگر زودتر رزرو کرده بودیم، میز پیدا می‌کردیم.', answer: 'Si hubiéramos reservado antes, habríamos encontrado mesa.', translation: 'اگر زودتر رزرو کرده بودیم، میز پیدا می‌کردیم.', explanation: 'شرط غیرواقعی گذشته + نتیجهٔ غیرواقعی گذشته.' },
      { question: 'با ojalá بگو کاش حقیقت را گفته بودم.', answer: 'Ojalá hubiera dicho la verdad.', translation: 'کاش حقیقت را گفته بودم.', explanation: 'آرزو دربارهٔ گذشتهٔ تغییرناپذیر.' },
    ],
  },
  {
    id: 'gr-b2-subjuntivo-indicativo',
    level: 'B1',
    titleFa: 'انتخاب Indicativo یا Subjuntivo بر اساس معنا',
    titleEs: 'Indicativo vs. Subjuntivo',
    summaryFa: 'تفاوت واقعیت، قطعیت، ارزیابی، احساس، تردید و اطلاعات نامشخص.',
    explanationFa: 'انتخاب وجه صرفاً با حفظ‌کردن فهرست فعل‌ها حل نمی‌شود؛ باید ببینی گوینده اطلاعات را واقعیت می‌داند یا آن را خواسته، ارزیابی، تردید یا احتمال معرفی می‌کند.',
    rules: [
      { label: 'اطلاع و قطعیت', formulaEs: 'Sé que viene.', meaningFa: 'می‌دانم که می‌آید؛ indicativo' },
      { label: 'تردید و نفی باور', formulaEs: 'No creo que venga.', meaningFa: 'فکر نمی‌کنم بیاید؛ subjuntivo' },
      { label: 'واقعیت در برابر هدف', formulaEs: 'Busco el libro que tiene / que tenga...', meaningFa: 'کتاب مشخص در برابر کتابی که هنوز معلوم نیست.' },
    ],
    examples: [
      { es: 'Está claro que necesitamos más tiempo.', fa: 'روشن است که به زمان بیشتری نیاز داریم.', noteFa: 'ارزیابیِ قطعیت به شکل واقعیت بیان شده است.' },
      { es: 'No está claro que necesitemos más tiempo.', fa: 'روشن نیست که به زمان بیشتری نیاز داشته باشیم.', noteFa: 'عدم قطعیت و subjuntivo.' },
      { es: 'Aunque tiene experiencia, pide ayuda.', fa: 'با اینکه تجربه دارد، کمک می‌خواهد.', noteFa: 'گوینده تجربه را واقعیت می‌داند؛ indicativo.' },
      { es: 'Aunque tenga experiencia, puede cometer errores.', fa: 'حتی اگر تجربه داشته باشد، ممکن است اشتباه کند.', noteFa: 'تجربه در اینجا فرضی/نامهم برای نتیجه است؛ subjuntivo.' },
    ],
    quiz: [
      { questionFa: 'گوینده مطمئن نیست؛ وجه درست را انتخاب کن.', promptEs: 'No es seguro que Marta ___ mañana.', options: ['viene', 'venga', 'vendrá', 'vino'], correctIndex: 1, explanationFa: 'no es seguro que عدم قطعیت را می‌رساند و subjuntivo می‌خواهد.' },
      { questionFa: 'اطلاعات قطعی است؛ کدام جمله درست است؟', promptEs: 'Sé que Pablo ___ en Madrid.', options: ['vive', 'viva', 'viviera', 'vivirá que'], correctIndex: 0, explanationFa: 'saber que در جملهٔ مثبت اطلاعات را به‌عنوان واقعیت معرفی می‌کند.' },
    ],
    sections: [
      { title: '۱) سؤال اصلی: گوینده چه موضعی دارد؟', body: 'Indicativo معمولاً اطلاعات را به‌عنوان واقعیت یا دادهٔ پذیرفته‌شده ارائه می‌کند. Subjuntivo اغلب در بند وابسته‌ای می‌آید که به خواسته، احساس، تردید، ارزیابی، هدف یا اطلاعات نامشخص وابسته است.' },
      { title: '۲) مثبت و منفی می‌تواند وجه را عوض کند', body: 'Creo que tiene razón در برابر No creo que tenga razón. در جملهٔ مثبت، باور مطرح است؛ در جملهٔ منفی، گوینده آن را تأیید نمی‌کند. اما با فعل‌هایی مثل pensar، پرسش و بافت هم مهم‌اند.' },
      { title: '۳) aunque را با معنا انتخاب کن', body: 'Aunque llueve, salgo یعنی باران را واقعیت می‌دانم. Aunque llueva, saldré یعنی باران را احتمال یا مانع فرضی می‌گیرم. زمان فعل و معنای جمله به هم وابسته‌اند.' },
      { title: '۴) فعل اصلی را تنها معیار ندان', body: 'عبارت‌هایی مانند es posible que، es una pena que، me alegra que و no es seguro que معمولاً subjuntivo می‌طلبند. Es evidente que و es cierto que در کاربرد مثبت معمولاً indicativo می‌خواهند.' },
    ],
    commonMistakes: [
      { wrong: 'No creo que tiene razón.', correct: 'No creo que tenga razón.', why: 'با no creer que، گوینده باور را تأیید نمی‌کند؛ subjuntivo مناسب است.' },
      { wrong: 'Aunque llueva ayer, salí.', correct: 'Aunque llovía ayer, salí. / Aunque lloviera, saldría.', why: 'زمان و وجه باید با مرجع زمانی و میزان واقعی‌بودن هماهنگ باشند.' },
    ],
    practice: [
      { question: 'دو جمله بساز که تفاوت قطعیت و تردید را نشان دهند.', answer: 'Sé que Ana viene. No creo que Ana venga.', translation: 'می‌دانم آنا می‌آید. فکر نمی‌کنم آنا بیاید.', explanation: 'یک موضوع با دو موضع متفاوت گوینده.' },
      { question: 'با aunque دو جمله بساز: یک بار باران قطعی، یک بار باران احتمالی.', answer: 'Aunque llueve, voy a salir. / Aunque llueva, voy a salir.', translation: 'با اینکه باران می‌بارد بیرون می‌روم. / حتی اگر باران ببارد بیرون می‌روم.', explanation: 'Indicativo برای واقعیت؛ subjuntivo برای احتمال یا فرض.' },
    ],
  },
  {
    id: 'gr-b2-concordancia-temporal',
    level: 'B2',
    titleFa: 'هماهنگی زمان‌ها در جمله‌های وابسته',
    titleEs: 'Concordancia de Tiempos',
    summaryFa: 'انتخاب زمان درست در بند وابسته پس از فعل‌های گذشته، حال و آینده.',
    explanationFa: 'وقتی جمله‌ای مانند «می‌خواهم که بیاید» را به گذشته یا آینده می‌بری، زمان بند وابسته هم باید با زمان مرجع و رابطهٔ هم‌زمانی یا تقدم هماهنگ شود.',
    rules: [
      { label: 'حال → هم‌زمانی یا آینده', formulaEs: 'Quiero que vengas.', meaningFa: 'می‌خواهم بیایی.' },
      { label: 'گذشته → هم‌زمانی یا آینده از دید گذشته', formulaEs: 'Quería que vinieras.', meaningFa: 'می‌خواستم بیایی.' },
      { label: 'عمل پیش از مرجع گذشته', formulaEs: 'Me sorprendió que hubieras venido.', meaningFa: 'تعجب کردم که آمده بودی.' },
    ],
    examples: [
      { es: 'Espero que todo salga bien.', fa: 'امیدوارم همه‌چیز خوب پیش برود.', noteFa: 'فعل اصلی حال است و عمل وابسته هنوز رخ نداده.' },
      { es: 'Esperaba que todo saliera bien.', fa: 'امیدوار بودم همه‌چیز خوب پیش برود.', noteFa: 'مرجع گذشته است؛ imperfecto de subjuntivo.' },
      { es: 'Me alegró que hubieras aprobado.', fa: 'خوشحالم کرد که قبول شده بودی.', noteFa: 'قبول‌شدن پیش از واکنش گذشته اتفاق افتاده است.' },
    ],
    quiz: [
      { questionFa: 'فعل اصلی در گذشته است؛ شکل درست را انتخاب کن.', promptEs: 'Quería que tú ___ conmigo.', options: ['vienes', 'vinieras', 'vendrás', 'has venido'], correctIndex: 1, explanationFa: 'پس از quería que معمولاً imperfecto de subjuntivo می‌آید.' },
      { questionFa: 'عمل وابسته پیش از واکنش گذشته کامل شده؛ کدام درست است؟', promptEs: 'Me sorprendió que ya ___ la noticia.', options: ['sabes', 'supieras', 'hubieras sabido', 'sabrás'], correctIndex: 2, explanationFa: 'تقدم زمانی نسبت به مرجع گذشته با pluscuamperfecto de subjuntivo.' },
    ],
    sections: [
      { title: '۱) رابطهٔ زمانی را مشخص کن', body: 'عمل وابسته هم‌زمان با فعل اصلی است؟ بعد از آن انجام می‌شود؟ یا پیش از آن کامل شده است؟ این سه رابطه مهم‌تر از ترجمهٔ فارسی‌اند.' },
      { title: '۲) جدول راهنما', body: 'Quiero que vengas: خواستهٔ اکنون دربارهٔ آینده. Quería que vinieras: خواسته در گذشته. Me alegra que hayas venido: عمل پیش از احساس کنونی کامل شده. Me alegró que hubieras venido: عمل پیش از واکنش گذشته کامل شده.' },
      { title: '۳) گزارش گفتار و فکر', body: 'در گفتار غیرمستقیم، تغییر زمان فعل اصلی می‌تواند زمان بند وابسته را هم تغییر دهد: «Quiero que vengas» → Dijo que quería que vinieras. فقط زمان را مکانیکی عقب نبر؛ رابطهٔ واقعی زمانی را حفظ کن.' },
      { title: '۴) مراقب آیندهٔ واقعی باش', body: 'اگر بند وابسته پس از عبارت‌هایی مثل cuando، en cuanto یا hasta que به رویداد آینده اشاره کند، معمولاً subjuntivo presente می‌آید: Te llamaré cuando llegue.' },
    ],
    commonMistakes: [
      { wrong: 'Me pidió que vengo.', correct: 'Me pidió que viniera.', why: 'فعل درخواست در گذشته است؛ بند وابسته معمولاً imperfecto de subjuntivo می‌گیرد.' },
      { wrong: 'Te llamaré cuando llego.', correct: 'Te llamaré cuando llegue.', why: 'پس از cuando برای رویداد آینده، subjuntivo می‌آید.' },
    ],
    practice: [
      { question: '«او از من خواست که زودتر بیایم» را بساز.', answer: 'Me pidió que viniera más temprano.', translation: 'او از من خواست زودتر بیایم.', explanation: 'درخواست در گذشته است؛ viniera.' },
      { question: '«وقتی کار را تمام کنم با تو تماس می‌گیرم» را بساز.', answer: 'Te llamaré cuando termine el trabajo.', translation: 'وقتی کار را تمام کنم با تو تماس می‌گیرم.', explanation: 'رویداد آینده پس از cuando با subjuntivo presente.' },
    ],
  },
  {
    id: 'gr-b2-subordinadas-sustantivas',
    level: 'B1',
    titleFa: 'جمله‌واره‌های اسمی: que، مصدر و فاعل‌های متفاوت',
    titleEs: 'Subordinadas Sustantivas',
    summaryFa: 'بیان نظر، احساس، درخواست، ضرورت و شک در جمله‌های چندبخشی.',
    explanationFa: 'بند اسمی می‌تواند نقش فاعل یا مفعول را داشته باشد. انتخاب مصدر یا que + فعل صرف‌شده به یکسان‌بودن یا متفاوت‌بودن فاعل‌ها و نوع فعل اصلی بستگی دارد.',
    rules: [
      { label: 'یک فاعل', formulaEs: 'Quiero estudiar.', meaningFa: 'می‌خواهم درس بخوانم؛ یک فاعل، مصدر' },
      { label: 'دو فاعل و خواسته', formulaEs: 'Quiero que estudies.', meaningFa: 'می‌خواهم تو درس بخوانی؛ subjuntivo' },
      { label: 'ارزیابی عمومی', formulaEs: 'Es importante que descanses.', meaningFa: 'مهم است که استراحت کنی.' },
    ],
    examples: [
      { es: 'Es fundamental que todos participen.', fa: 'ضروری است که همه مشارکت کنند.', noteFa: 'ارزیابی و فاعل جمع متفاوت.' },
      { es: 'Prefiero salir temprano.', fa: 'ترجیح می‌دهم زود بیرون بروم.', noteFa: 'فاعل هر دو عمل یکی است؛ مصدر.' },
      { es: 'El profesor recomendó que leyéramos el artículo.', fa: 'استاد توصیه کرد مقاله را بخوانیم.', noteFa: 'توصیه در گذشته؛ subjuntivo گذشته.' },
    ],
    quiz: [
      { questionFa: 'فاعل جملهٔ اصلی و وابسته متفاوت است؛ کدام درست است؟', promptEs: 'Quiero que tú ___ más.', options: ['estudiar', 'estudies', 'estudias', 'estudiarás'], correctIndex: 1, explanationFa: 'دو فاعل متفاوت و خواسته؛ que + subjuntivo.' },
      { questionFa: 'هر دو عمل را خود گوینده انجام می‌دهد؛ کدام درست است؟', promptEs: 'Espero ___ pronto.', options: ['que llegar', 'llegar', 'llegue yo', 'que llego'], correctIndex: 1, explanationFa: 'وقتی فاعل دو عمل یکی است، مصدر طبیعی است: espero llegar.' },
    ],
    sections: [
      { title: '۱) بند اسمی چیست؟', body: 'بخشی از جمله است که مثل یک اسم عمل می‌کند: Espero que vengas؛ امیدوارم چه چیزی؟ اینکه بیایی. می‌تواند پس از فعل، صفت یا عبارت ارزیابی بیاید.' },
      { title: '۲) فاعل‌ها را مقایسه کن', body: 'Quiero descansar: خودم می‌خواهم استراحت کنم؛ infinitivo. Quiero que descanses: می‌خواهم تو استراحت کنی؛ دو فاعل و subjuntivo. این ساده‌ترین راه تصمیم‌گیری است.' },
      { title: '۳) گروه‌های معنایی مهم', body: 'خواستن و اثرگذاری: querer, pedir, recomendar, impedir. احساس و واکنش: alegrarse, lamentar, sorprender. ضرورت و ارزیابی: es necesario, conviene, es importante. شک و انکار: dudar, no creer.' },
      { title: '۴) وقتی بند در جایگاه فاعل است', body: 'Es una pena que no puedas venir. Que no puedas venir es una pena. در کاربرد روزمره معمولاً بند پس از عبارت ارزیابی می‌آید تا جمله روان‌تر باشد.' },
    ],
    commonMistakes: [
      { wrong: 'Quiero que estudiar español.', correct: 'Quiero estudiar español.', why: 'فاعل هر دو عمل یکی است؛ مصدر کافی است.' },
      { wrong: 'Es importante que practicar.', correct: 'Es importante practicar. / Es importante que practiques.', why: 'یا مصدر در ساختار عمومی، یا que + فعل صرف‌شده و فاعل روشن.' },
    ],
    practice: [
      { question: 'این جمله را با دو فاعل بساز: من ترجیح می‌دهم تو فردا تماس بگیری.', answer: 'Prefiero que me llames mañana.', translation: 'ترجیح می‌دهم فردا به من زنگ بزنی.', explanation: 'فاعل ترجیح‌دهنده و تماس‌گیرنده متفاوت‌اند.' },
      { question: 'با یک فاعل بگو امیدوارم امتحان را قبول شوم.', answer: 'Espero aprobar el examen.', translation: 'امیدوارم امتحان را قبول شوم.', explanation: 'فاعل espero و aprobar یکی است.' },
    ],
  },
  {
    id: 'gr-b2-relativas-subjuntivo',
    level: 'B1',
    titleFa: 'جمله‌های موصولی با Subjuntivo',
    titleEs: 'Relativas con Indicativo y Subjuntivo',
    summaryFa: 'تفاوت توصیف یک مرجع شناخته‌شده با جست‌وجوی مرجعی نامشخص یا غیرواقعی.',
    explanationFa: 'در جملهٔ موصولی، انتخاب وجه به این بستگی دارد که مرجع را مشخص و موجود می‌دانیم یا آن را جست‌وجو می‌کنیم، انکار می‌کنیم یا صرفاً فرض می‌گیریم.',
    rules: [
      { label: 'مرجع مشخص', formulaEs: 'Tengo un amigo que habla japonés.', meaningFa: 'دوستی دارم که ژاپنی صحبت می‌کند؛ indicativo' },
      { label: 'مرجع نامشخص', formulaEs: 'Busco a alguien que hable japonés.', meaningFa: 'دنبال کسی می‌گردم که ژاپنی صحبت کند؛ subjuntivo' },
      { label: 'مرجع نفی‌شده', formulaEs: 'No hay nadie que lo sepa.', meaningFa: 'هیچ‌کس نیست که آن را بداند؛ subjuntivo' },
    ],
    examples: [
      { es: 'Necesito un ordenador que tenga buena batería.', fa: 'به رایانه‌ای نیاز دارم که باتری خوبی داشته باشد.', noteFa: 'هنوز دستگاه مشخصی ندارم؛ ویژگی مطلوب را بیان می‌کنم.' },
      { es: 'El ordenador que compré tiene buena batería.', fa: 'رایانه‌ای که خریدم باتری خوبی دارد.', noteFa: 'دستگاه مشخص است؛ indicativo.' },
      { es: 'No conozco ningún restaurante que abra tan tarde.', fa: 'رستورانی نمی‌شناسم که این‌قدر دیر باز باشد.', noteFa: 'مرجع در جمله منفی و نامشخص است.' },
    ],
    quiz: [
      { questionFa: 'دنبال شخصی نامشخص می‌گردی؛ کدام درست است؟', promptEs: 'Busco a una persona que ___ alemán.', options: ['habla', 'hable', 'habló', 'hablará'], correctIndex: 1, explanationFa: 'مرجع مورد جست‌وجو هنوز مشخص نیست؛ subjuntivo.' },
      { questionFa: 'دربارهٔ همکار شناخته‌شده‌ات حرف می‌زنی؛ کدام درست است؟', promptEs: 'Mi compañera, que ___ en Bilbao, viene hoy.', options: ['vive', 'viva', 'viviera', 'vivirá'], correctIndex: 0, explanationFa: 'اطلاعات دربارهٔ مرجع مشخص و واقعی است؛ indicativo.' },
    ],
    sections: [
      { title: '۱) آیا آن شخص یا چیز را می‌شناسی؟', body: 'اگر مرجع مشخص و موجود است، معمولاً indicativo می‌آید. اگر دنبال گزینه‌ای می‌گردی که شاید وجود داشته باشد، آن را انکار می‌کنی یا فرضی می‌سازی، subjuntivo را بررسی کن.' },
      { title: '۲) تفاوت معنی را ببین', body: 'Tengo una casa que tiene jardín یعنی خانه‌ای دارم که باغ دارد. Quiero una casa que tenga jardín یعنی خانه‌ای می‌خواهم که باغ داشته باشد؛ هنوز معلوم نیست کدام خانه.' },
      { title: '۳) در جمله‌های منفی', body: 'No hay nadie que pueda ayudarme، No encuentro ningún libro que explique esto. منفی‌بودن antecedente اغلب به subjuntivo منجر می‌شود.' },
      { title: '۴) با قیدهای نامعین', body: 'cualquiera que، quienquiera que، dondequiera que و sea lo que sea معمولاً با subjuntivo می‌آیند؛ این‌ها به شخص یا موقعیت نامعین اشاره دارند.' },
    ],
    commonMistakes: [
      { wrong: 'Busco un piso que tiene dos habitaciones. (وقتی هنوز هیچ خانه‌ای مشخص نیست)', correct: 'Busco un piso que tenga dos habitaciones.', why: 'ویژگیِ گزینهٔ مورد جست‌وجو است، نه توصیف یک مرجع قطعی.' },
      { wrong: 'No hay nadie que sabe la respuesta.', correct: 'No hay nadie que sepa la respuesta.', why: 'antecedente نفی‌شده، subjuntivo می‌گیرد.' },
    ],
    practice: [
      { question: 'دو جمله بساز: یک تلفن مشخص و یک تلفن مطلوب که هنوز نخریده‌ای.', answer: 'El móvil que compré es ligero. Busco un móvil que sea ligero.', translation: 'موبایلی که خریدم سبک است. دنبال موبایلی هستم که سبک باشد.', explanation: 'مرجع مشخص در جملهٔ اول؛ جست‌وجوی نامشخص در جملهٔ دوم.' },
      { question: 'با no conozco a nadie que بگو کسی را نمی‌شناسی که روسی بلد باشد.', answer: 'No conozco a nadie que sepa ruso.', translation: 'کسی را نمی‌شناسم که روسی بداند.', explanation: 'مرجع منفی و نامشخص است.' },
    ],
  },
  {
    id: 'gr-b2-condicionales',
    level: 'B2',
    titleFa: 'همهٔ شرطی‌ها: واقعی، فرضی، غیرواقعی و مختلط',
    titleEs: 'Oraciones Condicionales',
    summaryFa: 'ساختن شرط‌ها با si، به‌ویژه تفاوت نوع دوم و سوم و شرطی مختلط.',
    explanationFa: 'جملهٔ شرطی فقط یک الگو ندارد. زمان و وجه در بند si به واقعی یا فرضی بودن شرط و زمان نتیجه بستگی دارد. علاوه بر سه الگوی اصلی، در شرطی مختلط ممکن است شرط به گذشته و نتیجه به حال یا آینده مربوط باشد.',
    rules: [
      { label: 'شرط واقعی یا محتمل', formulaEs: 'Si + presente, presente / futuro / imperativo', meaningFa: 'اگر وقت داشته باشم، می‌آیم.' },
      { label: 'فرض دربارهٔ حال', formulaEs: 'Si + imperfecto de subjuntivo, condicional', meaningFa: 'اگر وقت داشتم، می‌آمدم.' },
      { label: 'خلاف واقع در گذشته', formulaEs: 'Si + pluscuamperfecto de subjuntivo, condicional compuesto', meaningFa: 'اگر می‌دانستم، آمده بودم.' },
      { label: 'شرطی مختلط', formulaEs: 'Si + pluscuamperfecto de subjuntivo, condicional simple', meaningFa: 'شرط در گذشته رخ نداده، اما نتیجهٔ فرضی اکنون ادامه دارد.' },
    ],
    examples: [
      { es: 'Si estudias con regularidad, mejorarás mucho.', fa: 'اگر منظم درس بخوانی، خیلی پیشرفت خواهی کرد.', noteFa: 'شرط محتمل؛ presente + futuro.' },
      { es: 'Si tuviera más tiempo, leería todos los días.', fa: 'اگر وقت بیشتری داشتم، هر روز مطالعه می‌کردم.', noteFa: 'فرض غیرواقعی اکنون.' },
      { es: 'Si me hubieras avisado, habría reservado una mesa.', fa: 'اگر خبرم کرده بودی، میز رزرو کرده بودم.', noteFa: 'خلاف واقع در گذشته.' },
      { es: 'Si hubiera aceptado el trabajo, ahora viviría en Madrid.', fa: 'اگر آن کار را قبول کرده بودم، حالا در مادرید زندگی می‌کردم.', noteFa: 'شرط گذشته است، اما نتیجه به وضعیت فرضی اکنون مربوط می‌شود؛ شرطی مختلط.' },
    ],
    quiz: [
      { questionFa: 'برای شرط محتمل در آینده، کدام درست است؟', promptEs: 'Si mañana ___, iremos a la playa.', options: ['hace sol', 'hiciera sol', 'haría sol', 'haya hecho sol'], correctIndex: 0, explanationFa: 'پس از si در شرط محتمل از presente de indicativo استفاده می‌کنیم.' },
      { questionFa: 'برای شرط غیرواقعی گذشته، کدام درست است؟', promptEs: 'Si lo ___, te habría llamado.', options: ['sé', 'supiera', 'hubiera sabido', 'sabría'], correctIndex: 2, explanationFa: 'بند si در نوع سوم: pluscuamperfecto de subjuntivo.' },
    ],
    sections: [
      { title: '۱) نوع صفر و یک: واقعیت و احتمال', body: 'Si + presente می‌تواند قانون عمومی یا شرط محتمل باشد: Si calientas el agua, hierve؛ Si tengo tiempo, te llamaré. پس از si در این الگو futuro نگذار.' },
      { title: '۲) نوع دوم: فرض دور از واقعیت', body: 'Si + imperfecto de subjuntivo، condicional simple. این الگو برای اکنون یا آیندهٔ فرضی است: Si viviera cerca, iría andando.' },
      { title: '۳) نوع سوم: گذشتهٔ تغییرناپذیر', body: 'Si + pluscuamperfecto de subjuntivo، condicional compuesto. هر دو بخش به گذشتهٔ خلاف واقع اشاره می‌کنند: Si hubieras salido antes, habrías llegado a tiempo.' },
      { title: '۴) شرطی مختلط', body: 'گاهی شرط در گذشته بوده ولی نتیجه اکنون را توضیح می‌دهد: Si hubiera aceptado el trabajo, ahora viviría en Madrid. این ترکیب در سطح B2 مهم است.' },
    ],
    commonMistakes: [
      { wrong: 'Si tendría dinero, viajaría.', correct: 'Si tuviera dinero, viajaría.', why: 'بعد از si در شرط فرضی، imperfecto de subjuntivo می‌آید.' },
      { wrong: 'Si habría estudiado, habría aprobado.', correct: 'Si hubiera estudiado, habría aprobado.', why: 'در نوع سوم، habría فقط در نتیجه می‌آید.' },
    ],
    practice: [
      { question: 'سه جمله بساز: اگر باران ببارد، اگر وقت داشتم، اگر زودتر خبر داده بودی.', answer: 'Si llueve, me quedaré en casa. Si tuviera tiempo, viajaría. Si me hubieras avisado, habría ido.', translation: 'اگر باران ببارد خانه می‌مانم. اگر وقت داشتم سفر می‌کردم. اگر خبرم کرده بودی می‌آمدم.', explanation: 'هر جمله یکی از سه نوع اصلی شرطی را نشان می‌دهد.' },
      { question: 'یک شرطی مختلط دربارهٔ تصمیمی در گذشته و وضعیت امروز بساز.', answer: 'Si hubiera estudiado medicina, ahora sería médica.', translation: 'اگر پزشکی خوانده بودم، حالا پزشک بودم.', explanation: 'شرط گذشته، نتیجهٔ کنونی.' },
    ],
  },
  {
    id: 'gr-b2-subordinadas-adverbiales',
    level: 'B2',
    titleFa: 'مرور یکپارچهٔ جمله‌های قیدی',
    titleEs: 'Repaso Integrador de Subordinadas Adverbiales',
    summaryFa: 'مرور ترکیبیِ بندهای زمانی، علّی، هدفی، شرطی، امتیازی و نتیجه‌ای؛ نه معرفی یک ساختار تازه.',
    explanationFa: 'این درس یک مرور و تمرین ترکیبی برای انتخاب وجه و ساختار مناسب میان جمله‌های قیدی است. هر رابطه در درس مستقل خودش آموزش داده شده؛ اینجا هدف مقایسهٔ کاربردها و به‌کارگیری آن‌ها در متن پیوسته است.',
    rules: [
      { label: 'زمان آینده', formulaEs: 'cuando / en cuanto + presente de subjuntivo', meaningFa: 'وقتی که در آینده اتفاق بیفتد' },
      { label: 'هدف', formulaEs: 'para que + subjuntivo', meaningFa: 'برای اینکه؛ معمولاً با فاعل متفاوت' },
      { label: 'امتیاز و تضاد', formulaEs: 'aunque + indicativo / subjuntivo', meaningFa: 'واقعیت در برابر فرض یا احتمال' },
    ],
    examples: [
      { es: 'Te escribiré en cuanto llegue a casa.', fa: 'به‌محض اینکه به خانه برسم برایت می‌نویسم.', noteFa: 'زمان آینده پس از en cuanto؛ subjuntivo.' },
      { es: 'He cerrado la ventana para que no entre el frío.', fa: 'پنجره را بستم تا سرما وارد نشود.', noteFa: 'هدف با para que + subjuntivo.' },
      { es: 'Aunque no esté de acuerdo, respetaré tu decisión.', fa: 'حتی اگر موافق نباشم، به تصمیمت احترام می‌گذارم.', noteFa: 'تضاد فرضی؛ subjuntivo.' },
    ],
    quiz: [
      { questionFa: 'برای هدف و فاعل متفاوت، ساختار درست چیست؟', promptEs: 'Te lo explico para que lo ___.', options: ['entiendes', 'entiendas', 'entendiste', 'entenderás'], correctIndex: 1, explanationFa: 'para que + subjuntivo.' },
      { questionFa: 'رویداد آینده پس از cuando؛ کدام درست است؟', promptEs: 'Cuando ___, empezaremos.', options: ['llegas', 'llegues', 'llegaste', 'llegarás'], correctIndex: 1, explanationFa: 'وقتی به آینده اشاره می‌کند، پس از cuando از subjuntivo استفاده کن.' },
    ],
    sections: [
      { title: '۱) جمله را بر اساس رابطه دسته‌بندی کن', body: 'زمان: cuando, en cuanto, hasta que. علت: porque, como, puesto que. هدف: para que, a fin de que. شرط: si, siempre que. امتیاز: aunque, a pesar de que. نتیجه: así que, de modo que. هر گروه الگوی خودش را دارد.' },
      { title: '۲) زمان آینده با indicativo فرق دارد', body: 'Cuando tengo tiempo، یعنی هر وقت وقت دارم. Cuando tenga tiempo, te llamaré یعنی هر وقت در آینده وقت پیدا کنم. در توالی‌های آینده، subjuntivo را فراموش نکن.' },
      { title: '۳) هدف را از نتیجه جدا کن', body: 'Trabajo para ahorrar dinero: فاعل یکی است، پس para + مصدر. Trabajo para que mis hijos puedan estudiar: فاعل‌ها متفاوت‌اند، پس para que + subjuntivo.' },
      { title: '۴) aunque بر اساس واقعیت انتخاب می‌شود', body: 'Aunque está cansada, sigue trabajando: خستگی واقعیت است. Aunque esté cansada, seguirá trabajando: خستگی فرضی یا نامهم در تصمیم است.' },
    ],
    commonMistakes: [
      { wrong: 'Te llamaré cuando llegaré.', correct: 'Te llamaré cuando llegue.', why: 'پس از cuando برای رویداد آینده subjuntivo لازم است.' },
      { wrong: 'Lo digo para que entiendes.', correct: 'Lo digo para que entiendas.', why: 'هدف با para que + subjuntivo ساخته می‌شود.' },
    ],
    practice: [
      { question: 'بگو وقتی امتحان تمام شود جشن می‌گیریم.', answer: 'Cuando termine el examen, celebraremos.', translation: 'وقتی امتحان تمام شود جشن می‌گیریم.', explanation: 'رویداد آینده در بند زمانی؛ subjuntivo.' },
      { question: 'بگو آرام صحبت می‌کنم تا بچه‌ها بیدار نشوند.', answer: 'Hablo bajo para que los niños no se despierten.', translation: 'آرام صحبت می‌کنم تا بچه‌ها بیدار نشوند.', explanation: 'هدف + para que + subjuntivo.' },
    ],
  },
  {
    id: 'gr-b2-estilo-indirecto',
    level: 'B1',
    titleFa: 'نقل‌قول غیرمستقیم و تغییر زمان‌ها',
    titleEs: 'Estilo Indirecto',
    summaryFa: 'بازگویی حرف دیگران با تغییر زمان، ضمیر، قید مکان و زمان.',
    explanationFa: 'در نقل قول غیرمستقیم، سخن شخص را بدون نقل کلمه‌به‌کلمه گزارش می‌کنیم. زمان فعل، ضمیر و عبارت‌های زمانی/مکانی ممکن است با نقطهٔ دید گوینده تغییر کنند.',
    rules: [
      { label: 'حال به گذشته', formulaEs: '«Estoy cansada» → Dijo que estaba cansada.', meaningFa: 'presente معمولاً به imperfecto عقب می‌رود.' },
      { label: 'آینده به شرطی', formulaEs: '«Vendré» → Dijo que vendría.', meaningFa: 'futuro ساده به condicional تبدیل می‌شود.' },
      { label: 'امر به que + subjuntivo', formulaEs: '«Ven» → Me pidió que viniera.', meaningFa: 'دستور یا درخواست به بند وابسته تبدیل می‌شود.' },
    ],
    examples: [
      { es: 'Marta dijo que había perdido las llaves.', fa: 'مارتا گفت کلیدها را گم کرده بود.', noteFa: 'عمل پیش از گفتن اتفاق افتاده است.' },
      { es: 'El profesor nos pidió que entregáramos el trabajo.', fa: 'استاد از ما خواست تکلیف را تحویل بدهیم.', noteFa: 'درخواست گذشته + subjuntivo گذشته.' },
      { es: 'Me preguntó si podía ayudarla.', fa: 'از من پرسید آیا می‌توانم کمکش کنم.', noteFa: 'پرسش بله/خیر با si و تغییر زاویهٔ دید.' },
    ],
    quiz: [
      { questionFa: 'نقل غیرمستقیم جملهٔ «Estoy ocupado» با Dijo que را انتخاب کن.', promptEs: 'Dijo que ___ ocupado.', options: ['estoy', 'estaba', 'estaré', 'esté'], correctIndex: 1, explanationFa: 'در گزارش گذشته، presente معمولاً به imperfecto تبدیل می‌شود.' },
      { questionFa: 'برای گزارش یک درخواست گذشته، شکل درست چیست؟', promptEs: 'Me pidió que ___ la puerta.', options: ['cierro', 'cerrara', 'cerraré', 'cerrar'], correctIndex: 1, explanationFa: 'pedir que + imperfecto de subjuntivo.' },
    ],
    sections: [
      { title: '۱) نقطهٔ دید را عوض کن', body: 'در نقل قول مستقیم، زمان و مکان از زبان گویندهٔ اصلی بیان می‌شود. در نقل غیرمستقیم، گزارشگر آن‌ها را از زمان و مکان خودش بازسازی می‌کند: hoy → ese día، mañana → al día siguiente، aquí → allí.' },
      { title: '۲) جدول عقب‌بردن زمان‌ها', body: 'Presente → imperfecto؛ pretérito perfecto → pluscuamperfecto (در بسیاری از گزارش‌های گذشته)؛ futuro → condicional؛ imperativo → que + imperfecto de subjuntivo. این‌ها الگوهای رایج‌اند، نه قانون مکانیکی بدون استثنا.' },
      { title: '۳) سؤال‌های غیرمستقیم', body: 'برای پرسش بله/خیر از si استفاده کن: Me preguntó si tenía tiempo. برای پرسش اطلاعاتی، کلمهٔ پرسشی حفظ می‌شود: Quería saber dónde vivías. در این جمله‌ها علامت سؤال مستقیم لازم نیست.' },
      { title: '۴) دستور و درخواست', body: 'Dijo: «Cierra la ventana». → Me dijo que cerrara la ventana. اگر فاعل دستور و دریافت‌کننده یکی باشد، ساختار دیگری لازم است؛ اما در نقل درخواست به شخص دیگر از que + subjuntivo استفاده کن.' },
    ],
    commonMistakes: [
      { wrong: 'Me dijo que venga.', correct: 'Me dijo que viniera.', why: 'درخواستِ گزارش‌شده در گذشته معمولاً imperfecto de subjuntivo می‌گیرد.' },
      { wrong: 'Me preguntó que si tenía tiempo.', correct: 'Me preguntó si tenía tiempo.', why: 'در پرسش بله/خیر مستقیم از si استفاده می‌شود، نه que si.' },
    ],
    practice: [
      { question: 'این جمله را غیرمستقیم کن: «Mañana te llamaré».', answer: 'Dijo que al día siguiente me llamaría.', translation: 'گفت روز بعد به من زنگ خواهد زد.', explanation: 'فردا از دید گزارشگر به al día siguiente و futuro به condicional تغییر می‌کند.' },
      { question: 'این درخواست را گزارش کن: «No llegues tarde».', answer: 'Me pidió que no llegara tarde.', translation: 'از من خواست دیر نرسم.', explanation: 'امر منفی در نقل غیرمستقیم با que + imperfecto de subjuntivo.' },
    ],
  },
  {
    id: 'gr-b2-pasiva',
    level: 'B2',
    titleFa: 'مجهول با Ser و حالت نتیجه‌ای با Estar',
    titleEs: 'Voz Pasiva con Ser y construcciones resultativas con Estar',
    summaryFa: 'تمرکز روی نتیجهٔ عمل یا خودِ عمل، عامل انجام‌دهنده و participio.',
    explanationFa: 'مجهول رویدادی با ser + participio ساخته می‌شود و خودِ عمل را برجسته می‌کند. estar + participio در بسیاری از مثال‌های این درس مجهول رویدادی نیست؛ حالت یا نتیجهٔ حاصل‌شده را توصیف می‌کند و participio مانند صفت با فاعل هماهنگ می‌شود.',
    rules: [
      { label: 'رویداد مجهول', formulaEs: 'ser + participio (+ por + agente)', meaningFa: 'عملی که روی فاعل انجام شده است.' },
      { label: 'وضعیت حاصل', formulaEs: 'estar + participio', meaningFa: 'نتیجه یا حالت فعلی پس از انجام عمل.' },
      { label: 'هماهنگی participio', formulaEs: 'Las puertas fueron cerradas.', meaningFa: 'در مجهول با ser، اسم مفعول با فاعل جمله هماهنگ می‌شود.' },
    ],
    examples: [
      { es: 'La novela fue publicada en 1998.', fa: 'این رمان در سال ۱۹۹۸ منتشر شد.', noteFa: 'رویداد انتشار با ser در مجهول.' },
      { es: 'Las ventanas están cerradas.', fa: 'پنجره‌ها بسته‌اند.', noteFa: 'وضعیت کنونی پنجره‌ها.' },
      { es: 'El edificio será restaurado por un equipo especializado.', fa: 'ساختمان توسط یک گروه متخصص مرمت خواهد شد.', noteFa: 'مجهول در آینده.' },
    ],
    quiz: [
      { questionFa: 'برای گزارش رویداد انتشار کتاب کدام درست است؟', promptEs: 'El libro ___ publicado en 2020.', options: ['está', 'fue', 'estuvo siendo', 'sea'], correctIndex: 1, explanationFa: 'برای خودِ رویداد از ser در زمان مناسب استفاده می‌شود.' },
      { questionFa: 'برای توصیف وضعیت درهای بسته کدام درست است؟', promptEs: 'Las puertas ___ cerradas.', options: ['son', 'están', 'fueron', 'sean'], correctIndex: 1, explanationFa: 'وضعیت فعلی با estar + participio توصیف می‌شود.' },
    ],
    sections: [
      { title: '۱) رویداد یا وضعیت؟', body: 'La puerta fue cerrada a las ocho یعنی در ساعت هشت بسته شد (رویداد). La puerta está cerrada یعنی در بسته است (وضعیت فعلی). این تفاوت از حفظ‌کردن «ser دائمی و estar موقت» دقیق‌تر است.' },
      { title: '۲) ساخت مجهول با ser', body: 'مفعول جملهٔ معلوم به جایگاه فاعل می‌رود؛ فعل ser با زمان جمله صرف می‌شود و participio با فاعل جدید هماهنگ می‌شود: Los cuadros fueron vendidos.' , pattern: 'ser + participio (+ por + agente)' },
      { title: '۳) عامل انجام‌دهنده', body: 'اگر دانستن عامل مهم باشد، از por استفاده می‌کنیم: La obra fue diseñada por una arquitecta. عامل را فقط وقتی بیاور که اطلاعات مفیدی اضافه می‌کند.' },
      { title: '۴) در اسپانیایی اغلب se طبیعی‌تر است', body: 'در بسیاری از متن‌های روزمره و خبری، ساختار pasiva refleja با se از مجهول ser رایج‌تر و طبیعی‌تر است: Se venden entradas. شکل‌های آن را در درس بعد جدا می‌کنیم.' },
    ],
    commonMistakes: [
      { wrong: 'La novela está publicada por la editorial en 1998.', correct: 'La novela fue publicada por la editorial en 1998.', why: 'در اینجا رویداد انتشار در زمان گذشته گزارش می‌شود.' },
      { wrong: 'Las ventanas son cerradas ahora.', correct: 'Las ventanas están cerradas ahora.', why: 'برای وضعیت فعلی از estar استفاده می‌کنیم.' },
    ],
    practice: [
      { question: 'جملهٔ معلوم را مجهول کن: La editorial publicó la novela en 2022.', answer: 'La novela fue publicada por la editorial en 2022.', translation: 'رمان در سال ۲۰۲۲ توسط انتشارات منتشر شد.', explanation: 'مفعول جمله به فاعل مجهول تبدیل شده و participio با آن هماهنگ است.' },
      { question: 'وضعیت پنجره‌ها را با estar توصیف کن.', answer: 'Las ventanas están abiertas.', translation: 'پنجره‌ها باز هستند.', explanation: 'این جمله رویداد بازشدن را گزارش نمی‌کند؛ وضعیت را توصیف می‌کند.' },
    ],
  },
  {
    id: 'gr-b2-se-impersonal',
    level: 'B1',
    titleFa: 'Se مجهول و Se غیرشخصی',
    titleEs: 'Pasiva Refleja e Impersonal con Se',
    summaryFa: 'تشخیص اینکه se جای فاعل نامعلوم را می‌گیرد یا جمله را بدون فاعل مشخص می‌سازد.',
    explanationFa: 'در pasiva refleja، فعل با اسمِ چیزی که عمل روی آن انجام می‌شود هماهنگ است. در impersonal con se، فاعل دستوری مشخص نداریم و فعل معمولاً سوم‌شخص مفرد می‌ماند.',
    rules: [
      { label: 'مجهول با se', formulaEs: 'Se venden pisos.', meaningFa: 'آپارتمان‌ها فروخته می‌شوند؛ فعل با pisos جمع است.' },
      { label: 'غیرشخصی با se', formulaEs: 'Se vive bien aquí.', meaningFa: 'اینجا خوب زندگی می‌کنند؛ فاعل مشخص نیست.' },
      { label: 'شخص به‌عنوان مفعول', formulaEs: 'Se entrevistó a los candidatos.', meaningFa: 'از نامزدها مصاحبه شد؛ فعل مفرد می‌ماند.' },
    ],
    examples: [
      { es: 'En esta tienda se venden productos artesanales.', fa: 'در این فروشگاه محصولات دست‌ساز فروخته می‌شوند.', noteFa: 'productos جمع است؛ پس venden جمع می‌آید.' },
      { es: 'En España se cena más tarde que en otros países.', fa: 'در اسپانیا دیرتر از کشورهای دیگر شام می‌خورند.', noteFa: 'فاعل انسانیِ نامشخص؛ فعل مفرد.' },
      { es: 'Se busca a dos personas con experiencia.', fa: 'به دنبال دو فرد باتجربه می‌گردند.', noteFa: 'شخص با a مشخص شده؛ ساختار غیرشخصی.' },
    ],
    quiz: [
      { questionFa: 'اسم جمع، فاعل دستوری pasiva refleja است؛ کدام درست است؟', promptEs: 'Se ___ habitaciones.', options: ['alquila', 'alquilan', 'alquiló', 'alquilará'], correctIndex: 1, explanationFa: 'habitaciones جمع است؛ فعل هم جمع می‌شود.' },
      { questionFa: 'در ساخت غیرشخصی، فعل چگونه می‌آید؟', promptEs: 'En esta ciudad se ___ muy bien.', options: ['vive', 'viven', 'vivimos', 'vivís'], correctIndex: 0, explanationFa: 'در se impersonal فعل سوم‌شخص مفرد می‌ماند.' },
    ],
    sections: [
      { title: '۱) آیا چیزی فروخته می‌شود یا مردم کاری می‌کنند؟', body: 'Se venden libros: کتاب‌ها فروخته می‌شوند؛ libros فاعل دستوری و فعل جمع است. Se trabaja mucho: زیاد کار می‌کنند؛ فاعل مشخصی نداریم و فعل مفرد است.' },
      { title: '۲) هماهنگی فعل را بررسی کن', body: 'در pasiva refleja، اسم پس از فعل یا پیش از آن با فعل هماهنگ می‌شود: Se alquila una habitación / Se alquilan dos habitaciones.' , pattern: 'Se + verbo concordado + cosa' },
      { title: '۳) وقتی انسان با a می‌آید', body: 'اگر مفعول شخصی باشد، a personal می‌آید: Se entrevistó a los candidatos. چون اسم شخصی مفعول است، فعل در مفرد می‌ماند؛ این یک نشانهٔ مهم برای ساخت غیرشخصی است.' },
      { title: '۴) کاربرد رسمی و عمومی', body: 'ساخت‌های se در آگهی‌ها، دستورالعمل‌ها، تابلوها و متن‌های رسمی بسیار رایج‌اند: Se prohíbe fumar، Se ruega silencio، Se necesitan voluntarios.' },
    ],
    commonMistakes: [
      { wrong: 'Se vende apartamentos.', correct: 'Se venden apartamentos.', why: 'در pasiva refleja، فعل با اسم جمع هماهنگ می‌شود.' },
      { wrong: 'Se viven bien aquí.', correct: 'Se vive bien aquí.', why: 'در ساخت غیرشخصی، فعل سوم‌شخص مفرد است.' },
    ],
    practice: [
      { question: 'یک اطلاعیه بنویس: در این کتابخانه کتاب‌های دست‌دوم فروخته می‌شوند.', answer: 'En esta librería se venden libros de segunda mano.', translation: 'در این کتاب‌فروشی کتاب‌های دست‌دوم فروخته می‌شوند.', explanation: 'pasiva refleja و هماهنگی فعل با libros.' },
      { question: 'بگو در این محله آرام زندگی می‌کنند.', answer: 'En este barrio se vive tranquilamente.', translation: 'در این محله آرام زندگی می‌کنند.', explanation: 'فاعل انسانی نامشخص؛ se impersonal.' },
    ],
  },
  {
    id: 'gr-b2-pronombres-combinados',
    level: 'B2',
    titleFa: 'تکرار ضمیر مفعولی، ضمیرهای تأکیدی و جابه‌جایی',
    titleEs: 'Duplicación de clíticos y dislocación',
    summaryFa: 'کاربرد ضمیر همراه با گروه اسمیِ مفعول، آوردن مفعول در ابتدای جمله و ضمیرهای تأکیدی؛ فراتر از ترتیب پایهٔ دو ضمیر.',
    explanationFa: 'در سطح پیشرفته باید تفاوت ترتیب سادهٔ دو ضمیر را با «تکرار ضمیر پی‌بستی (clítico)» و جابه‌جایی مفعول تشخیص بدهی. مفعول غیرمستقیم اغلب با ضمیر متناظر همراه می‌شود؛ مفعول مستقیم نیز وقتی برای موضوع‌سازی به ابتدای جمله منتقل می‌شود، معمولاً با ضمیر مناسب در جایگاه خود بازتاب می‌یابد. در جملهٔ عادی با مفعول مستقیمِ پس از فعل، این تکرار معمولاً لازم نیست.',
    rules: [
      { label: 'مفعول غیرمستقیم همراه با ضمیر', formulaEs: 'A Marta le entregaron el diploma.', meaningFa: 'گروه اسمی «A Marta» با ضمیر غیرمستقیم le همراه می‌شود.' },
      { label: 'مفعول مستقیمِ جابه‌جا‌شده', formulaEs: 'El informe, ya lo he enviado.', meaningFa: 'وقتی مفعول مستقیم برای تأکید یا موضوع جمله به ابتدا می‌آید، ضمیر مناسب آن را در جمله بازمی‌تاباند.' },
      { label: 'ضمیر تأکیدی', formulaEs: 'A mí me parece bien / A ellos les interesa.', meaningFa: 'ضمیرهای تأکیدی مثل a mí و a ellos همراه با ضمیر مفعولی می‌آیند.' },
      { label: 'بدون جابه‌جایی', formulaEs: 'He enviado el informe.', meaningFa: 'در جملهٔ معمول با مفعول مستقیم پس از فعل، معمولاً ضمیر اضافی لازم نیست.' },
      { label: 'Leísmo پذیرفته‌شده در اسپانیا', formulaEs: 'A Juan lo vi. / A Juan le vi.', meaningFa: 'برای مفعول مستقیمِ شخص مذکر مفرد، هر دو صورت lo و le در کاربرد پذیرفته‌شدهٔ اسپانیا دیده می‌شوند؛ lo الگوی عمومی‌تر است.' },
    ],
    examples: [
      { es: 'A Marta le entregaron el diploma ayer.', fa: 'دیروز مدرک را به مارتا تحویل دادند.', noteFa: 'گروه اسمیِ مفعول غیرمستقیم با le همراه شده است.' },
      { es: 'El informe, ya lo he enviado al equipo.', fa: 'گزارش را قبلاً برای تیم فرستاده‌ام.', noteFa: 'مفعول مستقیم در آغاز جمله آمده و با lo بازتاب داده شده است.' },
      { es: 'A mí me parece una buena solución.', fa: 'به نظر من راه‌حل خوبی است.', noteFa: 'a mí برای تأکید با me همراه شده است.' },
      { es: 'A mis padres les encanta viajar en tren.', fa: 'والدینم عاشق سفر با قطار هستند.', noteFa: 'گروه اسمیِ مفعول غیرمستقیم با les همراه است.' },
      { es: 'A Juan lo vi ayer. / A Juan le vi ayer.', fa: 'دیروز خوان را دیدم.', noteFa: 'leísmo برای مفعول مستقیمِ شخص مذکر مفرد در اسپانیا پذیرفته است؛ lo شکل عمومی‌تر است.' },
    ],
    quiz: [
      { questionFa: 'ضمیر مناسب مفعول غیرمستقیم را انتخاب کن.', promptEs: 'A Marta ___ entregaron el diploma.', options: ['la', 'le', 'lo', 'se'], correctIndex: 1, explanationFa: 'برای مفعول غیرمستقیم سوم‌شخص مفرد از le استفاده می‌کنیم.' },
      { questionFa: 'جمله را با ضمیر مفعولی مستقیم کامل کن.', promptEs: 'El informe, ya ___ he enviado.', options: ['le', 'lo', 'la', 'se'], correctIndex: 1, explanationFa: 'El informe مذکر مفرد است؛ چون به ابتدای جمله منتقل شده، ضمیر مفعولی مستقیم lo آن را در جمله بازتاب می‌دهد.' },
      { questionFa: 'ضمیر تأکیدی درست را انتخاب کن.', promptEs: 'A mí ___ parece una buena idea.', options: ['me', 'te', 'le', 'nos'], correctIndex: 0, explanationFa: 'A mí با me هماهنگ است.' },
    ],
    sections: [
      { title: '۱) تکرار ضمیر با مفعول غیرمستقیم', body: 'در اسپانیایی معیار، آوردن گروه اسمیِ مفعول غیرمستقیم همراه با ضمیر متناظر بسیار رایج است و در بسیاری از جمله‌ها الگوی طبیعی و مورد انتظار محسوب می‌شود: A Laura le dieron una beca. ضمیر le به دریافت‌کننده اشاره دارد.' },
      { title: '۲) جابه‌جایی مفعول مستقیم', body: 'وقتی مفعول مستقیم برای موضوع‌سازی یا تأکید در ابتدای جمله قرار می‌گیرد، ضمیر مفعولی آن را در جمله بازتاب می‌دهد: El contrato, lo revisaremos mañana. این با جملهٔ خنثی Lo revisaremos mañana یا Revisaremos el contrato فرق دارد.' },
      { title: '۳) ضمیرهای تأکیدی با حرف اضافه', body: 'برای برجسته‌کردن شخص از a mí, a ti, a él/ella, a nosotros/as, a vosotros/as و a ellos/as استفاده می‌شود و این گروه‌ها با ضمیر مفعولی هم‌خوان می‌آیند: A nosotros nos interesa el arte.' },
      { title: '۴) leísmo مجاز را بشناس', body: 'در اسپانیا و برخی گونه‌های معیار، le می‌تواند به‌جای lo برای مفعول مستقیمِ شخص مذکر مفرد بیاید: A Juan lo vi / A Juan le vi. برای مفعول مستقیم مؤنث، la را به کار ببر: A Marta la vi. leísmo برای چیزها در معیار پذیرفته نیست؛ همچنین laísmo و loísmo را در نوشتار معیار به کار نبر.' },
      { title: '۵) از تعمیم بیش از حد پرهیز کن', body: 'هر گروه اسمیِ مفعول مستقیم الزاماً با ضمیر تکرار نمی‌شود. در جملهٔ He comprado el libro، مفعول مستقیم پس از فعل آمده و نیازی به lo نیست. جابه‌جایی و ساختار جمله تعیین‌کننده‌اند.' },
    ],
    commonMistakes: [
      { wrong: 'A Marta la entregaron el diploma.', correct: 'A Marta le entregaron el diploma.', why: 'Marta دریافت‌کننده است؛ بنابراین مفعول غیرمستقیم با le بیان می‌شود، نه la.' },
      { wrong: 'A Marta le vi ayer.', correct: 'A Marta la vi ayer.', why: 'برای مفعول مستقیمِ شخص مؤنث، la به کار می‌رود؛ leísmo پذیرفته‌شده فقط برای مرجع شخص مذکر مفرد است.' },
      { wrong: 'El informe, ya le he enviado.', correct: 'El informe, ya lo he enviado.', why: 'El informe مفعول مستقیم مذکر مفرد است؛ ضمیر مفعولی مستقیم آن lo است.' },
      { wrong: 'A mí parece bien.', correct: 'A mí me parece bien.', why: 'گروه تأکیدی a mí با ضمیر مفعولی me همراه می‌شود.' },
    ],
    practice: [
      { question: 'ضمیر جمله را کامل کن.', prompt: 'A mis amigos ___ interesa el cine español.', answer: 'les', translation: 'سینمای اسپانیا برای دوستانم جالب است.', explanation: 'A mis amigos مفعول غیرمستقیم جمع است و با les همراه می‌شود.' },
      { question: 'مفعول را به ابتدای جمله ببر و ضمیر مناسب را نگه دار.', prompt: 'He terminado la propuesta. → La propuesta, ...', answer: 'La propuesta, ya la he terminado.', translation: 'پیشنهاد را تمام کرده‌ام.', explanation: 'La propuesta مؤنث مفرد است و هنگام جابه‌جایی با la بازتاب داده می‌شود.' },
    ],
  },

  {
    id: 'gr-b2-regimen-preposicional',
    level: 'B2',
    titleFa: 'فعل‌ها و صفت‌های نیازمند حرف اضافه',
    titleEs: 'Régimen Preposicional y Queísmo / Dequeísmo',
    summaryFa: 'حفظ ترکیب فعل + حرف اضافه و تشخیص que از de que.',
    explanationFa: 'بعضی فعل‌ها و صفت‌ها حرف اضافهٔ مشخصی می‌خواهند. همچنین باید بفهمی آیا ساختار به que نیاز دارد یا de que؛ این انتخاب را با یک سؤال جایگزین می‌توان بررسی کرد.',
    rules: [
      { label: 'فعل + حرف اضافه', formulaEs: 'depender de · insistir en · confiar en · acordarse de', meaningFa: 'حرف اضافه را همراه فعل یاد بگیر.' },
      { label: 'estar seguro', formulaEs: 'Estoy segura de que vendrá.', meaningFa: 'صفت seguro با de que می‌آید.' },
      { label: 'پرسش تشخیصی', formulaEs: '¿De qué estoy segura? → Estoy segura de que...', meaningFa: 'اگر سؤال با de باشد، در جمله هم de que لازم است.' },
    ],
    examples: [
      { es: 'No me acordaba de que hoy era festivo.', fa: 'یادم نبود امروز تعطیل است.', noteFa: 'acordarse de que.' },
      { es: 'Insistió en que revisáramos el contrato.', fa: 'اصرار کرد قرارداد را بررسی کنیم.', noteFa: 'insistir en que + subjuntivo در درخواست.' },
      { es: 'Me alegro de que hayas encontrado trabajo.', fa: 'خوشحالم که کار پیدا کرده‌ای.', noteFa: 'alegrarse de que.' },
    ],
    quiz: [
      { questionFa: 'ترکیب درست را انتخاب کن.', promptEs: 'Depende ___ la situación.', options: ['a', 'de', 'en', 'por'], correctIndex: 1, explanationFa: 'فعل depender حرف اضافهٔ de می‌گیرد.' },
      { questionFa: 'کدام جمله dequeísmo ندارد؟', promptEs: 'Creo ___ tienes razón.', options: ['de que', 'que', 'en que', 'a que'], correctIndex: 1, explanationFa: 'creer que؛ حرف اضافهٔ de نمی‌خواهد.' },
    ],
    sections: [
      { title: '۱) حرف اضافه بخشی از فعل است', body: 'به‌جای حفظ‌کردن فقط depender، کل ترکیب depender de را یاد بگیر. نمونه‌ها: soñar con، contar con، preocuparse por، arrepentirse de، acostumbrarse a، consistir en.' },
      { title: '۲) queísmo و dequeísmo', body: 'Dequeísmo یعنی de را بی‌دلیل اضافه کنیم: Creo de que... نادرست است. Queísmo یعنی de را از جایی حذف کنیم که لازم است: Estoy seguro que... در معیار رسمی بهتر است بگوییم Estoy seguro de que...' },
      { title: '۳) آزمون جایگزینی', body: 'اگر می‌توانی بند را با «eso» جایگزین کنی و سؤال طبیعی با de eso یا en eso ساخته می‌شود، همان حرف اضافه را نگه دار: Me alegro de eso → Me alegro de que hayas venido.' },
      { title: '۴) با subjuntivo ترکیب می‌شود', body: 'پس از فعل‌هایی مانند insistir en que، pedir que، alegrarse de que و tener miedo de que، علاوه بر حرف اضافه باید وجه مناسب را هم انتخاب کنی.' },
    ],
    commonMistakes: [
      { wrong: 'Pienso de que es buena idea.', correct: 'Pienso que es buena idea.', why: 'pensar در این ساختار حرف اضافهٔ de نمی‌گیرد.' },
      { wrong: 'Me alegro que estés aquí.', correct: 'Me alegro de que estés aquí.', why: 'فعل انعکاسی alegrarse با de ساخته می‌شود.' },
    ],
    practice: [
      { question: 'با confiar en que بگو مطمئنم تیم موفق می‌شود.', answer: 'Confío en que el equipo tenga éxito.', translation: 'اعتماد دارم که تیم موفق شود.', explanation: 'confiar en + que؛ subjuntivo برای امید/انتظار.' },
      { question: 'با estar convencida de que بگو مطمئنی او حقیقت را می‌داند.', answer: 'Estoy convencida de que sabe la verdad.', translation: 'مطمئنم که او حقیقت را می‌داند.', explanation: 'صفت convencida به حرف اضافهٔ de نیاز دارد.' },
    ],
  },
  {
    id: 'gr-b2-conectores-argumentativos',
    level: 'B2',
    titleFa: 'پیونددهنده‌های استدلالی برای نوشتن و صحبت‌کردن B2',
    titleEs: 'Conectores Argumentativos y Discursivos',
    summaryFa: 'ساخت متن منسجم با افزودن، تضاد، علت، نتیجه، مثال و بازگویی.',
    explanationFa: 'در سطح B2 فقط جمله‌های درست کافی نیستند؛ باید ایده‌ها را منطقی و طبیعی به هم وصل کنی. انتخاب connector بر لحن رسمی، ترتیب استدلال و نشانه‌گذاری اثر می‌گذارد.',
    rules: [
      { label: 'افزودن', formulaEs: 'además · asimismo · por otra parte', meaningFa: 'افزودن نکتهٔ تازه' },
      { label: 'تضاد', formulaEs: 'sin embargo · no obstante · aun así', meaningFa: 'نشان‌دادن مخالفت یا محدودیت' },
      { label: 'نتیجه', formulaEs: 'por lo tanto · por consiguiente · de ahí que', meaningFa: 'نتیجه‌گیری؛ de ahí que + subjuntivo' },
    ],
    examples: [
      { es: 'El transporte público es más económico; además, reduce la contaminación.', fa: 'حمل‌ونقل عمومی ارزان‌تر است؛ علاوه بر این، آلودگی را کاهش می‌دهد.', noteFa: 'افزودن استدلال دوم.' },
      { es: 'La propuesta parece sencilla. Sin embargo, su aplicación sería costosa.', fa: 'پیشنهاد ساده به نظر می‌رسد؛ بااین‌حال اجرای آن پرهزینه خواهد بود.', noteFa: 'تضاد میان ظاهر و اجرا.' },
      { es: 'No se tomaron medidas; de ahí que el problema siga creciendo.', fa: 'اقدامی انجام نشد؛ از همین رو مشکل همچنان رو به گسترش است.', noteFa: 'de ahí que + subjuntivo.' },
    ],
    quiz: [
      { questionFa: 'برای تضاد رسمی کدام مناسب‌تر است؟', promptEs: 'La idea es interesante. ___, resulta difícil aplicarla.', options: ['Por ejemplo', 'No obstante', 'En primer lugar', 'Es decir'], correctIndex: 1, explanationFa: 'No obstante نشان‌دهندهٔ تضاد و لحن نسبتاً رسمی است.' },
      { questionFa: 'بعد از de ahí que کدام وجه لازم است؟', promptEs: 'De ahí que ___ necesario revisar el plan.', options: ['es', 'sea', 'será', 'fue'], correctIndex: 1, explanationFa: 'de ahí que معمولاً subjuntivo می‌خواهد.' },
    ],
    sections: [
      { title: '۱) متن B2 باید مسیر داشته باشد', body: 'مقدمه، طرح مسئله، استدلال اول، استدلال دوم، مخالفت یا محدودیت، مثال و نتیجه را با پیونددهنده‌های روشن به هم وصل کن. هر جمله را با یک connector تزئین نکن؛ رابطهٔ واقعی را نشان بده.' },
      { title: '۲) گروه‌های اصلی', body: 'افزودن: además, asimismo. تضاد: sin embargo, no obstante, en cambio. علت: dado que, puesto que, debido a que. نتیجه: por lo tanto, por consiguiente. مثال: por ejemplo, en concreto. بازگویی: es decir, en otras palabras.' },
      { title: '۳) تفاوت رسمی و روزمره', body: 'pero و así que طبیعی و ساده‌اند. No obstante، por consiguiente و en consecuencia رسمی‌ترند. در نامهٔ رسمی و مقاله، از تنوع کنترل‌شده استفاده کن؛ در مکالمه، connectorهای ساده را هم نگه دار.' },
      { title: '۴) نشانه‌گذاری', body: 'Sin embargo معمولاً با ویرگول از جمله جدا می‌شود: Sin embargo, no estoy de acuerdo. Por lo tanto نیز اغلب در آغاز بند می‌آید. از ویرگول‌گذاری مکانیکی پرهیز کن و ساختار جمله را ببین.' },
    ],
    commonMistakes: [
      { wrong: 'De ahí que es importante...', correct: 'De ahí que sea importante...', why: 'de ahí que + subjuntivo.' },
      { wrong: 'Por lo tanto, aunque es caro, pero lo compraré.', correct: 'Aunque es caro, lo compraré. / Es caro; sin embargo, lo compraré.', why: 'از دو نشانگر تضاد هم‌زمان و غیرضروری استفاده نکن.' },
    ],
    practice: [
      { question: 'دو دلیل برای یادگیری زبان را با además و por otra parte به هم وصل کن.', answer: 'Aprender idiomas mejora la comunicación. Además, amplía las oportunidades laborales. Por otra parte, permite conocer otras culturas.', translation: 'یادگیری زبان ارتباط را بهتر می‌کند. علاوه بر این، فرصت‌های شغلی را گسترش می‌دهد. از سوی دیگر، امکان آشنایی با فرهنگ‌های دیگر را فراهم می‌کند.', explanation: 'افزودن دلیل و معرفی زاویهٔ دیگر.' },
      { question: 'یک نتیجه‌گیری رسمی با por consiguiente بنویس.', answer: 'La medida no ha dado los resultados esperados; por consiguiente, conviene revisarla.', translation: 'این اقدام نتایج مورد انتظار را نداشته است؛ بنابراین بهتر است بازبینی شود.', explanation: 'نتیجه منطقی از جملهٔ اول گرفته شده است.' },
    ],
  },
  {
    id: 'gr-b2-causales-concesivas-finales',
    level: 'B2',
    titleFa: 'جمله‌های علّی پیشرفته',
    titleEs: 'Oraciones Causales Avanzadas',
    summaryFa: 'بیان علت با porque، como، ya que، puesto que، dado que و ساختارهای اسمیِ علّی.',
    explanationFa: 'جملهٔ علّی توضیح می‌دهد چرا اتفاقی رخ می‌دهد. در سطح پیشرفته باید تفاوت جایگاه رابط‌ها، میزان رسمیت و نوع رابطهٔ علت و نتیجه را تشخیص بدهی. این درس فقط بر علت تمرکز دارد؛ ساختارهای هدف و امتیاز در درس‌های جداگانه آموزش داده می‌شوند.',
    rules: [
      { label: 'علت خنثی و مستقیم', formulaEs: 'porque + indicativo', meaningFa: 'برای بیان دلیل مستقیم و شناخته‌شده' },
      { label: 'علت در ابتدای جمله', formulaEs: 'Como + indicativo, oración principal', meaningFa: 'وقتی علت در ابتدای جمله می‌آید، معمولاً از como استفاده می‌شود.' },
      { label: 'رابط‌های رسمی‌تر', formulaEs: 'ya que / puesto que / dado que + indicativo', meaningFa: 'برای ارائهٔ دلیل به شکلی رسمی‌تر یا استدلالی‌تر' },
      { label: 'علت با اسم', formulaEs: 'debido a / a causa de / gracias a + sustantivo', meaningFa: 'برای بیان علت با گروه اسمی، نه جملهٔ صرف‌شده' },
    ],
    examples: [
      { es: 'No fui a la reunión porque tenía fiebre.', fa: 'به جلسه نرفتم، چون تب داشتم.', noteFa: 'دلیل مستقیم با porque و وجه اخباری.' },
      { es: 'Como el archivo estaba cerrado, volvimos al día siguiente.', fa: 'چون بایگانی بسته بود، روز بعد برگشتیم.', noteFa: 'como علت را در ابتدای جمله معرفی می‌کند.' },
      { es: 'La solicitud se rechazó, ya que faltaban varios documentos.', fa: 'درخواست رد شد، چون چند مدرک کم بود.', noteFa: 'ya que رابط علّی نسبتاً رسمی است.' },
      { es: 'El vuelo se retrasó debido a la niebla.', fa: 'پرواز به‌دلیل مه با تأخیر روبه‌رو شد.', noteFa: 'debido a با اسم می‌آید.' },
    ],
    quiz: [
      { questionFa: 'علت را در ابتدای جمله بیاور.', promptEs: '___ no había trenes, tuvimos que coger un autobús.', options: ['Como', 'Para que', 'Aunque', 'Mientras'], correctIndex: 0, explanationFa: 'Como + indicativo می‌تواند علت را در ابتدای جمله بیاورد.' },
      { questionFa: 'کدام رابط علت را به‌شکل رسمی‌تر معرفی می‌کند؟', promptEs: 'La reunión se aplazó ___ faltaba documentación.', options: ['a fin de que', 'puesto que', 'aunque', 'para'], correctIndex: 1, explanationFa: 'puesto que رابط علّی رسمی‌تر است و با indicativo می‌آید.' },
      { questionFa: 'عبارت علّیِ اسمی را کامل کن.', promptEs: 'El partido se suspendió ___ la lluvia.', options: ['debido a', 'para que', 'aunque', 'con tal de que'], correctIndex: 0, explanationFa: 'debido a پیش از اسم می‌آید و علت را بیان می‌کند.' },
    ],
    sections: [
      { title: '۱) تفاوت porque و como', body: 'Porque معمولاً بعد از جملهٔ اصلی دلیل را توضیح می‌دهد: No salí porque estaba cansada. Como اغلب علت را در آغاز می‌آورد: Como estaba cansada, no salí.' },
      { title: '۲) رابط‌های رسمی و استدلالی', body: 'Ya que، puesto que و dado que برای معرفی دلیلی که گوینده آن را معتبر یا شناخته‌شده می‌داند به کار می‌روند. این رابط‌ها معمولاً با indicativo می‌آیند.' },
      { title: '۳) علت با اسم و مصدر', body: 'Debido a، a causa de و gracias a پیش از اسم یا گروه اسمی می‌آیند: El vuelo se retrasó debido a la niebla. برای فعل صرف‌شده از debido a que استفاده کن.' },
      { title: '۴) علت را با هدف اشتباه نگیر', body: 'علت پاسخ «چرا؟» است؛ هدف پاسخ «برای چه منظوری؟» است. No fui porque estaba enferma (علت) در برابر Fui para que me vieran (هدف).' },
    ],
    commonMistakes: [
      { wrong: 'Como tenía fiebre, no fuera a trabajar.', correct: 'Como tenía fiebre, no fui a trabajar.', why: 'علت واقعی با indicativo بیان می‌شود، نه subjuntivo.' },
      { wrong: 'El tren se retrasó debido de la lluvia.', correct: 'El tren se retrasó debido a la lluvia.', why: 'ترکیب درست debido a است.' },
      { wrong: 'No fui para estaba cansada.', correct: 'No fui porque estaba cansada.', why: 'para هدف را می‌رساند؛ برای علت از porque استفاده کن.' },
    ],
    practice: [
      { question: 'با como علت را در ابتدای جمله بیاور.', answer: 'Como había mucho tráfico, llegué tarde.', translation: 'چون ترافیک زیادی بود، دیر رسیدم.', explanation: 'Como + indicativo در ابتدای جمله علت را بیان می‌کند.' },
      { question: 'جمله را با یک رابط رسمی‌تر بازنویسی کن.', prompt: 'No pudieron entrar porque la puerta estaba cerrada.', answer: 'No pudieron entrar, puesto que la puerta estaba cerrada.', translation: 'نتوانستند وارد شوند، چون در بسته بود.', explanation: 'puesto que همان رابطهٔ علّی را با لحنی رسمی‌تر بیان می‌کند.' },
    ],
  },

  {
    id: 'gr-b2-consecutivas',
    level: 'B2',
    titleFa: 'بندهای نتیجه و شدت',
    titleEs: 'Oraciones Consecutivas e Intensificadores',
    summaryFa: 'بیان نتیجه با así que، por lo tanto، tan... que و de tal manera que.',
    explanationFa: 'بندهای نتیجه نشان می‌دهند یک وضعیت چه پیامدی دارد. ساختارهای intensifier شدت را بالا می‌برند و معمولاً به que منتهی می‌شوند.',
    rules: [
      { label: 'نتیجه مستقیم', formulaEs: 'así que / por eso / por lo tanto', meaningFa: 'پس، بنابراین' },
      { label: 'شدت + نتیجه', formulaEs: 'tan + adjetivo/adverbio + que', meaningFa: 'آن‌قدر ... که' },
      { label: 'اسم + tanto', formulaEs: 'tanto/a/os/as + sustantivo + que', meaningFa: 'آن‌قدر ... که' },
    ],
    examples: [
      { es: 'Estaba tan cansada que se quedó dormida en el tren.', fa: 'آن‌قدر خسته بود که در قطار خوابش برد.', noteFa: 'tan + صفت + que.' },
      { es: 'Había tanta gente que no encontramos sitio.', fa: 'آن‌قدر آدم بود که جایی پیدا نکردیم.', noteFa: 'tanta با gente هماهنگ است.' },
      { es: 'No había estudiado; por eso, suspendió el examen.', fa: 'درس نخوانده بود؛ به همین دلیل امتحان را رد شد.', noteFa: 'پیونددهندهٔ نتیجه.' },
    ],
    quiz: [
      { questionFa: 'برای شدت صفت کدام درست است؟', promptEs: 'Era ___ interesante que no podía dejar de leer.', options: ['tanto', 'tan', 'tanta', 'tantos'], correctIndex: 1, explanationFa: 'قبل از صفت از tan استفاده می‌کنیم.' },
      { questionFa: 'اسم مؤنث مفرد را با tanto هماهنگ کن.', promptEs: 'Había ___ niebla que no veíamos nada.', options: ['tan', 'tanto', 'tanta', 'tantos'], correctIndex: 2, explanationFa: 'niebla مؤنث مفرد است؛ tanta niebla.' },
    ],
    sections: [
      { title: '۱) tan یا tanto؟', body: 'tan قبل از صفت و قید می‌آید: tan rápido، tan difícil. tanto با اسم هماهنگ می‌شود: tanto trabajo، tanta gente، tantos libros، tantas horas. با فعل نیز می‌تواند بیاید: trabaja tanto que...' },
      { title: '۲) نتیجهٔ جمله', body: 'así que و por eso در گفتار طبیعی‌اند؛ por lo tanto و en consecuencia رسمی‌ترند. در نوشتار B2 می‌توانی با این ابزارها رابطهٔ علت و نتیجه را شفاف کنی.' },
      { title: '۳) ساختارهای تأکیدی', body: 'de tal manera que، de modo que، hasta tal punto que و tan... que شدت یا نتیجه را برجسته می‌کنند. به اینکه بعد از آن‌ها واقعیت گزارش می‌کنی یا هدف/احتمال را هم توجه کن.' },
      { title: '۴) هماهنگی جنس و شمار', body: 'tanto/a/os/as با اسم هماهنگ می‌شود، اما tan تغییر نمی‌کند. این تفاوت در جای خالی‌های آزمون بسیار پرتکرار است.' },
    ],
    commonMistakes: [
      { wrong: 'Era tanto difícil...', correct: 'Era tan difícil...', why: 'قبل از صفت tan می‌آید.' },
      { wrong: 'Había tan personas...', correct: 'Había tantas personas...', why: 'پیش از اسم از tanto استفاده می‌شود و باید هماهنگ شود.' },
    ],
    practice: [
      { question: 'با tan... que جمله‌ای دربارهٔ فیلم بساز.', answer: 'La película era tan emocionante que lloré al final.', translation: 'فیلم آن‌قدر هیجان‌انگیز بود که در پایان گریه کردم.', explanation: 'tan + صفت + que.' },
      { question: 'با tanto/a... que جمله‌ای دربارهٔ کار زیاد بساز.', answer: 'Tenía tanto trabajo que no pude salir.', translation: 'آن‌قدر کار داشتم که نتوانستم بیرون بروم.', explanation: 'tanto با اسم مذکر مفرد trabajo هماهنگ است.' },
    ],
  },
  {
    id: 'gr-b2-comparativas',
    level: 'B2',
    titleFa: 'مقایسه‌های پیشرفته و ساختارهای درجه',
    titleEs: 'Comparativas y Superlativos',
    summaryFa: 'مقایسهٔ برابری، برتری، کمیت، تفاوت و ساختارهای cuanto más.',
    explanationFa: 'در سطح B2 باید بتوانی تفاوت‌های ظریف را با tan/tanto como، más/menos que، lo mejor، cada vez و cuanto más بیان کنی.',
    rules: [
      { label: 'برابری صفت و قید', formulaEs: 'tan + adjetivo/adverbio + como', meaningFa: 'به همان اندازه ... مثل' },
      { label: 'برابری اسم و فعل', formulaEs: 'tanto/a/os/as + sustantivo + como', meaningFa: 'به همان مقدار ... مثل' },
      { label: 'رابطهٔ متناسب', formulaEs: 'Cuanto más estudias, más aprendes.', meaningFa: 'هرچه بیشتر درس بخوانی، بیشتر یاد می‌گیری.' },
    ],
    examples: [
      { es: 'Este ejercicio es bastante más complicado que el anterior.', fa: 'این تمرین به‌مراتب پیچیده‌تر از قبلی است.', noteFa: 'شدت‌دهندهٔ bastante با مقایسهٔ برتری.' },
      { es: 'Cuanto menos duermes, más te cuesta concentrarte.', fa: 'هرچه کمتر بخوابی، تمرکزکردن برایت سخت‌تر می‌شود.', noteFa: 'دو بند مقایسه‌ای متناسب.' },
      { es: 'Es la decisión más sensata que podríamos tomar.', fa: 'این عاقلانه‌ترین تصمیمی است که می‌توانیم بگیریم.', noteFa: 'عالی‌ترین درجه با گروه مشخص.' },
    ],
    quiz: [
      { questionFa: 'قبل از صفت برای برابری کدام درست است؟', promptEs: 'La segunda parte es ___ difícil como la primera.', options: ['tanto', 'tan', 'más', 'tanta'], correctIndex: 1, explanationFa: 'tan + صفت + como.' },
      { questionFa: 'ساختار «هرچه بیشتر تمرین کنی...» را کامل کن.', promptEs: 'Cada día, cuanto más ___, más aprendes.', options: ['practicas', 'practiques', 'practicabas', 'practicar'], correctIndex: 0, explanationFa: 'برای بیان یک رابطهٔ عادتی و کلی از indicativo استفاده می‌کنیم: cuanto más practicas, más aprendes. در رابطه‌های باز یا با نتیجهٔ آینده، subjuntivo نیز ممکن است.' },
    ],
    sections: [
      { title: '۱) قبل از como، نوع کلمه را ببین', body: 'برای صفت و قید: tan alto como، tan rápido como. برای اسم: tanto dinero como، tantas horas como. برای فعل: trabaja tanto como tú.' },
      { title: '۲) مقایسهٔ برتری و کم‌تری', body: 'más/menos + adjetivo یا sustantivo + que. برای عدد و مقدار می‌توان از más de / menos de استفاده کرد: más de cien personas. اما در مقایسهٔ دو چیز از más que استفاده می‌کنیم.' },
      { title: '۳) عالی‌ترین درجه', body: 'el/la/los/las + más/menos + adjective + de. همچنین superlativo absoluto با -ísimo: rapidísimo، clarísima؛ به تغییرهای املایی توجه کن.' },
      { title: '۴) cuanto más... más...', body: 'این ساختار رابطهٔ متناسب نشان می‌دهد: Cuanto más lees, más vocabulario adquieres. در جمله‌های باز یا آینده، subjuntivo نیز رایج است: Cuanto más practiques, más seguro te sentirás.' },
    ],
    commonMistakes: [
      { wrong: 'Es tanto alto como su padre.', correct: 'Es tan alto como su padre.', why: 'برای صفت از tan استفاده می‌کنیم.' },
      { wrong: 'Tengo más que veinte años.', correct: 'Tengo más de veinte años.', why: 'برای عدد و مقدار، más de؛ برای مقایسهٔ دو مورد، más que.' },
    ],
    practice: [
      { question: 'دو چیز را با tan... como مقایسه کن.', answer: 'Este libro es tan útil como el otro.', translation: 'این کتاب به‌اندازهٔ کتاب دیگر مفید است.', explanation: 'برابری صفت با tan... como.' },
      { question: 'با cuanto más دربارهٔ تمرین زبان جمله بساز.', answer: 'Cuanto más practico, más confianza tengo al hablar.', translation: 'هرچه بیشتر تمرین می‌کنم، هنگام صحبت اعتمادبه‌نفس بیشتری دارم.', explanation: 'رابطهٔ متناسب میان دو روند.' },
    ],
  },
  {
    id: 'gr-b2-perifrasis-avanzadas',
    level: 'B2',
    titleFa: 'ساختارهای فعلی پیشرفته و تفاوت معنی',
    titleEs: 'Perífrasis Verbales Avanzadas',
    summaryFa: 'ساختارهای بیان الزام و حدس، روند تدریجی، تداوم، مدت و رسیدن به نتیجه با perífrasis verbales.',
    explanationFa: 'در B2 باید تفاوت ساختارهای فعلیِ بیان الزام، حدس، تداوم، تغییر تدریجی، مدت و نتیجه را در بافت واقعی تشخیص بدهی. تمایز سنتی deber (الزام) و deber de (حدس) برای آموزش مفید است، اما در کاربرد معاصر این دو گاهی هم‌پوشانی دارند.',
    rules: [
      { label: 'الزام/توصیه', formulaEs: 'deber / tener que + infinitivo', meaningFa: 'برای الزام یا توصیه؛ deber معمولاً توصیه/وظیفه و tener que ضرورت شخصی را برجسته می‌کند.' }, 
      { label: 'احتمال', formulaEs: 'deber de + infinitivo', meaningFa: 'احتمالاً؛ حدس' },
      { label: 'تداوم تدریجی', formulaEs: 'venir / ir / andar + gerundio', meaningFa: 'تغییر یا عمل ادامه‌دار در طول زمان' },
    ],
    examples: [
      { es: 'Debes entregar el formulario antes del viernes.', fa: 'باید فرم را پیش از جمعه تحویل بدهی.', noteFa: 'deber بدون de برای الزام.' },
      { es: 'Debe de estar en casa; he visto su coche.', fa: 'احتمالاً خانه است؛ ماشینش را دیده‌ام.', noteFa: 'deber de برای حدس.' },
      { es: 'Los precios han ido aumentando durante los últimos meses.', fa: 'قیمت‌ها طی ماه‌های اخیر به‌تدریج افزایش یافته‌اند.', noteFa: 'ir + gerundio پیشرفت تدریجی.' },
    ],
    quiz: [
      { questionFa: 'برای احتمال کدام ساختار مناسب است؟', promptEs: 'No contesta; ___ estar ocupado.', options: ['debe de', 'tiene que de', 'hay que', 'acaba por'], correctIndex: 0, explanationFa: 'deber de + مصدر برای احتمال و حدس است.' },
      { questionFa: 'برای تغییر تدریجی کدام درست است؟', promptEs: 'La situación ___ mejorando poco a poco.', options: ['va', 'va de', 'vuelve a', 'acaba de'], correctIndex: 0, explanationFa: 'ir + gerundio تغییر تدریجی را نشان می‌دهد: va mejorando.' },
    ],
    sections: [
      { title: '۱) deber و deber de: تمایز آموزشی و کاربرد واقعی', body: 'در آموزش سنتی، deber + مصدر برای الزام/توصیه و deber de + مصدر برای حدس معرفی می‌شود: Debes estudiar؛ Debe de estar dormido. اما در اسپانیایی معاصر deber بدون de نیز می‌تواند احتمال را بیان کند و کاربردها همیشه دوگانه و مطلق نیستند. برای تمرین‌های این درس، وقتی منظور الزام است deber و وقتی منظور حدس است deber de را به‌عنوان الگوی روشن‌تر به کار ببر؛ هنگام خواندن متون واقعی، بافت را ملاک قرار بده.' }, 
      { title: '۲) ir/venir + gerundio', body: 'ir + gerundio روندی را نشان می‌دهد که به‌تدریج جلو می‌رود: La tecnología va cambiando. venir + gerundio روندی را از گذشته تا اکنون دنبال می‌کند: Vengo trabajando en esto desde enero.' },
      { title: '۳) andar + gerundio و llevar + gerundio', body: 'andar + gerundio می‌تواند تکرار یا مشغولیت پراکنده را نشان دهد: Anda diciendo tonterías. llevar + gerundio مدت را برجسته می‌کند: Llevo dos horas esperando.' },
      { title: '۴) acabarse, acabar de و acabar por', body: 'acabar de + مصدر یعنی همین الان کاری را تمام کرده‌ای. acabar por + مصدر یعنی در نهایت به آن کار رسیدن. terminar de + مصدر یعنی انجام آن کار را به پایان رساندن.' },
    ],
    commonMistakes: [
      { wrong: 'Debe de estudiar para el examen (وقتی منظور الزام است).', correct: 'Debe estudiar para el examen.', why: 'در نگارش آموزشی برای الزام از deber بدون de استفاده کن.' },
      { wrong: 'Llevo esperar dos horas.', correct: 'Llevo dos horas esperando.', why: 'llevar + مدت + gerundio.' },
    ],
    practice: [
      { question: 'یک جمله با الزام و یک جمله با احتمال دربارهٔ دیر رسیدن بساز.', answer: 'Debes salir ya. Debe de haber mucho tráfico.', translation: 'باید همین حالا بیرون بروی. احتمالاً ترافیک زیادی هست.', explanation: 'deber برای الزام؛ deber de برای حدس.' },
      { question: 'بگو مدتی است روی پروژه کار می‌کنی.', answer: 'Llevo varias semanas trabajando en el proyecto.', translation: 'چند هفته است روی پروژه کار می‌کنم.', explanation: 'مدت استمرار با llevar + gerundio.' },
    ],
  },
  {
    id: 'gr-b2-gerundio-participio',
    level: 'B2',
    titleFa: 'کاربردهای پیشرفته و محدودیت‌های Gerundio',
    titleEs: 'Gerundio: usos avanzados y restricciones',
    summaryFa: 'کاربردهای پیشرفتهٔ Gerundio برای رابطه‌های زمانی و قیدی، و پرهیز از ساخت‌های نامعیار.',
    explanationFa: 'Gerundio شکل غیرشخصی فعل است که معمولاً شیوه، هم‌زمانی یا روند ادامه‌دار را بیان می‌کند. باید فاعل آن با فاعل جملهٔ اصلی روشن و سازگار باشد؛ همچنین معمولاً برای توصیف مستقیم یک اسم به کار نمی‌رود.',
    rules: [
      { label: 'ساخت باقاعده', formulaEs: '-ar → -ando · -er/-ir → -iendo', meaningFa: 'hablar → hablando؛ comer → comiendo؛ vivir → viviendo.' },
      { label: 'هم‌زمانی یا شیوه', formulaEs: 'Entró sonriendo.', meaningFa: 'در حالی که لبخند می‌زد وارد شد.' },
      { label: 'روند ادامه‌دار', formulaEs: 'La situación va mejorando.', meaningFa: 'اوضاع به‌تدریج بهتر می‌شود.' },
    ],
    examples: [
      { es: 'Caminando por el centro, encontré una librería preciosa.', fa: 'هنگام قدم‌زدن در مرکز شهر، کتاب‌فروشی زیبایی پیدا کردم.', noteFa: 'gerundio عمل هم‌زمان را نشان می‌دهد؛ فاعل هر دو بخش یکی است.' },
      { es: 'Los precios han ido aumentando durante los últimos meses.', fa: 'قیمت‌ها طی ماه‌های اخیر به‌تدریج افزایش یافته‌اند.', noteFa: 'ir + gerundio روند تدریجی را نشان می‌دهد.' },
      { es: 'Estudiando un poco cada día, recordarás mejor las palabras.', fa: 'با کمی درس‌خواندن در هر روز، واژه‌ها را بهتر به یاد خواهی آورد.', noteFa: 'gerundio شیوه یا وسیلهٔ انجام کار را بیان می‌کند.' },
    ],
    quiz: [
      { questionFa: 'کدام gerundio هم‌زمانی را درست نشان می‌دهد؟', promptEs: '___ por la calle, escuchaba un pódcast.', options: ['Caminado', 'Caminando', 'Caminar', 'Caminó'], correctIndex: 1, explanationFa: 'gerundio فعل caminar برابر caminando است.' },
      { questionFa: 'کدام جمله از gerundio به‌درستی استفاده می‌کند؟', promptEs: 'La niña entró ___ y saludó a todos.', options: ['sonriendo', 'sonreída', 'sonreír', 'sonrió'], correctIndex: 0, explanationFa: 'sonriendo شیوهٔ ورود را نشان می‌دهد و فاعل آن همان niña است.' },
    ],
    sections: [
      { title: '۱) شکل gerundio', body: 'برای -ar از -ando و برای -er/-ir از -iendo استفاده کن: hablar → hablando، comer → comiendo، vivir → viviendo. در بعضی فعل‌ها تغییر املایی یا ریشه‌ای داریم: leer → leyendo، oír → oyendo، pedir → pidiendo، dormir → durmiendo.' },
      { title: '۲) کاربرد قیدی', body: 'gerundio معمولاً شیوه، هم‌زمانی یا روند را نشان می‌دهد: Entró corriendo؛ Estudiando cada día, mejorarás. فاعل gerundio باید به‌وضوح به فاعل جملهٔ اصلی مربوط باشد.' },
      { title: '۳) ساختارهای تدریجی', body: 'estar + gerundio برای عمل در جریان است: Estoy leyendo. ir + gerundio تغییر تدریجی را نشان می‌دهد: La situación va mejorando. seguir + gerundio ادامهٔ عمل را می‌رساند: Sigue trabajando.' },
      { title: '۴) از gerundio برای توصیف اسم استفاده نکن', body: 'در اسپانیایی معیار، gerundio معمولاً جایگزین جملهٔ موصولی نیست. El documento que contiene los datos طبیعی است؛ el documento conteniendo los datos در کاربرد معیار معمولاً نامناسب است.' },
    ],
    commonMistakes: [
      { wrong: 'Vi un anuncio conteniendo información.', correct: 'Vi un anuncio que contenía información.', why: 'برای توصیف اسم، جملهٔ موصولی روشن‌تر و معیارتر است.' },
      { wrong: 'Entró sonreído (وقتی منظور «در حالی که لبخند می‌زد» است).', correct: 'Entró sonriendo.', why: 'gerundio شیوهٔ انجام عمل را بیان می‌کند؛ participio نقش دیگری دارد.' },
    ],
    practice: [
      { question: 'با gerundio بگو در حال گوش‌دادن به موسیقی آشپزی می‌کرد.', answer: 'Cocinaba escuchando música.', translation: 'در حالی که موسیقی گوش می‌داد آشپزی می‌کرد.', explanation: 'دو عمل هم‌زمان با یک فاعل.' },
      { question: 'با ir + gerundio دربارهٔ بهترشدن هوا جمله بساز.', answer: 'El tiempo va mejorando poco a poco.', translation: 'هوا کم‌کم دارد بهتر می‌شود.', explanation: 'ir + gerundio روند تدریجی را نشان می‌دهد.' },
    ],
  },
  {
    id: 'gr-b2-participio',
    level: 'B2',
    titleFa: 'Participio پیشرفته',
    titleEs: 'Participio: tiempos compuestos, pasiva y adjetivo',
    summaryFa: 'کاربرد اسم مفعول در زمان‌های مرکب، ساخت مجهول و نقش صفتی.',
    explanationFa: 'Participio در زمان‌های مرکب با haber می‌آید و در این کاربرد تغییر نمی‌کند؛ اما در ساخت مجهول با ser و در نقش صفتی با اسم از نظر جنس و شمار هماهنگ می‌شود. برخی فعل‌ها participio بی‌قاعده یا دو صورت معتبر دارند.',
    rules: [
      { label: 'زمان مرکب با haber', formulaEs: 'He escrito las cartas.', meaningFa: 'نامه‌ها را نوشته‌ام؛ participio با مفعول هماهنگ نمی‌شود.' },
      { label: 'مجهول با ser', formulaEs: 'Las cartas fueron escritas.', meaningFa: 'نامه‌ها نوشته شدند؛ participio با فاعل هماهنگ است.' },
      { label: 'حالت یا نتیجه با estar', formulaEs: 'La puerta está cerrada.', meaningFa: 'در بسته است؛ participio نقش صفت دارد.' },
    ],
    examples: [
      { es: 'La solicitud fue aceptada por el comité.', fa: 'درخواست از سوی کمیته پذیرفته شد.', noteFa: 'مجهول با ser؛ participio با solicitud مؤنث مفرد هماهنگ شده است.' },
      { es: 'Una vez terminada la reunión, todos se marcharon.', fa: 'پس از پایان جلسه، همه رفتند.', noteFa: 'ساختار participio با ارزش زمانی و هماهنگی مؤنث مفرد.' },
      { es: 'He escrito las cartas y las he enviado esta mañana.', fa: 'نامه‌ها را نوشته‌ام و امروز صبح فرستاده‌ام.', noteFa: 'با haber، شکل escrito ثابت می‌ماند.' },
    ],
    quiz: [
      { questionFa: 'در جملهٔ «Las cartas están ___»، کدام participio درست است؟', promptEs: 'Las cartas están ___.', options: ['escribido', 'escribidas', 'escritas', 'escribiendo'], correctIndex: 2, explanationFa: 'escribir → escrito؛ وقتی صفت است یا با estar می‌آید، با cartas مؤنث جمع هماهنگ می‌شود: escritas.' },
      { questionFa: 'کدام جمله زمان مرکب را درست ساخته است؟', promptEs: 'Ya ___ el informe.', options: ['he terminado', 'he terminada', 'soy terminado', 'estoy terminar'], correctIndex: 0, explanationFa: 'در زمان مرکب با haber از شکل ثابت participio استفاده می‌شود: he terminado.' },
    ],
    sections: [
      { title: '۱) participio با haber', body: 'در زمان‌های مرکب، participio با haber می‌آید و تغییر نمی‌کند: He escrito las cartas؛ Las hemos visto. آن را با اسم مفعولِ نقش صفتی اشتباه نگیر.' },
      { title: '۲) participio در مجهول با ser', body: 'در مجهول، ser + participio به کار می‌رود و participio با فاعل جمله هماهنگ می‌شود: La solicitud fue aceptada؛ Los documentos fueron enviados.' },
      { title: '۳) participio با estar و در نقش صفت', body: 'وقتی نتیجه یا حالت را توصیف می‌کنیم، participio مانند صفت رفتار می‌کند: la puerta está cerrada؛ los ejercicios están corregidos. جنس و شمار اسم را بررسی کن.' },
      { title: '۴) participioهای بی‌قاعده و دوگانه', body: 'شکل‌های پرکاربرد: abierto، dicho، escrito، hecho، muerto، puesto، roto، visto و vuelto. بعضی فعل‌ها دو شکل معتبر دارند، مانند imprimido/impreso و freído/frito؛ کاربردشان را بافتی یاد بگیر.' },
    ],
    commonMistakes: [
      { wrong: 'He escritas las cartas.', correct: 'He escrito las cartas.', why: 'بعد از haber، participio تغییر نمی‌کند.' },
      { wrong: 'Las cartas fueron escrito ayer.', correct: 'Las cartas fueron escritas ayer.', why: 'در مجهول با ser، participio با فاعل مؤنث جمع هماهنگ می‌شود.' },
    ],
    practice: [
      { question: 'جمله را با participio فشرده کن: Cuando terminó la reunión, salimos.', answer: 'Terminada la reunión, salimos.', translation: 'پس از پایان جلسه، بیرون رفتیم.', explanation: 'participio با la reunión مؤنث مفرد هماهنگ شده است.' },
      { question: 'یک جمله با haber و participio ثابت بساز.', answer: 'Hemos preparado las respuestas.', translation: 'پاسخ‌ها را آماده کرده‌ایم.', explanation: 'پس از haber، participio مستقل از جنس و شمار مفعول باقی می‌ماند.' },
    ],
  },
  {
    id: 'gr-b2-preposiciones-avanzadas',
    level: 'B2',
    titleFa: 'حروف اضافهٔ پیشرفته و تفاوت‌های معنایی',
    titleEs: 'Preposiciones Avanzadas',
    summaryFa: 'انتخاب a، de، en، por، para، hacia، hasta و locuciones preposicionales.',
    explanationFa: 'حروف اضافه اغلب با ترجمهٔ کلمه‌به‌کلمه قابل یادگیری نیستند. باید ترکیب‌های فعلی، حرکت/مکان، علت/هدف و عبارت‌های ثابت را دسته‌بندی کنی.',
    rules: [
      { label: 'حرکت به مقصد', formulaEs: 'Voy a Sevilla.', meaningFa: 'حرکت به مقصد' },
      { label: 'مکان ثابت', formulaEs: 'Estoy en Sevilla.', meaningFa: 'قرار داشتن در مکان' },
      { label: 'حرکت در جهت', formulaEs: 'Caminó hacia la salida.', meaningFa: 'حرکت به‌سمت چیزی، بدون تأکید بر رسیدن' },
    ],
    examples: [
      { es: 'A pesar de las dificultades, siguieron adelante.', fa: 'با وجود دشواری‌ها، به راهشان ادامه دادند.', noteFa: 'عبارت ثابت a pesar de + اسم.' },
      { es: 'Lo hizo por respeto a su familia.', fa: 'این کار را از روی احترام به خانواده‌اش انجام داد.', noteFa: 'علت یا انگیزه با por.' },
      { es: 'La reunión se celebrará dentro de dos semanas.', fa: 'جلسه دو هفتهٔ دیگر برگزار می‌شود.', noteFa: 'عبارت زمانی dentro de.' },
    ],
    quiz: [
      { questionFa: 'برای حرکت به سمت مقصد کدام حرف اضافه مناسب است؟', promptEs: 'Mañana viajamos ___ Granada.', options: ['en', 'a', 'de', 'por'], correctIndex: 1, explanationFa: 'جهت حرکت به مقصد با a بیان می‌شود.' },
      { questionFa: 'برای علت یا انگیزه کدام درست است؟', promptEs: 'Lo hice ___ ti.', options: ['para', 'por', 'a', 'en'], correctIndex: 1, explanationFa: 'por ti می‌تواند معنی «به خاطر تو» بدهد.' },
    ],
    sections: [
      { title: '۱) مکان و حرکت', body: 'a مقصد یا حرکت به‌سمت مقصد را نشان می‌دهد؛ en مکان ثابت را؛ de مبدأ را؛ desde نقطهٔ شروع را؛ hacia جهت را؛ hasta حد نهایی را. تفاوت این‌ها را در جمله یاد بگیر، نه با یک معادل فارسی.' },
      { title: '۲) por و para را از سطح B1 گسترش بده', body: 'por علت، مسیر، مدت یا مبادله را می‌رساند؛ para هدف، مقصد نهایی، گیرنده و مهلت را. عبارت‌های ثابت مانند por lo visto، para colmo و por si acaso هم در B2 مفیدند.' },
      { title: '۳) locuciones preposicionales', body: 'a pesar de، en lugar de، con respecto a، en cuanto a، a raíz de، de cara a، gracias a و debido a را به‌عنوان واحدهای ثابت یاد بگیر.' },
      { title: '۴) فعل را همراه حرف اضافه حفظ کن', body: 'pensar en، depender de، soñar con، insistir en، contribuir a، enfrentarse a و carecer de ترکیب‌های پرتکرارند. دیکشنری را برای مثال جمله‌ای بررسی کن.' },
    ],
    commonMistakes: [
      { wrong: 'Estoy a Madrid.', correct: 'Estoy en Madrid.', why: 'برای مکان ثابت از en استفاده می‌شود.' },
      { wrong: 'Lo hice para ti (وقتی منظورت علت/به خاطر تو است).', correct: 'Lo hice por ti.', why: 'por ti انگیزه یا دلیل را می‌رساند؛ para ti یعنی برای تو/به‌عنوان گیرنده.' },
    ],
    practice: [
      { question: 'در یک جمله از a pesar de و در جملهٔ دیگر از debido a استفاده کن.', answer: 'A pesar de la lluvia, salimos. Debido al tráfico, llegué tarde.', translation: 'با وجود باران بیرون رفتیم. به علت ترافیک دیر رسیدم.', explanation: 'هر دو عبارت حرف اضافه‌ای ثابت‌اند.' },
      { question: 'با depender de جمله‌ای بساز.', answer: 'El resultado depende de cómo organicemos el trabajo.', translation: 'نتیجه به نحوهٔ سازمان‌دهی کار بستگی دارد.', explanation: 'depender همیشه در این ساختار de می‌گیرد.' },
    ],
  },
  {
    id: 'gr-b2-orden-enfasis',
    level: 'B2',
    titleFa: 'ترتیب واژه‌ها و تأکید در جمله',
    titleEs: 'Orden de Palabras y Énfasis',
    summaryFa: 'ساختارهای تأکیدی با Fue... quien/donde، Lo que... و برجسته‌کردن بخش مهم جمله؛ بدون تکرار درس ضمیرها.',
    explanationFa: 'در B2 باید بتوانی با جابه‌جایی کنترل‌شدهٔ اطلاعات، ساختارهای تأکیدی و جمله‌های شکافته (cleft) بخش مهم پیام را برجسته کنی. این درس بر Fue... quien/donde، Lo que... و تقابل sino تمرکز دارد؛ جابه‌جایی مفعول و تکرار ضمیرها در درس مستقل clitic doubling آموزش داده شده‌اند.',
    rules: [
      { label: 'تأکید بر شخص', formulaEs: 'Fue Ana quien me llamó.', meaningFa: 'آنا بود که به من زنگ زد؛ quien به شخص اشاره می‌کند.' },
      { label: 'تأکید بر مکان/زمان', formulaEs: 'Fue en Madrid donde nos conocimos.', meaningFa: 'در مادرید بود که آشنا شدیم؛ donde برای مکان.' },
      { label: 'تقابل و اصلاح', formulaEs: 'No fue Pedro, sino Ana.', meaningFa: 'نه پدرو، بلکه آنا؛ برای اصلاح/مقابله.' },
      { label: 'تأکید بر جمله', formulaEs: 'Lo que necesito es descansar.', meaningFa: 'آنچه نیاز دارم استراحت‌کردن است.' },
      { label: 'جای قید', formulaEs: 'Solo entonces comprendí...', meaningFa: 'فقط آن زمان بود که فهمیدم...' },
    ],
    examples: [
      { es: 'Fue Ana quien me llamó después de la reunión.', fa: 'آنا بود که بعد از جلسه به من زنگ زد.', noteFa: 'ساختار شکافته برای تأکید بر شخص؛ quien به شخص ارجاع می‌دهد.' },
      { es: 'Fue en Madrid donde nos conocimos.', fa: 'در مادرید بود که با هم آشنا شدیم.', noteFa: 'ساختار تأکیدی cleft.' },
      { es: 'No fue el precio, sino la calidad lo que decidió la compra.', fa: 'این قیمت نبود، بلکه کیفیت بود که خرید را تعیین کرد.', noteFa: 'ساختار تقابلی sino برای اصلاح بخش برجسته‌شده.' },
      { es: 'Lo que necesito es descansar.', fa: 'آنچه نیاز دارم استراحت‌کردن است.', noteFa: 'lo que به کل ایده یا چیزی نامشخص اشاره می‌کند.' },
    ],
    quiz: [
      { questionFa: 'جمله را با ضمیر موصولی برای شخص کامل کن.', promptEs: 'Fue Ana ___ me llamó ayer.', options: ['quien', 'donde', 'cuyo', 'cuando'], correctIndex: 0, explanationFa: 'برای تأکید بر شخص در ساختار Fue... quien از quien استفاده می‌شود.' },
      { questionFa: 'برای برجسته‌کردن مکان کدام ساختار درست است؟', promptEs: 'Fue en Sevilla ___ empezó todo.', options: ['quien', 'donde', 'cuyo', 'lo que'], correctIndex: 1, explanationFa: 'برای مکان از donde استفاده می‌کنیم: Fue en Sevilla donde empezó todo.' },
      { questionFa: 'برای اصلاح و تقابل کدام عبارت مناسب است؟', promptEs: 'No fue Pedro, ___ Ana.', options: ['sino', 'aunque', 'porque', 'para que'], correctIndex: 0, explanationFa: 'sino پس از نفی، گزینهٔ اصلاحی یا متقابل را معرفی می‌کند.' },
      { questionFa: 'کدام ساختار برای تأکید بر مکان است؟', promptEs: '___ en Sevilla donde empezó todo.', options: ['Era', 'Fue', 'Está', 'Hay'], correctIndex: 1, explanationFa: 'Fue en Sevilla donde... ساختار تأکیدی برای مکان.' },
    ],
    sections: [
      { title: '۱) ترتیب پایه را بشناس، بعد تغییرش بده', body: 'جملهٔ خنثی معمولاً فاعل + فعل + مفعول است. جابه‌جایی وقتی انجام می‌شود که بخواهی یک عنصر را موضوع یا نقطهٔ شروع اطلاعات کنی، یا با جملهٔ قبل پیوند بدهی.' },
      { title: '۲) ساختارهای تأکیدی با ser', body: 'Fue Ana quien me llamó برجسته می‌کند چه کسی تماس گرفت؛ Fue en Madrid donde nos conocimos برجسته می‌کند محل آشنایی کجا بود. quien برای شخص و donde برای مکان است. برای زمان نیز می‌توان گفت Fue ayer cuando lo supe.' },
      { title: '۳) ساختارهای lo que و lo más', body: 'Lo que quiero es descansar یعنی آنچه می‌خواهم استراحت است. Lo importante es que...؛ این ساختارها برای سازمان‌دهی استدلال و پاسخ‌های شفاهی مفیدند.' },
      { title: '۴) تقابل sino و ترتیب اطلاعات', body: 'پس از نفی می‌توان گزینهٔ درست را با sino معرفی کرد: No fue Pedro, sino Ana. در جملهٔ مثبت نیز sino que پیش از بند فعلی می‌آید: No descansó, sino que siguió trabajando. جای قید می‌تواند تمرکز جمله را تغییر دهد: Solo entonces comprendí el problema.' }, 
    ],
    commonMistakes: [
      { wrong: 'Fue en Madrid que nos conocimos. (در ساختار معیار مورد آموزش)', correct: 'Fue en Madrid donde nos conocimos.', why: 'برای برجسته‌کردن مکان در این ساختار از donde استفاده می‌شود؛ کاربرد que در بعضی گویش‌ها دیده می‌شود، اما این الگوی آموزشی معیارتر است.' },
      { wrong: 'Lo que necesito que es descansar.', correct: 'Lo que necesito es descansar.', why: 'ساختار تأکیدی یک فعل ربطی دارد؛ que اضافه نکن.' },
    ],
    practice: [
      { question: 'با ساختار Fue... quien شخصی را برجسته کن: آنا به من زنگ زد.', answer: 'Fue Ana quien me llamó.', translation: 'آنا بود که به من زنگ زد.', explanation: 'برای شخص در جملهٔ تأکیدی از quien استفاده می‌شود.' }, 
      { question: 'با Fue... donde محل آشنایی را برجسته کن.', answer: 'Fue en la universidad donde nos conocimos.', translation: 'در دانشگاه بود که با هم آشنا شدیم.', explanation: 'ساختار تأکیدی برای مکان.' },
    ],
  },
  {
    id: 'gr-b2-ortografia-acentuacion',
    level: 'B2',
    titleFa: 'تکیه، املای آکسان و نشانه‌گذاری',
    titleEs: 'Acentuación y Puntuación',
    summaryFa: 'تشخیص تفاوت‌های معنایی با tilde و نوشتن متن رسمی خوانا.',
    explanationFa: 'در B2 باید بتوانی متن را دقیق و خوانا بنویسی. علامت تکیه گاهی فقط تلفظ را نشان نمی‌دهد؛ معنا و نقش دستوری واژه را هم تغییر می‌دهد.',
    rules: [
      { label: 'پرسشی و موصولی', formulaEs: 'qué / que · cómo / como · cuándo / cuando', meaningFa: 'در سؤال مستقیم یا غیرمستقیم، واژهٔ پرسشی آکسان دارد.' },
      { label: 'تمایز ضمیر و صفت', formulaEs: 'tú / tu · él / el · mí / mi · sí / si', meaningFa: 'tilde diacrítica نقش و معنا را جدا می‌کند.' },
      { label: 'ویرگول', formulaEs: 'Sin embargo, ... · Por una parte, ...', meaningFa: 'پیونددهنده‌های آغاز بند اغلب با ویرگول جدا می‌شوند.' },
    ],
    examples: [
      { es: 'No sé cómo resolver este problema.', fa: 'نمی‌دانم چگونه این مسئله را حل کنم.', noteFa: 'پرسش غیرمستقیم؛ cómo آکسان دارد.' },
      { es: 'Dijo que vendría cuando pudiera.', fa: 'گفت هر وقت بتواند خواهد آمد.', noteFa: 'que و cuando در نقش پیونددهنده بدون آکسان.' },
      { es: 'Tú sabes que tu esfuerzo dará resultado.', fa: 'تو می‌دانی که تلاش تو نتیجه خواهد داد.', noteFa: 'tú ضمیر و tu صفت ملکی.' },
    ],
    quiz: [
      { questionFa: 'کدام گزینه درست است؟', promptEs: 'No recuerdo ___ empezó la reunión.', options: ['cuando', 'cuándo', 'cuanto', 'cuánto'], correctIndex: 1, explanationFa: 'پرسش غیرمستقیم دربارهٔ زمان است؛ cuándo آکسان دارد.' },
      { questionFa: 'ضمیر شخصی را انتخاب کن.', promptEs: '___ eres mi mejor amiga.', options: ['Tu', 'Tú', 'El', 'Él'], correctIndex: 1, explanationFa: 'tú با آکسان ضمیر فاعلی است؛ tu بدون آکسان ملکی است.' },
    ],
    sections: [
      { title: '۱) کلمات پرسشی همیشه در سؤال مستقیم نیستند', body: 'در پرسش مستقیم و غیرمستقیم، qué، quién، cuál، cómo، cuándo، dónde، cuánto آکسان دارند: ¿No sabes dónde vive? وقتی پیونددهنده یا موصولی‌اند، معمولاً بدون آکسان‌اند: La casa donde vivo.' },
      { title: '۲) آکسان تمایزی', body: 'tú/tu، él/el، mí/mi، sí/si، té/te و más/mas از جفت‌های مهم‌اند. آکسان نقش دستوری و معنی را مشخص می‌کند؛ در ویرایش متن، این جفت‌ها را جداگانه بررسی کن.' },
      { title: '۳) ویرگول و پیونددهنده‌ها', body: 'در ابتدای جمله، Por otra parte, ... و Sin embargo, ... معمولاً با ویرگول می‌آیند. در جملهٔ موصولی توضیحی، ویرگول ضروری است؛ در جملهٔ موصولی محدودکننده، ویرگول نمی‌گذاریم.' },
      { title: '۴) نقطه‌ویرگول و دونقطه', body: 'نقطه‌ویرگول برای جداکردن دو جملهٔ مرتبط و نسبتاً مستقل مفید است. دونقطه برای توضیح، فهرست یا نقل قول می‌آید. در نوشتار B2، جمله‌های خیلی طولانی را با نشانه‌گذاری درست تقسیم کن.' },
    ],
    commonMistakes: [
      { wrong: 'No sé donde está.', correct: 'No sé dónde está.', why: 'پرسش غیرمستقیم با dónde آکسان دارد.' },
      { wrong: 'Tu tienes razón.', correct: 'Tú tienes razón.', why: 'ضمیر فاعلی tú با آکسان نوشته می‌شود.' },
    ],
    practice: [
      { question: 'جمله را با علامت‌گذاری درست بنویس: sin embargo no estoy de acuerdo', answer: 'Sin embargo, no estoy de acuerdo.', translation: 'بااین‌حال موافق نیستم.', explanation: 'connector در ابتدای بند با ویرگول جدا می‌شود.' },
      { question: 'یک جمله با پرسش غیرمستقیم و dónde یا cómo بنویس.', answer: 'No sé dónde dejé las llaves. / Me gustaría saber cómo funciona.', translation: 'نمی‌دانم کلیدها را کجا گذاشتم. / دوست دارم بدانم چطور کار می‌کند.', explanation: 'واژهٔ پرسشی در پرسش غیرمستقیم هم آکسان دارد.' },
    ],
  },
  {
    id: 'gr-b2-oraciones-concesivas',
    level: 'B2',
    titleFa: 'ساختارهای امتیازی پیشرفته و فرض‌های جایگزین',
    titleEs: 'Concesivas Avanzadas',
    summaryFa: 'حتی اگر، هرچند، با وجود اینکه، صرف‌نظر از اینکه و ساختارهای نامتناهی.',
    explanationFa: 'این ساختارها مانعی را بیان می‌کنند که نتیجهٔ جمله را متوقف نمی‌کند. انتخاب indicativo یا subjuntivo به واقعی‌بودن و میزان اهمیت اطلاعات بستگی دارد.',
    rules: [
      { label: 'با اینکه واقعیت دارد', formulaEs: 'aunque + indicativo', meaningFa: 'واقعیت شناخته‌شده' },
      { label: 'حتی اگر فرضی باشد', formulaEs: 'aunque + subjuntivo', meaningFa: 'مانع فرضی یا نامشخص' },
      { label: 'ساختارهای رسمی', formulaEs: 'por mucho que / por más que + subjuntivo', meaningFa: 'هرقدر هم که...' },
    ],
    examples: [
      { es: 'Por mucho que insistas, no cambiaré de opinión.', fa: 'هرقدر هم اصرار کنی، نظرم را عوض نمی‌کنم.', noteFa: 'por mucho que + subjuntivo.' },
      { es: 'Aun teniendo poco tiempo, terminó el proyecto.', fa: 'با اینکه وقت کمی داشت، پروژه را تمام کرد.', noteFa: 'ساختار gerundio امتیازی.' },
      { es: 'Pese a que las condiciones eran difíciles, aceptaron el reto.', fa: 'با وجود اینکه شرایط دشوار بود، چالش را پذیرفتند.', noteFa: 'واقعیت گذشته با indicativo.' },
    ],
    quiz: [
      { questionFa: 'پس از por mucho que کدام وجه مناسب است؟', promptEs: 'Por mucho que ___, no lo convencerás.', options: ['insistes', 'insistas', 'insististe', 'insistirás'], correctIndex: 1, explanationFa: 'por mucho que معمولاً با subjuntivo می‌آید.' },
      { questionFa: 'ساختار کوتاه‌شدهٔ درست را انتخاب کن.', promptEs: 'Aun ___ cansada, siguió trabajando.', options: ['estando', 'está', 'estuvo', 'estar'], correctIndex: 0, explanationFa: 'aun + gerundio برای بیان مانع هم‌زمان.' },
    ],
    sections: [
      { title: '۱) مانع، نتیجه را تغییر نمی‌دهد', body: 'Aunque estaba cansada, salió؛ خستگی واقعی است. Aunque estuviera cansada, saldría؛ خستگی فرضی است. معنای رابطه را قبل از انتخاب وجه تعیین کن.' },
      { title: '۲) por mucho que و por más que', body: 'این ترکیب‌ها شدت یا تکرار مانع را برجسته می‌کنند: Por mucho que lo intentes, no será fácil. در کاربرد معیار، subjuntivo رایج است.' },
      { title: '۳) با وجودِ + اسم یا مصدر', body: 'A pesar de la lluvia، Pese a tener poco tiempo، Aun siendo difícil. این‌ها به جای بند کامل استفاده می‌شوند و متن را فشرده‌تر می‌کنند.' },
      { title: '۴) ساختارهای پیشرفته', body: 'Diga lo que diga، Haga lo que haga، Sea como sea و Pase lo que pase ساختارهای قالبی بسیار مفیدند. آن‌ها را به‌صورت عبارت کامل تمرین کن.' },
    ],
    commonMistakes: [
      { wrong: 'Por mucho que insistes, no cambiará.', correct: 'Por mucho que insistas, no cambiará.', why: 'ساختار por mucho que معمولاً subjuntivo می‌گیرد.' },
      { wrong: 'A pesar que estaba cansada...', correct: 'A pesar de que estaba cansada...', why: 'حرف اضافهٔ de در این عبارت لازم است.' },
    ],
    practice: [
      { question: 'با haga lo que haga جمله‌ای دربارهٔ نتیجه بساز.', answer: 'Haga lo que haga, nunca está satisfecho.', translation: 'هر کاری که بکند، هرگز راضی نیست.', explanation: 'ساختار قالبیِ امتیازی.' },
      { question: 'یک جمله با a pesar de + مصدر بساز.', answer: 'A pesar de estar cansada, fui a clase.', translation: 'با وجود خسته‌بودن، به کلاس رفتم.', explanation: 'مصدر پس از a pesar de می‌آید.' },
    ],
  },
  {
    id: 'gr-b2-complementos-temporales',
    level: 'B2',
    titleFa: 'عبارت‌های زمانی و نسبت گذشته، حال و آینده',
    titleEs: 'Relaciones Temporales y Marcadores',
    summaryFa: 'از hace، desde، desde hace، llevar، acabar de، dentro de و al + infinitivo درست استفاده کن.',
    explanationFa: 'برای بیان زمان شروع، مدت، پایان، تقدم و هم‌زمانی باید میان حروف اضافه و ساختارهای فعلی فرق بگذاری.',
    rules: [
      { label: 'مدت تا اکنون', formulaEs: 'desde hace + duración', meaningFa: 'از ... پیش تا حالا' },
      { label: 'نقطهٔ شروع', formulaEs: 'desde + fecha / momento', meaningFa: 'از یک زمان مشخص' },
      { label: 'زمان آینده', formulaEs: 'dentro de + duración', meaningFa: '... دیگر / در فاصلهٔ ...' },
    ],
    examples: [
      { es: 'Vivo aquí desde 2022.', fa: 'از سال ۲۰۲۲ اینجا زندگی می‌کنم.', noteFa: 'نقطهٔ شروع مشخص.' },
      { es: 'Vivo aquí desde hace cuatro años.', fa: 'چهار سال است اینجا زندگی می‌کنم.', noteFa: 'مدت زمان تا اکنون.' },
      { es: 'Al terminar la reunión, enviaremos el acta.', fa: 'پس از پایان جلسه، صورت‌جلسه را می‌فرستیم.', noteFa: 'al + infinitivo برای توالی زمانی.' },
    ],
    quiz: [
      { questionFa: 'برای «سه سال است اینجا زندگی می‌کنم» کدام درست است؟', promptEs: 'Vivo aquí ___ tres años.', options: ['desde', 'desde hace', 'hace', 'dentro'], correctIndex: 1, explanationFa: 'برای مدت ادامه‌دار تا حال، desde hace + مدت.' },
      { questionFa: 'برای «دو ساعت دیگر» کدام درست است؟', promptEs: 'Volveré ___ dos horas.', options: ['hace', 'desde', 'dentro de', 'durante'], correctIndex: 2, explanationFa: 'dentro de به فاصله تا آینده اشاره می‌کند.' },
    ],
    sections: [
      { title: '۱) hace، desde و desde hace', body: 'Hace dos años me mudé: دو سال پیش اسباب‌کشی کردم (گذشتهٔ تمام‌شده). Vivo aquí desde hace dos años: دو سال است اینجا زندگی می‌کنم (شروع در گذشته و ادامه تا حال). Desde 2024: از نقطهٔ شروع مشخص.' },
      { title: '۲) llevar و durar', body: 'Llevo dos años viviendo aquí بر مدت استمرار از دید فاعل تأکید دارد. La reunión dura dos horas طول خود رویداد را بیان می‌کند. این دو ساختار جایگزین هم نیستند.' },
      { title: '۳) al + infinitivo', body: 'Al entrar, apaga la luz؛ با واردشدن، چراغ را خاموش کن. این ساختار معمولاً هم‌زمانی یا تقدم نزدیک را بیان می‌کند و فاعل دو عمل باید روشن باشد.' },
      { title: '۴) نشانه‌های ترتیب', body: 'antes de، después de، nada más، una vez، en cuanto، hasta que و tan pronto como را با مصدر یا بند صرف‌شده درست ترکیب کن.' },
    ],
    commonMistakes: [
      { wrong: 'Vivo aquí desde tres años.', correct: 'Vivo aquí desde hace tres años.', why: 'برای مدت از گذشته تا حال، desde hace لازم است.' },
      { wrong: 'Hace tres años que vivo aquí desde.', correct: 'Hace tres años que vivo aquí.', why: 'ساختار hace + مدت + que هم درست است؛ از دو نشانگر زمان هم‌زمان و تکراری استفاده نکن.' },
    ],
    practice: [
      { question: 'دو شکل متفاوت برای «پنج سال است اسپانیایی می‌خوانم» بساز.', answer: 'Estudio español desde hace cinco años. / Llevo cinco años estudiando español.', translation: 'پنج سال است اسپانیایی می‌خوانم.', explanation: 'هر دو مدت استمرار را نشان می‌دهند.' },
      { question: 'با dentro de و آینده جمله‌ای دربارهٔ آزمون بساز.', answer: 'Haré el examen dentro de seis meses.', translation: 'شش ماه دیگر آزمون می‌دهم.', explanation: 'dentro de فاصله تا آینده را نشان می‌دهد.' },
    ],
  },

  {
    id: 'gr-b2-ser-estar-avanzado',
    level: 'B2',
    titleFa: 'Ser و Estar در سطح پیشرفته: تغییر معنی صفت‌ها',
    titleEs: 'Ser y Estar: Matices y Cambios de Significado',
    summaryFa: 'در B2 فقط قانون «دائمی/موقت» کافی نیست؛ ببین انتخاب فعل چطور معنی صفت را عوض می‌کند.',
    explanationFa: 'Ser و Estar را نباید فقط با قانون سادهٔ «دائمی در برابر موقت» انتخاب کرد. Ser معمولاً هویت، طبقه‌بندی، ویژگی یا ارزیابی را بیان می‌کند؛ Estar حالت، وضعیت، نتیجه یا برداشت وابسته به موقعیت را نشان می‌دهد. بعضی صفت‌ها با تغییر فعل، معنی واژگانی متفاوتی پیدا می‌کنند. در آزمون B2 باید معنی جمله را بفهمی، نه اینکه فقط صفت را حفظ کنی.',
    rules: [
      { label: 'هویت و ویژگی در برابر حالت', formulaEs: 'ser + adjetivo / estar + adjetivo', meaningFa: 'ویژگی یا طبقه‌بندی در برابر وضعیت یا حالت در یک موقعیت' },
      { label: 'هوش در برابر آمادگی', formulaEs: 'Es listo. / Está listo.', meaningFa: 'باهوش است. / آماده است.' },
      { label: 'ویژگی خسته‌کننده در برابر احساس', formulaEs: 'La película es aburrida. / Estoy aburrida.', meaningFa: 'فیلم خسته‌کننده است. / من حوصله‌ام سر رفته است.' },
      { label: 'شخصیت خوب در برابر بیماری یا حال بد', formulaEs: 'Es malo. / Está malo.', meaningFa: 'بدجنس یا نامطلوب است. / مریض است یا حالش خوب نیست.' },
    ],
    examples: [
      { es: 'Lucía es muy lista, pero todavía no está lista para dirigir el proyecto.', fa: 'لوسیا بسیار باهوش است، اما هنوز برای مدیریت پروژه آماده نیست.', noteFa: 'یک صفت با دو معنی متفاوت: هوش و آمادگی.' },
      { es: 'El profesor es aburrido, pero hoy está aburrido y no explica con entusiasmo.', fa: 'استاد آدم یا سخنرانی خسته‌کننده‌ای است، اما امروز خودش حوصله ندارد و با اشتیاق توضیح نمی‌دهد.', noteFa: 'با ser دربارهٔ ویژگی فرد و با estar دربارهٔ حالت امروز او حرف می‌زنیم.' },
      { es: 'La tienda está abierta, aunque el horario de verano es diferente.', fa: 'مغازه باز است، هرچند ساعت کاری تابستان متفاوت است.', noteFa: 'estar abierta وضعیت فعلی مغازه را توصیف می‌کند.' },
      { es: 'Este queso está muy bueno; además, es de una pequeña cooperativa asturiana.', fa: 'این پنیر خیلی خوشمزه است؛ علاوه بر این، محصول یک تعاونی کوچک آستوریایی است.', noteFa: 'estar bueno برای مزهٔ غذا؛ ser de برای منشأ.' },
      { es: 'No estoy segura de que el plan sea seguro.', fa: 'مطمئن نیستم که این طرح امن باشد.', noteFa: 'estar segura یعنی مطمئن‌بودن؛ ser seguro یعنی امن‌بودن به‌عنوان ویژگی.' },
    ],
    quiz: [
      { questionFa: 'کدام گزینه می‌گوید «مارتا باهوش است، اما الان آماده نیست»؟', promptEs: 'Marta ___ lista, pero hoy no ___ lista para el examen.', options: ['está / es', 'es / está', 'es / es', 'está / está'], correctIndex: 1, explanationFa: 'ser lista یعنی باهوش‌بودن؛ estar lista یعنی آماده‌بودن.' },
      { questionFa: 'برای توصیف مغازه‌ای که همین حالا باز است کدام درست است؟', promptEs: 'La tienda ___ abierta hasta las nueve.', options: ['es', 'está', 'sea', 'será'], correctIndex: 1, explanationFa: 'بازبودن مغازه در این جمله یک وضعیت فعلی است: está abierta.' },
    ],
    sections: [
      { title: '۱) قانون ساده کافی نیست', body: 'Ser فقط برای ویژگی‌های همیشگی نیست و estar فقط برای حالت‌های چنددقیقه‌ای نیست. «La reunión es en Madrid» مکان رویداد را با ser می‌گوید؛ «Madrid está en España» مکان جغرافیایی را با estar می‌گوید. معنای ساختار را بررسی کن.' },
      { title: '۲) صفت‌هایی که با فعل معنی عوض می‌کنند', body: 'ser listo = باهوش؛ estar listo = آماده. ser aburrido = خسته‌کننده؛ estar aburrido = بی‌حوصله. ser bueno = خوب یا خوش‌رفتار؛ estar bueno = خوشمزه یا، دربارهٔ شخص، جذاب و در برخی بافت‌ها سالم. ser malo = بد یا نامطلوب؛ estar malo = مریض یا خراب‌شده. ser verde = سبز؛ estar verde = نارس یا ناپخته، و به‌صورت استعاری بی‌تجربه.' },
      { title: '۳) یقین، امنیت و وضعیت باز/بسته', body: 'estar seguro de algo = از چیزی مطمئن‌بودن؛ ser seguro = امن یا قابل‌اعتماد بودن. ser abierto = فردی پذیرا و صریح؛ estar abierto = در یا مغازه باز است. ser cerrado می‌تواند ذهنیت بسته را توصیف کند؛ estar cerrado وضعیت بسته‌بودن را نشان می‌دهد.' },
      { title: '۴) درک بافت در جمله‌های پیچیده', body: 'گاهی صفت با هر دو فعل می‌آید، اما منظور تغییر می‌کند. Es rico یعنی ثروتمند است؛ está rico دربارهٔ غذا یعنی خوشمزه است. Es delicado یعنی حساس یا ظریف است؛ está delicado می‌تواند بگوید حال بیمار خوب نیست. جملهٔ کامل و موقعیت را بخوان.' },
    ],
    commonMistakes: [
      { wrong: 'Mi hermana está muy lista; aprende idiomas rápidamente.', correct: 'Mi hermana es muy lista; aprende idiomas rápidamente.', why: 'وقتی منظور باهوش‌بودن است از ser lista استفاده می‌کنیم؛ estar lista یعنی آماده‌بودن.' },
      { wrong: 'La película está aburrida.', correct: 'La película es aburrida.', why: 'برای گفتن اینکه خود فیلم خسته‌کننده است، ویژگی آن را با ser بیان می‌کنیم.' },
      { wrong: 'Estoy segura de que la puerta es abierta.', correct: 'Estoy segura de que la puerta está abierta.', why: 'بازبودن در یک وضعیت است؛ estar abierta.' },
    ],
    practice: [
      { question: 'با ser و estar دو جمله بساز که در یکی «باهوش» و در دیگری «آماده» معنی بدهد.', answer: 'Mi hermano es listo, pero todavía no está listo para salir.', translation: 'برادرم باهوش است، اما هنوز برای بیرون‌رفتن آماده نیست.', explanation: 'ser listo ویژگی ذهنی و estar listo آمادگی فعلی را می‌رساند.' },
      { question: 'ترجمه کن: «این سوپ خوشمزه است، اما من مطمئن نیستم که تازه باشد.»', answer: 'La sopa está muy buena, pero no estoy seguro/a de que esté fresca.', translation: 'سوپ خیلی خوشمزه است، اما مطمئن نیستم تازه باشد.', explanation: 'برای مزه از estar bueno و برای اطمینان از estar seguro/a استفاده می‌شود؛ بعد از تردید، subjuntivo در esté می‌آید.' },
    ],
  },
  {
    id: 'gr-b2-condicional-compuesto',
    level: 'B2',
    titleFa: 'وجه شرطی کامل: نتیجهٔ فرضی در گذشته و حدس مؤدبانه',
    titleEs: 'Condicional Compuesto',
    summaryFa: 'برای گفتن «انجام می‌دادم/شده بود» در نتیجهٔ شرطیِ خلاف واقع، و حدس دربارهٔ گذشته.',
    explanationFa: 'Condicional compuesto با haber در وجه شرطی و participio ساخته می‌شود. در B2 باید آن را هم در نتیجهٔ شرطیِ غیرواقعیِ گذشته، هم برای حدس یا گزارش محتاطانه دربارهٔ اتفاقی در گذشته بشناسی.',
    rules: [
      { label: 'ساختار', formulaEs: 'habría / habrías / habría / habríamos / habríais / habrían + participio', meaningFa: 'haber در Condicional simple + اسم مفعول' },
      { label: 'نتیجهٔ شرط خلاف واقع', formulaEs: 'Si lo hubiera sabido, habría venido.', meaningFa: 'اگر می‌دانستم، می‌آمدم.' },
      { label: 'حدس دربارهٔ گذشته', formulaEs: 'Habría salido sobre las ocho.', meaningFa: 'احتمالاً حدود ساعت هشت بیرون رفته است.' },
    ],
    examples: [
      { es: 'Si hubiéramos reservado antes, habríamos conseguido una mesa junto a la ventana.', fa: 'اگر زودتر رزرو کرده بودیم، می‌توانستیم میزی کنار پنجره بگیریم.', noteFa: 'نتیجهٔ فرضی در گذشته؛ شرط با Pluscuamperfecto de Subjuntivo ساخته شده است.' },
      { es: 'No contestó al teléfono; habría tenido una reunión.', fa: 'به تلفن جواب نداد؛ احتمالاً جلسه داشته است.', noteFa: 'برای حدس محتاطانه دربارهٔ علت یک اتفاق گذشته.' },
      { es: 'Yo en tu lugar no habría aceptado esa oferta.', fa: 'اگر جای تو بودم، آن پیشنهاد را قبول نمی‌کردم.', noteFa: 'برای ارزیابی یک تصمیم در گذشته.' },
    ],
    quiz: [
      { questionFa: 'نتیجهٔ شرط غیرواقعی در گذشته را کامل کن.', promptEs: 'Si me hubieras avisado, yo ___ antes.', options: ['saldría', 'habría salido', 'salía', 'salga'], correctIndex: 1, explanationFa: 'برای نتیجهٔ خلاف واقع در گذشته از Condicional compuesto استفاده می‌کنیم.' },
      { questionFa: 'در نقل غیرمستقیمِ یک آیندهٔ کامل از دید گذشته، کدام شکل درست است؟', promptEs: 'Dijo que a las ocho ya ___ a casa.', options: ['habrá vuelto', 'habría vuelto', 'volvía', 'vuelva'], correctIndex: 1, explanationFa: 'در نقل غیرمستقیم، Futuro perfecto می‌تواند به Condicional compuesto تبدیل شود: habrá vuelto → habría vuelto.' },
    ],
    sections: [
      { title: '۱) فرمول را مرحله‌به‌مرحله بساز', body: 'haber را در Condicional simple صرف کن: habría، habrías، habría، habríamos، habríais، habrían. سپس participio ثابت می‌آید: habría hecho، habríamos visto، habrían escrito. پس از haber، participio با جنس و شمار هماهنگ نمی‌شود.', pattern: 'habría(n) + participio' },
      { title: '۲) نقش آن در شرطی نوع سوم', body: 'در شرطی خلاف واقعِ گذشته، بند si معمولاً Pluscuamperfecto de Subjuntivo می‌گیرد و نتیجه با Condicional compuesto می‌آید: Si hubiera tenido tiempo, habría viajado. در بند si از habría استفاده نکن.' },
      { title: '۳) تفاوت با Condicional simple', body: 'Estudiaría más یعنی در شرایطی درس می‌خواندم (معمولاً فرض دربارهٔ حال یا آینده). Habría estudiado más یعنی در گذشته بیشتر درس می‌خواندم/خوانده بودم، اما چنین نشد. زمان مرجع را مشخص کن.' },
      { title: '۴) حدس دربارهٔ گذشته', body: 'در بافت‌هایی مانند No vi a Ana; habría salido، گوینده با احتیاط دربارهٔ اتفاق گذشته حدس می‌زند. Futuro perfecto هم برای حدس گذشته رایج است: Habrá perdido el autobús. این دو یکی نیستند و بافت جمله تعیین‌کننده است.' },
    ],
    commonMistakes: [
      { wrong: 'Si habría tenido tiempo, habría viajado.', correct: 'Si hubiera tenido tiempo, habría viajado.', why: 'بعد از si در شرطی نوع سوم، Pluscuamperfecto de Subjuntivo می‌آید؛ Condicional compuesto در بند نتیجه است.' },
      { wrong: 'Habría hacido los deberes.', correct: 'Habría hecho los deberes.', why: 'اسم مفعول فعل hacer بی‌قاعده است: hecho.' },
    ],
    practice: [
      { question: 'بگو اگر زودتر حرکت کرده بودیم، به موقع می‌رسیدیم.', answer: 'Si hubiéramos salido antes, habríamos llegado a tiempo.', translation: 'اگر زودتر راه افتاده بودیم، به‌موقع می‌رسیدیم.', explanation: 'شرط گذشته با hubiéramos salido و نتیجه با habríamos llegado ساخته می‌شود.' },
      { question: 'با احتمال دربارهٔ این جمله حدس بزن: او پیام را ندید.', answer: 'No vio el mensaje; habría estado ocupado.', translation: 'پیام را ندید؛ احتمالاً مشغول بوده است.', explanation: 'Condicional compuesto می‌تواند توضیحی غیرقطعی دربارهٔ گذشته ارائه کند.' },
    ],
  },
  {
    id: 'gr-b2-subordinadas-lugar-modo',
    level: 'B2',
    titleFa: 'جمله‌واره‌های قیدی مکان و شیوه',
    titleEs: 'Oraciones subordinadas de lugar y modo',
    summaryFa: 'بیان مکان و چگونگی انجام عمل با donde، adonde، como، según و ساختارهای هم‌معنا.',
    explanationFa: 'جمله‌واره‌های قیدی مکان پاسخ «کجا؟» و جمله‌واره‌های شیوه پاسخ «چطور؟» را می‌دهند. انتخاب indicativo یا subjuntivo به واقعی یا نامشخص بودن مکان و معنای جمله بستگی دارد؛ در بندهای شیوه نیز باید تفاوت گزارش واقعیت با دستور، الگو یا شیوهٔ موردنظر را تشخیص بدهی.',
    rules: [
      { label: 'مکان واقعی و مشخص', formulaEs: 'Voy donde me dijiste.', meaningFa: 'مکانی مشخص یا شناخته‌شده؛ معمولاً indicativo.' },
      { label: 'مکان نامشخص یا مورد جست‌وجو', formulaEs: 'Iré donde me recomiendes.', meaningFa: 'مکان هنوز مشخص نیست؛ subjuntivo می‌تواند مناسب باشد.' },
      { label: 'شیوه و روش', formulaEs: 'Hazlo como te he explicado.', meaningFa: 'روش انجام کار با como و indicativo بیان می‌شود.' },
      { label: 'روش موردنظر یا الگوی فرضی', formulaEs: 'Hazlo como quieras.', meaningFa: 'وقتی شیوه آزاد، نامشخص یا انتخابی است، subjuntivo می‌آید.' },
      { label: 'رابط‌های رسمی‌تر', formulaEs: 'según · tal y como · de la manera en que', meaningFa: 'برای توضیح روش، معیار یا الگوی انجام کار.' }
    ],
    examples: [
      { es: 'Dejé las llaves donde siempre las guardo.', fa: 'کلیدها را جایی گذاشتم که همیشه آنجا نگه می‌دارم.', noteFa: 'مکان مشخص و واقعی است؛ indicativo.' },
      { es: 'Puedes sentarte donde quieras.', fa: 'می‌توانی هرجا که می‌خواهی بنشینی.', noteFa: 'مکان انتخابی و نامشخص است؛ subjuntivo.' },
      { es: 'Prepara el documento tal y como aparece en las instrucciones.', fa: 'سند را دقیقاً همان‌طور که در دستورالعمل آمده آماده کن.', noteFa: 'روش مشخص و واقعی با indicativo.' },
      { es: 'Organiza la presentación como te parezca mejor.', fa: 'ارائه را هر طور که به نظرت بهتر است سازمان بده.', noteFa: 'روش انتخابی و ارزیابی‌محور با subjuntivo.' }
    ],
    quiz: [
      { questionFa: 'مکان نامشخص و انتخابی است؛ شکل درست را انتخاب کن.', promptEs: 'Buscaré un lugar ___ podamos hablar tranquilamente.', options: ['donde', 'dónde', 'adonde', 'que'], correctIndex: 0, explanationFa: 'مکان هنوز مشخص نیست و مورد جست‌وجو است؛ پس از رابط مکانی بدون تکیه donde، فعل subjuntivo (podamos) می‌آید.' },
      { questionFa: 'روش موردنظر و نامشخص است؛ فعل را کامل کن.', promptEs: 'No importa cómo lo ___.', options: ['haces', 'hagas', 'hiciste', 'harás'], correctIndex: 1, explanationFa: 'در ساختار no importa cómo، وجه التزامی برای بیان روشِ نامشخص یا آزاد به کار می‌رود.' }
    ],
    sections: [
      { title: '۱) جمله‌وارهٔ مکان', body: 'donde مکان را معرفی می‌کند و adonde معمولاً جهت یا مقصد را برجسته می‌کند. اگر مکان مشخص و واقعی باشد، indicativo رایج است: Vivo donde nací. اگر مکان هنوز انتخاب نشده یا مورد جست‌وجو باشد، subjuntivo می‌آید: Buscaré un sitio donde podamos hablar.' },
      { title: '۲) جمله‌وارهٔ شیوه', body: 'como، según، tal y como و de la manera en que روش یا معیار انجام عمل را بیان می‌کنند. برای واقعیت یا روش مشخص: Hazlo como te expliqué. برای شیوهٔ موردنظر یا آزاد: Hazlo como quieras.' },
      { title: '۳) تکیهٔ پرسشی را با رابط اشتباه نگیر', body: 'در سؤال مستقیم یا غیرمستقیم، dónde و cómo تکیه دارند: No sé dónde vive. اما وقتی رابط جملهٔ قیدی‌اند، بدون تکیه نوشته می‌شوند: Voy donde vive.' },
      { title: '۴) انتخاب وجه را از معنا بگیر', body: 'وجود donde یا como به‌تنهایی subjuntivo را تحمیل نمی‌کند. واقعی‌بودن مرجع، میزان مشخص‌بودن مکان و قصد گوینده تعیین‌کننده است.' }
    ],
    commonMistakes: [
      { wrong: 'No sé donde vive.', correct: 'No sé dónde vive.', why: 'در سؤال غیرمستقیم، dónde پرسشی و دارای تکیه است.' },
      { wrong: 'Buscaré un sitio donde podemos hablar. (وقتی مکان هنوز نامشخص است)', correct: 'Buscaré un sitio donde podamos hablar.', why: 'مکان هنوز پیدا نشده و مرجع مورد جست‌وجو است؛ subjuntivo مناسب است.' }
    ],
    practice: [
      { question: 'بگو «هرجا که بخواهی می‌توانیم بنشینیم».', answer: 'Podemos sentarnos donde quieras.', translation: 'هرجا که بخواهی می‌توانیم بنشینیم.', explanation: 'مکان انتخابی است و subjuntivo به کار می‌رود.' },
      { question: 'بگو «این کار را همان‌طور که به تو نشان دادم انجام بده».', answer: 'Hazlo tal y como te enseñé.', translation: 'این کار را همان‌طور که به تو نشان دادم انجام بده.', explanation: 'روش مشخص و واقعی با indicativo.' }
    ]
  },
  {
    "id": "gr-a2-preterito-indefinido",
    "level": "A2",
    "titleFa": "گذشتهٔ ساده برای رویدادهای تمام‌شده",
    "titleEs": "Pretérito Indefinido",
    "summaryFa": "ساخت و کاربرد گذشتهٔ ساده، فعل‌های باقاعده و بی‌قاعده، و تفاوت آن با گذشتهٔ استمراری.",
    "explanationFa": "از Pretérito Indefinido برای رویدادهایی استفاده می‌کنیم که در گذشته آغاز و تمام شده‌اند و آن‌ها را به‌عنوان رخدادهای کامل‌شده روایت می‌کنیم. قیدهایی مانند ayer، anoche، la semana pasada و en 2022 اغلب با این زمان می‌آیند. در برابر آن، imperfecto معمولاً پس‌زمینه، وضعیت یا عادت گذشته را توصیف می‌کند.",
    "rules": [
      {
        "label": "پایان فعل‌های -ar",
        "formulaEs": "-é · -aste · -ó · -amos · -asteis · -aron",
        "meaningFa": "برای نمونه: hablé، hablaste، habló، hablamos، hablasteis، hablaron."
      },
      {
        "label": "پایان فعل‌های -er و -ir",
        "formulaEs": "-í · -iste · -ió · -imos · -isteis · -ieron",
        "meaningFa": "برای نمونه: comí، comiste، comió؛ viví، viviste، vivió."
      },
      {
        "label": "ریشه‌های بی‌قاعدهٔ پرتکرار",
        "formulaEs": "tener → tuv- · estar → estuv- · hacer → hic-/hiz- · ir/ser → fu-",
        "meaningFa": "این فعل‌ها الگوی ویژه دارند؛ شکل‌های آن‌ها را همراه با مثال یاد بگیر."
      },
      {
        "label": "تغییر املایی در اول‌شخص مفرد",
        "formulaEs": "buscar → busqué · llegar → llegué · empezar → empecé",
        "meaningFa": "برای حفظ تلفظ، در شکل yo تغییرهای املایی رخ می‌دهد."
      },
      {
        "label": "قیدهای زمانی",
        "formulaEs": "ayer · anoche · el lunes pasado · en 2020",
        "meaningFa": "این عبارت‌ها بازه‌ای تمام‌شده در گذشته را مشخص می‌کنند."
      }
    ],
    "examples": [
      {
        "es": "Ayer hablé con mi profesora después de clase.",
        "fa": "دیروز بعد از کلاس با معلمم صحبت کردم.",
        "noteFa": "رویداد مشخص و تمام‌شده با ayer."
      },
      {
        "es": "El tren salió a las ocho y llegó a tiempo.",
        "fa": "قطار ساعت هشت حرکت کرد و به‌موقع رسید.",
        "noteFa": "دو رویداد کامل‌شده در توالی زمانی."
      },
      {
        "es": "La semana pasada fuimos a Toledo.",
        "fa": "هفتهٔ گذشته به تولدو رفتیم.",
        "noteFa": "ir در گذشتهٔ ساده شکل بی‌قاعدهٔ fuimos دارد."
      },
      {
        "es": "Cuando era pequeña, vivía cerca del mar, pero en 2018 me mudé a Madrid.",
        "fa": "وقتی کوچک بودم نزدیک دریا زندگی می‌کردم، اما در سال ۲۰۱۸ به مادرید نقل مکان کردم.",
        "noteFa": "vivía پس‌زمینهٔ گذشته را می‌سازد و me mudé رویداد کامل‌شده را بیان می‌کند."
      }
    ],
    "quiz": [
      {
        "questionFa": "فعل hablar را برای yo در گذشتهٔ ساده صرف کن.",
        "promptEs": "Ayer yo ___ con Ana.",
        "options": [
          "hablaba",
          "hablé",
          "he hablado",
          "hablaré"
        ],
        "correctIndex": 1,
        "explanationFa": "با ayer یک زمان گذشتهٔ تمام‌شده داریم؛ شکل yo از hablar برابر hablé است."
      },
      {
        "questionFa": "شکل درست فعل tener را انتخاب کن.",
        "promptEs": "El año pasado Marta ___ mucho trabajo.",
        "options": [
          "tenía",
          "tuvo",
          "tiene",
          "ha tenido"
        ],
        "correctIndex": 1,
        "explanationFa": "گذشتهٔ سادهٔ tener برای سوم‌شخص مفرد tuvo است."
      },
      {
        "questionFa": "شکل اول‌شخص مفرد فعل buscar را انتخاب کن.",
        "promptEs": "Ayer ___ mis llaves durante una hora.",
        "options": [
          "buscé",
          "busqué",
          "buscó",
          "buscaba"
        ],
        "correctIndex": 1,
        "explanationFa": "برای حفظ صدای /ک/ پیش از e، در شکل yo حرف c به qu تبدیل می‌شود: busqué."
      },
      {
        "questionFa": "کدام جمله رویداد کامل‌شده را بیان می‌کند؟",
        "promptEs": "Anoche ___ una película.",
        "options": [
          "veía",
          "vi",
          "veo",
          "veré"
        ],
        "correctIndex": 1,
        "explanationFa": "anoche بازهٔ زمانی بسته است؛ برای دیدن فیلم به‌عنوان رویداد تمام‌شده vi می‌آید."
      }
    ],
    "sections": [
      {
        "title": "۱) چه وقت از Indefinido استفاده می‌کنیم؟",
        "body": "وقتی می‌خواهیم بگوییم چه اتفاقی افتاد، چه زمانی انجام شد و تمام شد، از این زمان استفاده می‌کنیم: Ayer compré un libro. El tren llegó a las diez. El año pasado viajamos a Sevilla."
      },
      {
        "title": "۲) الگوی باقاعده را از حفظ کن",
        "body": "برای -ar از é, aste, ó, amos, asteis, aron استفاده کن. برای -er و -ir پایان‌ها í, iste, ió, imos, isteis, ieron هستند. دقت کن که nosotros در فعل‌های -ar و -ir گاهی از نظر نوشتاری با حال یکسان است؛ قید زمانی و بافت جمله معنا را روشن می‌کند."
      },
      {
        "title": "۳) بی‌قاعده‌ها را گروه‌بندی کن",
        "body": "ser و ir هر دو شکل‌های fui, fuiste, fue, fuimos, fuisteis, fueron دارند. tener به tuv-، estar به estuv-، poder به pud-، poner به pus-، venir به vin- و querer به quis- تبدیل می‌شود. در hacer شکل سوم‌شخص مفرد hizo است."
      },
      {
        "title": "۴) Indefinido یا Imperfecto؟",
        "body": "Indefinido رویداد را به‌عنوان اتفاقی کامل‌شده جلو می‌برد: Ayer llovió. Imperfecto وضعیت یا پس‌زمینه را توصیف می‌کند: Antes llovía mucho. در روایت می‌توان هر دو را کنار هم داشت: Caminaba por el parque cuando empezó a llover."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "Ayer he ido al médico.",
        "correct": "Ayer fui al médico.",
        "why": "در کاربرد معیار اسپانیای اسپانیا، ayer یک بازهٔ زمانی تمام‌شده است و معمولاً با Indefinido می‌آید."
      },
      {
        "wrong": "Ayer yo hablaba con Ana y terminé la conversación.",
        "correct": "Ayer hablé con Ana y terminé la conversación.",
        "why": "اگر منظور یک مکالمهٔ مشخص و تمام‌شده باشد، Indefinido طبیعی است؛ hablaba بیشتر حالت یا روند را نشان می‌دهد."
      },
      {
        "wrong": "Ayer busqué mis llaves y las buscé otra vez.",
        "correct": "Ayer busqué mis llaves y las busqué otra vez.",
        "why": "در اول‌شخص مفرد فعل‌های -car، تغییر c به qu لازم است."
      }
    ],
    "practice": [
      {
        "question": "بگو «دیروز یک کتاب خریدم و آن را در خانه خواندم».",
        "answer": "Ayer compré un libro y lo leí en casa.",
        "translation": "دیروز یک کتاب خریدم و آن را در خانه خواندم.",
        "explanation": "دو عمل کامل‌شده در بازهٔ بستهٔ ayer با Indefinido می‌آیند."
      },
      {
        "question": "با ser یا ir یک جمله دربارهٔ آخر هفتهٔ گذشته بساز.",
        "answer": "El fin de semana pasado fui al museo.",
        "translation": "آخر هفتهٔ گذشته به موزه رفتم.",
        "explanation": "گذشتهٔ سادهٔ ir و ser هر دو از ریشهٔ fu- ساخته می‌شوند."
      }
    ]
  },
  {
    "id": "gr-a2-preterito-perfecto-indicativo",
    "level": "A2",
    "titleFa": "گذشتهٔ نقلی اخباری و ارتباط آن با زمان حال",
    "titleEs": "Pretérito Perfecto de Indicativo",
    "summaryFa": "ساخت he/has/ha + participio و تشخیص تفاوت آن با گذشتهٔ ساده در اسپانیای اسپانیا.",
    "explanationFa": "Pretérito Perfecto از فعل haber در زمان حال و اسم مفعول ساخته می‌شود. در اسپانیای اسپانیا این زمان برای تجربه‌های تا اکنون و رویدادهای واقع‌شده در بازه‌هایی که هنوز باز هستند، مانند hoy و esta semana، بسیار رایج است. برای بازه‌های بسته‌ای مانند ayer یا el año pasado معمولاً Indefinido به کار می‌رود. در دیگر گونه‌های اسپانیایی، به‌ویژه در بخش‌هایی از آمریکای لاتین، توزیع این دو زمان می‌تواند متفاوت باشد.",
    "rules": [
      {
        "label": "صرف haber در زمان حال",
        "formulaEs": "he · has · ha · hemos · habéis · han",
        "meaningFa": "فعل کمکی haber بر اساس فاعل صرف می‌شود."
      },
      {
        "label": "اسم مفعول باقاعده",
        "formulaEs": "-ar → -ado · -er/-ir → -ido",
        "meaningFa": "hablar → hablado؛ comer → comido؛ vivir → vivido."
      },
      {
        "label": "اسم مفعول‌های بی‌قاعده",
        "formulaEs": "hacer → hecho · ver → visto · escribir → escrito · volver → vuelto · abrir → abierto",
        "meaningFa": "برخی فعل‌های پرکاربرد اسم مفعول ویژه دارند."
      },
      {
        "label": "بازهٔ زمانی هنوز باز",
        "formulaEs": "hoy · esta semana · este mes · este año",
        "meaningFa": "در اسپانیای اسپانیا معمولاً برای بازه‌های هنوز تمام‌نشده از Pretérito Perfecto استفاده می‌شود."
      },
      {
        "label": "جایگاه ضمیر بازتابی",
        "formulaEs": "Me he levantado. · Nos hemos vestido.",
        "meaningFa": "ضمیر پیش از haber می‌آید؛ اسم مفعول با فاعل تطبیق داده نمی‌شود."
      }
    ],
    "examples": [
      {
        "es": "Hoy he estudiado dos horas.",
        "fa": "امروز دو ساعت درس خوانده‌ام.",
        "noteFa": "امروز هنوز بازهٔ زمانی جاری است."
      },
      {
        "es": "Esta semana hemos visto dos películas.",
        "fa": "این هفته دو فیلم دیده‌ایم.",
        "noteFa": "تجربه در بازهٔ esta semana که هنوز تمام نشده است."
      },
      {
        "es": "¿Has estado alguna vez en Granada?",
        "fa": "تا به حال در گرانادا بوده‌ای؟",
        "noteFa": "پرسش دربارهٔ تجربه تا زمان حال."
      },
      {
        "es": "Todavía no he terminado el informe.",
        "fa": "هنوز گزارش را تمام نکرده‌ام.",
        "noteFa": "todavía no برای کاری که تا این لحظه انجام نشده است."
      }
    ],
    "quiz": [
      {
        "questionFa": "haber را برای yo انتخاب کن.",
        "promptEs": "Hoy ___ preparado la cena.",
        "options": [
          "he",
          "ha",
          "había",
          "hube"
        ],
        "correctIndex": 0,
        "explanationFa": "برای yo در زمان حالِ haber از he استفاده می‌کنیم: he preparado."
      },
      {
        "questionFa": "اسم مفعول درست فعل hacer کدام است؟",
        "promptEs": "Esta mañana he ___ los ejercicios.",
        "options": [
          "hacido",
          "hecho",
          "hació",
          "hacer"
        ],
        "correctIndex": 1,
        "explanationFa": "اسم مفعول hacer بی‌قاعده است: hecho."
      },
      {
        "questionFa": "در اسپانیای اسپانیا کدام زمان با بازهٔ بستهٔ ayer طبیعی‌تر است؟",
        "promptEs": "Ayer ___ al centro.",
        "options": [
          "he ido",
          "fui",
          "iba",
          "iré"
        ],
        "correctIndex": 1,
        "explanationFa": "ayer بازهٔ تمام‌شده است؛ معمولاً Indefinido می‌آید."
      },
      {
        "questionFa": "کدام گزینه دربارهٔ تجربه تا اکنون درست است؟",
        "promptEs": "Nunca ___ comida japonesa.",
        "options": [
          "probé",
          "he probado",
          "probaba",
          "probaré"
        ],
        "correctIndex": 1,
        "explanationFa": "برای تجربهٔ زندگی تا زمان حال، nunca he probado طبیعی است."
      }
    ],
    "sections": [
      {
        "title": "۱) فرمول را مرحله‌به‌مرحله بساز",
        "body": "ابتدا haber را در زمان حال صرف کن و سپس participio ثابت فعل اصلی را بیاور: he hablado، has comido، ha vivido، hemos salido. اسم مفعول در این زمان با جنس و شمار فاعل تغییر نمی‌کند: María ha llegado؛ María y Ana han llegado."
      },
      {
        "title": "۲) تفاوت بازهٔ باز و بسته",
        "body": "در اسپانیای اسپانیا: Hoy he hablado con Ana، اما Ayer hablé con Ana. همچنین esta semana he trabajado و la semana pasada trabajé. این راهنما الگوی رایج است، نه قانون یکسان در تمام کشورهای اسپانیایی‌زبان."
      },
      {
        "title": "۳) تجربه و نتیجهٔ مرتبط با اکنون",
        "body": "برای تجربه تا این لحظه می‌گوییم ¿Has visitado Valencia alguna vez? و برای کاری که اثرش اکنون مهم است: He perdido las llaves (الان کلیدها را ندارم). با ya، todavía no، nunca و alguna vez بسیار رایج است."
      },
      {
        "title": "۴) اسم مفعول‌های بی‌قاعده و ضمیرها",
        "body": "شکل‌های hecho، dicho، visto، escrito، puesto، vuelto، abierto، muerto و roto را جداگانه یاد بگیر. در فعل بازتابی ضمیر پیش از haber قرار می‌گیرد: Me he despertado. با haber اسم مفعول ثابت می‌ماند."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "Ayer he visto a Marta.",
        "correct": "Ayer vi a Marta.",
        "why": "در اسپانیای اسپانیا برای ayer که بازه‌ای بسته است معمولاً Indefinido به کار می‌رود."
      },
      {
        "wrong": "He hacido los deberes.",
        "correct": "He hecho los deberes.",
        "why": "اسم مفعول hacer، یعنی hecho، بی‌قاعده است."
      },
      {
        "wrong": "Me he levantada temprano.",
        "correct": "Me he levantado temprano.",
        "why": "اسم مفعول در زمان مرکب با haber از نظر جنس و شمار تغییر نمی‌کند."
      }
    ],
    "practice": [
      {
        "question": "بگو «امروز تا حالا سه ایمیل نوشته‌ام».",
        "answer": "Hoy he escrito tres correos.",
        "translation": "امروز تا حالا سه ایمیل نوشته‌ام.",
        "explanation": "hoy بازهٔ هنوز باز است و escribir اسم مفعول بی‌قاعدهٔ escrito دارد."
      },
      {
        "question": "تفاوت این دو زمان را با یک جفت جمله نشان بده: امروز / دیروز.",
        "answer": "Hoy he ido al mercado. / Ayer fui al mercado.",
        "translation": "امروز به بازار رفته‌ام. / دیروز به بازار رفتم.",
        "explanation": "زمان اول بازهٔ جاری و زمان دوم بازهٔ بسته را بیان می‌کند."
      }
    ]
  },
  {
    "id": "gr-b1-presente-subjuntivo",
    "level": "B1",
    "titleFa": "حال التزامی: ساخت، بی‌قاعدگی و کاربرد",
    "titleEs": "Presente de Subjuntivo",
    "summaryFa": "ساخت شش شخص، ریشهٔ yo، فعل‌های بی‌قاعده و کاربرد subjuntivo در خواسته، احساس، تردید و بندهای زمانی.",
    "explanationFa": "Subjuntivo یک وجه دستوری است، نه صرفاً یک زمان. Presente de Subjuntivo در بند وابسته برای بیان خواسته، احساس، ارزیابی، تردید، نفی باور و برخی رویدادهای آینده به کار می‌رود. برای انتخاب آن، معنای جمله و رابطهٔ بند اصلی و وابسته را بررسی کن؛ صرفاً دیدن que به‌تنهایی کافی نیست.",
    "rules": [
      {
        "label": "ساخت از yo در حال اخباری",
        "formulaEs": "hablo → hable · como → coma · vivo → viva",
        "meaningFa": "پایان -o را بردار و پایان‌های وجه مخالف را اضافه کن."
      },
      {
        "label": "پایان فعل‌های -ar",
        "formulaEs": "-e · -es · -e · -emos · -éis · -en",
        "meaningFa": "برای نمونه: hable، hables، hable، hablemos، habléis، hablen."
      },
      {
        "label": "پایان فعل‌های -er و -ir",
        "formulaEs": "-a · -as · -a · -amos · -áis · -an",
        "meaningFa": "برای نمونه: coma و viva."
      },
      {
        "label": "بی‌قاعده‌های اصلی",
        "formulaEs": "ser → sea · estar → esté · ir → vaya · haber → haya · saber → sepa · dar → dé",
        "meaningFa": "این فعل‌ها صورت‌های ویژه دارند و باید تمرین شوند."
      },
      {
        "label": "تغییرات املایی",
        "formulaEs": "buscar → busque · llegar → llegue · empezar → empiece",
        "meaningFa": "تغییر املایی برای حفظ صدای فعل انجام می‌شود."
      }
    ],
    "examples": [
      {
        "es": "Quiero que vengas a la exposición.",
        "fa": "می‌خواهم به نمایشگاه بیایی.",
        "noteFa": "خواستن با دو فاعل متفاوت، بند وابسته را به subjuntivo می‌برد."
      },
      {
        "es": "Me alegra que estés aquí.",
        "fa": "خوشحالم که اینجا هستی.",
        "noteFa": "احساس و واکنش عاطفی + que + subjuntivo."
      },
      {
        "es": "No creo que Marta tenga razón.",
        "fa": "فکر نمی‌کنم مارتا حق داشته باشد.",
        "noteFa": "نفی باور با no creo que معمولاً subjuntivo می‌گیرد."
      },
      {
        "es": "Te llamaré cuando llegue a casa.",
        "fa": "وقتی به خانه برسم با تو تماس می‌گیرم.",
        "noteFa": "در بند زمانی دربارهٔ رویداد آینده، subjuntivo می‌آید."
      }
    ],
    "quiz": [
      {
        "questionFa": "فعل decir را در حال التزامی برای tú صرف کن.",
        "promptEs": "Quiero que tú ___ la verdad.",
        "options": [
          "dices",
          "digas",
          "dijiste",
          "dirás"
        ],
        "correctIndex": 1,
        "explanationFa": "خواستن با دو فاعل متفاوت + que + presente de subjuntivo: digas."
      },
      {
        "questionFa": "شکل فعل ir برای nosotros کدام است؟",
        "promptEs": "Espero que nosotros ___ juntos.",
        "options": [
          "vamos",
          "vayamos",
          "iremos",
          "fuimos"
        ],
        "correctIndex": 1,
        "explanationFa": "ir در presente de subjuntivo برای nosotros برابر vayamos است."
      },
      {
        "questionFa": "برای رویداد آینده در بند زمانی، شکل درست را انتخاب کن.",
        "promptEs": "Cuando ___, empezaremos.",
        "options": [
          "llegas",
          "llegues",
          "llegarás",
          "llegaste"
        ],
        "correctIndex": 1,
        "explanationFa": "وقتی llegada هنوز در آینده رخ نداده، پس از cuando از subjuntivo استفاده می‌شود."
      },
      {
        "questionFa": "کدام جمله برای بیان یک واقعیت قطعی مناسب‌تر است؟",
        "promptEs": "Sé que Marta ___ en Madrid.",
        "options": [
          "vive",
          "viva",
          "viviera",
          "viviese"
        ],
        "correctIndex": 0,
        "explanationFa": "sé que واقعیت را تأیید می‌کند؛ بنابراین indicativo vive می‌آید."
      }
    ],
    "sections": [
      {
        "title": "۱) ساخت را از شکل yo پیدا کن",
        "body": "در بیشتر فعل‌ها شکل yo در حال اخباری را بگیر، o پایانی را بردار و پایان‌های مخالف را اضافه کن: tengo → tenga، conozco → conozca، hago → haga. این روش بسیاری از بی‌قاعدگی‌ها را هم منتقل می‌کند."
      },
      {
        "title": "۲) پایان‌های شش شخص",
        "body": "برای -ar از e, es, e, emos, éis, en استفاده می‌شود. برای -er و -ir از a, as, a, amos, áis, an استفاده می‌شود. مثال: hable، comas، vivamos، escribáis."
      },
      {
        "title": "۳) چه وقت به subjuntivo نیاز داریم؟",
        "body": "پس از خواسته و توصیه (quiero que vengas)، احساس (me alegra que estés)، ارزیابی (es importante que practiques)، تردید یا نفی باور (no creo que sea) اغلب subjuntivo می‌آید. در جملهٔ تأییدی sé que viene، indicativo را حفظ می‌کنیم."
      },
      {
        "title": "۴) آینده در بند وابسته",
        "body": "پس از cuando، en cuanto، hasta que و antes de que وقتی به عملی انجام‌نشده در آینده اشاره می‌کنیم، subjuntivo می‌آید: Te avisaré cuando termine. برای عادت یا واقعیت تکراری، indicativo ممکن است: Siempre te aviso cuando termino."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "Quiero que vienes mañana.",
        "correct": "Quiero que vengas mañana.",
        "why": "خواستن با دو فاعل متفاوت، بند وابسته را با presente de subjuntivo می‌آورد."
      },
      {
        "wrong": "No creo que tiene razón.",
        "correct": "No creo que tenga razón.",
        "why": "با no creo que گوینده باور را تأیید نمی‌کند؛ subjuntivo مناسب است."
      },
      {
        "wrong": "Te llamaré cuando llegarás.",
        "correct": "Te llamaré cuando llegues.",
        "why": "در بند زمانی با رویداد آینده، به‌جای آیندهٔ اخباری از presente de subjuntivo استفاده می‌شود."
      }
    ],
    "practice": [
      {
        "question": "بگو «امیدوارم بتوانیم فردا بیاییم».",
        "answer": "Espero que podamos venir mañana.",
        "translation": "امیدوارم بتوانیم فردا بیاییم.",
        "explanation": "poder برای nosotros در subjuntivo برابر podamos است."
      },
      {
        "question": "بگو «شک دارم که آن‌ها حقیقت را بدانند».",
        "answer": "Dudo que sepan la verdad.",
        "translation": "شک دارم که آن‌ها حقیقت را بدانند.",
        "explanation": "dudar que معمولاً presente de subjuntivo می‌گیرد و saber به sepan تبدیل می‌شود."
      }
    ]
  },
  {
    "id": "gr-b1-condicional-simple",
    "level": "B1",
    "titleFa": "شرطی ساده: احتمال، فرض و درخواست مؤدبانه",
    "titleEs": "Condicional Simple",
    "summaryFa": "ساخت شرطی از مصدر کامل، ریشه‌های بی‌قاعده، و کاربرد در فرض‌های حال و درخواست‌های مؤدبانه.",
    "explanationFa": "Condicional Simple با افزودن پایان‌ها به مصدر کامل ساخته می‌شود. برای بیان موقعیت فرضی، خواسته یا ترجیح، درخواست مؤدبانه و گاهی احتمال یا حدس دربارهٔ گذشته به کار می‌رود. در شرطی فرضیِ حال، پس از si معمولاً imperfecto de subjuntivo و در نتیجه condicional simple می‌آید.",
    "rules": [
      {
        "label": "پایان‌های شرطی",
        "formulaEs": "-ía · -ías · -ía · -íamos · -íais · -ían",
        "meaningFa": "این پایان‌ها به مصدر کامل اضافه می‌شوند و برای هر سه گروه یکسان‌اند."
      },
      {
        "label": "نمونهٔ باقاعده",
        "formulaEs": "hablar → hablaría · comer → comería · vivir → viviría",
        "meaningFa": "مصدر حذف نمی‌شود؛ پایان شرطی به انتهای آن افزوده می‌شود."
      },
      {
        "label": "ریشه‌های بی‌قاعده",
        "formulaEs": "tener → tendr- · hacer → har- · poder → podr- · salir → saldr- · venir → vendr-",
        "meaningFa": "ریشه‌های بی‌قاعده همان ریشه‌هایی هستند که در futuro simple نیز استفاده می‌شوند."
      },
      {
        "label": "شرط فرضی",
        "formulaEs": "si + imperfecto de subjuntivo → condicional simple",
        "meaningFa": "Si tuviera tiempo, viajaría más."
      },
      {
        "label": "درخواست مؤدبانه",
        "formulaEs": "¿Podrías ayudarme? · Me gustaría un café.",
        "meaningFa": "شرطی لحن درخواست یا خواسته را نرم‌تر و مؤدبانه‌تر می‌کند."
      }
    ],
    "examples": [
      {
        "es": "Si viviera en España, hablaría español todos los días.",
        "fa": "اگر در اسپانیا زندگی می‌کردم، هر روز اسپانیایی صحبت می‌کردم.",
        "noteFa": "شرط فرضی: viviera در بند si و hablaría در نتیجه."
      },
      {
        "es": "¿Podrías explicármelo otra vez, por favor?",
        "fa": "ممکن است لطفاً یک بار دیگر آن را برایم توضیح بدهی؟",
        "noteFa": "درخواست مؤدبانه با podrías."
      },
      {
        "es": "Me gustaría estudiar diseño en Madrid.",
        "fa": "دوست داشتم در مادرید طراحی بخوانم.",
        "noteFa": "بیان خواسته یا ترجیح با me gustaría."
      },
      {
        "es": "Serían las diez cuando terminó la reunión.",
        "fa": "وقتی جلسه تمام شد، احتمالاً ساعت ده بود.",
        "noteFa": "شرطی می‌تواند برای حدس یا تخمین دربارهٔ گذشته به کار رود."
      }
    ],
    "quiz": [
      {
        "questionFa": "فعل hablar را برای yo در شرطی صرف کن.",
        "promptEs": "Yo ___ contigo si tuviera tiempo.",
        "options": [
          "hablaré",
          "hablaba",
          "hablaría",
          "habría hablado"
        ],
        "correctIndex": 2,
        "explanationFa": "مصدر hablar + پایان شرطی برای yo = hablaría."
      },
      {
        "questionFa": "شکل بی‌قاعدهٔ فعل poder کدام است؟",
        "promptEs": "¿___ ayudarme un momento?",
        "options": [
          "Poderías",
          "Podrías",
          "Puedrías",
          "Podías"
        ],
        "correctIndex": 1,
        "explanationFa": "ریشهٔ شرطی poder برابر podr- است؛ بنابراین podrías."
      },
      {
        "questionFa": "پس از si در شرط فرضی چه وجهی می‌آید؟",
        "promptEs": "Si ___ más dinero, compraría una casa.",
        "options": [
          "tendría",
          "tengo",
          "tuviera",
          "tendré"
        ],
        "correctIndex": 2,
        "explanationFa": "پس از si در شرط فرضیِ حال، imperfecto de subjuntivo می‌آید؛ نتیجه با condicional simple ساخته می‌شود."
      },
      {
        "questionFa": "درخواست مؤدبانه را انتخاب کن.",
        "promptEs": "___ cerrar la ventana, por favor?",
        "options": [
          "Puedes",
          "Podrías",
          "Pudiste",
          "Podrás"
        ],
        "correctIndex": 1,
        "explanationFa": "podrías درخواست را مؤدبانه‌تر از puedes بیان می‌کند."
      }
    ],
    "sections": [
      {
        "title": "۱) مصدر کامل را نگه دار",
        "body": "برخلاف futuro simple که به ریشه و پایان‌های آینده نیاز دارد، در شرطی باقاعده مصدر کامل حفظ می‌شود: hablaría، comerías، viviríamos. پایان‌های شرطی برای -ar، -er و -ir یکسان‌اند."
      },
      {
        "title": "۲) ریشه‌های بی‌قاعده",
        "body": "ریشه‌های مهم را کنار آینده یاد بگیر: decir → dir-، hacer → har-، poder → podr-، poner → pondr-، querer → querr-، saber → sabr-، salir → saldr-، tener → tendr-، venir → vendr-، haber → habr-، caber → cabr- و valer → valdr-."
      },
      {
        "title": "۳) جملهٔ شرطی فرضی",
        "body": "برای تصور وضعیت غیرواقعی یا بعید در حال و آینده: Si tuviera más tiempo, aprendería italiano. پس از si، condicional نگذار؛ شکل شرطی در بند نتیجه می‌آید."
      },
      {
        "title": "۴) درخواست و احتمال",
        "body": "¿Podrías repetirlo? و Me gustaría hablar contigo نمونه‌های مؤدبانه‌اند. همچنین ¿Dónde estaría Ana? می‌تواند حدسی دربارهٔ مکان آنا در گذشته یا زمان مرجع باشد."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "Si tendría tiempo, viajaría.",
        "correct": "Si tuviera tiempo, viajaría.",
        "why": "در شرطی فرضی نوع دوم، پس از si از imperfecto de subjuntivo استفاده می‌شود."
      },
      {
        "wrong": "Yo podería ayudarte.",
        "correct": "Yo podría ayudarte.",
        "why": "poder ریشهٔ بی‌قاعدهٔ podr- دارد."
      },
      {
        "wrong": "Me gustaría que vienes.",
        "correct": "Me gustaría que vinieras.",
        "why": "پس از خواسته در شرطی، بند وابسته معمولاً imperfecto de subjuntivo می‌گیرد."
      }
    ],
    "practice": [
      {
        "question": "به شکل مؤدبانه بپرس «ممکن است آهسته‌تر صحبت کنید؟».",
        "answer": "¿Podría hablar más despacio?",
        "translation": "ممکن است آهسته‌تر صحبت کنید؟",
        "explanation": "podría برای درخواست محترمانه از usted مناسب است."
      },
      {
        "question": "یک جملهٔ شرطی فرضی دربارهٔ سفر بساز.",
        "answer": "Si tuviera vacaciones, viajaría por España.",
        "translation": "اگر تعطیلات داشتم، در اسپانیا سفر می‌کردم.",
        "explanation": "si + imperfecto de subjuntivo و سپس condicional simple."
      }
    ]
  },
  {
    "id": "gr-a2-imperativo-afirmativo",
    "level": "A2",
    "titleFa": "امر مثبت: دستور، درخواست و جایگاه ضمیرها",
    "titleEs": "Imperativo Afirmativo",
    "summaryFa": "ساخت امر برای tú، vosotros، usted، ustedes و nosotros، فعل‌های بی‌قاعده و چسباندن ضمیرها.",
    "explanationFa": "امر مثبت برای دستور، درخواست، راهنمایی و پیشنهاد استفاده می‌شود. در tú بسیاری از فعل‌ها از شکل سوم‌شخص مفرد حال اخباری استفاده می‌کنند؛ اما چند فعل بسیار پرکاربرد بی‌قاعده‌اند. شکل‌های رسمی usted و ustedes، و نیز nosotros از presente de subjuntivo می‌آیند. در اسپانیای اسپانیا vosotros برای خطاب دوستانهٔ جمع رایج است.",
    "rules": [
      {
        "label": "امر tú در فعل‌های باقاعده",
        "formulaEs": "hablar → habla · comer → come · vivir → vive",
        "meaningFa": "برای بیشتر فعل‌های باقاعده، شکل سوم‌شخص مفرد حال اخباری استفاده می‌شود."
      },
      {
        "label": "هشت بی‌قاعدهٔ مهم tú",
        "formulaEs": "di · haz · ve · pon · sal · sé · ten · ven",
        "meaningFa": "به ترتیب از decir، hacer، ir، poner، salir، ser، tener و venir ساخته شده‌اند."
      },
      {
        "label": "امر vosotros",
        "formulaEs": "مصدر بدون r + d: hablad · comed · vivid",
        "meaningFa": "الگوی رایج امر مثبت جمع دوستانه در اسپانیا."
      },
      {
        "label": "امر رسمی و پیشنهاد",
        "formulaEs": "hable (usted) · hablen (ustedes) · hablemos (nosotros)",
        "meaningFa": "این شکل‌ها از presente de subjuntivo گرفته می‌شوند."
      },
      {
        "label": "ضمیرها به انتهای امر می‌چسبند",
        "formulaEs": "dime · explícamelo · levántate · sentémonos",
        "meaningFa": "در امر مثبت ضمیر به فعل می‌چسبد و گاهی برای حفظ تکیه آکسان لازم است."
      },
      {
        "label": "امر منفی",
        "formulaEs": "no + presente de subjuntivo: no hables · no comáis",
        "meaningFa": "در امر منفی ضمیر پیش از فعل می‌آید: no me lo digas."
      }
    ],
    "examples": [
      {
        "es": "Habla más despacio, por favor.",
        "fa": "لطفاً آهسته‌تر صحبت کن.",
        "noteFa": "امر مثبت tú از habla ساخته شده است."
      },
      {
        "es": "Haced los ejercicios antes de salir.",
        "fa": "پیش از بیرون رفتن تمرین‌ها را انجام دهید.",
        "noteFa": "در اسپانیای اسپانیا، vosotros از مصدر بدون r و با d ساخته می‌شود."
      },
      {
        "es": "Dígame su nombre, por favor.",
        "fa": "لطفاً نامتان را به من بگویید.",
        "noteFa": "امر رسمی usted از presente de subjuntivo می‌آید و ضمیر به آن می‌چسبد."
      },
      {
        "es": "Sentémonos aquí y hablemos un momento.",
        "fa": "بیایید اینجا بنشینیم و کمی صحبت کنیم.",
        "noteFa": "امر پیشنهادی nosotros برای دعوت به انجام کاری با هم."
      },
      {
        "es": "Levantaos temprano, pero no os acostéis tarde.",
        "fa": "زود بیدار شوید، اما دیر نخوابید.",
        "noteFa": "در امر مثبت vosotros ضمیر به فعل می‌چسبد؛ در منفی پیش از فعل قرار می‌گیرد."
      }
    ],
    "quiz": [
      {
        "questionFa": "امر مثبت tú فعل hacer کدام است؟",
        "promptEs": "___ los deberes antes de cenar.",
        "options": [
          "Haces",
          "Haz",
          "Hace",
          "Haga"
        ],
        "correctIndex": 1,
        "explanationFa": "hacer از بی‌قاعده‌های امر tú است: haz."
      },
      {
        "questionFa": "امر vosotros فعل comer را انتخاب کن.",
        "promptEs": "___ aquí, por favor.",
        "options": [
          "Comed",
          "Coméis",
          "Coman",
          "Come"
        ],
        "correctIndex": 0,
        "explanationFa": "برای vosotros، مصدر comer بدون r و با d می‌شود comed."
      },
      {
        "questionFa": "جای درست ضمیر را انتخاب کن.",
        "promptEs": "___ la verdad, por favor. (decir + me)",
        "options": [
          "Me di",
          "Dime",
          "Di me",
          "Me dices"
        ],
        "correctIndex": 1,
        "explanationFa": "در امر مثبت ضمیر به انتهای فعل می‌چسبد: dime."
      },
      {
        "questionFa": "برای پیشنهاد «بیایید شروع کنیم» کدام درست است؟",
        "promptEs": "___ ahora.",
        "options": [
          "Empezamos",
          "Empecemos",
          "Empezad",
          "Empieza"
        ],
        "correctIndex": 1,
        "explanationFa": "امر پیشنهادی nosotros از presente de subjuntivo می‌آید: empecemos."
      }
    ],
    "sections": [
      {
        "title": "۱) شکل tú را بساز",
        "body": "در فعل‌های باقاعده، شکل سوم‌شخص مفرد حال را به کار ببر: habla، come، vive. هشت فعل بی‌قاعدهٔ مهم را حفظ کن: di، haz، ve، pon، sal، sé، ten، ven."
      },
      {
        "title": "۲) vosotros و شکل‌های رسمی",
        "body": "برای vosotros حرف r مصدر را به d تبدیل کن: hablad، comed، vivid. برای usted، ustedes و nosotros از subjuntivo حال استفاده می‌شود: hable، hablen، hablemos. این تفاوت در اسپانیای اسپانیا مهم است."
      },
      {
        "title": "۳) ضمیر در امر مثبت",
        "body": "ضمیرهای مفعولی و بازتابی به انتهای فعل می‌چسبند: dímelo، cómpralo، levántate. وقتی ضمیر به فعل افزوده می‌شود، تکیهٔ اصلی را حفظ کن؛ به همین دلیل در برخی شکل‌ها آکسان نوشتاری لازم می‌شود."
      },
      {
        "title": "۴) تفاوت مثبت و منفی",
        "body": "مثبت: Levántate. منفی: No te levantes. مثبت: Dímelo. منفی: No me lo digas. در امر مثبت ضمیرها به انتهای فعل می‌چسبند؛ در منفی پیش از فعل صرف‌شده قرار می‌گیرند."
      },
      {
        "title": "۵) امر بازتابی vosotros",
        "body": "در بسیاری از فعل‌های بازتابی vosotros، d پایانی حذف می‌شود: levantad + os → levantaos؛ comed + os → comeos؛ vestid + os → vestíos. فعل irse شکل ویژهٔ idos دارد."
      }
    ],
    "commonMistakes": [
      {
        "wrong": "Haces los deberes ahora.",
        "correct": "Haz los deberes ahora.",
        "why": "برای دستور مستقیم به tú، شکل امر بی‌قاعدهٔ hacer برابر haz است."
      },
      {
        "wrong": "Me di la verdad.",
        "correct": "Dime la verdad.",
        "why": "در امر مثبت، ضمیر مفعولی به انتهای فعل می‌چسبد."
      },
      {
        "wrong": "No levántate todavía.",
        "correct": "No te levantes todavía.",
        "why": "در امر منفی، ضمیر پیش از فعل و فعل در presente de subjuntivo می‌آید."
      },
      {
        "wrong": "Vestid + os → vestos.",
        "correct": "Vestid + os → vestíos.",
        "why": "در امر بازتابی vosotros برای فعل‌های -ir، شکل درست با حفظ تکیه vestíos است."
      }
    ],
    "practice": [
      {
        "question": "به یک دوست بگو «آن را برایم توضیح بده».",
        "answer": "Explícamelo.",
        "translation": "آن را برایم توضیح بده.",
        "explanation": "در امر مثبت ضمیرهای me و lo به انتهای فعل می‌چسبند."
      },
      {
        "question": "به چند دوست در اسپانیا بگو «زود بیدار شوید».",
        "answer": "Levantaos temprano.",
        "translation": "زود بیدار شوید.",
        "explanation": "امر مثبت بازتابی vosotros: levantad + os → levantaos."
      }
    ]
  }
];

export const EXTENDED_GRAMMAR_LESSONS: GrammarLesson[] = TOPICS.map((topic) => ({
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

export const EXTENDED_GRAMMAR_DEEP_DIVE: Record<string, GrammarDeepDive> = Object.fromEntries(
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
