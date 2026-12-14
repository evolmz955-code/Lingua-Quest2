import type { StoryItem } from '../types';

export interface ReadingQuestion {
  questionFa: string;
  questionEs: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
}

// Each built-in reader starts with factual questions; the helper adds paragraph-based comprehension checks so every story has a substantial quiz.
export const READING_QUESTIONS: Record<string, ReadingQuestion[]> = {
  'st-madrid-cafe': [
    { questionFa: 'سوفیا در کدام میدان قدم می‌زند؟', questionEs: '¿Dónde camina Sofía?', options: ['En la Plaza Mayor', 'En el puerto', 'En un museo'], correctIndex: 0, explanationFa: 'در متن آمده است که سوفیا در میدان پلاسا مایور قدم می‌زند.' },
    { questionFa: 'سوفیا در کافه چه چیزی سفارش می‌دهد؟', questionEs: '¿Qué pide Sofía?', options: ['Un té y una tostada', 'Un café con leche y dos churros', 'Un zumo y un bocadillo'], correctIndex: 1, explanationFa: 'او یک قهوه با شیر و دو چوروس سفارش می‌دهد.' },
  ],
  'st-barcelona-market': [
    { questionFa: 'بازار بارسلونتا نزدیک کجاست؟', questionEs: '¿Dónde está el mercado?', options: ['Cerca del mar', 'Junto a una montaña', 'En el centro de Madrid'], correctIndex: 0, explanationFa: 'جملهٔ اول می‌گوید بازار نزدیک دریاست.' },
    { questionFa: 'قیمت پرتقال‌ها چقدر است؟', questionEs: '¿Cuánto cuestan las naranjas?', options: ['Un euro el kilo', 'Dos euros el kilo', 'Tres euros la cesta'], correctIndex: 1, explanationFa: 'فروشنده می‌گوید کیلویی دو یورو.' },
  ],
  'st-granada-courtyard': [
    { questionFa: 'حیاط چه زمانی آرام می‌شود؟', questionEs: '¿Cuándo se vuelve silencioso el patio?', options: ['Al amanecer', 'Cuando baja el sol', 'A medianoche'], correctIndex: 1, explanationFa: 'متن به پایین‌رفتن خورشید پشت سیرا نوادا اشاره می‌کند.' },
    { questionFa: 'نور طلایی روی چه چیزهایی منعکس می‌شود؟', questionEs: '¿Dónde se refleja la luz dorada?', options: ['En la fuente y los arcos', 'En los coches', 'En las ventanas del mercado'], correctIndex: 0, explanationFa: 'نور روی فوارهٔ مرکزی و طاق‌های قدیمی منعکس می‌شود.' },
  ],
  'st-toledo-clock': [
    { questionFa: 'ساعت برج چه زمانی را نشان می‌داد؟', questionEs: '¿Qué hora marcaba el reloj?', options: ['Las cinco', 'Las seis y cuarto', 'Las siete y media'], correctIndex: 1, explanationFa: 'در گفت‌وگو به ساعت شش و ربع اشاره شده است.' },
    { questionFa: 'ساعت‌ساز امیدوار است چه چیزی پیدا شود؟', questionEs: '¿Qué espera encontrar el relojero?', options: ['La llave', 'Una carta', 'Un mapa'], correctIndex: 0, explanationFa: 'او امیدوار است کلید پیش از بسته‌شدن بایگانی پیدا شود.' },
  ],
  'repo-story-a1': [
    { questionFa: 'مارتا چه ساعتی بیدار می‌شود؟', questionEs: '¿A qué hora se levanta Marta?', options: ['A las seis', 'A las siete', 'A las ocho'], correctIndex: 1, explanationFa: 'او هر روز ساعت هفت بیدار می‌شود.' },
    { questionFa: 'مارتا برای صبحانه چه می‌خورد؟', questionEs: '¿Qué desayuna Marta?', options: ['Pan con tomate', 'Una tortilla', 'Fruta y yogur'], correctIndex: 0, explanationFa: 'صبحانهٔ او نان با گوجه و قهوه با شیر است.' },
  ],
  'repo-story-a2': [
    { questionFa: 'لوسیا کجا کار می‌کند؟', questionEs: '¿Dónde trabaja Lucía?', options: ['En una biblioteca', 'En una galería de arte', 'En un restaurante'], correctIndex: 1, explanationFa: 'او در یک گالری هنری کوچک کار می‌کند.' },
    { questionFa: 'تابلو را کجا پیدا می‌کند؟', questionEs: '¿Dónde encuentra el cuadro?', options: ['Detrás de una cortina', 'En la calle', 'En el almacén'], correctIndex: 0, explanationFa: 'در پایان تابلو را پشت پرده پیدا می‌کند.' },
  ],
  'repo-story-b1': [
    { questionFa: 'چرا آندرس می‌خواست کتاب‌فروشی را ببندد؟', questionEs: '¿Por qué quería cerrar la librería?', options: ['Porque las ventas habían bajado', 'Porque iba a viajar', 'Porque el edificio era nuevo'], correctIndex: 0, explanationFa: 'فروش کتاب‌فروشی بسیار کم شده بود.' },
    { questionFa: 'دانشجو چه پیشنهادی داد؟', questionEs: '¿Qué propuso la estudiante?', options: ['Vender los libros', 'Organizar lecturas cada viernes', 'Cambiar de ciudad'], correctIndex: 1, explanationFa: 'او پیشنهاد دورهمی کتاب‌خوانی آزاد در جمعه‌ها را داد.' },
  ],
  'repo-story-b2': [
    { questionFa: 'النا ستاره‌ها را از کجا تماشا می‌کرد؟', questionEs: '¿Desde dónde observaba Elena las estrellas?', options: ['Desde la azotea de su abuela', 'Desde la playa', 'Desde el colegio'], correctIndex: 0, explanationFa: 'او سال‌ها از پشت‌بام مادربزرگش آسمان را نگاه می‌کرد.' },
    { questionFa: 'در دفترچهٔ مادربزرگ چه چیزی وجود داشت؟', questionEs: '¿Qué contenía el cuaderno?', options: ['Recetas', 'Dibujos y notas astronómicas', 'Cartas de viaje'], correctIndex: 1, explanationFa: 'دفترچه پر از طراحی‌ها و یادداشت‌های نجومی بود.' },
  ],
  'classic-a1-princess': [
    { questionFa: 'دختر جوان در چه شبی به قلعه می‌رسد؟', questionEs: '¿Qué noche llega la joven al castillo?', options: ['Una noche de lluvia', 'Una noche de verano', 'Una noche de nieve'], correctIndex: 0, explanationFa: 'داستان با یک شب بارانی آغاز می‌شود.' },
    { questionFa: 'ملکه زیر تشک‌ها چه چیزی می‌گذارد؟', questionEs: '¿Qué pone la reina debajo de los colchones?', options: ['Una moneda', 'Un pequeño guisante', 'Una flor'], correctIndex: 1, explanationFa: 'ملکه یک نخود کوچک زیر تشک‌ها می‌گذارد.' },
  ],
  'classic-a1-rana': [
    { questionFa: 'شاهزاده با چه چیزی بازی می‌کند؟', questionEs: '¿Con qué juega la princesa?', options: ['Una pelota dorada', 'Una muñeca', 'Un anillo'], correctIndex: 0, explanationFa: 'او کنار چاه با توپ طلایی بازی می‌کند.' },
    { questionFa: 'توپ کجا می‌افتد؟', questionEs: '¿Dónde cae la pelota?', options: ['En el jardín', 'En el agua del pozo', 'En el bosque'], correctIndex: 1, explanationFa: 'توپ داخل آب چاه می‌افتد.' },
  ],
  'classic-a2-bremen': [
    { questionFa: 'حیوان‌ها به کجا می‌خواهند بروند؟', questionEs: '¿Adónde quieren ir los animales?', options: ['A Bremen', 'A Madrid', 'A Toledo'], correctIndex: 0, explanationFa: 'حیوان‌ها تصمیم می‌گیرند به برمن بروند.' },
    { questionFa: 'چرا حیوان‌ها با هم همراه می‌شوند؟', questionEs: '¿Por qué viajan juntos?', options: ['Para convertirse en músicos', 'Para visitar un museo', 'Para encontrar un tesoro'], correctIndex: 0, explanationFa: 'الاغ تصمیم می‌گیرد برای موسیقی‌دان‌شدن به برمن برود و حیوان‌های دیگر همراهش می‌شوند.' },
  ],
  'classic-a2-fosforos': [
    { questionFa: 'دختر در شب سرد چه چیزی می‌فروشد؟', questionEs: '¿Qué vende la niña?', options: ['Flores', 'Cerillas', 'Pan'], correctIndex: 1, explanationFa: 'او کبریت می‌فروشد.' },
    { questionFa: 'دختر برای گرم‌شدن چه کار می‌کند؟', questionEs: '¿Qué hace para calentarse?', options: ['Enciende una cerilla', 'Entra en una tienda', 'Corre a casa'], correctIndex: 0, explanationFa: 'او یک کبریت روشن می‌کند تا کمی گرم شود.' },
  ],
  'classic-b1-ugly-duckling': [
    { questionFa: 'جوجه‌اردک متفاوت در آغاز چه احساسی دارد؟', questionEs: '¿Cómo se siente al principio?', options: ['Aceptado por todos', 'Rechazado y solo', 'Muy orgulloso'], correctIndex: 1, explanationFa: 'دیگران او را نمی‌پذیرند و تنها می‌ماند.' },
    { questionFa: 'در پایان چه چیزی دربارهٔ خودش می‌فهمد؟', questionEs: '¿Qué descubre al final?', options: ['Que es un cisne', 'Que puede volar a otro país', 'Que es el más pequeño'], correctIndex: 0, explanationFa: 'او درمی‌یابد که یک قو بوده است.' },
  ],
  'classic-b1-aladino': [
    { questionFa: 'علاءالدین چه چیزی پیدا می‌کند؟', questionEs: '¿Qué encuentra Aladino?', options: ['Una lámpara maravillosa', 'Una corona', 'Un libro antiguo'], correctIndex: 0, explanationFa: 'او چراغ جادویی را پیدا می‌کند.' },
    { questionFa: 'چه کسی از چراغ بیرون می‌آید؟', questionEs: '¿Quién aparece de la lámpara?', options: ['Un genio', 'Un rey', 'Un dragón'], correctIndex: 0, explanationFa: 'غولی جادویی از چراغ بیرون می‌آید.' },
  ],
  'classic-b2-snow-queen': [
    { questionFa: 'چه چیزی قلب کای را سرد می‌کند؟', questionEs: '¿Qué enfría el corazón de Kai?', options: ['Un fragmento de espejo mágico', 'Una tormenta', 'Una piedra del río'], correctIndex: 0, explanationFa: 'تکه‌ای از آینهٔ جادویی به قلب او می‌رسد.' },
    { questionFa: 'گردا برای پیدا کردن کای چه می‌کند؟', questionEs: '¿Qué hace Gerda para encontrar a Kai?', options: ['Emprende un largo viaje', 'Espera en casa', 'Escribe una carta'], correctIndex: 0, explanationFa: 'گردا سفری طولانی را برای یافتن کای آغاز می‌کند.' },
  ],
  'classic-b2-emperador': [
    { questionFa: 'دو فریبکار چه چیزی برای امپراتور ادعا می‌کنند؟', questionEs: '¿Qué afirman los dos estafadores?', options: ['Que tejen una tela invisible para los incapaces', 'Que han encontrado oro', 'Que pueden curar al emperador'], correctIndex: 0, explanationFa: 'آن‌ها می‌گویند پارچه‌ای می‌بافند که نادان‌ها نمی‌توانند ببینند.' },
    { questionFa: 'چه کسی سرانجام حقیقت را می‌گوید؟', questionEs: '¿Quién dice la verdad?', options: ['Un niño', 'El ministro', 'El sastre'], correctIndex: 0, explanationFa: 'یک کودک با صداقت می‌گوید امپراتور لباسی به تن ندارد.' },
  ],
  'story-b2-color-faltaba': [
    { questionFa: 'لباس در پرتره در اصل چه رنگی بوده است؟', questionEs: '¿De qué color era originalmente el vestido?', options: ['Azul', 'Gris', 'Rojo'], correctIndex: 0, explanationFa: 'تحلیل نشان می‌دهد رنگ آبی اصلی بوده و خاکستری بعداً اضافه شده است.' },
    { questionFa: 'کلارا چرا با پاک‌سازی فوری مخالفت می‌کند؟', questionEs: '¿Por qué quiere analizar primero la superficie?', options: ['Para no destruir una parte irrepetible', 'Porque quiere terminar antes', 'Porque el cuadro está perdido'], correctIndex: 0, explanationFa: 'او می‌ترسد اثر اصلی و تکرارنشدنی از بین برود.' },
  ],
  'story-b2-ultima-carta-faro': [
    { questionFa: 'نامه‌ها برای چه کسی نوشته شده بودند؟', questionEs: '¿A quién iban dirigidas las cartas?', options: ['A Mateo', 'A Inés', 'Al alcalde'], correctIndex: 0, explanationFa: 'همهٔ پاکت‌ها خطاب به ماتئو بودند.' },
    { questionFa: 'توماس در آخرین نامه دربارهٔ چه چیزی پشیمان بود؟', questionEs: '¿De qué se arrepentía Tomás?', options: ['De su orgullo y de los años perdidos', 'De haber dejado el faro', 'De viajar a Argentina'], correctIndex: 0, explanationFa: 'او نوشته بود غرورش سال‌های زیادی را از او گرفته است.' },
  ],
  'story-b2-ciudad-olvido-llover': [
    { questionFa: 'نورا در نوار قدیمی چه صدایی می‌شنود؟', questionEs: '¿Qué sonido escucha Nora en la cinta?', options: ['La lluvia', 'El viento', 'Un tren'], correctIndex: 0, explanationFa: 'مادربزرگش صدای ضبط‌شده را باران تشخیص می‌دهد.' },
    { questionFa: 'سد برای چه منظوری مسیر رود را تغییر داده بود؟', questionEs: '¿Para qué desviaron el río?', options: ['Para abastecer una región industrial', 'Para llenar una piscina', 'Para construir un puerto'], correctIndex: 0, explanationFa: 'آب برای تأمین منطقهٔ صنعتی منحرف شده بود.' },
  ],
  'story-b2-mapa-decisiones': [
    { questionFa: 'روی نقشه به‌جای خیابان‌ها چه چیزی نوشته شده بود؟', questionEs: '¿Qué aparecía en lugar de calles y fronteras?', options: ['Decisiones y verbos como «perdonar»', 'Nombres de países', 'Rutas de tren'], correctIndex: 0, explanationFa: 'نقشه واژه‌هایی دربارهٔ انتخاب‌های زندگی داشت.' },
    { questionFa: 'ایرنه در پایان چه تصمیمی می‌گیرد؟', questionEs: '¿Qué decide hacer Irene?', options: ['Abrir un taller de restauración', 'Vender todos los objetos', 'Mudarse a Argentina'], correctIndex: 0, explanationFa: 'او کارگاه مرمت کتابش را در اتاق پشتی باز می‌کند.' },
  ],
  'story-a1-luz-bosque': [
    { questionFa: 'آلبا در جنگل چه چیزی پیدا می‌کند؟', questionEs: '¿Qué encuentra Alba?', options: ['Una caja de madera', 'Una bicicleta', 'Un libro'], correctIndex: 0, explanationFa: 'او جعبه‌ای چوبی کنار درخت پیدا می‌کند.' },
    { questionFa: 'چه حیوانی از پشت سنگ بیرون می‌آید؟', questionEs: '¿Qué animal aparece?', options: ['Un zorro', 'Un lobo', 'Un conejo'], correctIndex: 0, explanationFa: 'روباهی از پشت سنگ بیرون می‌آید.' },
  ],
  'story-a2-tren-luna': [
    { questionFa: 'دانیل چه ساعتی به ایستگاه می‌رسد؟', questionEs: '¿A qué hora llega Daniel?', options: ['A las diez', 'A las once y media', 'A medianoche'], correctIndex: 1, explanationFa: 'او ساعت یازده‌ونیم به ایستگاه می‌رسد.' },
    { questionFa: 'قطار مسافران را به کجا می‌برد؟', questionEs: '¿Adónde lleva el tren a cada pasajero?', options: ['Al lugar que necesita recordar', 'A la capital', 'A la playa'], correctIndex: 0, explanationFa: 'مسئول قطار می‌گوید هرکس را به جایی می‌برد که باید به یاد بیاورد.' },
  ],
  'story-b1-jardin-silencioso': [
    { questionFa: 'چرا در باغ صدای پرندگان شنیده نمی‌شد؟', questionEs: '¿Por qué no llegaba suficiente agua a los árboles?', options: ['Porque una tubería estaba bloqueada', 'Porque Marina cortó los árboles', 'Porque el estanque estaba lleno'], correctIndex: 0, explanationFa: 'لوله‌ای مسدود شده بود و آب به ریشه‌ها نمی‌رسید.' },
    { questionFa: 'پس از تعمیر لوله چه اتفاقی افتاد؟', questionEs: '¿Qué ocurrió después de reparar la tubería?', options: ['Volvieron los pájaros', 'El jardín se cerró', 'Llegó una tormenta'], correctIndex: 0, explanationFa: 'چند روز بعد پرندگان به باغ برگشتند.' },
  ],
  'story-b2-casa-espejos': [
    { questionFa: 'الویرا در آینه‌ها چه چیزی پیدا می‌کند؟', questionEs: '¿Qué esconden los espejos?', options: ['Notas y recuerdos', 'Joyas antiguas', 'Mapas de la ciudad'], correctIndex: 0, explanationFa: 'هر آینه یادداشتی دربارهٔ خاطره یا حرفی ناگفته پنهان کرده بود.' },
    { questionFa: 'الویرا در نهایت با خانه چه می‌کند؟', questionEs: '¿Qué decide hacer Elvira con la casa?', options: ['Restaurarla y abrirla al público', 'Venderla inmediatamente', 'Convertirla en una tienda'], correctIndex: 0, explanationFa: 'او تصمیم می‌گیرد خانه را مرمت کند و برای بازدید عموم باز کند.' },
  ],
};

export function getReadingQuestionsForStory(story: Pick<StoryItem, 'id' | 'paragraphs'>): ReadingQuestion[] {
  const existing = READING_QUESTIONS[story.id] || [];
  const targetQuestionCount = 8;
  const needed = Math.max(0, targetQuestionCount - existing.length);
  const paragraphs = story.paragraphs
    .map((paragraph, index) => ({
      index,
      es: paragraph.es.trim().split(/(?<=[.!?])\\s+/)[0]?.trim().slice(0, 180) || '',
      fa: paragraph.fa.trim(),
    }))
    .filter((paragraph) => paragraph.es && paragraph.fa);

  if (needed === 0 || paragraphs.length < 3) return existing;

  const generatedPool: ReadingQuestion[] = [];
  const buildOptions = (
    questionFa: string,
    questionEs: string,
    correct: string,
    distractors: string[],
    explanationFa: string,
    rotation: number
  ): ReadingQuestion | null => {
    const wrong = [...new Set(distractors.filter((item) => item && item !== correct))].slice(0, 2);
    if (!correct || wrong.length < 2) return null;
    const choices = [
      { text: correct, correct: true },
      ...wrong.map((text) => ({ text, correct: false })),
    ];
    const offset = rotation % choices.length;
    const rotated = [...choices.slice(offset), ...choices.slice(0, offset)];
    return {
      questionFa,
      questionEs,
      options: rotated.map((choice) => choice.text),
      correctIndex: rotated.findIndex((choice) => choice.correct),
      explanationFa,
    };
  };

  // 1) Match a Persian passage to the Spanish sentence that expresses it.
  paragraphs.forEach((target, index) => {
    const excerpt = target.fa.length > 150 ? target.fa.slice(0, 147) + '…' : target.fa;
    const distractors = paragraphs
      .filter((paragraph) => paragraph.index !== target.index)
      .map((paragraph) => paragraph.es);
    const question = buildOptions(
      'این بخش از داستان را بخوان: «' + excerpt + '»؛ کدام جملهٔ اسپانیایی با آن مطابقت دارد؟',
      '¿Qué frase corresponde a este fragmento?',
      target.es,
      distractors,
      'این جمله با ترجمهٔ فارسی همان بخش از داستان هماهنگ است. به شخصیت و رویداد اصلی دقت کن.',
      index
    );
    if (question) generatedPool.push(question);
  });

  // 2) Check the sequence of events: what happens after the current passage?
  for (let index = 0; index < paragraphs.length - 1; index++) {
    const current = paragraphs[index];
    const next = paragraphs[index + 1];
    const distractors = [
      current.es,
      paragraphs[index + 2]?.es || paragraphs[Math.max(0, index - 1)]?.es || '',
    ];
    const excerpt = current.fa.length > 115 ? current.fa.slice(0, 112) + '…' : current.fa;
    const question = buildOptions(
      'پس از این بخش داستان چه اتفاقی می‌افتد؟ «' + excerpt + '»',
      '¿Qué ocurre después en la historia?',
      next.es,
      distractors,
      'این رویداد در پاراگراف بعدی داستان می‌آید؛ ترتیب رخدادها را دنبال کن.',
      index + 1
    );
    if (question) generatedPool.push(question);
  }

  // 3) Check the reverse sequence: what happened immediately before this passage?
  for (let index = 1; index < paragraphs.length; index++) {
    const current = paragraphs[index];
    const previous = paragraphs[index - 1];
    const distractors = [
      current.es,
      paragraphs[index + 1]?.es || paragraphs[Math.max(0, index - 2)]?.es || '',
    ];
    const excerpt = current.fa.length > 115 ? current.fa.slice(0, 112) + '…' : current.fa;
    const question = buildOptions(
      'پیش از این بخش چه اتفاقی افتاده بود؟ «' + excerpt + '»',
      '¿Qué había ocurrido justo antes?',
      previous.es,
      distractors,
      'این جمله، رویداد پاراگراف قبلی است و پیش از بخش انتخاب‌شده رخ می‌دهد.',
      index + 2
    );
    if (question) generatedPool.push(question);
  }

  if (generatedPool.length === 0) return existing;
  const count = Math.min(needed, generatedPool.length);
  const selected = Array.from({ length: count }, (_, index) =>
    generatedPool[Math.min(generatedPool.length - 1, Math.floor(((index + 0.5) * generatedPool.length) / count))]
  );
  return [...existing, ...selected];
}
