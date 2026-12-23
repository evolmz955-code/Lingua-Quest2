import type { CefrLevel, GameQuizItem, GrammarLesson, VerbEntry, VocabItem } from '../types';
import { buildExamDeck, normalizeExamLevels, seededShuffle } from './linguaLogic';

export type OfficialExamFormat = 'DELE' | 'SIELE';
export type ExamScope = 'dele' | 'siele' | 'level' | 'grammar';

export interface DeleSieleReadingSection {
  id: string;
  examFormat: OfficialExamFormat;
  level: CefrLevel;
  titleEs: string;
  titleFa: string;
  passageEs: string;
  translationFa: string;
  questions: GameQuizItem[];
}

export interface CuratedOfficialListeningItem {
  id: string;
  examFormat: OfficialExamFormat;
  level: CefrLevel;
  speakerLabelEs: string;
  audioEs: string;
  questionFa: string;
  translationFa: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
}

export interface DeleSieleSpeakingTask {
  id: string;
  examFormat: OfficialExamFormat;
  level: CefrLevel;
  taskTypeLabelFa: string;
  titleEs: string;
  titleFa: string;
  promptEs: string;
  promptFa: string;
  bulletPointsFa: string[];
  usefulPhrasesEs: string[];
  minWordsHint: number;
  sampleAnswerEs: string;
}

export interface DeleSieleSpeakingEvaluation {
  scoreOutOf25: number;
  fluencyScore: number;
  grammarScore: number;
  vocabularyScore: number;
  taskCompletionScore: number;
  passed: boolean;
  overallFeedbackFa: string;
  strengthsFa: string[];
  mistakes: Array<{ wrong: string; corrected: string; explanationFa: string }>;
  improvedResponseEs: string;
  improvedResponseFa: string;
}

export interface DeleSieleExamBundle {
  id: string;
  examFormat: OfficialExamFormat;
  levels: CefrLevel[];
  readingSections: DeleSieleReadingSection[];
  writtenDeck: Array<GameQuizItem & { level?: CefrLevel; sectionTag?: 'reading' | 'uso' | 'listening' }>;
  speakingTask: DeleSieleSpeakingTask;
}

export interface DeleSieleFinalReport {
  examFormat: OfficialExamFormat;
  readingUseTotal: number;
  readingUseCorrect: number;
  listeningTotal: number;
  listeningCorrect: number;
  writtenPercent: number;
  writtenOutOf50: number;
  speakingOutOf25: number;
  speakingOutOf50: number;
  totalOutOf100: number;
  sieleReadingOutOf250: number;
  sieleListeningOutOf250: number;
  sieleSpeakingOutOf250: number;
  sieleTotalOutOf1000: number;
  apto: boolean;
  estimatedBand: CefrLevel;
  xpEarned: number;
}

/* ============================================================================
 * 1. OFFICIAL DELE READING BANK (Instituto Cervantes · Peninsular Spanish es-ES)
 * ============================================================================ */
export const DELE_READING_BANK: DeleSieleReadingSection[] = [
  {
    id: 'dele-read-a1-1',
    examFormat: 'DELE',
    level: 'A1',
    titleEs: 'Un día en la cafetería de Ana',
    titleFa: 'آزمون DELE A1 · درک مطلب ۱ — یک روز در کافه آنا',
    passageEs:
      'Hola, me llamo Ana y trabajo en una cafetería pequeña en el centro de Madrid. Abro la puerta a las ocho de la mañana. Muchos vecinos vienen antes del trabajo para tomar café con leche y una tostada con tomate. Los sábados viene mi hermano Lucas para ayudarme porque hay mucha gente.',
    translationFa:
      'سلام، اسم من آناست و در یک کافه کوچک در مرکز مادرید کار می‌کنم. ساعت هشت صبح در را باز می‌کنم. بسیاری از همسایه‌ها قبل از کار می‌آیند تا قهوه با شیر و نان تست با گوجه بخورند. شنبه‌ها برادرم لوکاس برای کمک به من می‌آید چون جمعیت زیادی هست.',
    questions: [
      {
        id: 'dele-rq-a1-1a',
        kind: 'grammar',
        promptFa: '[DELE A1 · درک مطلب] کافه آنا چه ساعتی باز می‌شود؟',
        promptEs: '¿A qué hora abre la cafetería de Ana?',
        speakText: '¿A qué hora abre la cafetería de Ana?',
        translationFa: 'ساعت ۸ صبح',
        options: [
          'A las ocho de la mañana',
          'A las diez de la noche',
          'Los sábados por la tarde',
          'Después del trabajo',
        ],
        correctIndex: 0,
        explanationFa: 'در متن آمده: «Abro la puerta a las ocho de la mañana» (ساعت هشت صبح در را باز می‌کنم).',
      },
      {
        id: 'dele-rq-a1-1b',
        kind: 'vocab',
        promptFa: '[DELE A1 · درک مطلب] برادر آنا چه روزی و چرا به کافه می‌آید؟',
        promptEs: '¿Por qué viene Lucas los sábados a la cafetería?',
        speakText: '¿Por qué viene Lucas los sábados?',
        translationFa: 'برای کمک در روز شلوغ شنبه',
        options: [
          'Para ayudar a su hermana porque hay mucha gente',
          'Para estudiar español con sus amigos',
          'Para cerrar la cafetería temprano',
          'Para comprar pan en otra tienda',
        ],
        correctIndex: 0,
        explanationFa: 'در پایان متن آمده است: لوکاس شنبه‌ها می‌آید تا کمک کند چون مشتری زیاد است.',
      },
    ],
  },
  {
    id: 'dele-read-a1-2',
    examFormat: 'DELE',
    level: 'A1',
    titleEs: 'Nota en la mesa de cocina',
    titleFa: 'آزمون DELE A1 · درک مطلب ۲ — یادداشت کوتاه در خانه',
    passageEs:
      'Buenos días, Laura: Hoy voy al médico a las diez y vuelvo a casa a la una. En la nevera tienes zumo de naranja y fruta fresca. Por favor, compra pan en la panadería de la plaza antes de comer. Un beso, Mamá.',
    translationFa:
      'صبح بخیر لائورا: امروز ساعت ده به پزشک می‌روم و ساعت یک به خانه برمی‌گردم. در یخچال آب‌پرتقال و میوه تازه داری. لطفاً قبل از ناهار از نانوایی میدان نان بخر. با بوسه، مامان.',
    questions: [
      {
        id: 'dele-rq-a1-2a',
        kind: 'vocab',
        promptFa: '[DELE A1 · درک مطلب] مادر از لائورا چه می‌خواهد بخرد؟',
        promptEs: '¿Qué tiene que comprar Laura en la plaza?',
        speakText: '¿Qué tiene que comprar Laura en la plaza?',
        translationFa: 'نان از نانوایی میدان',
        options: ['Pan', 'Zumo de naranja', 'Fruta fresca', 'Café'],
        correctIndex: 0,
        explanationFa: 'در یادداشت آمده: «compra pan en la panadería de la plaza».',
      },
    ],
  },
  {
    id: 'dele-read-a2-1',
    examFormat: 'DELE',
    level: 'A2',
    titleEs: 'Excursión de fin de semana a Toledo',
    titleFa: 'آزمون DELE A2 · درک مطلب ۱ — سفر آخر هفته به تولدو',
    passageEs:
      'El domingo pasado Marta y sus amigos decidieron coger el tren de alta velocidad hacia Toledo. Aunque llovió un poco por la mañana, pasearon por las calles estrechas del casco histórico y visitaron la catedral. Al mediodía comieron en una terraza tranquila y probaron platos típicos de Castilla. Volvieron a Madrid cansados pero encantados con la experiencia.',
    translationFa:
      'یکشنبه گذشته مارتا و دوستانش تصمیم گرفتند سوار قطار سریع‌السیر به سمت تولدو شوند. هرچند صبح کمی باران بارید، در کوچه‌های باریک بافت تاریخی قدم زدند و از کلیسای جامع بازدید کردند. ظهر در یک تراس آرام غذا خوردند و غذاهای سنتی کاستیا را امتحان کردند. خسته اما بسیار راضی به مادرید برگشتند.',
    questions: [
      {
        id: 'dele-rq-a2-1a',
        kind: 'grammar',
        promptFa: '[DELE A2 · درک مطلب] با وجود باران صبحگاهی، گروه چه کار کرد؟',
        promptEs: '¿Qué hicieron Marta y sus amigos a pesar de la lluvia?',
        speakText: '¿Qué hicieron a pesar de la lluvia?',
        translationFa: 'در بافت تاریخی قدم زدند و کلیسا را دیدند',
        options: [
          'Pasearon por el casco histórico y visitaron la catedral',
          'Se quedaron todo el día dentro de la estación',
          'Volvieron a Madrid antes del mediodía',
          'Alquilaron bicicletas para subir a la montaña',
        ],
        correctIndex: 0,
        explanationFa: 'از حرف ربط «Aunque» (با وجود اینکه) مشخص می‌شود با وجود باران به گشت‌وگذار ادامه دادند.',
      },
      {
        id: 'dele-rq-a2-1b',
        kind: 'vocab',
        promptFa: '[DELE A2 · واژگان در متن] واژه «encantados» در جمله آخر چه معنایی دارد؟',
        promptEs: 'En el texto, «volvieron encantados» significa que volvieron...',
        speakText: 'Volvieron encantados con la experiencia.',
        translationFa: 'بسیار خوشحال و راضی',
        options: [
          'Muy contentos y satisfechos',
          'Muy enfadados por el viaje',
          'Aburridos y sin energía',
          'Perdidos en el centro',
        ],
        correctIndex: 0,
        explanationFa: 'صفت «encantado/a» در اسپانیا به معنی بسیار خشنود و شیفته تجربه است.',
      },
    ],
  },
  {
    id: 'dele-read-a2-2',
    examFormat: 'DELE',
    level: 'A2',
    titleEs: 'Taller de cocina valenciana',
    titleFa: 'آزمون DELE A2 · درک مطلب ۲ — اطلاعیه مرکز فرهنگی والنسیا',
    passageEs:
      'El centro cultural del barrio organiza este viernes un taller gratuito de cocina valenciana. El curso empieza a las seis de la tarde y dura dos horas. Los asistentes no necesitan traer ingredientes, pero es obligatorio apuntarse antes del jueves porque solo hay quince plazas disponibles.',
    translationFa:
      'مرکز فرهنگی محله این جمعه یک کارگاه رایگان آشپزی والنسیایی برگزار می‌کند. کلاس ساعت ۶ عصر شروع می‌شود و دو ساعت طول می‌کشد. شرکت‌کنندگان نیازی به آوردن مواد اولیه ندارند، اما ثبت‌نام پیش از پنجشنبه الزامی است چون فقط پانزده ظرفیت وجود دارد.',
    questions: [
      {
        id: 'dele-rq-a2-2a',
        kind: 'vocab',
        promptFa: '[DELE A2 · درک مطلب] چرا ثبت‌نام پیش از پنجشنبه الزامی است؟',
        promptEs: '¿Por qué es obligatorio apuntarse antes del jueves?',
        speakText: '¿Por qué es obligatorio apuntarse antes del jueves?',
        translationFa: 'چون ظرفیت کلاس به ۱۵ نفر محدود است',
        options: [
          'Porque el número de plazas está limitado a quince personas',
          'Porque cada persona debe traer todos los ingredientes',
          'Porque la clase cuesta mucho dinero en efectivo',
          'Porque empieza por la mañana temprano',
        ],
        correctIndex: 0,
        explanationFa: 'جمله آخر علت را روشن می‌گوید: «porque solo hay quince plazas disponibles».',
      },
    ],
  },
  {
    id: 'dele-read-b1-1',
    examFormat: 'DELE',
    level: 'B1',
    titleEs: 'El teletrabajo en las ciudades españolas',
    titleFa: 'آزمون DELE B1 · درک مطلب ۱ — دورکاری در شهرهای اسپانیا',
    passageEs:
      'En los últimos años, muchas empresas españolas han adoptado un modelo híbrido que combina días presenciales con trabajo desde casa. Quienes defienden este sistema destacan el ahorro de tiempo en los desplazamientos y una mejor conciliación familiar. Sin embargo, algunos expertos advierten de que la falta de contacto directo puede dificultar la integración de los empleados recién incorporados y diluir la frontera entre el descanso y la jornada laboral.',
    translationFa:
      'در سال‌های اخیر بسیاری از شرکت‌های اسپانیایی مدل ترکیبی حضور در دفتر و کار از خانه را پذیرفته‌اند. موافقان بر صرفه‌جویی زمان رفت‌وآمد و تعادل بهتر خانواده تأکید می‌کنند. با این حال برخی کارشناسان هشدار می‌دهند نبود تماس مستقیم ممکن است ادغام نیروهای تازه‌وارد را دشوار کرده و مرز بین استراحت و ساعات کاری را محو کند.',
    questions: [
      {
        id: 'dele-rq-b1-1a',
        kind: 'grammar',
        promptFa: '[DELE B1 · تحلیل متن] نگرانی اصلی کارشناسان درباره دورکاری چیست؟',
        promptEs: '¿Qué inconveniente señalan algunos expertos sobre el teletrabajo?',
        speakText: '¿Qué inconveniente señalan algunos expertos?',
        translationFa: 'دشواری هماهنگی افراد جدید و از بین رفتن مرز کار و استراحت',
        options: [
          'Cuesta más integrar a los nuevos y se mezcla el horario laboral con el descanso',
          'Aumenta demasiado el tráfico en las autopistas por la mañana',
          'Las oficinas obligan a trabajar exclusivamente los fines de semana',
          'Ninguna empresa española acepta ya el formato presencial',
        ],
        correctIndex: 0,
        explanationFa: 'متن دقیقاً به دو خطر «integración de los empleados recién incorporados» و «diluir la frontera» اشاره کرده است.',
      },
      {
        id: 'dele-rq-b1-1b',
        kind: 'vocab',
        promptFa: '[DELE B1 · ساختار متن] عبارت «conciliación familiar» در متن به چه معناست؟',
        promptEs: 'La expresión «conciliación familiar» se refiere a...',
        speakText: 'Mejor conciliación familiar.',
        translationFa: 'ایجاد تعادل میان کار و زندگی خانوادگی',
        options: [
          'Equilibrar las responsabilidades del trabajo con la vida familiar',
          'Cambiar de domicilio hacia un país extranjero',
          'Reducir el salario mensual de toda la plantilla',
          'Organizar viajes de negocios cada trimestre',
        ],
        correctIndex: 0,
        explanationFa: '«Conciliación familiar» اصطلاح رسمی اسپانیا برای هماهنگی زندگی شغلی و خانوادگی است.',
      },
    ],
  },
  {
    id: 'dele-read-b2-1',
    examFormat: 'DELE',
    level: 'B2',
    titleEs: 'Ciudades caminables y calidad de vida',
    titleFa: 'آزمون DELE B2 · درک مطلب ۱ — شهرهای پیاده‌مدار و کیفیت زندگی',
    passageEs:
      'Diversos urbanistas coinciden en que peatonalizar el centro de las urbes no solo reduce las emisiones contaminantes, sino que reactiva el comercio de proximidad. No obstante, para que dicha transformación resulte sostenible a largo plazo, resulta imprescindible acompañarla de una red de transporte público puntual y accesible. De lo contrario, se corre el riesgo de aislar los barrios periféricos y encarecer artificialmente la vivienda en las zonas renovadas.',
    translationFa:
      'شهرسازان مختلف هم‌نظرند که پیاده‌روسازی مرکز شهرها نه‌تنها آلاینده‌ها را کاهش می‌دهد، بلکه کسب‌وکارهای محلی را احیا می‌کند. با این وجود، برای آنکه این تحول در بلندمدت پایدار بماند، همراه کردن آن با شبکه حمل‌ونقل عمومی منظم و در دسترس ضروری است؛ در غیر این صورت خطر منزوی شدن محله‌های حاشیه و گرانی مصنوعی مسکن در مناطق نوسازی‌شده وجود دارد.',
    questions: [
      {
        id: 'dele-rq-b2-1a',
        kind: 'grammar',
        promptFa: '[DELE B2 · استنتاج دقیق] شرط موفقیت پایدار پیاده‌روسازی از نگاه نویسنده چیست؟',
        promptEs: 'Según el texto, ¿qué condición es indispensable para que la peatonalización sea sostenible?',
        speakText: '¿Qué condición es indispensable según el texto?',
        translationFa: 'پشتیبانی با شبکه حمل‌ونقل عمومی کارآمد و در دسترس',
        options: [
          'Complementarla con un transporte público eficaz y accesible',
          'Prohibir por completo los comercios locales en el centro',
          'Subir el precio de la vivienda en los barrios periféricos',
          'Eliminar todas las líneas de autobús hacia la periferia',
        ],
        correctIndex: 0,
        explanationFa: 'با عبارت شرطی «para que dicha transformación resulte sostenible... es imprescindible acompañarla de transporte público» شرط روشن بیان شده است.',
      },
      {
        id: 'dele-rq-b2-1b',
        kind: 'grammar',
        promptFa: '[DELE B2 · کاربرد التزامی] چرا در متن فعل «resulte» به صورت Subjuntivo آمده است؟',
        promptEs: 'En «para que dicha transformación resulte sostenible», se usa subjuntivo porque...',
        speakText: 'Para que dicha transformación resulte sostenible.',
        translationFa: 'پس از «para que» همیشه وجه التزامی می‌آید',
        options: [
          'La locución final «para que» exige siempre subjuntivo',
          'Se trata de una acción pasada ya terminada ayer',
          'Es una orden directa en imperativo afirmativo',
          'Expresa una costumbre habitual del presente simple',
        ],
        correctIndex: 0,
        explanationFa: 'حرف ربط غایی «para que» (برای اینکه) در اسپانیایی همواره فعل بعد از خود را در وجه Subjuntivo می‌برد.',
      },
    ],
  },
];

/* ============================================================================
 * 2. OFFICIAL SIELE READING BANK (International Pan-Hispanic Standard)
 * ============================================================================ */
export const SIELE_READING_BANK: DeleSieleReadingSection[] = [
  {
    id: 'siele-read-a1-1',
    examFormat: 'SIELE',
    level: 'A1',
    titleEs: 'El piso nuevo de Carlos',
    titleFa: 'آزمون SIELE A1 · درک مطلب ۱ — آپارتمان جدید کارلوس',
    passageEs:
      'Carlos vive ahora en un apartamento luminoso cerca del parque central. Tiene dos dormitorios, una cocina moderna y un balcón con plantas verdes. Va a la universidad en metro porque la estación está a tres minutos a pie.',
    translationFa:
      'کارلوس الان در یک آپارتمان پرنور نزدیک پارک مرکزی زندگی می‌کند. دو اتاق خواب، یک آشپزخانه مدرن و یک بالکن با گیاهان سبز دارد. او با مترو به دانشگاه می‌رود چون ایستگاه سه دقیقه پیاده فاصله دارد.',
    questions: [
      {
        id: 'siele-rq-a1-1a',
        kind: 'vocab',
        promptFa: '[SIELE A1 · درک مطلب] کارلوس چطور به دانشگاه می‌رود؟',
        promptEs: '¿Cómo va Carlos a la universidad?',
        speakText: '¿Cómo va Carlos a la universidad?',
        translationFa: 'با مترو',
        options: ['En metro', 'En coche propio', 'En avión', 'En barco'],
        correctIndex: 0,
        explanationFa: 'متن می‌گوید: «Va a la universidad en metro» (با مترو به دانشگاه می‌رود).',
      },
    ],
  },
  {
    id: 'siele-read-a1-2',
    examFormat: 'SIELE',
    level: 'A1',
    titleEs: 'Horario del curso en Ciudad de México',
    titleFa: 'آزمون SIELE A1 · درک مطلب ۲ — برنامه کلاس‌های دانشگاه',
    passageEs:
      'Los estudiantes internacionales tienen clase de historia los lunes y miércoles de nueve a once de la mañana. Por la tarde practican conversación en el patio del edificio B. Los viernes la sala de computadoras está abierta hasta las siete.',
    translationFa:
      'دانشجویان بین‌المللی دوشنبه‌ها و چهارشنبه‌ها از نه تا یازده صبح کلاس تاریخ دارند. بعدازظهر در حیاط ساختمان B مکالمه تمرین می‌کنند. جمعه‌ها اتاق کامپیوتر تا ساعت هفت باز است.',
    questions: [
      {
        id: 'siele-rq-a1-2a',
        kind: 'vocab',
        promptFa: '[SIELE A1 · درک مطلب] دانشجویان چه روزهایی کلاس تاریخ دارند؟',
        promptEs: '¿Qué días tienen clase de historia los estudiantes?',
        speakText: '¿Qué días tienen clase de historia?',
        translationFa: 'دوشنبه‌ها و چهارشنبه‌ها',
        options: [
          'Los lunes y miércoles',
          'Los viernes por la noche',
          'Todos los domingos',
          'Solo los martes',
        ],
        correctIndex: 0,
        explanationFa: 'در متن آمده: «tienen clase de historia los lunes y miércoles».',
      },
    ],
  },
  {
    id: 'siele-read-a2-1',
    examFormat: 'SIELE',
    level: 'A2',
    titleEs: 'Normas de la biblioteca municipal',
    titleFa: 'آزمون SIELE A2 · درک مطلب ۱ — مقررات کتابخانه شهری',
    passageEs:
      'Para sacar libros en préstamo es imprescindible presentar la credencial de socio en el mostrador. Cada usuario puede llevar hasta cinco libros durante quince días. Si necesitas más tiempo, puedes renovar el préstamo por internet antes de la fecha límite, siempre que otra persona no haya reservado el mismo ejemplar.',
    translationFa:
      'برای امانت گرفتن کتاب ارائه کارت عضویت در باجه ضروری است. هر کاربر می‌تواند تا پنج کتاب برای پانزده روز ببرد. اگر زمان بیشتری نیاز دارید می‌توانید پیش از سررسید به صورت اینترنتی تمدید کنید، به شرطی که شخص دیگری همان نسخه را رزرو نکرده باشد.',
    questions: [
      {
        id: 'siele-rq-a2-1a',
        kind: 'grammar',
        promptFa: '[SIELE A2 · درک مطلب] در چه صورتی نمی‌توان کتاب را آنلاین تمدید کرد؟',
        promptEs: '¿Cuándo NO es posible renovar el préstamo por internet?',
        speakText: '¿Cuándo no es posible renovar el préstamo?',
        translationFa: 'وقتی شخص دیگری آن کتاب را رزرو کرده باشد',
        options: [
          'Cuando otra persona ha reservado el mismo ejemplar',
          'Cuando el usuario solo tiene dos libros',
          'Cuando falta más de una semana para devolverlo',
          'Cuando presentas la credencial en el mostrador',
        ],
        correctIndex: 0,
        explanationFa: 'عبارت «siempre que otra persona no haya reservado...» شرط تمدید نکردن در صورت رزرو دیگری است.',
      },
    ],
  },
  {
    id: 'siele-read-a2-2',
    examFormat: 'SIELE',
    level: 'A2',
    titleEs: 'Recomendaciones para visitar Bogotá',
    titleFa: 'آزمون SIELE A2 · درک مطلب ۲ — راهنمای سفر به بوگوتا',
    passageEs:
      'Cuando visites Bogotá por primera vez, conviene llevar una chaqueta ligera porque el clima cambia con rapidez durante el día. Para recorrer el centro histórico sin prisa, muchos viajeros utilizan el sistema de autobuses rápidos por la mañana y luego prueban el café colombiano en las plazas cercanas.',
    translationFa:
      'وقتی برای اولین بار از بوگوتا دیدن می‌کنید، بهتر است یک ژاکت سبک همراه داشته باشید چون آب‌وهوا در طول روز به سرعت تغییر می‌کند. برای گشت‌وگذار بی‌عجله در مرکز تاریخی، بسیاری از مسافران صبح از اتوبوس‌های تندرو استفاده می‌کنند و سپس در میدان‌های نزدیک قهوه کلمبیایی امتحان می‌کنند.',
    questions: [
      {
        id: 'siele-rq-a2-2a',
        kind: 'vocab',
        promptFa: '[SIELE A2 · درک مطلب] چرا همراه داشتن ژاکت سبک توصیه شده است؟',
        promptEs: '¿Por qué se recomienda llevar una chaqueta ligera?',
        speakText: '¿Por qué se recomienda llevar una chaqueta ligera?',
        translationFa: 'چون هوا در طول روز سریع تغییر می‌کند',
        options: [
          'Porque el tiempo cambia rápido a lo largo del día',
          'Porque los autobuses prohíben entrar sin abrigo',
          'Porque solo llueve durante la madrugada',
          'Porque las plazas cierran por la tarde',
        ],
        correctIndex: 0,
        explanationFa: 'در متن آمده: «porque el clima cambia con rapidez durante el día».',
      },
    ],
  },
  {
    id: 'siele-read-b1-1',
    examFormat: 'SIELE',
    level: 'B1',
    titleEs: 'Comercio justo y mercados locales en el mundo hispano',
    titleFa: 'آزمون SIELE B1 · درک مطلب ۱ — بازارهای محلی و تجارت منصفانه',
    passageEs:
      'Tanto en Buenos Aires como en Madrid, cada vez más consumidores eligen comprar frutas y verduras directamente a pequeños productores. Aunque los precios de los mercados vecinales a veces superan ligeramente a los de las grandes cadenas, los clientes valoran la frescura del producto y el trato cercano. Además, este tipo de consumo impulsa la economía de las familias agrícolas rurales.',
    translationFa:
      'هم در بوئنوس آیرس و هم در مادرید، مصرف‌کنندگان بیشتری خرید مستقیم میوه و سبزی از تولیدکنندگان کوچک را انتخاب می‌کنند. هرچند قیمت بازارهای محلی گاهی کمی بالاتر از فروشگاه‌های زنجیره‌ای بزرگ است، مشتریان تازگی محصول و برخورد صمیمی را ارزشمند می‌دانند. علاوه بر این، چنین خریدی اقتصاد خانواده‌های کشاورز روستایی را تقویت می‌کند.',
    questions: [
      {
        id: 'siele-rq-b1-1a',
        kind: 'grammar',
        promptFa: '[SIELE B1 · استنتاج] چرا با وجود قیمت کمی بالاتر، مردم بازار محلی را ترجیح می‌دهند؟',
        promptEs: '¿Por qué prefieren muchos clientes los mercados vecinales pese al precio?',
        speakText: '¿Por qué prefieren los mercados vecinales?',
        translationFa: 'به خاطر تازگی محصول، برخورد صمیمی و حمایت از کشاورزان',
        options: [
          'Valoran la frescura, el trato cercano y el apoyo a familias agrícolas',
          'Porque las grandes cadenas ya no venden verduras ni frutas',
          'Porque los mercados están abiertos únicamente de madrugada',
          'Porque todos los productos son totalmente gratuitos allí',
        ],
        correctIndex: 0,
        explanationFa: 'متن مستقیماً به «la frescura del producto y el trato cercano» و «impulsa la economía de las familias agrícolas» اشاره کرده است.',
      },
      {
        id: 'siele-rq-b1-1b',
        kind: 'vocab',
        promptFa: '[SIELE B1 · ساختار جمله] حرف ربط «Aunque» در این متن چه نقشی دارد؟',
        promptEs: 'En el texto, «Aunque los precios superan ligeramente...» introduce...',
        speakText: 'Aunque los precios superan ligeramente a las cadenas.',
        translationFa: 'مقایسه تقابلی (با وجود اینکه)',
        options: [
          'Una concesión que contrasta el costo con los beneficios elegidos',
          'Una condición irreal sobre el pasado remoto',
          'Una orden directa hacia los vendedores del mercado',
          'Una duda sobre si existen frutas en las ciudades',
        ],
        correctIndex: 0,
        explanationFa: '«Aunque» با فعل اخباری (superan) یک واقعیت متضاد اما پذیرفته‌شده را بیان می‌کند.',
      },
    ],
  },
  {
    id: 'siele-read-b2-1',
    examFormat: 'SIELE',
    level: 'B2',
    titleEs: 'Unidad y diversidad del español contemporáneo',
    titleFa: 'آزمون SIELE B2 · درک مطلب ۱ — وحدت و تنوع اسپانیایی معاصر',
    passageEs:
      'Quienes participan en entornos académicos o laborales internacionales comprueban pronto que el español posee una base gramatical compartida junto a una enorme riqueza léxica regional. Lejos de dificultar la comunicación, conocer equivalencias como «ordenador» frente a «computadora» o «billete» frente a «boleto» enriquece la competencia intercultural. Por ello, los exámenes internacionales actuales evalúan la comprensión de distintas variedades hispánicas sin exigir al candidato abandonar su acento propio.',
    translationFa:
      'کسانی که در محیط‌های علمی یا کاری بین‌المللی حضور دارند به‌زودی درمی‌یابند زبان اسپانیایی در کنار یک ساختار دستوری مشترک، گنجینه واژگانی منطقه‌ای بسیار غنی دارد. شناخت معادل‌هایی مانند ordenador در برابر computadora یا billete در برابر boleto نه‌تنها ارتباط را دشوار نمی‌کند، بلکه صلاحیت میان‌فرهنگی را غنی‌تر می‌سازد. از این رو آزمون‌های بین‌المللی امروزی درک گونه‌های مختلف اسپانیایی را می‌سنجند بی‌آنکه از داوطلب بخواهند لهجه خود را کنار بگذارد.',
    questions: [
      {
        id: 'siele-rq-b2-1a',
        kind: 'grammar',
        promptFa: '[SIELE B2 · ایده اصلی] رویکرد آزمون‌های بین‌المللی نسبت به گونه‌های مختلف اسپانیایی چیست؟',
        promptEs: 'Según el texto, ¿qué postura adoptan los exámenes internacionales actuales?',
        speakText: '¿Qué postura adoptan los exámenes internacionales actuales?',
        translationFa: 'سنجش درک گونه‌های مختلف بدون اجبار به تغییر لهجه داوطلب',
        options: [
          'Evalúan comprender variedades hispánicas sin obligar a cambiar de acento',
          'Exigen memorizar exclusivamente modismos de una sola región aislada',
          'Consideran incorrecto cualquier término utilizado en América Latina',
          'Prohíben el uso de vocabulario tecnológico en entornos académicos',
        ],
        correctIndex: 0,
        explanationFa: 'جمله پایانی می‌گوید آزمون‌ها درک تنوع‌ها را می‌سنجند «sin exigir al candidato abandonar su acento propio».',
      },
      {
        id: 'siele-rq-b2-1b',
        kind: 'vocab',
        promptFa: '[SIELE B2 · واژگان] عبارت «Lejos de dificultar la comunicación» چه پیامی می‌رساند؟',
        promptEs: 'La expresión «Lejos de dificultar la comunicación» equivale a...',
        speakText: 'Lejos de dificultar la comunicación, enriquece la competencia.',
        translationFa: 'برخلاف ایجاد دشواری (نه‌تنها مانع نمی‌شود بلکه...)',
        options: [
          'Al contrario de obstaculizarla, aporta un beneficio real',
          'Significa que hablar otro acento impide entenderse por teléfono',
          'Indica que las palabras regionales deben eliminarse del diccionario',
          'Describe la distancia geográfica entre universidades',
        ],
        correctIndex: 0,
        explanationFa: '«Lejos de + مصدر» به معنای «به جای اینکه / نه تنها باعث ... نمی‌شود بلکه ...» است.',
      },
    ],
  },
];

export const DELE_SIELE_READING_BANK: DeleSieleReadingSection[] = [
  ...DELE_READING_BANK,
  ...SIELE_READING_BANK,
];

/* ============================================================================
 * 3. DISTINCT CURATED LISTENING BANKS (DELE vs SIELE)
 * ============================================================================ */
export const OFFICIAL_LISTENING_BANK: CuratedOfficialListeningItem[] = [
  // DELE Listening (es-ES Castilian focus)
  {
    id: 'dele-lst-a1-1',
    examFormat: 'DELE',
    level: 'A1',
    speakerLabelEs: '🔊 Audio DELE A1 (Madrid)',
    audioEs: 'Perdone, ¿dónde está la estación de metro más cercana?',
    questionFa: '[DELE A1 · شنیداری] گوینده در خیابان مادرید دنبال چه جایی می‌گردد؟',
    translationFa: 'ایستگاه متروی نزدیک را می‌پرسد.',
    options: [
      'دنبال نزدیک‌ترین ایستگاه مترو می‌گردد',
      'می‌خواهد بلیت قطار به بارسلونا بخرد',
      'ساعت بسته شدن سوپرمارکت را می‌پرسد',
      'دنبال آدرس موزه پرادو می‌گردد',
    ],
    correctIndex: 0,
    explanationFa: '«¿Dónde está la estación de metro más cercana?» یعنی «نزدیک‌ترین ایستگاه مترو کجاست؟».',
  },
  {
    id: 'dele-lst-a1-2',
    examFormat: 'DELE',
    level: 'A1',
    speakerLabelEs: '🔊 Audio DELE A1 (Cafetería)',
    audioEs: 'Por favor, ¿me pone un café solo y una botella de agua mineral?',
    questionFa: '[DELE A1 · شنیداری] مشتری در کافه چه سفارشی می‌دهد؟',
    translationFa: 'یک قهوه اسپرسو/ساده و یک بطری آب معدنی',
    options: [
      'یک قهوه ساده و یک بطری آب معدنی',
      'دو چای سبز با کیک شکلاتی',
      'یک آب‌پرتقال و یک ساندویچ مرغ',
      'فقط صورتحساب میز کنار پنجره',
    ],
    correctIndex: 0,
    explanationFa: 'در اسپانیا «un café solo» یعنی قهوه ساده بدون شیر، همراه با «agua mineral».',
  },
  {
    id: 'dele-lst-a2-1',
    examFormat: 'DELE',
    level: 'A2',
    speakerLabelEs: '🔊 Audio DELE A2 (Conversación)',
    audioEs: 'Ayer no pude ir al gimnasio porque tuve que recoger a mi padre del aeropuerto.',
    questionFa: '[DELE A2 · شنیداری] چرا گوینده دیروز نتوانست به باشگاه برود؟',
    translationFa: 'چون باید پدرش را از فرودگاه می‌آورد.',
    options: [
      'باید پدرش را از فرودگاه تحویل می‌گرفت/می‌آورد',
      'باشگاه دیروز به دلیل تعمیرات بسته بود',
      'به خاطر باران شدید در خانه ماند',
      'با دوستانش به سفر سه روزه رفت',
    ],
    correctIndex: 0,
    explanationFa: 'فعل «recoger a alguien del aeropuerto» یعنی کسی را از فرودگاه سوار کردن و آوردن.',
  },
  {
    id: 'dele-lst-a2-2',
    examFormat: 'DELE',
    level: 'A2',
    speakerLabelEs: '🔊 Audio DELE A2 (Tienda en Sevilla)',
    audioEs: 'Si prefieres esta camisa azul en otra talla, te la traigo del almacén ahora mismo.',
    questionFa: '[DELE A2 · شنیداری] فروشنده چه پیشنهادی به مشتری می‌دهد؟',
    translationFa: 'پیراهن آبی را در سایز دیگر از انبار بیاورد.',
    options: [
      'پیراهن آبی را در سایز دیگری از انبار بیاورد',
      'قیمت شلوار مشکی را نصف کند',
      'فروشگاه را ده دقیقه دیگر ببندد',
      'کارت تخفیف عضویت صادر کند',
    ],
    correctIndex: 0,
    explanationFa: 'عبارت «en otra talla, te la traigo del almacén» یعنی در سایز دیگر از انبار می‌آورم.',
  },
  {
    id: 'dele-lst-b1-1',
    examFormat: 'DELE',
    level: 'B1',
    speakerLabelEs: '🔊 Audio DELE B1 (Noticia breve)',
    audioEs: 'Aunque el alquiler en el centro ha subido bastante, el transporte público permite vivir en las afueras con comodidad.',
    questionFa: '[DELE B1 · شنیداری] پیام اصلی گوینده درباره سکونت در حومه شهر چیست؟',
    translationFa: 'با وجود گرانی مرکز شهر، حمل‌ونقل عمومی زندگی در حومه را راحت کرده است.',
    options: [
      'حمل‌ونقل عمومی زندگی راحت در حومه را رغم گرانی مرکز ممکن می‌کند',
      'همه ساکنان حومه مجبورند خودروی شخصی بخرند',
      'اجاره‌ها در مرکز شهر نسبت به پارسال نصف شده است',
      'قطارهای حومه فقط در روزهای تعطیل حرکت می‌کنند',
    ],
    correctIndex: 0,
    explanationFa: '«Aunque...» تضاد بین گرانی مرکز و آسایش رفت‌وآمد از حومه با حمل‌ونقل عمومی را نشان می‌دهد.',
  },
  {
    id: 'dele-lst-b2-1',
    examFormat: 'DELE',
    level: 'B2',
    speakerLabelEs: '🔊 Audio DELE B2 (Debate radiofónico)',
    audioEs: 'Es imprescindible que las empresas garanticen la desconexión digital para evitar el agotamiento de la plantilla.',
    questionFa: '[DELE B2 · شنیداری] کارشناس چه اقدامی را برای جلوگیری از فرسودگی کارکنان ضروری می‌داند؟',
    translationFa: 'تضمین حق قطع ارتباط دیجیتال خارج از ساعت کاری توسط شرکت‌ها',
    options: [
      'تضمین حق قطع ارتباط دیجیتال توسط شرکت‌ها',
      'افزایش ساعات اضافه کاری اجباری در پایان هفته',
      'حذف کامل دورکاری در تمامی بخش‌های اداری',
      'کاهش تعداد مرخصی‌های سالانه کارکنان',
    ],
    correctIndex: 0,
    explanationFa: '«garanticen la desconexión digital para evitar el agotamiento» به معنای تضمین قطع ارتباط دیجیتال برای پیشگیری از فرسودگی است.',
  },

  // SIELE Listening (International Pan-Hispanic comprehension)
  {
    id: 'siele-lst-a1-1',
    examFormat: 'SIELE',
    level: 'A1',
    speakerLabelEs: '🔊 Audio SIELE A1 (Campus)',
    audioEs: 'Bienvenidos al curso de español. Las clases empiezan el lunes a las nueve en el aula doce.',
    questionFa: '[SIELE A1 · شنیداری] کلاس‌های زبان اسپانیایی چه زمانی و کجا شروع می‌شود؟',
    translationFa: 'دوشنبه ساعت نه در کلاس شماره دوازده',
    options: [
      'دوشنبه ساعت ۹ در کلاس شماره ۱۲',
      'چهارشنبه ساعت ۵ در کتابخانه مرکزی',
      'شنبه ساعت ۱۰ در سالن ورزش',
      'جمعه ساعت ۸ در کافی‌شاپ',
    ],
    correctIndex: 0,
    explanationFa: 'گوینده می‌گوید: «el lunes a las nueve en el aula doce».',
  },
  {
    id: 'siele-lst-a1-2',
    examFormat: 'SIELE',
    level: 'A1',
    speakerLabelEs: '🔊 Audio SIELE A1 (Viaje)',
    audioEs: 'Necesito comprar un boleto de autobús para viajar mañana temprano a la costa.',
    questionFa: '[SIELE A1 · شنیداری] مسافر چه چیزی نیاز دارد بخرد؟',
    translationFa: 'یک بلیت اتوبوس برای سفر فردا صبح به ساحل',
    options: [
      'یک بلیت اتوبوس برای سفر فردا صبح',
      'یک چمدان جدید برای سفر هوایی',
      'یک نقشه کاغذی از موزه شهر',
      'یک بلیت سینما برای امشب',
    ],
    correctIndex: 0,
    explanationFa: 'واژه «boleto de autobús» (رایج در آمریکای لاتین و SIELE) به معنی بلیت اتوبوس است.',
  },
  {
    id: 'siele-lst-a2-1',
    examFormat: 'SIELE',
    level: 'A2',
    speakerLabelEs: '🔊 Audio SIELE A2 (Oficina)',
    audioEs: 'Disculpa, ¿podrías enviarme el archivo por correo electrónico antes de las cuatro de la tarde?',
    questionFa: '[SIELE A2 · شنیداری] همکار چه درخواستی مطرح می‌کند؟',
    translationFa: 'ارسال فایل از طریق ایمیل قبل از ساعت چهار بعدازظهر',
    options: [
      'ارسال فایل با ایمیل پیش از ساعت ۴ عصر',
      'چاپ کردن گزارش روی کاغذ رنگی',
      'تغییر زمان جلسه به هفته آینده',
      'تماس تلفنی با دفتر مدیرعامل',
    ],
    correctIndex: 0,
    explanationFa: '«enviarme el archivo por correo electrónico antes de las cuatro» به معنای ارسال فایل قبل از ۴ است.',
  },
  {
    id: 'siele-lst-a2-2',
    examFormat: 'SIELE',
    level: 'A2',
    speakerLabelEs: '🔊 Audio SIELE A2 (Hotel)',
    audioEs: 'El desayuno continental se sirve en el primer piso entre las siete y las diez y media.',
    questionFa: '[SIELE A2 · شنیداری] صبحانه هتل در چه بازه زمانی سرو می‌شود؟',
    translationFa: 'بین ساعت ۷ تا ۱۰:۳۰ در طبقه اول',
    options: [
      'از ساعت ۷ تا ۱۰:۳۰ صبح در طبقه اول',
      'فقط از ساعت ۱۲ تا ۲ ظهر در تراس',
      'تمام طول شب در لابی ورودی',
      'تنها در روزهای پایانی هفته',
    ],
    correctIndex: 0,
    explanationFa: '«entre las siete y las diez y media» یعنی بین ساعت هفت تا ده و نیم.',
  },
  {
    id: 'siele-lst-b1-1',
    examFormat: 'SIELE',
    level: 'B1',
    speakerLabelEs: '🔊 Audio SIELE B1 (Entrevista)',
    audioEs: 'Lo que más valoro de estudiar en el extranjero es aprender a resolver problemas cotidianos en otro idioma.',
    questionFa: '[SIELE B1 · شنیداری] گوینده چه نکته‌ای را ارزشمندترین بخش تحصیل در خارج می‌داند؟',
    translationFa: 'یادگیری حل مسائل روزمره به زبانی دیگر',
    options: [
      'یادگیری حل مسائل روزمره به یک زبان دیگر',
      'پیدا کردن رستوران‌های ارزان نزدیک خوابگاه',
      'سفر هوایی هر ماه به کشور مبدأ',
      'شرکت نکردن در کلاس‌های گروهی دانشگاه',
    ],
    correctIndex: 0,
    explanationFa: 'عبارت «aprender a resolver problemas cotidianos en otro idioma» محور اصلی نظر گوینده است.',
  },
  {
    id: 'siele-lst-b2-1',
    examFormat: 'SIELE',
    level: 'B2',
    speakerLabelEs: '🔊 Audio SIELE B2 (Conferencia)',
    audioEs: 'Para que cualquier proyecto ecológico prospere, hace falta combinar la inversión pública con la participación ciudadana.',
    questionFa: '[SIELE B2 · شنیداری] از دید سخنران، شرط شکوفایی پروژه‌های زیست‌محیطی چیست؟',
    translationFa: 'ترکیب سرمایه‌گذاری عمومی با مشارکت شهروندان',
    options: [
      'ترکیب سرمایه‌گذاری عمومی و مشارکت شهروندان',
      'سپردن تمام قوانین به شرکت‌های خصوصی تبلیغاتی',
      'توقف کامل پروژه‌های زیربنایی در مناطق شهری',
      'حذف آموزش زیست‌محیطی از برنامه‌های درسی',
    ],
    correctIndex: 0,
    explanationFa: '«combinar la inversión pública con la participación ciudadana» به معنای ترکیب سرمایه‌گذاری عمومی و مشارکت شهروندی است.',
  },
];

/* ============================================================================
 * 4. DISJOINT OFFICIAL SPEAKING BANKS (DELE vs SIELE)
 * ============================================================================ */
export const DELE_SIELE_SPEAKING_TASKS: DeleSieleSpeakingTask[] = [
  // --- DELE SPEAKING (Instituto Cervantes Prueba Oral) ---
  {
    id: 'dele-sp-a1-1',
    examFormat: 'DELE',
    level: 'A1',
    taskTypeLabelFa: 'آزمون شفاهی DELE A1 — معرفی شخصی و روزمرگی',
    titleEs: 'Presentación personal y rutina diaria',
    titleFa: 'معرفی خود، شهر محل زندگی و برنامه روزانه',
    promptEs:
      'Hola. Por favor, preséntate en español: di cómo te llamas, dónde vives, qué haces por la mañana y qué te gusta hacer los fines de semana.',
    promptFa:
      'لطفاً خودتان را به اسپانیایی معرفی کنید: نام، محل زندگی، کارهای صبحگاهی و سرگرمی‌های آخر هفته را بگویید.',
    bulletPointsFa: [
      'اسم، ملیت یا محل زندگی خود را بگویید',
      'اشاره کنید صبح‌ها چه ساعتی بیدار می‌شوید و چه می‌خورید',
      'بگویید آخر هفته به چه کاری علاقه دارید (me gusta...)',
    ],
    usefulPhrasesEs: ['Me llamo...', 'Vivo en...', 'Por la mañana...', 'Los fines de semana me gusta...'],
    minWordsHint: 18,
    sampleAnswerEs:
      'Hola, me llamo Sara y vivo en Madrid. Por la mañana me levanto a las siete, tomo café con leche y voy a trabajar. Los fines de semana me gusta pasear por el parque y leer libros.',
  },
  {
    id: 'dele-sp-a1-2',
    examFormat: 'DELE',
    level: 'A1',
    taskTypeLabelFa: 'آزمون شفاهی DELE A1 — خانواده و خانه من',
    titleEs: 'Mi familia y mi casa',
    titleFa: 'توصیف خانواده و خانه محل سکونت',
    promptEs:
      'Háblame brevemente de tu familia y de tu casa: ¿con quién vives, cuántas habitaciones tiene tu piso y cuál es tu lugar favorito de la casa?',
    promptFa:
      'کوتاه درباره خانواده و خانه‌تان صحبت کنید: با چه کسانی زندگی می‌کنید، خانه چند اتاق دارد و بخش مورد علاقه‌تان کدام است؟',
    bulletPointsFa: [
      'معرفی اعضای خانواده یا هم‌خانه‌ها',
      'توصیف تعداد اتاق‌ها یا ویژگی آپارتمان (luminoso / grande)',
      'بیان اتاق مورد علاقه و دلیل آن',
    ],
    usefulPhrasesEs: ['Vivo con...', 'Mi piso tiene...', 'Mi lugar favorito es...', 'Es muy cómodo porque...'],
    minWordsHint: 18,
    sampleAnswerEs:
      'Vivo con mi familia en un piso tranquilo en Valencia. La casa tiene tres dormitorios, una cocina y un salón grande. Mi lugar favorito es el salón porque veo películas allí.',
  },
  {
    id: 'dele-sp-a2-1',
    examFormat: 'DELE',
    level: 'A2',
    taskTypeLabelFa: 'آزمون شفاهی DELE A2 — توصیف مکان و تجربه اخیر',
    titleEs: 'Tu lugar favorito y tu último viaje',
    titleFa: 'توصیف مکان مورد علاقه و آخرین سفر یا گردش',
    promptEs:
      'Háblame de tu lugar favorito en tu ciudad y cuéntame brevemente qué hiciste la última vez que fuiste allí.',
    promptFa:
      'درباره مکان مورد علاقه‌تان در شهر صحبت کنید و کوتاه به زمان گذشته تعریف کنید آخرین بار که آنجا رفتید چه کارهایی انجام دادید.',
    bulletPointsFa: [
      'نام و ویژگی‌های ظاهری مکان (نزدیکی پارک، کافه، شلوغ یا آرام)',
      'استفاده از زمان گذشته (Indefinido یا Perfecto) برای آخرین بازدید',
      'دلیل علاقه‌تان به آن مکان',
    ],
    usefulPhrasesEs: ['Mi lugar favorito es...', 'La última vez fui con...', 'Me encanta porque...', 'Allí comimos / paseamos...'],
    minWordsHint: 28,
    sampleAnswerEs:
      'Mi lugar favorito es el parque del Retiro porque es muy tranquilo y verde. La última vez fui el domingo pasado con dos amigos. Paseamos cerca del lago y tomamos un helado delicioso.',
  },
  {
    id: 'dele-sp-b1-1',
    examFormat: 'DELE',
    level: 'B1',
    taskTypeLabelFa: 'آزمون شفاهی DELE B1 — روایت خاطره و نظر شخصی',
    titleEs: 'Una experiencia inolvidable aprendiendo idiomas',
    titleFa: 'توصیف یک تجربه به‌یادماندنی و بیان دلیل اهمیت یادگیری زبان',
    promptEs:
      'Cuenta una situación en la que tuviste que comunicarte en otro idioma o en un viaje nuevo. Explica qué ocurrió, cómo te sentiste y por qué crees que aprender español abre nuevas oportunidades.',
    promptFa:
      'موقعیتی را تعریف کنید که مجبور شدید در یک سفر یا محیط جدید ارتباط بگیرید؛ بگویید چه شد، چه حسی داشتید و چرا یادگیری اسپانیایی فرصت‌های جدید می‌سازد.',
    bulletPointsFa: [
      'ترکیب زمان گذشته ساده و استمراری (había / estaba / decidí)',
      'بیان احساسات و واکنش شخصی در آن موقعیت',
      'بیان نظر شخصی با ساختارهایی مثل «Creo que... / Para mí es importante...»',
    ],
    usefulPhrasesEs: ['Recuerdo que cuando...', 'Al principio me sentí...', 'Sin embargo...', 'En mi opinión, aprender español...'],
    minWordsHint: 40,
    sampleAnswerEs:
      'Recuerdo que el año pasado viajé a Valencia y al principio estaba nervioso porque todo el mundo hablaba muy rápido. Sin embargo, pedí direcciones en español y la gente fue muy amable. Creo que aprender español abre muchas puertas tanto para viajar como para trabajar.',
  },
  {
    id: 'dele-sp-b2-1',
    examFormat: 'DELE',
    level: 'B2',
    taskTypeLabelFa: 'آزمون شفاهی DELE B2 — استدلال پیشرفته و حق قطع ارتباط',
    titleEs: 'Tecnología y equilibrio digital en el trabajo',
    titleFa: 'تحلیل و استدلال درباره تأثیر فناوری بر تعادل کار و زندگی',
    promptEs:
      'Muchos trabajadores están conectados al correo y al móvil fuera de su horario laboral. ¿Crees que debería existir una ley que garantice la desconexión digital? Argumenta tu postura con ejemplos y propuestas concretas.',
    promptFa:
      'بسیاری از کارمندان بیرون از ساعت کاری همچنان درگیر ایمیل و پیام کاری هستند. آیا باید قانون حق قطع ارتباط دیجیتال وجود داشته باشد؟ با دلیل، مثال و پیشنهاد مشخص استدلال کنید.',
    bulletPointsFa: [
      'موضع‌گیری روشن با استدلال ساختاریافته (A mi juicio / Cabe destacar)',
      'استفاده از وجه التزامی یا شرطی (Sería necesario que / Si no regulamos...)',
      'ارائه حداقل یک راه‌حل یا مثال عملی در محیط کار',
    ],
    usefulPhrasesEs: ['A mi modo de ver...', 'Cabe señalar que...', 'Es imprescindible que las empresas...', 'Si se aplicara esta medida...'],
    minWordsHint: 55,
    sampleAnswerEs:
      'A mi modo de ver, es imprescindible que exista un derecho claro a la desconexión digital. Aunque la tecnología facilita la flexibilidad, también genera estrés si los empleados nunca logran descansar. Por eso, sería recomendable que las empresas evitaran enviar correos urgentes por la noche y fomentaran horarios más saludables.',
  },

  // --- SIELE SPEAKING (Global International Tarea Oral) ---
  {
    id: 'siele-sp-a1-1',
    examFormat: 'SIELE',
    level: 'A1',
    taskTypeLabelFa: 'آزمون شفاهی SIELE A1 — سفارش در کافه',
    titleEs: 'Pedir en una cafetería',
    titleFa: 'سفارش نوشیدنی و خوراکی در کافه',
    promptEs:
      'Estás en una cafetería. Saluda al camarero, pide una bebida y algo de comer, y pregunta cuánto cuesta la cuenta.',
    promptFa:
      'فرض کنید در یک کافه هستید. مودبانه سلام کنید، یک نوشیدنی و خوراکی سفارش دهید و قیمت صورتحساب را بپرسید.',
    bulletPointsFa: [
      'سلام و احوالپرسی مودبانه (Buenos días / Por favor)',
      'درخواست یک نوشیدنی و یک خوراکی با quisiera یا quiero',
      'پرسیدن قیمت کل (¿Cuánto cuesta?) و تشکر',
    ],
    usefulPhrasesEs: ['Buenos días, quisiera...', 'También quiero...', '¿Cuánto es todo?', 'Muchas gracias.'],
    minWordsHint: 15,
    sampleAnswerEs:
      'Buenos días. Por favor, quisiera un café con leche y una tostada con tomate. También quiero un jugo de naranja. ¿Cuánto cuesta todo, por favor? Muchas gracias.',
  },
  {
    id: 'siele-sp-a2-1',
    examFormat: 'SIELE',
    level: 'A2',
    taskTypeLabelFa: 'آزمون شفاهی SIELE A2 — دعوت دوست به برنامه آخر هفته',
    titleEs: 'Invitar a un amigo este sábado',
    titleFa: 'دعوت دوست به سینما یا شام در آخر هفته',
    promptEs:
      'Deja un mensaje de voz a tu amigo Carlos para invitarlo al cine o a cenar este sábado. Dile la hora, el lugar y qué pueden hacer después.',
    promptFa:
      'یک پیام صوتی برای دوستتان کارلوس بگذارید و او را شنبه به سینما یا شام دعوت کنید؛ ساعت، مکان و برنامه بعدش را بگویید.',
    bulletPointsFa: [
      'دعوت صمیمی و پیشنهاد زمان دقیق (شنبه ساعت...)',
      'تعیین مکان قرار و توضیح کوتاه درباره فیلم یا رستوران',
      'پرسیدن نظر دوستتان (¿Te gustaría? / Avísame)',
    ],
    usefulPhrasesEs: ['¿Qué tal, Carlos?', '¿Te gustaría ir el sábado?', 'Podemos vernos a las...', 'Avísame si puedes.'],
    minWordsHint: 25,
    sampleAnswerEs:
      '¡Hola Carlos! ¿Qué tal? ¿Te gustaría ir al cine este sábado a las siete de la tarde? Luego podemos cenar tapas cerca de la plaza. Avísame si puedes venir.',
  },
  {
    id: 'siele-sp-b1-1',
    examFormat: 'SIELE',
    level: 'B1',
    taskTypeLabelFa: 'آزمون شفاهی SIELE B1 — مقایسه زندگی شهری و روستایی',
    titleEs: 'Vivir en una gran ciudad o en un pueblo',
    titleFa: 'مقایسه مزایا و معایب زندگی در شهر بزرگ و شهر کوچک',
    promptEs:
      'Compara las ventajas y desventajas de vivir en una gran metrópoli frente a vivir en un pueblo tranquilo. ¿Dónde preferirías vivir y por qué?',
    promptFa:
      'مزایا و معایب زندگی در یک کلان‌شهر بزرگ را با یک شهر کوچک آرام مقایسه کنید و بگویید کدام را ترجیح می‌دهید و چرا.',
    bulletPointsFa: [
      'اشاره به دو مزیت یا عیب برای شهر بزرگ',
      'مقایسه با آرامش و هزینه در شهر کوچک با حروف ربط تضاد (en cambio / aunque)',
      'نتیجه‌گیری و ترجیح شخصی (Yo preferiría...)',
    ],
    usefulPhrasesEs: ['Por un lado...', 'En cambio...', 'Aunque la ciudad ofrece...', 'Yo preferiría vivir en... porque...'],
    minWordsHint: 40,
    sampleAnswerEs:
      'Por un lado, una ciudad grande ofrece más empleo, universidades y actividades culturales. En cambio, hay mucho tráfico y los alquileres son caros. Aunque me gusta la tranquilidad de un pueblo, preferiría vivir cerca de la ciudad para tener ambas ventajas.',
  },
  {
    id: 'siele-sp-b2-1',
    examFormat: 'SIELE',
    level: 'B2',
    taskTypeLabelFa: 'آزمون شفاهی SIELE B2 — تحلیل گردشگری پایدار بین‌المللی',
    titleEs: 'Turismo sostenible en ciudades históricas',
    titleFa: 'تحلیل راه‌حل‌های گردشگری پایدار در شهرهای تاریخی',
    promptEs:
      'Muchas ciudades históricas reciben millones de visitantes cada año, lo cual impulsa la economía pero encarece los barrios locales. ¿Qué medidas propondrías para lograr un turismo más equilibrado y respetuoso?',
    promptFa:
      'بسیاری از شهرهای تاریخی سالانه میلیون‌ها گردشگر می‌پذیرند که به اقتصاد کمک می‌کند اما هزینه زندگی محلی را بالا می‌برد. چه اقداماتی برای گردشگری متعادل‌تر پیشنهاد می‌کنید؟',
    bulletPointsFa: [
      'تحلیل هم‌زمان منفعت اقتصادی و فشار اجتماعی',
      'پیشنهاد دو اقدام مشخص با ساختارهای B2 (convendría que / habría que)',
      'جمع‌بندی منطقی و آینده‌نگر',
    ],
    usefulPhrasesEs: ['No cabe duda de que...', 'No obstante...', 'Convendría que las autoridades...', 'En definitiva...'],
    minWordsHint: 55,
    sampleAnswerEs:
      'No cabe duda de que el turismo genera empleo e ingresos importantes en muchas ciudades. No obstante, el exceso de alojamientos turísticos dificulta que los vecinos encuentren vivienda asequible. Por ello, convendría regular las licencias en el centro y promover visitas hacia regiones menos conocidas durante todo el año.',
  },
];

/* ============================================================================
 * 5. OFFICIAL DELE / SIELE BUNDLE BUILDER (SEPARATE, NO ARTIFICIAL DIFFICULTY)
 * ============================================================================ */
export function buildDeleSieleExamBundle(params: {
  examFormat?: OfficialExamFormat;
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  verbs: VerbEntry[];
  levels: CefrLevel[];
  writtenCount?: number;
  seed?: number;
  excludeIds?: string[];
  excludePrompts?: string[];
}): DeleSieleExamBundle {
  const examFormat: OfficialExamFormat = params.examFormat === 'SIELE' ? 'SIELE' : 'DELE';
  const levels = normalizeExamLevels(params.levels);
  const seed = params.seed ?? Date.now();
  const excludeIdSet = new Set(params.excludeIds ?? []);
  const excludePromptSet = new Set(
    (params.excludePrompts ?? []).map((p) => p.trim().toLowerCase()).filter(Boolean)
  );

  // 1. Reading comprehension bank filtered strictly by examFormat (DELE vs SIELE)
  const formatReadings = (examFormat === 'SIELE' ? SIELE_READING_BANK : DELE_READING_BANK).filter(
    (r) => levels.includes(r.level)
  );
  const fallbackReadings =
    formatReadings.length > 0
      ? formatReadings
      : examFormat === 'SIELE'
        ? SIELE_READING_BANK
        : DELE_READING_BANK;
  const unseenReadings = fallbackReadings.filter(
    (r) =>
      !excludeIdSet.has(r.id) &&
      !excludePromptSet.has(r.passageEs.trim().toLowerCase()) &&
      !r.questions.some((q) => excludeIdSet.has(q.id))
  );
  const pickedReadings = seededShuffle(
    unseenReadings.length > 0 ? unseenReadings : fallbackReadings,
    seed * 13 + (examFormat === 'DELE' ? 7 : 41)
  ).slice(0, levels.length > 2 ? 2 : 1);

  const readingQuestions = pickedReadings.flatMap((section) =>
    section.questions.map((q) => ({
      ...q,
      level: section.level,
      sectionTag: 'reading' as const,
    }))
  );

  // 2. Listening comprehension items filtered strictly by examFormat, then vocab supplement if needed
  const curatedFormatListening = OFFICIAL_LISTENING_BANK.filter(
    (l) => l.examFormat === examFormat && levels.includes(l.level)
  );
  const fallbackCuratedListening =
    curatedFormatListening.length > 0
      ? curatedFormatListening
      : OFFICIAL_LISTENING_BANK.filter((l) => l.examFormat === examFormat);

  const unseenCuratedListening = fallbackCuratedListening.filter(
    (l) =>
      !excludeIdSet.has(l.id) &&
      !excludePromptSet.has(l.audioEs.trim().toLowerCase())
  );

  const listeningTargetCount = (params.writtenCount ?? 8) >= 12 ? 4 : 3;
  const listeningItems: Array<GameQuizItem & { level?: CefrLevel; sectionTag?: 'listening' }> = [];

  for (const item of seededShuffle(
    unseenCuratedListening.length > 0 ? unseenCuratedListening : fallbackCuratedListening,
    seed * 17 + (examFormat === 'DELE' ? 3 : 29)
  )) {
    if (listeningItems.length >= listeningTargetCount) break;
    const correctChoice = item.options[item.correctIndex] ?? item.options[0];
    const shuffledOpts = seededShuffle(item.options, seed + item.id.length * 13);
    listeningItems.push({
      id: item.id,
      kind: 'listening',
      level: item.level,
      sectionTag: 'listening',
      promptFa: item.questionFa,
      promptEs: item.speakerLabelEs,
      speakText: item.audioEs,
      translationFa: item.translationFa,
      options: shuffledOpts,
      correctIndex: Math.max(0, shuffledOpts.indexOf(correctChoice)),
      explanationFa: `${item.explanationFa} («${item.audioEs}»)`,
    });
  }

  // Supplement with vocab sentence listening if target count still has slots
  if (listeningItems.length < listeningTargetCount) {
    const vocabOffsetSeed = examFormat === 'DELE' ? seed * 19 + 5 : seed * 37 + 19;
    const listeningVocab = seededShuffle(
      params.vocab.filter((v) => levels.includes(v.level)),
      vocabOffsetSeed
    );
    const listeningPool = listeningVocab.length >= 6 ? listeningVocab : params.vocab;
    const idPrefix = examFormat === 'DELE' ? 'dele-lst-v-' : 'siele-lst-v-';

    for (const item of listeningPool) {
      if (listeningItems.length >= listeningTargetCount) break;
      const itemId = `${idPrefix}${item.id}`;
      const audioPrompt = item.exampleEs || item.es;
      if (excludeIdSet.has(itemId) || excludePromptSet.has(audioPrompt.trim().toLowerCase())) continue;

      const distractors = seededShuffle(
        listeningPool.filter((cand) => cand.id !== item.id),
        seed + item.es.length * 7 + (examFormat === 'SIELE' ? 53 : 11)
      )
        .slice(0, 3)
        .map((cand) => cand.exampleFa || cand.fa);
      const correctText = item.exampleFa || item.fa;
      if (distractors.length < 3 || distractors.includes(correctText)) continue;
      const options = seededShuffle([correctText, ...distractors], seed + item.es.length * 11);

      listeningItems.push({
        id: itemId,
        kind: 'listening',
        level: item.level,
        sectionTag: 'listening',
        promptFa: `[${item.level} · درک شنیداری ${examFormat}] به فایل صوتی اسپانیایی گوش دهید و معنای درست را انتخاب کنید:`,
        promptEs:
          examFormat === 'DELE'
            ? '🔊 Escucha el audio oficial (DELE · es-ES)'
            : '🔊 Escucha la grabación internacional (SIELE)',
        speakText: audioPrompt,
        translationFa: `${item.es} — ${item.fa}${item.exampleEs ? ` (${item.exampleEs})` : ''}`,
        options,
        correctIndex: Math.max(0, options.indexOf(correctText)),
        explanationFa: `متن صوتی: «${audioPrompt}» به معنی «${correctText}» است.`,
      });
    }
  }

  // 3. Uso de la lengua / Estructuras y Uso — distinct scope between DELE and SIELE
  const targetWrittenTotal = params.writtenCount ?? 8;
  const usoNeeded = Math.max(3, targetWrittenTotal - readingQuestions.length - listeningItems.length);
  const usoDeck = buildExamDeck({
    vocab: params.vocab,
    grammar: params.grammar,
    verbs: params.verbs,
    scopeType: examFormat === 'DELE' ? 'dele' : 'siele',
    levels,
    questionCount: usoNeeded,
    seed: seed + (examFormat === 'DELE' ? 101 : 409),
    excludeIds: params.excludeIds,
    excludePrompts: params.excludePrompts,
  }).map((item) => ({
    ...item,
    id: `${examFormat.toLowerCase()}-uso-${item.id}`,
    promptFa: item.promptFa.startsWith(`[${examFormat}`)
      ? item.promptFa
      : `[${examFormat}${item.level ? ` ${item.level}` : ''}] ${item.promptFa}`,
    sectionTag: 'uso' as const,
  }));

  const writtenDeck = [...readingQuestions, ...usoDeck, ...listeningItems];

  // 4. Speaking Task filtered strictly by examFormat (DELE tasks !== SIELE tasks)
  const matchingSpeaking = DELE_SIELE_SPEAKING_TASKS.filter(
    (t) => t.examFormat === examFormat && levels.includes(t.level)
  );
  const formatSpeakingFallback = DELE_SIELE_SPEAKING_TASKS.filter((t) => t.examFormat === examFormat);
  const speakingPool = matchingSpeaking.length > 0 ? matchingSpeaking : formatSpeakingFallback;
  const unseenSpeaking = speakingPool.filter(
    (t) => !excludeIdSet.has(t.id) && !excludePromptSet.has(t.promptEs.trim().toLowerCase())
  );
  const chosenSpeaking =
    seededShuffle(
      unseenSpeaking.length > 0 ? unseenSpeaking : speakingPool,
      seed * 29 + (examFormat === 'DELE' ? 11 : 47)
    )[0] || formatSpeakingFallback[0];

  return {
    id: `${examFormat.toLowerCase()}-exam-${levels.join('+')}-${seed}`,
    examFormat,
    levels,
    readingSections: pickedReadings,
    writtenDeck,
    speakingTask: chosenSpeaking,
  };
}

export function evaluateSpeakingOfflineFallback(params: {
  responseEs: string;
  task: DeleSieleSpeakingTask;
}): DeleSieleSpeakingEvaluation {
  const clean = params.responseEs.trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const hasAccentsOrSpanish = /[áéíóúüñ¿¡]|\b(hola|vivo|gusta|para|porque|cuando|aunque|creo|tengo|estoy|soy|fui|voy|quiero|puedo)\b/i.test(
    clean
  );
  const connectorMatches = (
    clean.match(/\b(porque|además|aunque|sin embargo|por eso|primero|después|luego|para|cuando|también)\b/gi) || []
  ).length;
  const sentenceCount = clean.split(/[.!?]+/).filter((s) => s.trim().length > 3).length;

  const targetWords = Math.max(10, params.task.minWordsHint);
  const lengthRatio = Math.min(1.15, wordCount / targetWords);

  let base = Math.round(
    8 +
      lengthRatio * 10 +
      Math.min(4, connectorMatches * 1.5) +
      Math.min(3, sentenceCount)
  );
  if (!hasAccentsOrSpanish) base = Math.min(base, 11);
  if (wordCount < 6) base = Math.min(base, 6);
  const scoreOutOf25 = Math.max(4, Math.min(25, base));

  const fluencyScore = Math.max(4, Math.min(25, scoreOutOf25 + (sentenceCount >= 3 ? 1 : -1)));
  const grammarScore = Math.max(4, Math.min(25, scoreOutOf25));
  const vocabularyScore = Math.max(4, Math.min(25, scoreOutOf25 + (connectorMatches >= 2 ? 1 : 0)));
  const taskCompletionScore = Math.max(4, Math.min(25, Math.round(lengthRatio * 22)));
  const passed = scoreOutOf25 >= 15;

  const mistakes: Array<{ wrong: string; corrected: string; explanationFa: string }> = [];
  if (wordCount < targetWords) {
    mistakes.push({
      wrong: clean.slice(0, 80),
      corrected: params.task.sampleAnswerEs,
      explanationFa: `پاسخ شما (${wordCount} کلمه) کوتاه‌تر از حد استاندارد این بخش (${targetWords} کلمه) بود؛ تلاش کنید همه نکات راهنما را با جملات کامل پوشش دهید.`,
    });
  }

  return {
    scoreOutOf25,
    fluencyScore,
    grammarScore,
    vocabularyScore,
    taskCompletionScore,
    passed,
    overallFeedbackFa: passed
      ? `ارزیابی خوب بر اساس استاندارد ${params.task.examFormat} ${params.task.level}! شما با ${wordCount} کلمه و ساختار مناسب پاسخ دادید. برای نمره بالاتر از حروف ربط دقیق‌تری استفاده کنید.`
      : `پاسخ شما ثبت شد (${wordCount} کلمه)، اما برای کسب امتیاز بالاتر در استاندارد ${params.task.examFormat} ${params.task.level} به جزئیات کامل‌تر و پیوندهای زبانی متنوع نیاز دارد.`,
    strengthsFa: [
      wordCount >= 12 ? 'تلاش مناسب برای بیان ایده به زبان اسپانیایی' : 'شروع خوب در پاسخگویی به پرسش',
      connectorMatches >= 1 ? 'استفاده از کلمات ربط برای پیوستگی جمله‌ها' : 'جمله‌بندی ساده و قابل فهم',
    ],
    mistakes,
    improvedResponseEs: params.task.sampleAnswerEs,
    improvedResponseFa: `نمونه پاسخ استاندارد ${params.task.examFormat} در سطح ${params.task.level} برای مقایسه و تمرین تلفظ.`,
  };
}

export function calculateDeleSieleFinalReport(params: {
  examFormat?: OfficialExamFormat;
  writtenDeck: Array<GameQuizItem & { sectionTag?: 'reading' | 'uso' | 'listening' }>;
  answers: Record<string, number>;
  speakingEval: DeleSieleSpeakingEvaluation;
  levels: CefrLevel[];
}): DeleSieleFinalReport {
  const examFormat: OfficialExamFormat = params.examFormat === 'SIELE' ? 'SIELE' : 'DELE';
  let readingUseTotal = 0;
  let readingUseCorrect = 0;
  let listeningTotal = 0;
  let listeningCorrect = 0;

  for (const q of params.writtenDeck) {
    const isRight = params.answers[q.id] === q.correctIndex;
    if (q.sectionTag === 'listening' || q.kind === 'listening') {
      listeningTotal++;
      if (isRight) listeningCorrect++;
    } else {
      readingUseTotal++;
      if (isRight) readingUseCorrect++;
    }
  }

  const totalWritten = readingUseTotal + listeningTotal;
  const totalWrittenCorrect = readingUseCorrect + listeningCorrect;
  const writtenPercent = totalWritten > 0 ? Math.round((totalWrittenCorrect / totalWritten) * 100) : 0;
  const writtenOutOf50 = Math.round((writtenPercent / 100) * 50);
  const speakingOutOf25 = Math.max(0, Math.min(25, Math.round(params.speakingEval.scoreOutOf25)));
  const speakingOutOf50 = speakingOutOf25 * 2;
  const totalOutOf100 = Math.min(100, writtenOutOf50 + speakingOutOf50);

  // SIELE per-skill 0–250 & Global 0–1000 scoring (no pass/fail)
  const sieleReadingOutOf250 =
    readingUseTotal > 0 ? Math.round((readingUseCorrect / readingUseTotal) * 250) : 0;
  const sieleListeningOutOf250 =
    listeningTotal > 0 ? Math.round((listeningCorrect / listeningTotal) * 250) : 0;
  const sieleSpeakingOutOf250 = Math.round((speakingOutOf25 / 25) * 250);
  const activeBands =
    (readingUseTotal > 0 ? 1 : 0) + (listeningTotal > 0 ? 1 : 0) + 1;
  const sieleTotalOutOf1000 = Math.min(
    1000,
    Math.round(
      ((sieleReadingOutOf250 + sieleListeningOutOf250 + sieleSpeakingOutOf250) /
        (activeBands * 250)) *
        1000
    )
  );

  const apto =
    examFormat === 'DELE'
      ? totalOutOf100 >= 60 && writtenPercent >= 50 && speakingOutOf25 >= 12
      : sieleTotalOutOf1000 >= 550;

  const sortedLevels = normalizeExamLevels(params.levels);
  const topLevel = sortedLevels[sortedLevels.length - 1] || 'A2';
  const lowLevel = sortedLevels[0] || 'A1';
  const scoreBasis = examFormat === 'SIELE' ? Math.round(sieleTotalOutOf1000 / 10) : totalOutOf100;
  const estimatedBand =
    scoreBasis >= 78
      ? topLevel
      : scoreBasis >= 58
        ? sortedLevels[Math.floor(sortedLevels.length / 2)] || topLevel
        : lowLevel;

  const xpEarned = totalWrittenCorrect * 14 + speakingOutOf25 * 3 + (apto ? 40 : 15);

  return {
    examFormat,
    readingUseTotal,
    readingUseCorrect,
    listeningTotal,
    listeningCorrect,
    writtenPercent,
    writtenOutOf50,
    speakingOutOf25,
    speakingOutOf50,
    totalOutOf100,
    sieleReadingOutOf250,
    sieleListeningOutOf250,
    sieleSpeakingOutOf250,
    sieleTotalOutOf1000,
    apto,
    estimatedBand,
    xpEarned,
  };
}
