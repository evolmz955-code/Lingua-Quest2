import type { CefrLevel, VocabItem } from '../types';
import { seededShuffle } from './linguaLogic';
import { classifyVocabularyEntry } from './vocabCategorizer';

export type PictureSceneCategory =
  | 'object'
  | 'nature'
  | 'food'
  | 'travel'
  | 'animal'
  | 'city'
  | 'science'
  | 'music';

export interface PictureWordRawItem {
  id: string;
  es: string;
  fa: string;
  pronunciation: string;
  level: CefrLevel;
  category: string;
  exampleEs: string;
  exampleFa: string;
  visualHintFa: string;
  sceneKey: string;
  sceneCategory: PictureSceneCategory;
  emoji?: string;
  bgColors?: [string, string];
  isAiGenerated?: boolean;
}

export interface PictureGameQuestion {
  id: string;
  word: PictureWordRawItem;
  options: string[];
  correctIndex: number;
  isUnlearnedNewWord: boolean;
}

export const CURATED_PICTURE_WORDS: PictureWordRawItem[] = [
  // A1 (12 concrete, visually unmistakable words)
  {
    id: 'pic-a1-paraguas',
    es: 'el paraguas',
    fa: 'چتر',
    pronunciation: 'اِل پاراگواس',
    level: 'A1',
    category: 'اشیای روزمره',
    exampleEs: 'Llevo el paraguas porque hoy llueve en Madrid.',
    exampleFa: 'چتر را می‌برم چون امروز در مادرید باران می‌بارد.',
    visualHintFa: 'وسیله‌ای قوسی برای محافظت در روزهای بارانی',
    sceneKey: 'paraguas',
    sceneCategory: 'object',
  },
  {
    id: 'pic-a1-llave',
    es: 'la llave',
    fa: 'کلید',
    pronunciation: 'لا یاوِه',
    level: 'A1',
    category: 'خانه و فضا',
    exampleEs: 'No encuentro la llave de mi piso.',
    exampleFa: 'کلید آپارتمانم را پیدا نمی‌کنم.',
    visualHintFa: 'ابزار فلزی کوچک برای باز کردن قفل در',
    sceneKey: 'llave',
    sceneCategory: 'object',
  },
  {
    id: 'pic-a1-reloj',
    es: 'el reloj',
    fa: 'ساعت',
    pronunciation: 'اِل رِلوخ',
    level: 'A1',
    category: 'زمان و روزمرگی',
    exampleEs: 'Miro el reloj para llegar a tiempo a clase.',
    exampleFa: 'به ساعت نگاه می‌کنم تا به موقع به کلاس برسم.',
    visualHintFa: 'صفحه گرد با عقربه‌ها برای نشان دادن زمان',
    sceneKey: 'reloj',
    sceneCategory: 'object',
  },
  {
    id: 'pic-a1-espejo',
    es: 'el espejo',
    fa: 'آینه',
    pronunciation: 'اِل اِسپِخو',
    level: 'A1',
    category: 'خانه و فضا',
    exampleEs: 'Hay un espejo grande en la entrada de la casa.',
    exampleFa: 'در ورودی خانه یک آینه بزرگ وجود دارد.',
    visualHintFa: 'سطح شیشه‌ای که تصویر روبه‌رو را بازتاب می‌دهد',
    sceneKey: 'espejo',
    sceneCategory: 'object',
  },
  {
    id: 'pic-a1-bicicleta',
    es: 'la bicicleta',
    fa: 'دوچرخه',
    pronunciation: 'لا بیثیکلتا',
    level: 'A1',
    category: 'حمل‌ونقل',
    exampleEs: 'Voy al parque en bicicleta cada domingo.',
    exampleFa: 'هر یکشنبه با دوچرخه به پارک می‌روم.',
    visualHintFa: 'وسیله نقلیه دوچرخ بدون موتور با رکاب',
    sceneKey: 'bicicleta',
    sceneCategory: 'travel',
  },
  {
    id: 'pic-a1-manzana',
    es: 'la manzana',
    fa: 'سیب',
    pronunciation: 'لا مانثانا',
    level: 'A1',
    category: 'غذاها و میوه‌ها',
    exampleEs: 'Como una manzana roja después del almuerzo.',
    exampleFa: 'بعد از ناهار یک سیب قرمز می‌خورم.',
    visualHintFa: 'میوه‌ای گرد، قرمز و ترد با یک برگ سبز کوچک',
    sceneKey: 'manzana',
    sceneCategory: 'food',
  },
  {
    id: 'pic-a1-sombrero',
    es: 'el sombrero',
    fa: 'کلاه لبه‌دار',
    pronunciation: 'اِل سومبرِرو',
    level: 'A1',
    category: 'پوشاک و خرید',
    exampleEs: 'Me pongo el sombrero cuando hace mucho sol.',
    exampleFa: 'وقتی آفتاب شدید است کلاه سرم می‌گذارم.',
    visualHintFa: 'پوششی برای سر با لبه پهن در برابر آفتاب',
    sceneKey: 'sombrero',
    sceneCategory: 'object',
  },
  {
    id: 'pic-a1-maleta',
    es: 'la maleta',
    fa: 'چمدان',
    pronunciation: 'لا مالِتا',
    level: 'A1',
    category: 'سفر',
    exampleEs: 'Preparo la maleta para mi viaje a Sevilla.',
    exampleFa: 'چمدان را برای سفرم به سِویا آماده می‌کنم.',
    visualHintFa: 'کیف بزرگ چرخ‌دار برای جمع کردن لباس در سفر',
    sceneKey: 'maleta',
    sceneCategory: 'travel',
  },
  {
    id: 'pic-a1-barco',
    es: 'el barco',
    fa: 'کشتی / قایق',
    pronunciation: 'اِل بارکو',
    level: 'A1',
    category: 'حمل‌ونقل',
    exampleEs: 'El barco sale del puerto por la mañana.',
    exampleFa: 'کشتی صبح از بندر حرکت می‌کند.',
    visualHintFa: 'شناور روی آب با بادبان یا بدنه دریایی',
    sceneKey: 'barco',
    sceneCategory: 'travel',
  },
  {
    id: 'pic-a1-vela',
    es: 'la vela',
    fa: 'شمع',
    pronunciation: 'لا وِلا',
    level: 'A1',
    category: 'خانه و فضا',
    exampleEs: 'Encendemos una vela aromática en el salón.',
    exampleFa: 'یک شمع معطر در پذیرایی روشن می‌کنیم.',
    visualHintFa: 'استوانه مومی با شعله کوچک طلایی برای نور و آرامش',
    sceneKey: 'vela',
    sceneCategory: 'object',
  },
  {
    id: 'pic-a1-puente',
    es: 'el puente',
    fa: 'پل',
    pronunciation: 'اِل پوئِنته',
    level: 'A1',
    category: 'شهر و خدمات',
    exampleEs: 'Cruzamos el puente antiguo sobre el río.',
    exampleFa: 'از روی پل قدیمی بر فراز رودخانه عبور می‌کنیم.',
    visualHintFa: 'سازه‌ای قوسی که دو طرف رودخانه را به هم وصل می‌کند',
    sceneKey: 'puente',
    sceneCategory: 'city',
  },
  {
    id: 'pic-a1-escalera',
    es: 'la escalera',
    fa: 'نردبان / راه‌پله',
    pronunciation: 'لا اِسکالِرا',
    level: 'A1',
    category: 'خانه و فضا',
    exampleEs: 'Subo por la escalera hasta el segundo piso.',
    exampleFa: 'از پله‌ها تا طبقه دوم بالا می‌روم.',
    visualHintFa: 'پله‌های عمودی یا مایل برای بالا رفتن به ارتفاع',
    sceneKey: 'escalera',
    sceneCategory: 'object',
  },

  // A2 (12 intermediate-beginner visual new words)
  {
    id: 'pic-a2-brujula',
    es: 'la brújula',
    fa: 'قطب‌نما',
    pronunciation: 'لا بروخولا',
    level: 'A2',
    category: 'سفر',
    exampleEs: 'Con la brújula siempre encontramos el norte en la montaña.',
    exampleFa: 'با قطب‌نما همیشه در کوهستان جهت شمال را پیدا می‌کنیم.',
    visualHintFa: 'ابزار جهت‌یابی با عقربه مغناطیسی شمال و جنوب',
    sceneKey: 'brujula',
    sceneCategory: 'travel',
  },
  {
    id: 'pic-a2-faro',
    es: 'el faro',
    fa: 'فانوس دریایی',
    pronunciation: 'اِل فارو',
    level: 'A2',
    category: 'طبیعت و آب‌وهوا',
    exampleEs: 'La luz del faro guía a los barcos durante la noche.',
    exampleFa: 'نور فانوس دریایی شب‌ها کشتی‌ها را هدایت می‌کند.',
    visualHintFa: 'برج بلند ساحلی با پرتو نور چرخان رو به دریا',
    sceneKey: 'faro',
    sceneCategory: 'travel',
  },
  {
    id: 'pic-a2-linterna',
    es: 'la linterna',
    fa: 'چراغ‌قوه',
    pronunciation: 'لا لینتِرنا',
    level: 'A2',
    category: 'سفر',
    exampleEs: 'Llevamos una linterna para caminar por el sendero oscuro.',
    exampleFa: 'یک چراغ‌قوه می‌بریم تا در مسیر تاریک پیاده‌روی کنیم.',
    visualHintFa: 'چراغ دستی قابل حمل که پرتو نور مستقیم می‌تاباند',
    sceneKey: 'linterna',
    sceneCategory: 'object',
  },
  {
    id: 'pic-a2-buzon',
    es: 'el buzón',
    fa: 'صندوق پست',
    pronunciation: 'اِل بوثون',
    level: 'A2',
    category: 'شهر و خدمات',
    exampleEs: 'Echo la carta en el buzón amarillo de la esquina.',
    exampleFa: 'نامه را در صندوق پست زردِ سرِ کوچه می‌اندازم.',
    visualHintFa: 'صندوق زرد خیابان‌های اسپانیا برای انداختن نامه‌ها',
    sceneKey: 'buzon',
    sceneCategory: 'city',
  },
  {
    id: 'pic-a2-termometro',
    es: 'el termómetro',
    fa: 'دماسنج / تب‌سنج',
    pronunciation: 'اِل تِرمومِترو',
    level: 'A2',
    category: 'سلامت و بدن',
    exampleEs: 'El médico usa el termómetro para comprobar si tengo fiebre.',
    exampleFa: 'پزشک از تب‌سنج استفاده می‌کند تا ببیند تب دارم یا نه.',
    visualHintFa: 'لوله مدرج برای اندازه‌گیری دمای بدن یا هوا',
    sceneKey: 'termometro',
    sceneCategory: 'science',
  },
  {
    id: 'pic-a2-bufanda',
    es: 'la bufanda',
    fa: 'شال‌گردن',
    pronunciation: 'لا بوفاندا',
    level: 'A2',
    category: 'پوشاک و خرید',
    exampleEs: 'En enero en Madrid hace frío y llevo bufanda de lana.',
    exampleFa: 'در ژانویه در مادرید هوا سرد است و شال‌گردن پشمی می‌بندم.',
    visualHintFa: 'پوشاک بلند و نرم برای گرم نگه داشتن گردن در زمستان',
    sceneKey: 'bufanda',
    sceneCategory: 'object',
  },
  {
    id: 'pic-a2-tenedor',
    es: 'el tenedor',
    fa: 'چنگال',
    pronunciation: 'اِل تِنِدور',
    level: 'A2',
    category: 'خوراکی و کافه',
    exampleEs: 'Por favor, ¿me trae otro tenedor limpio?',
    exampleFa: 'لطفاً یک چنگال تمیز دیگر برایم می‌آورید؟',
    visualHintFa: 'وسیله غذاخوری چندشاخه در کنار بشقاب',
    sceneKey: 'tenedor',
    sceneCategory: 'food',
  },
  {
    id: 'pic-a2-auriculares',
    es: 'los auriculares',
    fa: 'هدفون',
    pronunciation: 'لوس آئوریکولارِس',
    level: 'A2',
    category: 'فناوری و ارتباطات',
    exampleEs: 'Escucho pódcast en español con mis auriculares en el metro.',
    exampleFa: 'در مترو با هدفونم پادکست اسپانیایی گوش می‌دهم.',
    visualHintFa: 'دستگاهی قوسی روی دو گوش برای شنیدن صدا و موسیقی',
    sceneKey: 'auriculares',
    sceneCategory: 'music',
  },
  {
    id: 'pic-a2-candado',
    es: 'el candado',
    fa: 'قفل آویز',
    pronunciation: 'اِل کاندادو',
    level: 'A2',
    category: 'اشیای روزمره',
    exampleEs: 'Cerramos la taquilla del gimnasio con un candado seguro.',
    exampleFa: 'کمد باشگاه را با یک قفل آویز مطمئن می‌بندیم.',
    visualHintFa: 'قفل فلزی Uشکل که روی کمد یا دوچرخه می‌زنند',
    sceneKey: 'candado',
    sceneCategory: 'object',
  },
  {
    id: 'pic-a2-lupa',
    es: 'la lupa',
    fa: 'ذره‌بین',
    pronunciation: 'لا لوپا',
    level: 'A2',
    category: 'تحصیل و آموزش',
    exampleEs: 'El detective examina las pistas con una lupa.',
    exampleFa: 'کارآگاه سرنخ‌ها را با ذره‌بین بررسی می‌کند.',
    visualHintFa: 'عدسی دسته‌دار برای بزرگ‌تر دیدن جزئیات ریز',
    sceneKey: 'lupa',
    sceneCategory: 'science',
  },
  {
    id: 'pic-a2-arcoiris',
    es: 'el arcoíris',
    fa: 'رنگین‌کمان',
    pronunciation: 'اِل آرکوئیریس',
    level: 'A2',
    category: 'طبیعت و آب‌وهوا',
    exampleEs: 'Después de la tormenta apareció un arcoíris precioso.',
    exampleFa: 'بعد از طوفان یک رنگین‌کمان زیبا ظاهر شد.',
    visualHintFa: 'کمان هفت‌رنگ در آسمان پس از باران و آفتاب',
    sceneKey: 'arcoiris',
    sceneCategory: 'nature',
  },
  {
    id: 'pic-a2-mochila',
    es: 'la mochila',
    fa: 'کوله‌پشتی',
    pronunciation: 'لا موچیلا',
    level: 'A2',
    category: 'تحصیل و آموزش',
    exampleEs: 'Guardo el cuaderno y el diccionario dentro de la mochila.',
    exampleFa: 'دفتر و فرهنگ لغت را داخل کوله‌پشتی می‌گذارم.',
    visualHintFa: 'کیف دو‌بنده برای حمل کتاب و وسایل روی شانه',
    sceneKey: 'mochila',
    sceneCategory: 'travel',
  },

  // B1 (12 richer vocabulary expansion words)
  {
    id: 'pic-b1-microscopio',
    es: 'el microscopio',
    fa: 'میکروسکوپ',
    pronunciation: 'اِل میکروسکوپیو',
    level: 'B1',
    category: 'فناوری و ارتباطات',
    exampleEs: 'En el laboratorio observamos las células bajo el microscopio.',
    exampleFa: 'در آزمایشگاه سلول‌ها را زیر میکروسکوپ مشاهده می‌کنیم.',
    visualHintFa: 'دستگاه آزمایشگاهی دقیق برای دیدن ذرات نامرئی',
    sceneKey: 'microscopio',
    sceneCategory: 'science',
  },
  {
    id: 'pic-b1-telescopio',
    es: 'el telescopio',
    fa: 'تلسکوپ',
    pronunciation: 'اِل تِلِسکوپیو',
    level: 'B1',
    category: 'طبیعت و آب‌وهوا',
    exampleEs: 'Miramos los anillos de Saturno con el telescopio desde la terraza.',
    exampleFa: 'از روی تراس حلقه‌های زحل را با تلسکوپ تماشا می‌کنیم.',
    visualHintFa: 'لوله نوری سه‌پایه‌دار برای رصد ستارگان و ماه',
    sceneKey: 'telescopio',
    sceneCategory: 'science',
  },
  {
    id: 'pic-b1-sarten',
    es: 'la sartén',
    fa: 'ماهیتابه',
    pronunciation: 'لا سارتِن',
    level: 'B1',
    category: 'خوراکی و کافه',
    exampleEs: 'Calienta un poco de aceite de oliva en la sartén.',
    exampleFa: 'کمی روغن زیتون در ماهیتابه گرم کن.',
    visualHintFa: 'ظرف آشپزی کم‌عمق و دسته‌دار برای سرخ کردن غذا',
    sceneKey: 'sarten',
    sceneCategory: 'food',
  },
  {
    id: 'pic-b1-semaforo',
    es: 'el semáforo',
    fa: 'چراغ راهنمایی',
    pronunciation: 'اِل سِمافورو',
    level: 'B1',
    category: 'حمل‌ونقل',
    exampleEs: 'Esperamos en el paso de peatones hasta que el semáforo se ponga verde.',
    exampleFa: 'کنار خط عابر صبر می‌کنیم تا چراغ راهنمایی سبز شود.',
    visualHintFa: 'ستون دارای سه چراغ قرمز، زرد و سبز در تقاطع‌ها',
    sceneKey: 'semaforo',
    sceneCategory: 'city',
  },
  {
    id: 'pic-b1-volcan',
    es: 'el volcán',
    fa: 'آتشفشان',
    pronunciation: 'اِل بولکان',
    level: 'B1',
    category: 'طبیعت و آب‌وهوا',
    exampleEs: 'El Teide es el volcán más famoso de las Islas Canarias.',
    exampleFa: 'تِیده مشهورترین آتشفشان جزایر قناری در اسپانیاست.',
    visualHintFa: 'کوه مخروطی با دهانه‌ای که از آن گدازه و دود بیرون می‌آید',
    sceneKey: 'volcan',
    sceneCategory: 'nature',
  },
  {
    id: 'pic-b1-tortuga',
    es: 'la tortuga',
    fa: 'لاک‌پشت',
    pronunciation: 'لا تورتوگا',
    level: 'B1',
    category: 'حیوانات',
    exampleEs: 'La tortuga avanza despacio pero siempre llega a la orilla.',
    exampleFa: 'لاک‌پشت آهسته پیش می‌رود اما همیشه به ساحل می‌رسد.',
    visualHintFa: 'جانور آهسته و آرام با لاک محافظ گنبدی روی پشتش',
    sceneKey: 'tortuga',
    sceneCategory: 'animal',
  },
  {
    id: 'pic-b1-buho',
    es: 'el búho',
    fa: 'جغد',
    pronunciation: 'اِل بووو',
    level: 'B1',
    category: 'حیوانات',
    exampleEs: 'El búho observa todo el bosque desde lo alto del árbol.',
    exampleFa: 'جغد از بالای درخت تمام جنگل را زیر نظر دارد.',
    visualHintFa: 'پرنده شب‌زی دانا با چشمان درشت گرد روی شاخه',
    sceneKey: 'buho',
    sceneCategory: 'animal',
  },
  {
    id: 'pic-b1-trofeo',
    es: 'el trofeo',
    fa: 'جام قهرمانی',
    pronunciation: 'اِل تروفِئو',
    level: 'B1',
    category: 'ورزش و فعالیت بدنی',
    exampleEs: 'El equipo levantó el trofeo tras una final inolvidable.',
    exampleFa: 'تیم پس از فینالی فراموش‌نشدنی جام قهرمانی را بالا برد.',
    visualHintFa: 'جام طلایی دودسته جایزه پیروزی در مسابقات',
    sceneKey: 'trofeo',
    sceneCategory: 'object',
  },
  {
    id: 'pic-b1-martillo',
    es: 'el martillo',
    fa: 'چکش',
    pronunciation: 'اِل مارتییو',
    level: 'B1',
    category: 'کار و زندگی',
    exampleEs: 'Necesito un martillo para colgar este cuadro en la pared.',
    exampleFa: 'برای زدن این تابلو به دیوار یک چکش لازم دارم.',
    visualHintFa: 'ابزار دسته‌دار با سر فلزی برای کوبیدن میخ',
    sceneKey: 'martillo',
    sceneCategory: 'object',
  },
  {
    id: 'pic-b1-bombilla',
    es: 'la bombilla',
    fa: 'لامپ',
    pronunciation: 'لا بومبییا',
    level: 'B1',
    category: 'خانه و فضا',
    exampleEs: 'Cambiemos la bombilla fundida por una de bajo consumo.',
    exampleFa: 'بیا لامپ سوخته را با یک لامپ کم‌مصرف عوض کنیم.',
    visualHintFa: 'حباب شیشه‌ای درخشان نماد نور و ایده جدید',
    sceneKey: 'bombilla',
    sceneCategory: 'object',
  },
  {
    id: 'pic-b1-billete',
    es: 'el billete',
    fa: 'بلیط / اسکناس',
    pronunciation: 'اِل بییِته',
    level: 'B1',
    category: 'حمل‌ونقل',
    exampleEs: 'Compré el billete de AVE Madrid–Barcelona con descuento.',
    exampleFa: 'بلیط قطار سریع‌السیر مادرید–بارسلون را با تخفیف خریدم.',
    visualHintFa: 'برگه چاپ‌شده یا بارکددار سفر با قطار یا هواپیما',
    sceneKey: 'billete',
    sceneCategory: 'travel',
  },
  {
    id: 'pic-b1-teclado',
    es: 'el teclado',
    fa: 'صفحه‌کلید / کیبورد',
    pronunciation: 'اِل تِکلادو',
    level: 'B1',
    category: 'فناوری و ارتباطات',
    exampleEs: 'Este teclado tiene la tecla ñ muy cómoda para escribir.',
    exampleFa: 'این صفحه‌کلید دکمه ñ خیلی راحتی برای تایپ دارد.',
    visualHintFa: 'ردیف کلیدهای حروف برای تایپ روی کامپیوتر',
    sceneKey: 'teclado',
    sceneCategory: 'object',
  },

  // B2 (12 advanced descriptive & cultural words)
  {
    id: 'pic-b2-reloj-arena',
    es: 'el reloj de arena',
    fa: 'ساعت شنی',
    pronunciation: 'اِل رِلوخ دِ آرِنا',
    level: 'B2',
    category: 'زمان و روزمرگی',
    exampleEs: 'El reloj de arena mide el tiempo con gran elegancia.',
    exampleFa: 'ساعت شنی زمان را با ظرافتی خاص اندازه می‌گیرد.',
    visualHintFa: 'دو مخروط شیشه‌ای متصل که شن طلایی از بالا به پایین می‌ریزد',
    sceneKey: 'reloj_arena',
    sceneCategory: 'object',
  },
  {
    id: 'pic-b2-colmena',
    es: 'la colmena',
    fa: 'کندوی عسل',
    pronunciation: 'لا کولمِنا',
    level: 'B2',
    category: 'طبیعت و آب‌وهوا',
    exampleEs: 'Las abejas trabajan en armonía dentro de la colmena.',
    exampleFa: 'زنبورها در هماهنگی کامل داخل کندو کار می‌کنند.',
    visualHintFa: 'خانه شش‌ضلعی طلایی زنبورهای عسل روی شاخه',
    sceneKey: 'colmena',
    sceneCategory: 'nature',
  },
  {
    id: 'pic-b2-invernadero',
    es: 'el invernadero',
    fa: 'گلخانه',
    pronunciation: 'اِل اینبِرنادِرو',
    level: 'B2',
    category: 'محیط‌زیست و جامعه',
    exampleEs: 'Cultivan plantas tropicales dentro del invernadero de cristal.',
    exampleFa: 'گیاهان استوایی را داخل گلخانه شیشه‌ای پرورش می‌دهند.',
    visualHintFa: 'سازه شیشه‌ای پر از گیاهان سبز با سقف قوسی شفاف',
    sceneKey: 'invernadero',
    sceneCategory: 'nature',
  },
  {
    id: 'pic-b2-tranvia',
    es: 'el tranvía',
    fa: 'تراموا',
    pronunciation: 'اِل ترانبیا',
    level: 'B2',
    category: 'حمل‌ونقل',
    exampleEs: 'El tranvía recorre el centro histórico sin contaminar.',
    exampleFa: 'تراموا بدون آلودگی از مرکز تاریخی شهر عبور می‌کند.',
    visualHintFa: 'واگن ریلی شهری متصل به سیم برق بالایی',
    sceneKey: 'tranvia',
    sceneCategory: 'city',
  },
  {
    id: 'pic-b2-lienzo',
    es: 'el lienzo',
    fa: 'بوم نقاشی',
    pronunciation: 'اِل لیئِنثو',
    level: 'B2',
    category: 'هنر و سرگرمی',
    exampleEs: 'Velázquez plasmó la luz de Madrid sobre un gran lienzo.',
    exampleFa: 'ولاسکز نور مادرید را روی یک بوم نقاشی بزرگ ثبت کرد.',
    visualHintFa: 'پارچه کشیده‌شده روی سه‌پایه نقاشی همراه با قلم‌مو',
    sceneKey: 'lienzo',
    sceneCategory: 'music',
  },
  {
    id: 'pic-b2-partitura',
    es: 'la partitura',
    fa: 'پارتیتور / برگ نت موسیقی',
    pronunciation: 'لا پارتیتورا',
    level: 'B2',
    category: 'هنر و سرگرمی',
    exampleEs: 'La guitarrista lee la partitura antes del concierto en Granada.',
    exampleFa: 'نوازنده گیتار پیش از کنسرت در گرانادا برگ نت را می‌خواند.',
    visualHintFa: 'صفحه خطوط حامل با کلید سل و نت‌های موسیقی',
    sceneKey: 'partitura',
    sceneCategory: 'music',
  },
  {
    id: 'pic-b2-acueducto',
    es: 'el acueducto',
    fa: 'آب‌گذر طاقدار رومی',
    pronunciation: 'اِل آکوئِدوکتو',
    level: 'B2',
    category: 'شهر و خدمات',
    exampleEs: 'El acueducto de Segovia tiene más de ciento sesenta arcos de piedra.',
    exampleFa: 'آب‌گذر سگویا در اسپانیا بیش از ۱۶۰ طاق سنگی دارد.',
    visualHintFa: 'سازه دوطبقه با طاق‌های سنگی پی‌درپی در سگویای اسپانیا',
    sceneKey: 'acueducto',
    sceneCategory: 'city',
  },
  {
    id: 'pic-b2-rascacielos',
    es: 'el rascacielos',
    fa: 'آسمان‌خراش',
    pronunciation: 'اِل راسکاثیئلوس',
    level: 'B2',
    category: 'شهر و خدمات',
    exampleEs: 'Cuatro Torres son los rascacielos más altos de Madrid.',
    exampleFa: 'چهار برج بلندترین آسمان‌خراش‌های مادرید هستند.',
    visualHintFa: 'برج شیشه‌ای بسیار بلند که سر به ابرها می‌ساید',
    sceneKey: 'rascacielos',
    sceneCategory: 'city',
  },
  {
    id: 'pic-b2-ancla',
    es: 'el ancla',
    fa: 'لنگر کشتی',
    pronunciation: 'اِل آنکلا',
    level: 'B2',
    category: 'سفر',
    exampleEs: 'El capitán echó el ancla en una cala tranquila del Mediterráneo.',
    exampleFa: 'کاپیتان در خلیج آرام مدیترانه لنگر انداخت.',
    visualHintFa: 'قلاب سنگین فلزی برای ثابت نگه داشتن کشتی در دریا',
    sceneKey: 'ancla',
    sceneCategory: 'travel',
  },
  {
    id: 'pic-b2-veleta',
    es: 'la veleta',
    fa: 'بادنما',
    pronunciation: 'لا وِلِتا',
    level: 'B2',
    category: 'طبیعت و آب‌وهوا',
    exampleEs: 'La veleta del tejado gira señalando hacia el oeste.',
    exampleFa: 'بادنمای پشت‌بام می‌چرخد و جهت غرب را نشان می‌دهد.',
    visualHintFa: 'پیکان چرخان روی بام خانه که جهت وزش باد را نشان می‌دهد',
    sceneKey: 'veleta',
    sceneCategory: 'nature',
  },
  {
    id: 'pic-b2-yunque',
    es: 'el yunque',
    fa: 'سندان',
    pronunciation: 'اِل یونکه',
    level: 'B2',
    category: 'کار و زندگی',
    exampleEs: 'El herrero moldea el hierro candente sobre el yunque.',
    exampleFa: 'آهنگر آهن گداخته را روی سندان شکل می‌دهد.',
    visualHintFa: 'بلوک فلزی سنگین آهنگری برای کوبیدن و شکل دادن فلز',
    sceneKey: 'yunque',
    sceneCategory: 'object',
  },
  {
    id: 'pic-b2-caleidoscopio',
    es: 'el caleidoscopio',
    fa: 'زیبابین / کالیدوسکوپ',
    pronunciation: 'اِل کالِیدوسکوپیو',
    level: 'B2',
    category: 'هنر و سرگرمی',
    exampleEs: 'Cada giro del caleidoscopio crea formas geométricas irrepetibles.',
    exampleFa: 'هر چرخش زیبابین اشکال هندسی تکرارنشدنی می‌سازد.',
    visualHintFa: 'لوله نوری آینه‌دار با طرح‌های رنگارنگ متقارن',
    sceneKey: 'caleidoscopio',
    sceneCategory: 'music',
  },
];

export function normalizeWordKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^(el|la|los|las|un|una)\s+/i, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export function buildPictureGameDeck(params: {
  extraCards?: PictureWordRawItem[];
  vocab: VocabItem[];
  learnedVocabIds: string[];
  levels?: CefrLevel[] | 'ALL';
  limit?: number;
  seed?: number;
  excludeIds?: string[];
  excludeWords?: string[];
}): PictureGameQuestion[] {
  const limit = Math.max(1, Math.min(20, params.limit ?? 8));
  const seed = params.seed ?? 1;
  const excludeIdSet = new Set(params.excludeIds ?? []);
  const excludeWordSet = new Set((params.excludeWords ?? []).map(normalizeWordKey));

  const learnedSpanishSet = new Set(
    params.vocab
      .filter((v) => params.learnedVocabIds.includes(v.id))
      .map((v) => normalizeWordKey(v.es))
  );
  const existingVocabSet = new Set(params.vocab.map((v) => normalizeWordKey(v.es)));

  // Merge AI extra cards first + curated bank, deduplicated by normalized Spanish headword
  const combinedRaw: PictureWordRawItem[] = [];
  const seenKeys = new Set<string>();
  for (const card of [...(params.extraCards || []), ...CURATED_PICTURE_WORDS]) {
    const key = normalizeWordKey(card.es);
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);
    combinedRaw.push(card);
  }

  const activeLevels =
    params.levels && params.levels !== 'ALL' && params.levels.length > 0
      ? new Set(params.levels)
      : null;

  const levelPool = activeLevels
    ? combinedRaw.filter((item) => activeLevels.has(item.level))
    : combinedRaw;
  const workingPool = levelPool.length >= 4 ? levelPool : combinedRaw;

  // Strictly prioritize unseen items AND words not already learned by user!
  const unseenNotLearned: PictureWordRawItem[] = [];
  const unseenAlreadyKnown: PictureWordRawItem[] = [];
  const seenFallback: PictureWordRawItem[] = [];

  for (const item of workingPool) {
    const key = normalizeWordKey(item.es);
    const isExcluded = excludeIdSet.has(item.id) || excludeWordSet.has(key);
    if (isExcluded) {
      seenFallback.push(item);
      continue;
    }
    if (!learnedSpanishSet.has(key)) {
      unseenNotLearned.push(item);
    } else {
      unseenAlreadyKnown.push(item);
    }
  }

  const ordered = [
    ...seededShuffle(unseenNotLearned, seed * 17 + 3),
    ...seededShuffle(unseenAlreadyKnown, seed * 29 + 7),
    ...seededShuffle(seenFallback, seed * 43 + 11),
  ].slice(0, limit);

  const distractorSource = combinedRaw;

  return ordered.map((item, idx) => {
    const targetKey = normalizeWordKey(item.es);
    // Prefer same-level or same-category distractors for natural challenge
    const sameLevelOrCat = distractorSource.filter(
      (cand) =>
        normalizeWordKey(cand.es) !== targetKey &&
        (cand.level === item.level || cand.sceneCategory === item.sceneCategory)
    );
    const otherPool = distractorSource.filter(
      (cand) => normalizeWordKey(cand.es) !== targetKey
    );
    const candidatePool = sameLevelOrCat.length >= 3 ? sameLevelOrCat : otherPool;
    const distractors = seededShuffle(candidatePool, seed * 31 + idx * 13 + item.es.length)
      .map((d) => d.es)
      .filter((es, pos, arr) => arr.indexOf(es) === pos && es.toLowerCase() !== item.es.toLowerCase())
      .slice(0, 3);

    const options = seededShuffle(
      [item.es, ...distractors],
      seed * 19 + idx * 7 + item.fa.length
    );

    return {
      id: item.id,
      word: item,
      options,
      correctIndex: Math.max(0, options.indexOf(item.es)),
      isUnlearnedNewWord: !existingVocabSet.has(targetKey) || !learnedSpanishSet.has(targetKey),
    };
  });
}

export function buildVocabItemFromPictureWord(
  word: PictureWordRawItem,
  availableCategories: string[]
): VocabItem {
  const category = classifyVocabularyEntry({
    es: word.es,
    fa: word.fa,
    serverCategory: word.category,
    availableCategories,
  });
  return {
    id: `pic-saved-${normalizeWordKey(word.es).replace(/\s+/g, '-')}-${Date.now()}`,
    es: word.es,
    fa: word.fa,
    pronunciation: word.pronunciation,
    level: word.level,
    category,
    exampleEs: word.exampleEs,
    exampleFa: word.exampleFa,
    isCustom: true,
  };
}
