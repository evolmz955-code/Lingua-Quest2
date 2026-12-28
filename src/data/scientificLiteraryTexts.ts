import type { AcademicCoverCategory, CefrLevel, ReadingQuestion, StoryItem } from '../types';

export type AcademicGenreFilter = 'ALL' | 'scientific' | 'literary';

export const CEFR_LEVEL_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];

function q(
  id: string,
  questionFa: string,
  questionEs: string,
  options: [string, string, string],
  correctIndex: number,
  explanationFa: string
): ReadingQuestion {
  return { id, questionFa, questionEs, options, correctIndex, explanationFa };
}

export const SCIENTIFIC_LITERARY_TEXTS: StoryItem[] = [
  // ===================== A1 · SCIENTIFIC =====================
  {
    id: 'sci-a1-ciclo-agua',
    level: 'A1',
    genre: 'scientific',
    disciplineFa: 'علوم زمین و اقلیم',
    disciplineEs: 'Ciencias de la Tierra',
    authorOrSourceFa: 'مقاله علمی پایه',
    titleEs: 'El viaje continuo del agua',
    titleFa: 'سفر همیشگی آب در طبیعت',
    summaryFa: 'آشنایی ساده به زبان اسپانیایی سطح A1 با چرخهٔ آب، تبخیر از دریاها، تشکیل ابر و بازگشت باران به زمین.',
    readingMinutes: 3,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'El agua de la Tierra nunca descansa. Cada día, el sol calienta el agua de los océanos, los ríos y los lagos.',
        fa: 'آب زمین هرگز استراحت نمی‌کند. هر روز خورشید آب اقیانوس‌ها، رودخانه‌ها و دریاچه‌ها را گرم می‌کند.',
      },
      {
        speaker: 'narrator',
        es: 'Cuando el agua está caliente, sube hacia el cielo en forma de vapor invisible. Este proceso sencillo se llama evaporación.',
        fa: 'وقتی آب گرم می‌شود، به‌صورت بخار نامرئی به سمت آسمان بالا می‌رود. به این فرایند ساده تبخیر می‌گویند.',
      },
      {
        speaker: 'narrator',
        es: 'En lo alto del cielo, el aire es frío. El vapor se enfría poco a poco y forma pequeñas gotas que crean las nubes blancas.',
        fa: 'در ارتفاع آسمان هوا سرد است. بخار کم‌کم سرد می‌شود و قطره‌های کوچکی می‌سازد که ابرهای سفید را به وجود می‌آورند.',
      },
      {
        speaker: 'narrator',
        es: 'Cuando las gotas se unen y pesan demasiado, caen en forma de lluvia o de nieve sobre las montañas y los campos.',
        fa: 'وقتی قطره‌ها به هم می‌پیوندند و بیش از حد سنگین می‌شوند، به‌شکل باران یا برف روی کوه‌ها و دشت‌ها می‌بارند.',
      },
      {
        speaker: 'narrator',
        es: 'Finalmente, esa agua vuelve a los ríos y regresa al mar para empezar de nuevo el mismo camino.',
        fa: 'در پایان، آن آب به رودخانه‌ها برمی‌گردد و به دریا می‌رسد تا دوباره همان مسیر را از نو آغاز کند.',
      },
    ],
    glossary: [
      { word: 'evaporación', meaningFa: 'تبخیر', pronunciation: 'اِباپوراثیون' },
      { word: 'vapor', meaningFa: 'بخار', pronunciation: 'باپور' },
      { word: 'nube', meaningFa: 'ابر', pronunciation: 'نوبه' },
      { word: 'gota', meaningFa: 'قطره', pronunciation: 'گوتا' },
      { word: 'enfriarse', meaningFa: 'سرد شدن', pronunciation: 'اِنفریارسه' },
      { word: 'regresar', meaningFa: 'بازگشتن', pronunciation: 'رِگرِسار' },
    ],
    readingQuestions: [
      q('sci-a1-ciclo-agua-q1', 'چه چیزی آب دریاها و رودخانه‌ها را گرم می‌کند؟', '¿Qué calienta el agua de los océanos y los ríos?', ['El viento fuerte.', 'El sol.', 'La nieve.'], 1, 'در بند اول متن آمده است که خورشید (el sol) آب را گرم می‌کند.'),
      q('sci-a1-ciclo-agua-q2', 'وقتی بخار در آسمان سرد می‌شود چه چیزی می‌سازد؟', '¿Qué forma el vapor cuando se enfría en el cielo?', ['Las nubes.', 'Los lagos.', 'Las montañas.'], 0, 'در بند سوم گفته شده بخار سرد می‌شود و ابرها (las nubes) را می‌سازد.'),
      q('sci-a1-ciclo-agua-q3', 'قطره‌های سنگین چگونه به زمین برمی‌گردند؟', '¿Cómo caen las gotas pesadas a la tierra?', ['En forma de arena.', 'En forma de lluvia o nieve.', 'En forma de humo.'], 1, 'در بند چهارم آمده که قطره‌ها به شکل باران یا برف فرود می‌آیند.'),
    ],
  },
  {
    id: 'sci-a1-plantas-respiran',
    level: 'A1',
    genre: 'scientific',
    disciplineFa: 'زیست‌شناسی گیاهی',
    disciplineEs: 'Biología vegetal',
    authorOrSourceFa: 'مقاله علمی پایه',
    titleEs: 'Cómo fabrican alimento las plantas',
    titleFa: 'گیاهان چگونه غذای خود را می‌سازند؟',
    summaryFa: 'توضیح کوتاه و روشن دربارهٔ ریشه، برگ‌ها، نور خورشید و اکسیژنی که گیاهان به هوا می‌دهند.',
    readingMinutes: 3,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'Las plantas son seres vivos muy especiales porque no caminan ni buscan comida como los animales.',
        fa: 'گیاهان موجودات زندهٔ بسیار خاصی هستند، زیرا مانند جانوران راه نمی‌روند و دنبال غذا نمی‌گردند.',
      },
      {
        speaker: 'narrator',
        es: 'Ellas producen su propio alimento dentro de sus hojas verdes. Para hacerlo, necesitan agua, aire y luz del sol.',
        fa: 'آن‌ها غذای خودشان را درون برگ‌های سبز خود تولید می‌کنند. برای این کار به آب، هوا و نور خورشید نیاز دارند.',
      },
      {
        speaker: 'narrator',
        es: 'Las raíces toman agua y minerales de la tierra húmeda y los llevan hacia arriba por el tallo.',
        fa: 'ریشه‌ها آب و مواد معدنی را از خاک مرطوب می‌گیرند و از راه ساقه به سمت بالا می‌برند.',
      },
      {
        speaker: 'narrator',
        es: 'Al mismo tiempo, las hojas reciben dióxido de carbono del aire a través de poros diminutos.',
        fa: 'در همین زمان، برگ‌ها از طریق منفذهای بسیار کوچک، دی‌اکسید کربن را از هوا دریافت می‌کنند.',
      },
      {
        speaker: 'narrator',
        es: 'Con la energía solar, la planta crea azúcar para crecer y libera oxígeno limpio que nosotros respiramos cada día.',
        fa: 'با انرژی خورشید، گیاه برای رشد خود قند می‌سازد و اکسیژن پاکی آزاد می‌کند که ما هر روز تنفس می‌کنیم.',
      },
    ],
    glossary: [
      { word: 'hoja', meaningFa: 'برگ', pronunciation: 'اوخا' },
      { word: 'raíz', meaningFa: 'ریشه', pronunciation: 'رائيث' },
      { word: 'tallo', meaningFa: 'ساقه', pronunciation: 'تایو' },
      { word: 'oxígeno', meaningFa: 'اکسیژن', pronunciation: 'اوکسیخنو' },
      { word: 'energía solar', meaningFa: 'انرژی خورشیدی', pronunciation: 'اِنِرخیا سولار' },
      { word: 'respirar', meaningFa: 'نفس کشیدن', pronunciation: 'رِسپیرار' },
    ],
    readingQuestions: [
      q('sci-a1-plantas-q1', 'گیاهان غذای خود را در کدام بخش می‌سازند؟', '¿Dónde producen alimento las plantas?', ['En las raíces.', 'En sus hojas verdes.', 'En las flores secas.'], 1, 'بند دوم می‌گوید غذا درون برگ‌های سبز (sus hojas verdes) ساخته می‌شود.'),
      q('sci-a1-plantas-q2', 'ریشه‌ها چه چیزی را از خاک می‌گیرند؟', '¿Qué toman las raíces de la tierra?', ['Agua y minerales.', 'Luz y viento.', 'Azúcar y papel.'], 0, 'بند سوم توضیح می‌دهد ریشه‌ها آب و مواد معدنی را از خاک می‌گیرند.'),
      q('sci-a1-plantas-q3', 'گیاهان در پایان چه گازی آزاد می‌کنند؟', '¿Qué gas liberan las plantas al aire?', ['Humo.', 'Oxígeno limpio.', 'Vapor frío.'], 1, 'در بند پنجم آمده است که گیاهان اکسیژن پاک آزاد می‌کنند.'),
    ],
  },

  // ===================== A1 · LITERARY =====================
  {
    id: 'lit-a1-molinos-mancha',
    level: 'A1',
    genre: 'literary',
    disciplineFa: 'ادبیات کلاسیک اسپانیا',
    disciplineEs: 'Literatura clásica',
    authorOrSourceFa: 'الهام‌گرفته از دن کیشوت · میگل د سروانتس',
    titleEs: 'Los molinos en la llanura de la Mancha',
    titleFa: 'آسیاب‌های بادی در دشت لامانچا',
    summaryFa: 'روایتی ساده و ادبی برگرفته از مشهورترین صحنهٔ رمان دن کیشوت دربارهٔ خیال‌پردازی و دوستی.',
    readingMinutes: 3,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'En una mañana clara de verano, dos viajeros caminan por una llanura ancha y dorada de España.',
        fa: 'در صبحی روشن از تابستان، دو مسافر در دشتی پهن و طلایی در اسپانیا قدم می‌زنند.',
      },
      {
        speaker: 'narrator',
        es: 'El caballero alto mira el horizonte con ojos llenos de ilusión. Su compañero fiel monta un burro pequeño y tranquilo.',
        fa: 'شوالیهٔ قدبلند با چشمانی پر از آرزو به افق نگاه می‌کند. همراه وفادارش بر الاغی کوچک و آرام سوار است.',
      },
      {
        speaker: 'male',
        es: 'Mira allá, amigo Sancho: veo treinta gigantes enormes con brazos largos que giran en el aire.',
        fa: '«آنجا را ببین، دوست من سانچو: سی غول عظیم می‌بینم با بازوهای بلندی که در هوا می‌چرخند.»',
      },
      {
        speaker: 'male',
        es: 'No son gigantes, señor; son molinos de viento. Sus aspas blancas se mueven solo cuando sopla la brisa.',
        fa: '«آن‌ها غول نیستند، سرورم؛ آسیاب‌های بادی‌اند. پره‌های سفیدشان فقط وقتی نسیم می‌وزد حرکت می‌کنند.»',
      },
      {
        speaker: 'narrator',
        es: 'Aunque ven el mundo de forma diferente, los dos siguen juntos su viaje entre historias, risas y caminos antiguos.',
        fa: 'اگرچه آن دو دنیا را به شکل‌های متفاوتی می‌بینند، هر دو در میان داستان‌ها، خنده‌ها و راه‌های کهن سفرشان را با هم ادامه می‌دهند.',
      },
    ],
    glossary: [
      { word: 'llanura', meaningFa: 'دشت هموار', pronunciation: 'یانورا' },
      { word: 'caballero', meaningFa: 'شوالیه', pronunciation: 'کابایِرو' },
      { word: 'ilusión', meaningFa: 'آرزو / اشتیاق', pronunciation: 'ایلوسیون' },
      { word: 'molino de viento', meaningFa: 'آسیاب بادی', pronunciation: 'مولینو د بیِنتو' },
      { word: 'aspa', meaningFa: 'پرهٔ آسیاب', pronunciation: 'آسپا' },
      { word: 'brisa', meaningFa: 'نسیم', pronunciation: 'بریسا' },
    ],
    readingQuestions: [
      q('lit-a1-molinos-q1', 'شوالیه فکر می‌کند در افق چه چیزی می‌بیند؟', '¿Qué cree ver el caballero en el horizonte?', ['Treinta barcos antiguos.', 'Treinta gigantes enormes.', 'Treinta árboles altos.'], 1, 'او به سانچو می‌گوید که سی غول عظیم می‌بیند.'),
      q('lit-a1-molinos-q2', 'در واقع آن سازه‌ها چه هستند؟', '¿Qué son en realidad?', ['Torres de un castillo.', 'Molinos de viento.', 'Puentes de piedra.'], 1, 'سانچو توضیح می‌دهد که آن‌ها آسیاب‌های بادی هستند.'),
      q('lit-a1-molinos-q3', 'پرهٔ آسیاب‌ها چه زمانی حرکت می‌کند؟', '¿Cuándo se mueven sus aspas blancas?', ['Cuando llueve fuerte.', 'Cuando sopla la brisa.', 'Solo por la noche.'], 1, 'در متن آمده است پره‌ها وقتی نسیم می‌وزد حرکت می‌کنند.'),
    ],
  },
  {
    id: 'lit-a1-luna-olivar',
    level: 'A1',
    genre: 'literary',
    disciplineFa: 'نثر شاعرانه آندلس',
    disciplineEs: 'Prosa poética',
    authorOrSourceFa: 'در حال‌وهوای اشعار فدریکو گارسیا لورکا',
    titleEs: 'La luna blanca sobre el olivar',
    titleFa: 'ماه سفید بر فراز باغ زیتون',
    summaryFa: 'متن کوتاه و شاعرانه با تصویرسازی شب‌های آندلس، درختان زیتون، باد ملایم و صدای گیتار.',
    readingMinutes: 3,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'Cuando llega la noche al sur, el cielo se vuelve azul oscuro y los olivos brillan con una luz plateada.',
        fa: 'وقتی شب به جنوب می‌رسد، آسمان آبی تیره می‌شود و درختان زیتون زیر نوری نقره‌ای می‌درخشند.',
      },
      {
        speaker: 'narrator',
        es: 'La luna redonda sube despacio detrás de la colina. Parece una moneda antigua sobre un manto de terciopelo.',
        fa: 'ماه گرد به‌آرامی از پشت تپه بالا می‌آید؛ مانند سکه‌ای کهن بر ردایی از مخمل به نظر می‌رسد.',
      },
      {
        speaker: 'narrator',
        es: 'En el patio blanco de la casa, alguien toca una guitarra suave. Cada nota viaja por el aire tibio.',
        fa: 'در حیاط سفید خانه، کسی گیتار آرامی می‌نوازد. هر نت در هوای گرم و لطیف سفر می‌کند.',
      },
      {
        speaker: 'narrator',
        es: 'Las hojas verdes se mueven con el viento nocturno y cantan en silencio junto al agua de la fuente.',
        fa: 'برگ‌های سبز با باد شبانه تکان می‌خورند و در سکوت کنار آب فواره آواز می‌خوانند.',
      },
      {
        speaker: 'narrator',
        es: 'En esa calma profunda, las palabras sobran: basta mirar la luna y escuchar el latido del jardín.',
        fa: 'در آن آرامش ژرف، نیازی به کلمه نیست؛ تنها کافی است به ماه نگاه کنی و ضربان باغ را بشنوی.',
      },
    ],
    glossary: [
      { word: 'olivar', meaningFa: 'باغ زیتون', pronunciation: 'اولیبـار' },
      { word: 'plateado', meaningFa: 'نقره‌ای', pronunciation: 'پلاتِآدو' },
      { word: 'colina', meaningFa: 'تپه', pronunciation: 'کولینا' },
      { word: 'terciopelo', meaningFa: 'مخمل', pronunciation: 'تِرثیوپِلو' },
      { word: 'fuente', meaningFa: 'فواره / چشمه', pronunciation: 'فوئِنته' },
      { word: 'latido', meaningFa: 'ضربان', pronunciation: 'لاتیدو' },
    ],
    readingQuestions: [
      q('lit-a1-luna-q1', 'ماه از پشت چه جایی بالا می‌آید؟', '¿Detrás de qué lugar sube la luna?', ['Detrás de la colina.', 'Detrás de la estación.', 'Detrás del puerto.'], 0, 'در بند دوم آمده است که ماه از پشت تپه (la colina) بالا می‌آید.'),
      q('lit-a1-luna-q2', 'در حیاط سفید خانه چه صدایی شنیده می‌شود؟', '¿Qué instrumento suena en el patio?', ['Un piano.', 'Una guitarra suave.', 'Un violín.'], 1, 'بند سوم به صدای آرام یک گیتار اشاره می‌کند.'),
      q('lit-a1-luna-q3', 'در پایان متن فضا چگونه توصیف شده است؟', '¿Cómo es el ambiente al final del texto?', ['Ruidoso y frío.', 'Lleno de calma profunda.', 'Oscuro y peligroso.'], 1, 'در بند پایانی از آرامش ژرف (calma profunda) سخن گفته می‌شود.'),
    ],
  },

  // ===================== A2 · SCIENTIFIC =====================
  {
    id: 'sci-a2-luz-arcoiris',
    level: 'A2',
    genre: 'scientific',
    disciplineFa: 'فیزیک نور و اپتیک',
    disciplineEs: 'Física y Óptica',
    authorOrSourceFa: 'مقاله علمی آموزشی',
    titleEs: 'La luz blanca y el secreto del arcoíris',
    titleFa: 'نور سفید و راز پنهان رنگین‌کمان',
    summaryFa: 'آشنایی با شکست نور خورشید درون قطره‌های باران و اینکه چرا نور سفید از هفت رنگ تشکیل شده است.',
    readingMinutes: 4,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'A simple vista, la luz que llega del sol parece completamente blanca o transparente. Sin embargo, guarda varios colores juntos.',
        fa: 'در نگاه اول، نوری که از خورشید می‌رسد کاملاً سفید یا شفاف به نظر می‌رسد؛ اما چند رنگ را در خود پنهان کرده است.',
      },
      {
        speaker: 'narrator',
        es: 'Hace más de tres siglos, el físico Isaac Newton demostró este secreto usando un simple triángulo de vidrio llamado prisma.',
        fa: 'بیش از سه قرن پیش، فیزیک‌دانی به نام آیزاک نیوتن این راز را با یک مثلث شیشه‌ای ساده به نام منشور ثابت کرد.',
      },
      {
        speaker: 'narrator',
        es: 'Cuando la luz blanca entra en el prisma, cada color cambia de dirección con un ángulo distinto y se separa de los demás.',
        fa: 'وقتی نور سفید وارد منشور می‌شود، هر رنگ با زاویه‌ای متفاوت مسیرش تغییر می‌کند و از رنگ‌های دیگر جدا می‌شود.',
      },
      {
        speaker: 'narrator',
        es: 'En la naturaleza ocurre algo parecido después de una tormenta, cuando todavía flotan millones de gotas de lluvia en el aire.',
        fa: 'در طبیعت نیز پس از طوفان، هنگامی که هنوز میلیون‌ها قطرهٔ باران در هوا معلق هستند، اتفاقی شبیه به همین می‌افتد.',
      },
      {
        speaker: 'narrator',
        es: 'Cada gota actúa como un pequeño espejo y un prisma al mismo tiempo, dibujando en el cielo un arco luminoso de siete colores.',
        fa: 'هر قطره هم‌زمان مانند یک آینه و منشور کوچک عمل می‌کند و قوسی نورانی از هفت رنگ در آسمان می‌کشد.',
      },
    ],
    glossary: [
      { word: 'a simple vista', meaningFa: 'با چشم غیرمسلح / در نگاه اول', pronunciation: 'آ سیمپله بیستا' },
      { word: 'prisma', meaningFa: 'منشور', pronunciation: 'پریسما' },
      { word: 'ángulo', meaningFa: 'زاویه', pronunciation: 'آنگولو' },
      { word: 'separarse', meaningFa: 'جدا شدن', pronunciation: 'سِپارارسه' },
      { word: 'flotar', meaningFa: 'معلق بودن / شناور شدن', pronunciation: 'فلوتار' },
      { word: 'luminoso', meaningFa: 'نورانی', pronunciation: 'لومینوسو' },
    ],
    readingQuestions: [
      q('sci-a2-arcoiris-q1', 'نیوتن برای تجزیهٔ نور سفید از چه وسیله‌ای استفاده کرد؟', '¿Qué usó Isaac Newton para separar la luz blanca?', ['Un telescopio de metal.', 'Un triángulo de vidrio llamado prisma.', 'Una lámpara azul.'], 1, 'متن می‌گوید نیوتن از مثلث شیشه‌ای به نام منشور (prisma) استفاده کرد.'),
      q('sci-a2-arcoiris-q2', 'چرا رنگ‌ها پس از ورود به منشور از هم جدا می‌شوند؟', '¿Por qué se separan los colores dentro del prisma?', ['Porque cada color cambia de dirección con un ángulo distinto.', 'Porque la luz se apaga dentro del vidrio.', 'Porque el vidrio añade pintura al rayo.'], 0, 'هر رنگ با زاویه‌ای متفاوت تغییر جهت می‌دهد و جدا می‌شود.'),
      q('sci-a2-arcoiris-q3', 'در طبیعت چه چیزی نقش منشور را بازی می‌کند؟', '¿Qué elemento actúa como un prisma en la naturaleza?', ['Las hojas secas.', 'Las gotas de lluvia en el aire.', 'Las rocas de la montaña.'], 1, 'میلیون‌ها قطرهٔ بارانِ معلق در هوا مانند منشور و آینه عمل می‌کنند.'),
    ],
  },
  {
    id: 'sci-a2-abejas-polinizacion',
    level: 'A2',
    genre: 'scientific',
    disciplineFa: 'بوم‌شناسی و حشره‌شناسی',
    disciplineEs: 'Ecología',
    authorOrSourceFa: 'مقاله علمی آموزشی',
    titleEs: 'Las abejas y el equilibrio de los campos',
    titleFa: 'زنبورها و تعادل اکوسیستم مزارع',
    summaryFa: 'نقش حیاتی زنبورها در گرده‌افشانی گل‌ها، تولید میوه‌ها و حفظ تنوع زیستی روی کرهٔ زمین.',
    readingMinutes: 4,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'Aunque muchas personas piensan en las abejas solo por la miel, su trabajo más importante para el planeta se llama polinización.',
        fa: 'اگرچه بسیاری از افراد زنبورها را فقط به‌خاطر عسل می‌شناسند، مهم‌ترین کار آن‌ها برای سیارهٔ زمین گرده‌افشانی نام دارد.',
      },
      {
        speaker: 'narrator',
        es: 'Cuando una abeja visita una flor para beber néctar, un polvo amarillo llamado polen se queda pegado a su cuerpo peludo.',
        fa: 'وقتی زنبوری برای نوشیدن شهد روی گلی می‌نشیند، گرد زردرنگی به نام گرده به بدن کرکی او می‌چسبد.',
      },
      {
        speaker: 'narrator',
        es: 'Al volar hacia otra flor de la misma especie, la abeja deja parte de ese polen y ayuda a que nazcan semillas y frutos nuevos.',
        fa: 'هنگام پرواز به سوی گلی دیگر از همان گونه، زنبور بخشی از آن گرده را به جا می‌گذارد و به پیدایش دانه‌ها و میوه‌های تازه کمک می‌کند.',
      },
      {
        speaker: 'narrator',
        es: 'Sin estos insectos pequeños, manzanos, almendros y muchas verduras desaparecerían poco a poco de nuestras mesas.',
        fa: 'بدون این حشرات کوچک، درختان سیب، بادام و بسیاری از سبزیجات کم‌کم از سفره‌های ما ناپدید می‌شدند.',
      },
      {
        speaker: 'narrator',
        es: 'Por eso, cuidar los jardines con flores diversas y reducir el uso de químicos protege tanto a las abejas como a nuestra alimentación.',
        fa: 'به همین دلیل، نگهداری باغچه‌هایی با گل‌های گوناگون و کاهش مصرف مواد شیمیایی، هم از زنبورها و هم از غذای ما محافظت می‌کند.',
      },
    ],
    glossary: [
      { word: 'polinización', meaningFa: 'گرده‌افشانی', pronunciation: 'پولینیثاثیون' },
      { word: 'néctar', meaningFa: 'شهد گل', pronunciation: 'نِکتار' },
      { word: 'polen', meaningFa: 'گردهٔ گل', pronunciation: 'پولِن' },
      { word: 'semilla', meaningFa: 'دانه / بذر', pronunciation: 'سِمییا' },
      { word: 'especie', meaningFa: 'گونهٔ زیستی', pronunciation: 'اِسپِثیه' },
      { word: 'desaparecer', meaningFa: 'ناپدید شدن', pronunciation: 'دِساپارِثِر' },
    ],
    readingQuestions: [
      q('sci-a2-abejas-q1', 'مهم‌ترین نقش زنبورها برای طبیعت چیست؟', '¿Cuál es el trabajo más importante de las abejas para el planeta?', ['Construir nidos altos.', 'La polinización de las flores.', 'Enfriar el aire del campo.'], 1, 'متن می‌گوید مهم‌ترین کار زنبورها برای سیاره، گرده‌افشانی است.'),
      q('sci-a2-abejas-q2', 'گرده چگونه به بدن زنبور می‌چسبد؟', '¿Por qué se queda pegado el polen a la abeja?', ['Porque tiene un cuerpo peludo y visita flores por néctar.', 'Porque llueve encima de la colmena.', 'Porque come hojas secas.'], 0, 'هنگام نوشیدن شهد، گرد زرد به بدن کرکی زنبور می‌چسبد.'),
      q('sci-a2-abejas-q3', 'چگونه می‌توانیم از زنبورها محافظت کنیم؟', '¿Cómo podemos proteger a las abejas?', ['Cortando todas las flores.', 'Cuidando jardines variados y reduciendo químicos.', 'Cerrando todas las ventanas.'], 1, 'در بند آخر پرورش گل‌های گوناگون و کاهش مواد شیمیایی پیشنهاد شده است.'),
    ],
  },

  // ===================== A2 · LITERARY =====================
  {
    id: 'lit-a2-cartas-pueblo',
    level: 'A2',
    genre: 'literary',
    disciplineFa: 'نثر توصیفی اسپانیا',
    disciplineEs: 'Prosa descriptiva',
    authorOrSourceFa: 'به سبک آثار آثورین (نسل ۹۸)',
    titleEs: 'Cuaderno de un pueblo silencioso',
    titleFa: 'دفترچهٔ یادداشت یک روستای آرام',
    summaryFa: 'تأملات لطیف ادبی دربارهٔ گذر زمان، کوچه‌های سنگ‌فرش، صدای ناقوس و زیبایی جزئیات ساده در اسپانیا.',
    readingMinutes: 4,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'En este pequeño pueblo de piedra, las horas no corren como en la gran ciudad; caminan despacio por calles estrechas y limpias.',
        fa: 'در این روستای سنگی کوچک، ساعت‌ها مانند شهر بزرگ نمی‌دوند؛ بلکه آهسته از کوچه‌های باریک و تمیز عبور می‌کنند.',
      },
      {
        speaker: 'narrator',
        es: 'Cada mañana, el panadero abre su puerta de madera antes de que salga el sol y el olor a pan caliente despierta a los vecinos.',
        fa: 'هر صبح، نانوا پیش از طلوع خورشید در چوبی مغازه‌اش را باز می‌کند و بوی نان گرم همسایه‌ها را بیدار می‌کند.',
      },
      {
        speaker: 'narrator',
        es: 'A mediodía, la luz cae vertical sobre las fachadas blancas y los geranios rojos parecen pequeñas llamas en los balcones.',
        fa: 'هنگام ظهر، نور عمودی بر دیوارهای سفید می‌تابد و شمعدانی‌های سرخ روی بالکن‌ها شبیه شعله‌های کوچک به نظر می‌رسند.',
      },
      {
        speaker: 'narrator',
        es: 'Por la tarde, los ancianos se sientan en bancos de piedra para recordar veranos antiguos que todavía viven en su memoria.',
        fa: 'عصرها سالمندان روی نیمکت‌های سنگی می‌نشینند تا تابستان‌های کهنی را به یاد بیاورند که هنوز در حافظه‌شان زنده است.',
      },
      {
        speaker: 'narrator',
        es: 'Quien aprende a mirar despacio descubre que hasta una sombra en el muro guarda la historia entera de un día.',
        fa: 'هر کس یاد بگیرد آرام نگاه کند، درمی‌یابد که حتی سایه‌ای روی دیوار تمام داستان یک روز را در خود نگه داشته است.',
      },
    ],
    glossary: [
      { word: 'piedra', meaningFa: 'سنگ', pronunciation: 'پیِدرا' },
      { word: 'estrecho', meaningFa: 'باریک', pronunciation: 'اِسترِچو' },
      { word: 'fachada', meaningFa: 'نمای ساختمان', pronunciation: 'فاچادا' },
      { word: 'geranio', meaningFa: 'گل شمعدانی', pronunciation: 'خِرانیو' },
      { word: 'llama', meaningFa: 'شعله', pronunciation: 'یاما' },
      { word: 'banco', meaningFa: 'نیمکت', pronunciation: 'بانکو' },
    ],
    readingQuestions: [
      q('lit-a2-pueblo-q1', 'در این روستا صبح‌ها چه بویی همسایه‌ها را بیدار می‌کند؟', '¿Qué olor despierta a los vecinos por la mañana?', ['El olor del mar.', 'El olor a pan caliente.', 'El olor de la lluvia.'], 1, 'بوی نان گرم نانوا صبح زود در کوچه‌ها می‌پیچد.'),
      q('lit-a2-pueblo-q2', 'گل‌های شمعدانی سرخ روی بالکن‌ها به چه چیزی تشبیه شده‌اند؟', '¿A qué parecen los geranios rojos en los balcones?', ['A pequeñas llamas.', 'A nubes blancas.', 'A relojes antiguos.'], 0, 'در متن به شعله‌های کوچک (pequeñas llamas) تشبیه شده‌اند.'),
      q('lit-a2-pueblo-q3', 'پیام پایانی این قطعهٔ ادبی چیست؟', '¿Qué descubre quien aprende a mirar despacio?', ['Que el tren llega pronto.', 'Que incluso una sombra guarda la historia de un día.', 'Que las ciudades grandes son mejores.'], 1, 'بند پایانی می‌گوید با نگاه آرام حتی سایهٔ روی دیوار هم داستان یک روز را دارد.'),
    ],
  },
  {
    id: 'lit-a2-reloj-estacion',
    level: 'A2',
    genre: 'literary',
    disciplineFa: 'داستان کوتاه ادبی',
    disciplineEs: 'Relato literario',
    authorOrSourceFa: 'روایت ادبی معاصر اسپانیایی',
    titleEs: 'El andén de las hojas doradas',
    titleFa: 'سکوی برگ‌های طلایی',
    summaryFa: 'داستان شاعرانه دربارهٔ دو مسافر که در ایستگاهی کوچک در پاییز، از طریق کتابی گمشده با هم آشنا می‌شوند.',
    readingMinutes: 4,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'El tren de las seis siempre llegaba con diez minutos de retraso en otoño, cuando las hojas cubrían las vías.',
        fa: 'قطار ساعت شش در فصل پاییز، وقتی برگ‌ها روی ریل‌ها را می‌پوشاندند، همیشه با ده دقیقه تأخیر می‌رسید.',
      },
      {
        speaker: 'narrator',
        es: 'Clara esperaba sentada con su abrigo verde mientras leía una antología de poemas prestada por su abuelo.',
        fa: 'کلارا با پالتوی سبزش نشسته بود و منتظر بود؛ در حالی که گزیدهٔ شعری را که از پدربزرگش قرض گرفته بود می‌خواند.',
      },
      {
        speaker: 'narrator',
        es: 'De pronto, un papel doblado cayó de entre las páginas y el viento lo llevó hasta los zapatos de un joven músico.',
        fa: 'ناگهان کاغذی تاشده از میان صفحه‌ها افتاد و باد آن را تا کفش‌های یک نوازندهٔ جوان برد.',
      },
      {
        speaker: 'male',
        es: 'Disculpe, creo que se le ha escapado un verso —dijo él sonriendo mientras devolvía la nota escrita a mano.',
        fa: 'پسر با لبخند در حالی که یادداشت دست‌نویس را برمی‌گرداند گفت: «ببخشید، فکر کنم یک بیت شعر از دستتان فرار کرد.»',
      },
      {
        speaker: 'narrator',
        es: 'Cuando el tren por fin apareció entre la niebla, ninguno de los dos tuvo prisa por terminar aquella conversación.',
        fa: 'وقتی قطار سرانجام از میان مه پدیدار شد، هیچ‌یک از آن دو برای تمام‌کردن آن گفت‌وگو عجله‌ای نداشت.',
      },
    ],
    glossary: [
      { word: 'andén', meaningFa: 'سکوی ایستگاه', pronunciation: 'آندِن' },
      { word: 'vía', meaningFa: 'ریل قطار', pronunciation: 'بیا' },
      { word: 'antología', meaningFa: 'گزیدهٔ آثار / گلچین', pronunciation: 'آنتولوخیا' },
      { word: 'doblado', meaningFa: 'تاشده', pronunciation: 'دوبلادو' },
      { word: 'verso', meaningFa: 'مصراع / بیت شعر', pronunciation: 'بِرسو' },
      { word: 'niebla', meaningFa: 'مه', pronunciation: 'نیِبلا' },
    ],
    readingQuestions: [
      q('lit-a2-anden-q1', 'کلارا روی سکو چه چیزی می‌خواند؟', '¿Qué leía Clara en el andén?', ['Un periódico deportivo.', 'Una antología de poemas de su abuelo.', 'Un mapa de carreteras.'], 1, 'متن می‌گوید او گزیدهٔ شعری را می‌خواند که پدربزرگش به او داده بود.'),
      q('lit-a2-anden-q2', 'چه کسی کاغذ تاشده را پیدا کرد و برگرداند؟', '¿Quién recogió y devolvió el papel doblado?', ['Un joven músico.', 'El jefe de la estación.', 'Su abuelo.'], 0, 'یادداشت پیش کفش‌های یک نوازندهٔ جوان رفت و او برگرداند.'),
      q('lit-a2-anden-q3', 'قطار سرانجام از میان چه چیزی ظاهر شد؟', '¿Entre qué apareció el tren al final?', ['Entre la nieve.', 'Entre la niebla.', 'Entre los edificios.'], 1, 'در بند آخر آمده است که قطار از میان مه (la niebla) پدیدار شد.'),
    ],
  },

  // ===================== B1 · SCIENTIFIC =====================
  {
    id: 'sci-b1-memoria-cerebro',
    level: 'B1',
    genre: 'scientific',
    disciplineFa: 'علوم اعصاب و شناخت',
    disciplineEs: 'Neurociencia',
    authorOrSourceFa: 'مقاله علمی میان‌سطح',
    titleEs: 'Cómo construye recuerdos el cerebro humano',
    titleFa: 'مغز انسان چگونه خاطره‌ها را می‌سازد و نگه می‌دارد؟',
    summaryFa: 'نگاهی علمی به حافظهٔ کوتاه‌مدت و بلندمدت، نقش هیپوکامپ و اهمیت خواب عمیق برای تثبیت یادگیری.',
    readingMinutes: 5,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'A diferencia de una cámara digital que guarda archivos exactos, el cerebro humano reconstruye cada recuerdo cada vez que lo evocamos.',
        fa: 'برخلاف دوربین دیجیتال که فایل‌ها را عیناً ذخیره می‌کند، مغز انسان هر خاطره را هر بار که به یادش می‌آوریم از نو بازسازی می‌کند.',
      },
      {
        speaker: 'narrator',
        es: 'Cuando aprendemos una palabra nueva, miles de neuronas forman conexiones eléctricas llamadas sinapsis que se fortalecen con la repetición.',
        fa: 'وقتی واژهٔ جدیدی یاد می‌گیریم، هزاران نورون پیوندهای الکتریکی به نام سیناپس می‌سازند که با تکرار نیرومندتر می‌شوند.',
      },
      {
        speaker: 'narrator',
        es: 'Una región profunda del cerebro, conocida como hipocampo, decide qué datos merecen pasar de la memoria inmediata a la memoria duradera.',
        fa: 'ناحیه‌ای ژرف در مغز که هیپوکامپ نام دارد، تصمیم می‌گیرد کدام داده‌ها ارزش انتقال از حافظهٔ فوری به حافظهٔ پایدار را دارند.',
      },
      {
        speaker: 'narrator',
        es: 'Este proceso no termina cuando cerramos el libro; durante el sueño profundo, el cerebro repasa en silencio lo vivido durante el día.',
        fa: 'این فرایند با بستن کتاب تمام نمی‌شود؛ در طول خواب عمیق، مغز بی‌سروصدا آنچه را در روز تجربه کرده‌ایم مرور می‌کند.',
      },
      {
        speaker: 'narrator',
        es: 'Por esta razón, estudiar en sesiones breves repartidas en varios días resulta mucho más eficaz que intentar memorizar todo en una sola noche.',
        fa: 'به همین دلیل، مطالعه در جلسه‌های کوتاه و پخش‌شده در چند روز، بسیار مؤثرتر از تلاش برای حفظ‌کردن همه‌چیز در یک شب است.',
      },
    ],
    glossary: [
      { word: 'evocar', meaningFa: 'فراخواندن / به یاد آوردن', pronunciation: 'اِبوکار' },
      { word: 'neurona', meaningFa: 'سلول عصبی (نورون)', pronunciation: 'نِئورونا' },
      { word: 'sinapsis', meaningFa: 'سیناپس / پیوند عصبی', pronunciation: 'سیناپسیس' },
      { word: 'hipocampo', meaningFa: 'هیپوکامپ مغز', pronunciation: 'ایپوکامپو' },
      { word: 'sueño profundo', meaningFa: 'خواب عمیق', pronunciation: 'سوئِنیو پروفوندو' },
      { word: 'repartido', meaningFa: 'پخش‌شده / تقسیم‌شده', pronunciation: 'رِپارتیدو' },
    ],
    readingQuestions: [
      q('sci-b1-cerebro-q1', 'تفاوت حافظهٔ مغز با دوربین دیجیتال در چیست؟', '¿En qué se diferencia la memoria humana de una cámara digital?', ['El cerebro reconstruye cada recuerdo en vez de copiar un archivo fijo.', 'El cerebro solo guarda imágenes en blanco y negro.', 'La cámara olvida las fotos después de dormir.'], 0, 'در بند اول آمده مغز به‌جای فایل ثابت، خاطره را بازسازی می‌کند.'),
      q('sci-b1-cerebro-q2', 'کدام بخش مغز اطلاعات مهم را برای حافظهٔ بلندمدت انتخاب می‌کند؟', '¿Qué región cerebral decide qué pasa a la memoria duradera?', ['El hipocampo.', 'El oído interno.', 'La médula espinal.'], 0, 'متن نقش هیپوکامپ را در انتخاب و انتقال خاطره توضیح می‌دهد.'),
      q('sci-b1-cerebro-q3', 'طبق مقاله چه زمانی مغز آموخته‌های روز را تثبیت می‌کند؟', '¿Cuándo repasa el cerebro lo aprendido durante el día?', ['Solo al correr rápido.', 'Durante el sueño profundo.', 'Únicamente al beber café.'], 1, 'بند چهارم توضیح می‌دهد مغز در خواب عمیق داده‌ها را مرور می‌کند.'),
    ],
  },
  {
    id: 'sci-b1-corrientes-oceanicas',
    level: 'B1',
    genre: 'scientific',
    disciplineFa: 'اقیانوس‌شناسی و اقلیم',
    disciplineEs: 'Oceanografía',
    authorOrSourceFa: 'مقاله علمی میان‌سطح',
    titleEs: 'Los ríos invisibles del océano',
    titleFa: 'رودخانه‌های نامرئی درون اقیانوس و اقلیم زمین',
    summaryFa: 'توضیح علمی جریان‌های اقیانوسی مانند گلف‌استریم و چگونگی انتقال گرما بین استوا و قطب‌ها.',
    readingMinutes: 5,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'Aunque desde la playa el mar parezca quieto en la distancia, debajo de la superficie circulan inmensas corrientes de agua en movimiento constante.',
        fa: 'اگرچه از ساحل دریا در دوردست آرام به نظر می‌رسد، زیر سطح آن جریان‌های عظیمی از آب پیوسته در حرکت هستند.',
      },
      {
        speaker: 'narrator',
        es: 'Estas corrientes actúan como ríos gigantes que transportan calor desde el ecuador hacia las regiones frías del norte y del sur.',
        fa: 'این جریان‌ها مانند رودهایی غول‌پیکر عمل می‌کنند که گرما را از خط استوا به سوی مناطق سرد شمال و جنوب جابه‌جا می‌کنند.',
      },
      {
        speaker: 'narrator',
        es: 'Dos fuerzas principales las impulsan: los vientos constantes y las diferencias de temperatura y salinidad entre las capas del océano.',
        fa: 'دو نیروی اصلی آن‌ها را به حرکت درمی‌آورند: بادهای پایدار و تفاوت دما و شوری میان لایه‌های مختلف اقیانوس.',
      },
      {
        speaker: 'narrator',
        es: 'Gracias a la corriente del Atlántico Norte, muchas ciudades europeas disfrutan de inviernos bastante más suaves que otras regiones situadas a la misma latitud.',
        fa: 'به لطف جریان اقیانوس اطلس شمالی، بسیاری از شهرهای اروپا زمستان‌هایی بسیار ملایم‌تر از مناطق هم‌عرض جغرافیایی خود دارند.',
      },
      {
        speaker: 'narrator',
        es: 'Sin embargo, los científicos vigilan estas rutas marinas porque el deshielo acelerado puede alterar el equilibrio de sal y debilitar su recorrido.',
        fa: 'با این حال، دانشمندان این مسیرهای دریایی را زیر نظر دارند، زیرا ذوب‌شدن سریع یخ‌ها می‌تواند تعادل نمک را بر هم بزند و مسیر آن‌ها را تضعیف کند.',
      },
    ],
    glossary: [
      { word: 'corriente', meaningFa: 'جریان (آب یا هوا)', pronunciation: 'کوریِنته' },
      { word: 'ecuador', meaningFa: 'خط استوا', pronunciation: 'اِکوآدور' },
      { word: 'salinidad', meaningFa: 'میزان شوری', pronunciation: 'سالینیداد' },
      { word: 'latitud', meaningFa: 'عرض جغرافیایی', pronunciation: 'لاتیتود' },
      { word: 'deshielo', meaningFa: 'ذوب‌شدن یخ‌ها', pronunciation: 'دِس‌یِلو' },
      { word: 'equilibrio', meaningFa: 'تعادل / توازن', pronunciation: 'اِکیلیبریو' },
    ],
    readingQuestions: [
      q('sci-b1-oceanos-q1', 'جریان‌های اقیانوسی گرما را از کجا به کجا می‌برند؟', '¿Hacia dónde transportan calor las corrientes oceánicas?', ['Desde los polos hacia el desierto.', 'Desde el ecuador hacia las regiones frías.', 'Solo dentro de los lagos pequeños.'], 1, 'متن می‌گوید جریان‌ها گرما را از استوا به مناطق سرد شمال و جنوب منتقل می‌کنند.'),
      q('sci-b1-oceanos-q2', 'کدام دو عامل باعث حرکت این جریان‌ها می‌شوند؟', '¿Qué fuerzas principales impulsan estas corrientes?', ['Los vientos constantes y las diferencias de temperatura y salinidad.', 'Los barcos comerciales y los puentes.', 'Las lluvias de otoño únicamente.'], 0, 'بند سوم به بادهای پایدار و تفاوت دما و شوری اشاره می‌کند.'),
      q('sci-b1-oceanos-q3', 'چرا ذوب سریع یخ‌ها می‌تواند به جریان‌های اقیانوسی آسیب بزند؟', '¿Por qué preocupa el deshielo acelerado a los científicos?', ['Porque altera la salinidad y puede debilitar el recorrido de la corriente.', 'Porque congela todos los ríos tropicales al instante.', 'Porque elimina las nubes de verano.'], 0, 'ذوب سریع یخ‌ها تعادل نمک را تغییر می‌دهد و جریان را ضعیف می‌کند.'),
    ],
  },

  // ===================== B1 · LITERARY =====================
  {
    id: 'lit-b1-espejo-palabras',
    level: 'B1',
    genre: 'literary',
    disciplineFa: 'جستار ادبی و فلسفه زبان',
    disciplineEs: 'Ensayo literario',
    authorOrSourceFa: 'در حال‌وهوای میگل د اونامونو',
    titleEs: 'El espejo vivo de las palabras',
    titleFa: 'آینهٔ زندهٔ واژگان و اندیشه',
    summaryFa: 'جستار ادبی دربارهٔ اینکه چگونه هر زبان تازه، دریچه‌ای نو به احساس، حافظه و جهان‌بینی ما می‌گشاید.',
    readingMinutes: 5,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'Solemos creer que primero pensamos en silencio y solo después elegimos palabras para explicar lo que ya existe en nuestra mente.',
        fa: 'ما معمولاً تصور می‌کنیم نخست در سکوت می‌اندیشیم و تنها پس از آن، واژگانی را برای بیان آنچه از پیش در ذهن داریم برمی‌گزینیم.',
      },
      {
        speaker: 'narrator',
        es: 'Sin embargo, basta intentar traducir una idea querida a otro idioma para notar que cada palabra modela la forma misma del pensamiento.',
        fa: 'اما کافی است بکوشیم اندیشه‌ای عزیز را به زبانی دیگر برگردانیم تا دریابیم که هر واژه خودِ شکل اندیشه را می‌سازد.',
      },
      {
        speaker: 'narrator',
        es: 'Hay vocablos que guardan siglos de paisaje: en ellos resuenan patios soleados, tardes de lluvia o viejas conversaciones alrededor de una mesa.',
        fa: 'واژه‌هایی هستند که قرن‌ها چشم‌انداز را در خود نگه داشته‌اند؛ در آن‌ها حیاط‌های آفتاب‌گیر، عصرهای بارانی یا گفت‌وگوهای کهن گرد یک میز طنین می‌اندازند.',
      },
      {
        speaker: 'narrator',
        es: 'Cuando aprendemos una lengua extranjera, no acumulamos simples etiquetas sobre objetos conocidos; más bien descubrimos matices que antes pasaban inadvertidos.',
        fa: 'وقتی زبانی بیگانه را می‌آموزیم، تنها برچسب‌های ساده بر چیزهای آشنا نمی‌چسبانیم؛ بلکه سایه‌روشن‌هایی را کشف می‌کنیم که پیش‌تر از چشممان پنهان بود.',
      },
      {
        speaker: 'narrator',
        es: 'Leer literatura en otra lengua se parece entonces a mirar el mundo desde una ventana distinta sin abandonar nunca nuestra propia casa interior.',
        fa: 'از این رو، خواندن ادبیات به زبانی دیگر شبیه نگریستن به جهان از پنجره‌ای تازه است، بی‌آنکه هرگز خانهٔ درونی خودمان را ترک کنیم.',
      },
    ],
    glossary: [
      { word: 'modelar', meaningFa: 'شکل دادن', pronunciation: 'مودِلار' },
      { word: 'vocablo', meaningFa: 'واژه / لفظ', pronunciation: 'بوکابلو' },
      { word: 'resonar', meaningFa: 'طنین انداختن', pronunciation: 'رِسونار' },
      { word: 'matiz', meaningFa: 'ظرافت / سایه‌روشن معنا', pronunciation: 'ماتيث' },
      { word: 'inadvertido', meaningFa: 'نادیده‌گرفته / پنهان‌مانده', pronunciation: 'اینادبِرتیدو' },
      { word: 'ajeno / extranjero', meaningFa: 'خارجی / بیگانه', pronunciation: 'اِکسترانخِرو' },
    ],
    readingQuestions: [
      q('lit-b1-palabras-q1', 'نویسنده دربارهٔ رابطهٔ واژه و اندیشه چه نتیجه‌ای می‌گیرد؟', '¿Qué concluye el texto sobre la relación entre palabra y pensamiento?', ['Que las palabras modelan la forma misma del pensamiento.', 'Que las palabras no tienen relación con las ideas.', 'Que todas las lenguas son exactamente iguales.'], 0, 'در بند دوم آمده است هر واژه شکلِ خود اندیشه را می‌سازد.'),
      q('lit-b1-palabras-q2', 'یادگیری زبان تازه چه تجربه‌ای به ما می‌دهد؟', '¿Qué aporta aprender una lengua extranjera según el ensayo?', ['Solo etiquetas rápidas para exámenes.', 'Descubrir matices que antes pasaban inadvertidos.', 'Olvidar por completo la lengua materna.'], 1, 'متن می‌گوید زبان تازه سایه‌روشن‌های پنهانِ معنا را آشکار می‌کند.'),
      q('lit-b1-palabras-q3', 'خواندن ادبیات در زبان دیگر در پایان به چه تشبیه شده است؟', '¿Con qué se compara leer literatura en otra lengua?', ['Con mirar el mundo desde una ventana distinta.', 'Con cerrar una puerta para siempre.', 'Con memorizar un diccionario entero.'], 0, 'در بند پایانی به نگریستن از پنجره‌ای متفاوت تشبیه شده است.'),
    ],
  },
  {
    id: 'lit-b1-lluvia-cristales',
    level: 'B1',
    genre: 'literary',
    disciplineFa: 'رمانتیسیسم اسپانیا',
    disciplineEs: 'Prosa romántica',
    authorOrSourceFa: 'با الهام از گوستاوو آدولفو بکر',
    titleEs: 'La música secreta tras los cristales',
    titleFa: 'موسیقی پنهانِ باران پشت پنجره‌ها',
    summaryFa: 'قطعه‌ای رمانتیک دربارهٔ خاطره‌های صوتی، غروب بارانی، صدای ناقوس و خیال‌انگیزی شعر.',
    readingMinutes: 5,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'Cuando la lluvia de noviembre golpea con insistencia los cristales del balcón, la ciudad entera parece volverse hacia su propio interior.',
        fa: 'وقتی باران نوامبر پیوسته بر شیشه‌های بالکن می‌کوبد، گویی تمام شهر به درون خویشتن بازمی‌گردد.',
      },
      {
        speaker: 'narrator',
        es: 'Las farolas recién encendidas dibujan reflejos temblorosos sobre el asfalto húmedo, como si las calles guardaran espejos olvidados.',
        fa: 'چراغ‌های خیابانی که تازه روشن شده‌اند، بازتاب‌هایی لرزان بر آسفالت خیس می‌کشند؛ گویی خیابان‌ها آینه‌های فراموش‌شده‌ای را نگه داشته‌اند.',
      },
      {
        speaker: 'narrator',
        es: 'En la penumbra del estudio, una página abierta espera desde hace horas mientras el viento hace vibrar suavemente las persianas.',
        fa: 'در نیمه‌تاریکی اتاق مطالعه، صفحه‌ای گشوده ساعت‌هاست انتظار می‌کشد، در حالی که باد کرکره‌ها را به‌آرامی به لرزه درمی‌آورد.',
      },
      {
        speaker: 'narrator',
        es: 'A veces un sonido sencillo —una campana lejana o una gota constante— despierta recuerdos que creíamos dormidos para siempre.',
        fa: 'گاه صدایی ساده —ناقصِ دور یا چکه‌ای یکنواخت— خاطراتی را بیدار می‌کند که می‌پنداشتیم برای همیشه به خواب رفته‌اند.',
      },
      {
        speaker: 'narrator',
        es: 'Quizá la poesía nazca justamente en ese instante breve en que lo visible y lo invisible se tocan en silencio.',
        fa: 'شاید شعر دقیقاً در همان لحظهٔ کوتاهی زاده شود که امر مرئی و نامرئی در سکوت با هم تلاقی می‌کنند.',
      },
    ],
    glossary: [
      { word: 'cristal', meaningFa: 'شیشهٔ پنجره', pronunciation: 'کریستال' },
      { word: 'farola', meaningFa: 'چراغ خیابان', pronunciation: 'فارولا' },
      { word: 'tembloroso', meaningFa: 'لرزان', pronunciation: 'تِمبلوروسو' },
      { word: 'penumbra', meaningFa: 'نیمه‌تاریکی / سایه‌روشن', pronunciation: 'پِنومبرا' },
      { word: 'persiana', meaningFa: 'کرکرهٔ پنجره', pronunciation: 'پِرسیانا' },
      { word: 'campana', meaningFa: 'ناقوس / زنگ', pronunciation: 'کامپانا' },
    ],
    readingQuestions: [
      q('lit-b1-cristales-q1', 'چراغ‌های خیابان روی آسفالت خیس چه صحنه‌ای می‌سازند؟', '¿Qué efecto producen las farolas sobre el asfalto húmedo?', ['Reflejos temblorosos como espejos olvidados.', 'Sombras secas de mediodía.', 'Nubes de polvo blanco.'], 0, 'بند دوم از بازتاب‌های لرزان شبیه آینه‌های فراموش‌شده یاد می‌کند.'),
      q('lit-b1-cristales-q2', 'یک صدای ساده چه تأثیری در متن دارد؟', '¿Qué provoca a veces un sonido sencillo como una campana lejana?', ['Despierta recuerdos que parecían dormidos.', 'Apaga todas las luces de la calle.', 'Rompe los cristales del balcón.'], 0, 'در بند چهارم آمده که صداهای ساده خاطرات خفته را بیدار می‌کنند.'),
      q('lit-b1-cristales-q3', 'شعر از نگاه نویسنده در چه لحظه‌ای زاده می‌شود؟', '¿Cuándo nace la poesía según el último párrafo?', ['Cuando lo visible y lo invisible se tocan en silencio.', 'Cuando hay mucho ruido en el mercado.', 'Solo al terminar una tormenta de verano.'], 0, 'در لحظهٔ تماس بی‌صدای جهان مرئی و نامرئی.'),
    ],
  },

  // ===================== B2 · SCIENTIFIC =====================
  {
    id: 'sci-b2-relatividad-gps',
    level: 'B2',
    genre: 'scientific',
    disciplineFa: 'فیزیک مدرن و نسبیت',
    disciplineEs: 'Física moderna',
    authorOrSourceFa: 'مقاله علمی پیشرفته',
    titleEs: 'La relatividad del tiempo en tu teléfono',
    titleFa: 'نسبیت زمان در جیب شما: راز دقت GPS',
    summaryFa: 'توضیح پیشرفته دربارهٔ اینکه چرا ماهواره‌های موقعیت‌یاب بدون اصلاح معادلات نسبیت انیشتین روزانه کیلومترها خطا می‌کردند.',
    readingMinutes: 6,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'Cuando consultamos un mapa en el teléfono para encontrar una calle desconocida, rara vez imaginamos que estamos utilizando una consecuencia práctica de la física relativista.',
        fa: 'وقتی برای پیداکردن خیابانی ناآشنا به نقشهٔ گوشی نگاه می‌کنیم، به‌ندرت تصور می‌کنیم که در حال بهره‌برداری از یک پیامد عملی فیزیک نسبیتی هستیم.',
      },
      {
        speaker: 'narrator',
        es: 'El sistema GPS calcula nuestra posición midiendo el tiempo exacto que tarda una señal de radio en viajar desde varios satélites en órbita hasta nuestro receptor.',
        fa: 'سامانهٔ GPS موقعیت ما را با اندازه‌گیری زمان دقیقی محاسبه می‌کند که طول می‌کشد یک سیگنال رادیویی از چند ماهواره در مدار به گیرندهٔ ما برسد.',
      },
      {
        speaker: 'narrator',
        es: 'Dado que la luz recorre unos trescientos mil kilómetros por segundo, un error mínimo de apenas unos microsegundos provocaría una desviación de kilómetros enteros sobre el mapa.',
        fa: 'از آنجا که نور در هر ثانیه حدود سیصد هزار کیلومتر را می‌پیماید، خطایی بسیار کوچک در حد چند میکروثانیه باعث انحرافی چندکیلومتری روی نقشه می‌شود.',
      },
      {
        speaker: 'narrator',
        es: 'Según Einstein, los relojes atómicos a bordo de los satélites sufren dos efectos opuestos: su alta velocidad los retrasa ligeramente, pero la menor gravedad en órbita los acelera mucho más.',
        fa: 'طبق نظریهٔ انیشتین، ساعت‌های اتمیِ روی ماهواره‌ها دو اثر متضاد را تجربه می‌کنند: سرعت زیادشان آن‌ها را اندکی کند می‌کند، اما گرانش کمتر در مدار آن‌ها را بسیار بیشتر تند می‌کند.',
      },
      {
        speaker: 'narrator',
        es: 'El resultado neto es que el tiempo en los satélites avanza unas treinta y ocho millonésimas de segundo más rápido cada día; si los ingenieros no corrigieran esa diferencia, la navegación moderna dejaría de ser fiable.',
        fa: 'برآیند نهایی این است که زمان در ماهواره‌ها هر روز حدود ۳۸ میلیونیم ثانیه سریع‌تر می‌گذرد؛ اگر مهندسان این اختلاف را اصلاح نمی‌کردند، ناوبری مدرن دیگر قابل اعتماد نبود.',
      },
    ],
    glossary: [
      { word: 'órbita', meaningFa: 'مدار فضایی', pronunciation: 'اوربیتا' },
      { word: 'microsegundo', meaningFa: 'میکروثانیه', pronunciation: 'میکروسِگوندو' },
      { word: 'desviación', meaningFa: 'انحراف / خطا', pronunciation: 'دِسبیاثیون' },
      { word: 'reloj atómico', meaningFa: 'ساعت اتمی', pronunciation: 'رِلوخ آتومیکو' },
      { word: 'gravedad', meaningFa: 'گرانش / جاذبه', pronunciation: 'گرابِداد' },
      { word: 'fiable', meaningFa: 'قابل اعتماد', pronunciation: 'فیابله' },
    ],
    readingQuestions: [
      q('sci-b2-gps-q1', 'چرا خطای زمانیِ چند میکروثانیه‌ای در GPS مشکل بزرگی ایجاد می‌کند؟', '¿Por qué un error de unos pocos microsegundos provoca un gran fallo en el GPS?', ['Porque la señal viaja a la velocidad de la luz y se convierte en kilómetros de error.', 'Porque la batería del teléfono se agota en segundos.', 'Porque los satélites pierden su color blanco.'], 0, 'بند سوم توضیح می‌دهد سرعت بسیار بالای نور خطای زمانی کوچک را به انحراف چندکیلومتری تبدیل می‌کند.'),
      q('sci-b2-gps-q2', 'کاهش گرانش در مدار چه اثری روی ساعت‌های ماهواره دارد؟', '¿Qué efecto tiene la menor gravedad en órbita sobre los relojes del satélite?', ['Los acelera más de lo que la velocidad los retrasa.', 'Los detiene por completo durante la noche.', 'No tiene ningún efecto medible.'], 0, 'گرانش کمتر ساعت‌ها را تندتر می‌کند، به‌طوری که برآیند نهایی جلو افتادن زمان است.'),
      q('sci-b2-gps-q3', 'بدون اصلاح معادلات نسبیت چه اتفاقی می‌افتاد؟', '¿Qué ocurriría si los ingenieros no corrigieran la diferencia relativista?', ['El sistema dejaría de ser fiable para navegar con precisión.', 'Los mapas cambiarían de idioma automáticamente.', 'Las señales sonarían como música.'], 0, 'در بند آخر آمده بدون این اصلاح، ناوبری مدرن قابل اعتماد نمی‌ماند.'),
    ],
  },
  {
    id: 'sci-b2-ia-lenguaje',
    level: 'B2',
    genre: 'scientific',
    disciplineFa: 'علوم شناختی و هوش مصنوعی',
    disciplineEs: 'Ciencia Cognitiva e IA',
    authorOrSourceFa: 'مقاله علمی پیشرفته',
    titleEs: 'Modelos lingüísticos y el significado humano',
    titleFa: 'مدل‌های زبانی و مرزهای فهم انسانی',
    summaryFa: 'بررسی دقیق تفاوت پردازش آماری واژگان در سامانه‌های هوشمند با درک زیسته، بافت اجتماعی و تجربهٔ حسی انسان.',
    readingMinutes: 6,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'En los últimos años, los sistemas capaces de redactar textos complejos y traducir idiomas en cuestión de segundos han transformado la manera en que interactuamos con la información.',
        fa: 'در سال‌های اخیر، سامانه‌هایی که می‌توانند متن‌های پیچیده بنویسند و زبان‌ها را در چند ثانیه ترجمه کنند، شیوهٔ تعامل ما با اطلاعات را دگرگون کرده‌اند.',
      },
      {
        speaker: 'narrator',
        es: 'Su funcionamiento se apoya en analizar miles de millones de oraciones para calcular qué palabras suelen aparecer juntas en contextos determinados.',
        fa: 'کارکرد آن‌ها بر تحلیل میلیاردها جمله تکیه دارد تا محاسبه کنند کدام واژه‌ها معمولاً در بافت‌های معینی در کنار هم ظاهر می‌شوند.',
      },
      {
        speaker: 'narrator',
        es: 'No obstante, muchos lingüistas y filósofos recuerdan que predecir con brillantez una secuencia verbal no equivale necesariamente a comprender el mundo físico.',
        fa: 'با این حال، بسیاری از زبان‌شناسان و فیلسوفان یادآوری می‌کنند که پیش‌بینی درخشان یک توالی زبانی الزاماً به معنای درک جهان فیزیکی نیست.',
      },
      {
        speaker: 'narrator',
        es: 'Mientras una máquina maneja patrones estadísticos de enorme escala, un hablante humano asocia cada término con sensaciones reales, recuerdos personales y acuerdos culturales.',
        fa: 'در حالی که ماشین الگوهای آماری عظیم را مدیریت می‌کند، یک گویشور انسان هر اصطلاح را به حس‌های واقعی، خاطرات شخصی و قراردادهای فرهنگی پیوند می‌زند.',
      },
      {
        speaker: 'narrator',
        es: 'Comprender esta distinción permite aprovechar estas herramientas con sentido crítico, sin olvidar que la responsabilidad del juicio y de la intención sigue perteneciendo a las personas.',
        fa: 'درک این تمایز به ما امکان می‌دهد با نگاه انتقادی از این ابزارها بهره ببریم، بی‌آنکه فراموش کنیم مسئولیت قضاوت و نیت همچنان از آنِ انسان‌هاست.',
      },
    ],
    glossary: [
      { word: 'redactar', meaningFa: 'نگارش / تدوین کردن', pronunciation: 'رِداکتار' },
      { word: 'secuencia', meaningFa: 'توالی / زنجیره', pronunciation: 'سِکوئِنثیا' },
      { word: 'patrón estadístico', meaningFa: 'الگوی آماری', pronunciation: 'پاترون اِستادیستیکو' },
      { word: 'sensación', meaningFa: 'احساس / ادراک حسی', pronunciation: 'سِنساثیون' },
      { word: 'distinción', meaningFa: 'تمایز / تفاوت', pronunciation: 'دیستینثیون' },
      { word: 'sentido crítico', meaningFa: 'نگاه نقادانه', pronunciation: 'سِنتیدو کریتیکو' },
    ],
    readingQuestions: [
      q('sci-b2-ia-q1', 'اساس کار مدل‌های زبانی در متن چگونه توصیف شده است؟', '¿En qué se apoya principalmente el funcionamiento de estos modelos?', ['En analizar millones de oraciones para calcular probabilidades contextuales.', 'En sentir emociones humanas reales antes de responder.', 'En imprimir diccionarios en papel.'], 0, 'در بند دوم تحلیل آماری میلیاردها جمله و هم‌نشینی واژه‌ها توضیح داده شده است.'),
      q('sci-b2-ia-q2', 'انسان چه چیزی را به واژه‌ها پیوند می‌دهد که در ماشین وجود ندارد؟', '¿Con qué asocia un hablante humano cada palabra?', ['Con sensaciones reales, recuerdos personales y cultura.', 'Únicamente con números binarios.', 'Con cables eléctricos de alta tensión.'], 0, 'بند چهارم به حس واقعی، خاطرهٔ شخصی و قراردادهای فرهنگی اشاره می‌کند.'),
      q('sci-b2-ia-q3', 'نتیجه‌گیری نویسنده دربارهٔ استفاده از این ابزارها چیست؟', '¿Cuál es la conclusión del último párrafo?', ['Aprovecharlas con sentido crítico sabiendo que el juicio es humano.', 'Prohibir toda tecnología de traducción.', 'Sustituir por completo a los profesores y escritores.'], 0, 'در بند پایانی تأکید می‌شود باید با نگاه نقادانه از آن‌ها استفاده کرد و مسئولیت قضاوت انسانی را حفظ نمود.'),
    ],
  },

  // ===================== B2 · LITERARY =====================
  {
    id: 'lit-b2-caminos-castilla',
    level: 'B2',
    genre: 'literary',
    disciplineFa: 'شعر و نثر نسل ۹۸ اسپانیا',
    disciplineEs: 'Generación del 98',
    authorOrSourceFa: 'ادای احترام به آنتونیو ماچادو',
    titleEs: 'La senda abierta sobre la meseta',
    titleFa: 'راهِ گشوده بر فلات کاستیا',
    summaryFa: 'تأمل ادبی با لحن فلسفی و شاعرانه در حال‌وهوای آثار آنتونیو ماچادو دربارهٔ مسیر زندگی، تجربه و زمان.',
    readingMinutes: 6,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'Quien recorre las tierras altas de Castilla al amanecer advierte enseguida que el paisaje no busca impresionar con adornos fáciles, sino con una austeridad serena.',
        fa: 'هر که سحرگاهان از بلندی‌های کاستیا بگذرد، بی‌درنگ درمی‌یابد که این چشم‌انداز در پی تحت‌تأثیرقراردادن با زرق‌وبرق ساده نیست، بلکه با سادگی و وقاری آرام سخن می‌گوید.',
      },
      {
        speaker: 'narrator',
        es: 'Los campos ocres, los álamos junto al río y las encinas solitarias parecen dialogar con el silencio del viajero mucho antes de que pronuncie palabra alguna.',
        fa: 'کشتزارهای اخرایی، سپیدارهای کنار رود و درختان بلوطِ تنها، گویی بسیار پیش از آنکه مسافر کلامی بر زبان بیاورد، با سکوت او گفت‌وگو می‌کنند.',
      },
      {
        speaker: 'narrator',
        es: 'En esa tradición literaria que nació a finales del siglo XIX, caminar no significaba simplemente desplazarse de un punto a otro, sino interrogar la propia existencia.',
        fa: 'در آن سنت ادبی که در پایان قرن نوزدهم شکل گرفت، قدم‌زدن تنها به معنای جابه‌جایی از نقطه‌ای به نقطهٔ دیگر نبود، بلکه پرسشگری از هستی خویش به شمار می‌رفت.',
      },
      {
        speaker: 'narrator',
        es: 'No existe un mapa definitivo trazado de antemano: el camino se dibuja precisamente con las decisiones, las dudas y las huellas de quien se atreve a andar.',
        fa: 'نقشهٔ قطعی و ازپیش‌کشیده‌شده‌ای در کار نیست؛ راه دقیقاً با تصمیم‌ها، تردیدها و جای پای کسی ترسیم می‌شود که جرات گام‌برداشتن دارد.',
      },
      {
        speaker: 'narrator',
        es: 'Al caer la tarde, cuando la luz dorada alarga las sombras sobre la llanura, el viajero comprende que volver la vista atrás sirve solo para entender cuánto ha cambiado su mirada.',
        fa: 'هنگام غروب، وقتی نور طلایی سایه‌ها را بر دشت دراز می‌کند، مسافر درمی‌یابد که نگاه‌کردن به پشت سر فقط برای آن است که بفهمد نگاه خودش تا چه اندازه دگرگون شده است.',
      },
    ],
    glossary: [
      { word: 'meseta', meaningFa: 'فلات', pronunciation: 'مِسِتا' },
      { word: 'austeridad', meaningFa: 'سادگیِ باوقار / پرهیز از تجمل', pronunciation: 'آئوستِریداد' },
      { word: 'encina', meaningFa: 'درخت بلوط همیشه‌سبز', pronunciation: 'اِنثینا' },
      { word: 'trazar', meaningFa: 'ترسیم کردن / نقشه کشیدن', pronunciation: 'تراثـار' },
      { word: 'atreverse', meaningFa: 'جرئت کردن', pronunciation: 'آترِبِرسه' },
      { word: 'mirada', meaningFa: 'نگاه / نگرش', pronunciation: 'میرادا' },
    ],
    readingQuestions: [
      q('lit-b2-castilla-q1', 'چشم‌انداز فلات کاستیا در آغاز متن چگونه توصیف شده است؟', '¿Cómo describe el texto el paisaje de Castilla al amanecer?', ['Con una austeridad serena y sin adornos fáciles.', 'Como una selva ruidosa llena de luces.', 'Como una costa cubierta de hielo.'], 0, 'بند اول به سادگی باوقار و آرامش دشت کاستیا اشاره دارد.'),
      q('lit-b2-castilla-q2', 'در این سنت ادبی «راه» چگونه شکل می‌گیرد؟', '¿Cómo se construye el camino según el texto?', ['Con las decisiones, dudas y huellas de quien camina.', 'Mediante mapas oficiales entregados al nacer.', 'Solo cuando termina el viaje.'], 0, 'در بند چهارم آمده راه با گام‌ها، تردیدها و تصمیم‌های رهگذر ساخته می‌شود (اشاره به شعر مشهور ماچادو).'),
      q('lit-b2-castilla-q3', 'نگاه به گذشته در پایان متن چه کارکردی دارد؟', '¿Para qué sirve volver la vista atrás al caer la tarde?', ['Para notar cuánto ha cambiado la propia mirada.', 'Para arrepentirse de haber salido de casa.', 'Para medir la distancia exacta en kilómetros.'], 0, 'بند آخر می‌گوید بازنگریستن به پشت سر نشان می‌دهد نگاه خود مسافر چقدر تغییر کرده است.'),
    ],
  },
  {
    id: 'lit-b2-biblioteca-memoria',
    level: 'B2',
    genre: 'literary',
    disciplineFa: 'نقد و جستار ادبی',
    disciplineEs: 'Crítica y Ensayo',
    authorOrSourceFa: 'جستار ادبی در ستایش کتاب',
    titleEs: 'La biblioteca como memoria compartida',
    titleFa: 'کتابخانه همچون حافظهٔ مشترک بشریت',
    summaryFa: 'نگاهی ادبی به تداوم اندیشه از طومارهای کهن تا کتابخانه‌های مدرن و گفت‌وگوی بی‌زمان نویسنده و خواننده.',
    readingMinutes: 6,
    paragraphs: [
      {
        speaker: 'narrator',
        es: 'Entrar en una biblioteca antigua produce siempre una sensación singular: el silencio no está vacío, sino habitado por miles de voces que aguardan ser leídas.',
        fa: 'ورود به کتابخانه‌ای کهن همیشه حسی یگانه پدید می‌آورد: سکوت آنجا تهی نیست، بلکه هزاران صدا در آن سکنی گزیده‌اند که در انتظار خوانده‌شدن هستند.',
      },
      {
        speaker: 'narrator',
        es: 'Desde los manuscritos copiados a la luz de una vela hasta las ediciones contemporáneas, cada libro representa un puente frágil pero obstinado contra el olvido.',
        fa: 'از دست‌نوشته‌های استنساخ‌شده در نور شمع گرفته تا چاپ‌های معاصر، هر کتاب پلی شکننده اما سرسخت در برابر فراموشی است.',
      },
      {
        speaker: 'narrator',
        es: 'Lo asombroso de la lectura consiste en su intimidad paradójica: un autor de otro siglo puede hablarnos al oído con mayor claridad que alguien sentado en la mesa vecina.',
        fa: 'شگفتی خواندن در صمیمیت متناقض آن نهفته است: نویسنده‌ای از قرنی دیگر می‌تواند روشن‌تر از کسی که سر میز کناری نشسته در گوش ما سخن بگوید.',
      },
      {
        speaker: 'narrator',
        es: 'Cada lector aporta además su propia historia al margen de las páginas, de modo que ninguna obra permanece idéntica a sí misma a lo largo del tiempo.',
        fa: 'افزون بر این، هر خواننده داستان زندگی خودش را در حاشیهٔ صفحه‌ها می‌افزاید؛ به گونه‌ای که هیچ اثری در گذر زمان دقیقاً همانند روز نخست باقی نمی‌ماند.',
      },
      {
        speaker: 'narrator',
        es: 'Cuidar estos espacios públicos donde el saber circula libremente significa defender el derecho de futuras generaciones a dialogar con quienes las precedieron.',
        fa: 'نگهداری از این فضاهای همگانی که دانش در آن‌ها آزادانه جریان دارد، به معنای دفاع از حق نسل‌های آینده برای گفت‌وگو با پیشینیان خود است.',
      },
    ],
    glossary: [
      { word: 'manuscrito', meaningFa: 'نسخهٔ خطی / دست‌نوشته', pronunciation: 'مانوسکریتو' },
      { word: 'obstinado', meaningFa: 'سرسخت / پایدار', pronunciation: 'اوبستینادو' },
      { word: 'intimidad', meaningFa: 'صمیمیت / خلوت', pronunciation: 'اینتیمیداد' },
      { word: 'paradójico', meaningFa: 'متناقض‌نما / پارادوکسیکال', pronunciation: 'پارادوخیکو' },
      { word: 'al margen', meaningFa: 'در حاشیه', pronunciation: 'آل مارخِن' },
      { word: 'preceder', meaningFa: 'پیش‌تر بودن / مقدم بودن', pronunciation: 'پرِثِدِر' },
    ],
    readingQuestions: [
      q('lit-b2-biblioteca-q1', 'سکوت یک کتابخانهٔ کهن چگونه توصیف شده است؟', '¿Cómo describe el texto el silencio de una biblioteca antigua?', ['Como un silencio habitado por miles de voces que esperan ser leídas.', 'Como un lugar frío sin ningún interés humano.', 'Como un ruido molesto de máquinas modernas.'], 0, 'در بند اول آمده سکوت تهی نیست بلکه مملو از صداهایی در انتظار خوانده‌شدن است.'),
      q('lit-b2-biblioteca-q2', 'چرا هیچ اثر ادبی در طول زمان کاملاً یکسان باقی نمی‌ماند؟', '¿Por qué ninguna obra permanece exactamente idéntica con el tiempo?', ['Porque cada lector aporta su propia historia y lectura.', 'Porque la tinta desaparece cada diez años.', 'Porque los autores reescriben sus libros cada noche.'], 0, 'بند چهارم توضیح می‌دهد هر خواننده تجربه و برداشت خودش را به اثر اضافه می‌کند.'),
      q('lit-b2-biblioteca-q3', 'پاسداری از کتابخانه‌های عمومی چه ارزشی دارد؟', '¿Qué significa proteger las bibliotecas públicas según la conclusión?', ['Defender el derecho de futuras generaciones a dialogar con el pasado.', 'Guardar libros cerrados bajo llave.', 'Evitar que nadie hable en voz alta nunca.'], 0, 'دفاع از حق نسل‌های آینده برای گفت‌وگو با اندیشهٔ پیشینیان.'),
    ],
  },
];

export function filterAcademicTexts(
  texts: StoryItem[],
  options: {
    genre?: AcademicGenreFilter;
    level?: 'ALL' | CefrLevel;
    query?: string;
  }
): StoryItem[] {
  const genre = options.genre ?? 'ALL';
  const level = options.level ?? 'ALL';
  const cleanQuery = (options.query ?? '').trim().toLowerCase();

  return texts.filter((item) => {
    if (genre !== 'ALL' && item.genre !== genre) return false;
    if (level !== 'ALL' && item.level !== level) return false;
    if (!cleanQuery) return true;
    const haystack = [
      item.titleEs,
      item.titleFa,
      item.summaryFa,
      item.disciplineFa || '',
      item.disciplineEs || '',
      item.authorOrSourceFa || '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(cleanQuery);
  });
}

export function groupTextsByLevel(
  texts: StoryItem[]
): Array<{ level: CefrLevel; items: StoryItem[] }> {
  return CEFR_LEVEL_ORDER.map((level) => ({
    level,
    items: texts.filter((item) => item.level === level),
  })).filter((group) => group.items.length > 0);
}

export function isAcademicLibraryItem(item: Pick<StoryItem, 'genre'>): boolean {
  return item.genre === 'scientific' || item.genre === 'literary';
}

export function mergeAcademicLibraryTexts(
  builtInTexts: StoryItem[],
  customItems: StoryItem[],
  hiddenIds: string[] = []
): StoryItem[] {
  const hiddenSet = new Set(hiddenIds);
  const builtInIds = new Set(builtInTexts.map((item) => item.id));
  const customAcademic = customItems.filter(isAcademicLibraryItem);
  const overrideMap = new Map<string, StoryItem>();
  const standaloneCustom: StoryItem[] = [];

  for (const item of customAcademic) {
    if (builtInIds.has(item.id)) {
      overrideMap.set(item.id, item);
    } else if (!hiddenSet.has(item.id)) {
      standaloneCustom.push(item);
    }
  }

  const mergedBuiltIns = builtInTexts
    .filter((item) => !hiddenSet.has(item.id))
    .map((item) => overrideMap.get(item.id) ?? item);

  return [...standaloneCustom, ...mergedBuiltIns];
}

export interface AcademicCoverCategoryMeta {
  id: AcademicCoverCategory;
  genre: 'scientific' | 'literary';
  labelFa: string;
  labelEs: string;
  labelEn: string;
  gradientClass: string;
  accentHex: string;
}

export const ACADEMIC_COVER_CATEGORY_META: Record<AcademicCoverCategory, AcademicCoverCategoryMeta> = {
  'sci-physics': {
    id: 'sci-physics',
    genre: 'scientific',
    labelFa: 'فیزیک، نور و انرژی',
    labelEs: 'Física, Óptica y Energía',
    labelEn: 'Physics, Optics & Energy',
    gradientClass: 'from-[#091326] via-[#0F2442] to-[#132F54]',
    accentHex: '#06B6D4',
  },
  'sci-space': {
    id: 'sci-space',
    genre: 'scientific',
    labelFa: 'نجوم، فضا و نسبیت',
    labelEs: 'Astronomía, Espacio y Relatividad',
    labelEn: 'Astronomy, Space & Relativity',
    gradientClass: 'from-[#080B1E] via-[#131C42] to-[#1F2A5E]',
    accentHex: '#818CF8',
  },
  'sci-computing': {
    id: 'sci-computing',
    genre: 'scientific',
    labelFa: 'هوش مصنوعی و فناوری',
    labelEs: 'IA, Computación y Tecnología',
    labelEn: 'AI, Computing & Tech',
    gradientClass: 'from-[#07131E] via-[#0D2538] to-[#133A52]',
    accentHex: '#38BDF8',
  },
  'sci-earth': {
    id: 'sci-earth',
    genre: 'scientific',
    labelFa: 'علوم زمین و اقلیم',
    labelEs: 'Ciencias de la Tierra y Clima',
    labelEn: 'Earth & Climate Science',
    gradientClass: 'from-[#0B222E] via-[#13404E] to-[#1D5B69]',
    accentHex: '#14B8A6',
  },
  'sci-ocean': {
    id: 'sci-ocean',
    genre: 'scientific',
    labelFa: 'اقیانوس‌شناسی و دریاها',
    labelEs: 'Oceanografía y Vida Marina',
    labelEn: 'Oceanography & Marine Life',
    gradientClass: 'from-[#04182B] via-[#093252] to-[#0E4B75]',
    accentHex: '#22D3EE',
  },
  'sci-botany': {
    id: 'sci-botany',
    genre: 'scientific',
    labelFa: 'گیاه‌شناسی و بوم‌شناسی',
    labelEs: 'Botánica y Ecología',
    labelEn: 'Botany & Ecology',
    gradientClass: 'from-[#0B2418] via-[#144029] to-[#1E5C3B]',
    accentHex: '#4ADE80',
  },
  'sci-biology': {
    id: 'sci-biology',
    genre: 'scientific',
    labelFa: 'زیست‌شناسی و علوم اعصاب',
    labelEs: 'Biología y Neurociencia',
    labelEn: 'Biology & Neuroscience',
    gradientClass: 'from-[#0F241B] via-[#1A3D2E] to-[#23523D]',
    accentHex: '#34D399',
  },
  'lit-classic': {
    id: 'lit-classic',
    genre: 'literary',
    labelFa: 'ادبیات و میراث کلاسیک',
    labelEs: 'Narrativa y Clásicos',
    labelEn: 'Classic Fiction & Heritage',
    gradientClass: 'from-[#2A1B12] via-[#4A2E1B] to-[#6B4323]',
    accentHex: '#D97706',
  },
  'lit-poetry': {
    id: 'lit-poetry',
    genre: 'literary',
    labelFa: 'شعر و نثر شاعرانه',
    labelEs: 'Poesía y Prosa Lírica',
    labelEn: 'Poetry & Lyrical Prose',
    gradientClass: 'from-[#14172E] via-[#1F274D] to-[#2D3669]',
    accentHex: '#A78BFA',
  },
  'lit-essay': {
    id: 'lit-essay',
    genre: 'literary',
    labelFa: 'جستار، فلسفه و کتاب‌شناسی',
    labelEs: 'Ensayo, Filosofía y Crítica',
    labelEn: 'Essays, Philosophy & Letters',
    gradientClass: 'from-[#261D17] via-[#3F3025] to-[#574232]',
    accentHex: '#F59E0B',
  },
  'lit-travel': {
    id: 'lit-travel',
    genre: 'literary',
    labelFa: 'سفرنامه و روایت معاصر',
    labelEs: 'Relato Contemporáneo y Viaje',
    labelEn: 'Travel & Contemporary Fiction',
    gradientClass: 'from-[#23191A] via-[#3D2726] to-[#5A3730]',
    accentHex: '#FB923C',
  },
  'lit-chronicle': {
    id: 'lit-chronicle',
    genre: 'literary',
    labelFa: 'نثر توصیفی و زیست‌بوم اسپانیا',
    labelEs: 'Crónica y Costumbrismo',
    labelEn: 'Chronicles & Spanish Life',
    gradientClass: 'from-[#291A12] via-[#472C1C] to-[#633D26]',
    accentHex: '#FBBF24',
  },
};

export const ACADEMIC_COVER_CATEGORIES = Object.keys(
  ACADEMIC_COVER_CATEGORY_META
) as AcademicCoverCategory[];

const BUILTIN_ACADEMIC_CATEGORY_MAP: Record<string, AcademicCoverCategory> = {
  'sci-a1-ciclo-agua': 'sci-earth',
  'sci-a1-plantas-respiran': 'sci-botany',
  'sci-a2-luz-arcoiris': 'sci-physics',
  'sci-a2-abejas-polinizacion': 'sci-botany',
  'sci-b1-memoria-cerebro': 'sci-biology',
  'sci-b1-corrientes-oceanicas': 'sci-ocean',
  'sci-b2-relatividad-gps': 'sci-space',
  'sci-b2-ia-lenguaje': 'sci-computing',
  'lit-a1-molinos-mancha': 'lit-classic',
  'lit-a1-luna-olivar': 'lit-poetry',
  'lit-a2-cartas-pueblo': 'lit-chronicle',
  'lit-a2-reloj-estacion': 'lit-travel',
  'lit-b1-espejo-palabras': 'lit-essay',
  'lit-b1-lluvia-cristales': 'lit-poetry',
  'lit-b2-caminos-castilla': 'lit-classic',
  'lit-b2-biblioteca-memoria': 'lit-essay',
};

const ACADEMIC_CATEGORY_PATTERNS: Array<{
  category: AcademicCoverCategory;
  pattern: RegExp;
}> = [
  {
    category: 'sci-physics',
    pattern:
      /(físic|óptic|luz\b|prisma|arcoíris|refracc|cuántic|átomo|electr|energía|láser|mecánic|termodinám|فیزیک|اپتیک|نور|منشور|رنگین‌کمان|کوانتوم|اتم|الکتری|انرژی|لیزر|مکانیک|physics|optics|prism|quantum|energy|mechanics)/gi,
  },
  {
    category: 'sci-space',
    pattern:
      /(relativ|einstein|satélite|gps|órbita|espacio|espacial|astronom|astrofís|estrella|galax|planeta|universo|agujero negro|cosmos|telescop|نسبیت|ماهواره|مدار|فضا|نجوم|ستاره|کهکشان|سیاره|سیاه‌چاله|تلسکوپ|کیهان|space|astronomy|relativity|satellite|galaxy|universe|planet|orbit)/gi,
  },
  {
    category: 'sci-computing',
    pattern:
      /(inteligencia artificial|\bia\b|algoritmo|comput|software|robot|modelo lingüístico|datos|red neuronal|código|digital|programac|tecnolog|هوش مصنوعی|الگوریتم|کامپیوتر|رایانه|ربات|مدل زبانی|داده|برنامه‌نویسی|دیجیتال|فناوری|artificial intelligence|algorithm|computing|software|robot|machine learning|technology)/gi,
  },
  {
    category: 'sci-earth',
    pattern:
      /(tierra|agua\b|ciclo del agua|evapor|nube|lluvia|nieve|río|lago|glaciar|clima|meteorolog|atmósfer|geolog|volcán|terremoto|tectón|mineral|montaña|desierto|hidrolog|زمین‌شناسی|اقلیم|چرخهٔ? آب|تبخیر|ابر|باران|برف|یخچال|هواشناسی|اتمسفر|جو\b|آتشفشان|زلزله|جغرافیا|earth|water cycle|evaporation|climate|geology|atmosphere|glacier|volcano)/gi,
  },
  {
    category: 'sci-ocean',
    pattern:
      /(océano|oceanograf|mar\b|marino|corriente marina|corriente del atlántico|salinidad|arrecife|ballena|tiburón|profundidad marina|marea|اقیانوس|اقیانوس‌شناسی|دریا|جریان دریایی|شوری آب|مرجان|موجودات دریایی|جزر و مد|ocean|oceanography|marine|current|reef|whale|deep sea)/gi,
  },
  {
    category: 'sci-botany',
    pattern:
      /(botánic|plant|hoja|raíz|tallo|fotosíntesis|flor|polen|poliniz|abeja|insect|ecolog|ecosistem|bosque|selva|árbol|semilla|گیاه|گیاه‌شناسی|فتوسنتز|برگ|ریشه|زنبور|گرده‌افشانی|حشره|بوم‌شناسی|اکوسیستم|جنگل|درخت|بذر|botany|plant|photosynthesis|bee|pollinat|ecology|ecosystem|forest)/gi,
  },
  {
    category: 'sci-biology',
    pattern:
      /(biolog|oxígeno|célula|genétic|adn|cerebro|neuro|sinapsis|hipocampo|recuerdo|memoria|medicin|anatom|salud|organismo|bacteria|virus|evoluc|corazón|زیست|اکسیژن|سلول|ژنتیک|مغز|اعصاب|نورون|شناخت|حافظه|پزشکی|سلامت|آناتومی|تکامل|قلب|biology|cell|genetics|brain|neuroscience|medicine|memory|health)/gi,
  },
  {
    category: 'lit-classic',
    pattern:
      /(clásic|quijote|mancha|molino|cervantes|castilla|meseta|generación del 98|machado|caballero|siglo de oro|epopeya|mitolog|کلاسیک|لامانچا|کاستیا|فلات|آسیاب|سروانتس|شوالیه|حماسه|اسطوره|عصر طلایی|classic|quixote|cervantes|heritage|epic|golden age)/gi,
  },
  {
    category: 'lit-poetry',
    pattern:
      /(poesía|poema|verso|estrofa|líric|prosa poética|romántic|bécquer|lorca|luna|olivar|lluvia|cristal|nocturn|canción|melodía|crepúsculo|شعر|شاعر|شاعرانه|تغزل|غزل|قصیده|منظومه|رمانتیسیسم|ماه\b|زیتون|اندلس|آهنگین|poetry|poem|verse|lyric|ballad|sonnet)/gi,
  },
  {
    category: 'lit-essay',
    pattern:
      /(ensayo|crítica|filosof|biblioteca|libro|lectura|lector|palabra|lenguaje|significado|pensamiento|memoria compartida|manuscrito|tinta|escritura|retórica|humanismo|جستار|فلسفه|نقد|کتابخانه|کتاب|خواندن|واژه|واژگان|زبان|اندیشه|فهم|نسخهٔ? خطی|جوهر|نگارش|ادب|بلاغت|حکمت|essay|philosophy|criticism|library|manuscript|rhetoric)/gi,
  },
  {
    category: 'lit-travel',
    pattern:
      /(andén|estación|tren|viaje|viajero|maleta|ferrocarril|otoño|hojas doradas|niebla|travesía|diario de viaje|ایستگاه|سکو|قطار|سفر|مسافر|چمدان|پاییز|برگ طلایی|مه|سفرنامه|کوچ|مسیر|train|station|platform|travel|journey|voyage|autumn)/gi,
  },
  {
    category: 'lit-chronicle',
    pattern:
      /(crónica|pueblo|aldea|balcón|fachada|geranio|plaza|barrio|costumbr|memoria urbana|arquitectura|tradición popular|روستا|محله|بالکن|شمعدانی|میدان|کوچه|روایت شهری|گزارش ادبی|سنت بومی|chronicle|village|balcony|neighborhood|town|memoir)/gi,
  },
];

export type AcademicCoverClassificationInput = Partial<
  Pick<
    StoryItem,
    | 'id'
    | 'genre'
    | 'coverCategory'
    | 'disciplineFa'
    | 'disciplineEs'
    | 'titleEs'
    | 'titleFa'
    | 'summaryFa'
    | 'paragraphs'
  >
>;

function countMatches(text: string, regex: RegExp): number {
  if (!text) return 0;
  regex.lastIndex = 0;
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

export function isValidAcademicCoverCategory(value: unknown): value is AcademicCoverCategory {
  return typeof value === 'string' && value in ACADEMIC_COVER_CATEGORY_META;
}

export function inferAcademicGenreFromText(
  input: AcademicCoverClassificationInput
): 'scientific' | 'literary' {
  const sample = [
    input.disciplineFa || '',
    input.disciplineEs || '',
    input.titleEs || '',
    input.titleFa || '',
    input.summaryFa || '',
    ...(input.paragraphs || []).slice(0, 4).map((p) => `${p.es || ''} ${p.fa || ''}`),
  ].join(' ');

  let sciScore = 0;
  let litScore = 0;
  for (const entry of ACADEMIC_CATEGORY_PATTERNS) {
    const hits = countMatches(sample, entry.pattern);
    if (ACADEMIC_COVER_CATEGORY_META[entry.category].genre === 'scientific') {
      sciScore += hits;
    } else {
      litScore += hits;
    }
  }
  if (litScore > sciScore) return 'literary';
  return 'scientific';
}

export function classifyAcademicCoverCategory(
  input: AcademicCoverClassificationInput
): AcademicCoverCategory {
  if (input.id && BUILTIN_ACADEMIC_CATEGORY_MAP[input.id]) {
    return BUILTIN_ACADEMIC_CATEGORY_MAP[input.id];
  }

  const disciplineText = `${input.disciplineEs || ''} ${input.disciplineFa || ''}`;
  const titleText = `${input.titleEs || ''} ${input.titleFa || ''}`;
  const summaryText = input.summaryFa || '';
  const bodyText = (input.paragraphs || [])
    .slice(0, 5)
    .map((paragraph) => `${paragraph.es || ''} ${paragraph.fa || ''}`)
    .join(' ');

  const scores: Record<AcademicCoverCategory, number> = {
    'sci-physics': 0,
    'sci-space': 0,
    'sci-computing': 0,
    'sci-earth': 0,
    'sci-ocean': 0,
    'sci-botany': 0,
    'sci-biology': 0,
    'lit-classic': 0,
    'lit-poetry': 0,
    'lit-essay': 0,
    'lit-travel': 0,
    'lit-chronicle': 0,
  };

  for (const { category, pattern } of ACADEMIC_CATEGORY_PATTERNS) {
    scores[category] +=
      countMatches(disciplineText, pattern) * 6 +
      countMatches(titleText, pattern) * 4 +
      countMatches(summaryText, pattern) * 2 +
      countMatches(bodyText, pattern);
  }

  const scientificPool: AcademicCoverCategory[] = [
    'sci-physics',
    'sci-space',
    'sci-computing',
    'sci-earth',
    'sci-ocean',
    'sci-botany',
    'sci-biology',
  ];
  const literaryPool: AcademicCoverCategory[] = [
    'lit-classic',
    'lit-poetry',
    'lit-essay',
    'lit-travel',
    'lit-chronicle',
  ];
  const pool: AcademicCoverCategory[] =
    input.genre === 'scientific'
      ? scientificPool
      : input.genre === 'literary'
        ? literaryPool
        : [...scientificPool, ...literaryPool];

  let bestCategory: AcademicCoverCategory =
    input.genre === 'literary' ? 'lit-essay' : 'sci-physics';
  let bestScore = -1;

  for (const candidate of pool) {
    const score = scores[candidate];
    if (score > bestScore) {
      bestScore = score;
      bestCategory = candidate;
    }
  }

  if (bestScore <= 0) {
    if (input.genre === 'literary') return 'lit-essay';
    if (input.genre === 'scientific') return 'sci-physics';
    return inferAcademicGenreFromText(input) === 'literary' ? 'lit-essay' : 'sci-physics';
  }

  return bestCategory;
}

export function resolveAcademicCoverCategory(
  input: AcademicCoverClassificationInput
): AcademicCoverCategory {
  if (isValidAcademicCoverCategory(input.coverCategory)) {
    const meta = ACADEMIC_COVER_CATEGORY_META[input.coverCategory];
    if (!input.genre || input.genre === 'story' || meta.genre === input.genre) {
      return input.coverCategory;
    }
  }
  return classifyAcademicCoverCategory(input);
}

