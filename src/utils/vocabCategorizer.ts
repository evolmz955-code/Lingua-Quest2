type CategoryRule = {
  category: string;
  terms: string[];
};

const RULES: CategoryRule[] = [
  { category: 'غذاها و میوه‌ها', terms: ['comida', 'fruta', 'verdura', 'manzana', 'naranja', 'fresa', 'melocoton', 'tomate', 'patata', 'cebolla', 'arroz', 'pescado', 'pollo', 'huevo', 'queso', 'aceite', 'pan', 'postre', 'dulce', 'salado', 'میوه', 'غذا', 'سبزی', 'مرغ', 'ماهی', 'برنج', 'نان', 'پنیر'] },
  { category: 'حیوانات', terms: ['perro', 'gato', 'caballo', 'pajaro', 'mariposa', 'conejo', 'pez', 'animal', 'سگ', 'گربه', 'اسب', 'پرنده', 'حیوان'] },
  { category: 'توصیف ظاهر و شخصیت', terms: ['alto', 'bajo', 'guapo', 'feo', 'pelirrojo', 'simpatico', 'timido', 'generoso', 'amable', 'pelirroja', 'ظاهر', 'قدبلند', 'خجالتی', 'مهربان', 'سخاوتمند'] },
  { category: 'خوراکی و کافه', terms: ['cafe', 'restaurante', 'bar', 'carta', 'tapa', 'tostada', 'zumo', 'camarero', 'desayuno', 'comida para llevar', 'cuenta', 'cucharilla', 'کافه', 'رستوران', 'منو', 'قهوه', 'صبحانه', 'آبمیوه'] },
  { category: 'سفر', terms: ['viaje', 'viajar', 'hotel', 'alojamiento', 'reserva', 'equipaje', 'maleta', 'frontera', 'excursion', 'destino', 'aeropuerto', 'pasaporte', 'vacaciones', 'سفر', 'هتل', 'چمدان', 'فرودگاه', 'مرز', 'اقامت'] },
  { category: 'احساسات و ارتباط', terms: ['feliz', 'triste', 'miedo', 'alegria', 'ilusion', 'decepcion', 'alivio', 'verguenza', 'apoyo', 'cariño', 'amor', 'amistad', 'enfado', 'preocupado', 'emocion', 'خوشحال', 'غمگین', 'ترس', 'عشق', 'دوستی', 'احساس', 'حمایت', 'خجالت', 'ناامیدی'] },
  { category: 'زمان و روزمرگی', terms: ['hoy', 'ayer', 'anoche', 'anteayer', 'mañana', 'madrugada', 'tarde', 'noche', 'semana', 'mes', 'a menudo', 'de vez en cuando', 'ultimamente', 'وقت', 'امروز', 'دیروز', 'دیشب', 'فردا', 'صبح', 'شب', 'هفته', 'ماه'] },
  { category: 'خانه و فضا', terms: ['casa', 'piso', 'habitacion', 'cocina', 'baño', 'salon', 'dormitorio', 'alquiler', 'casero', 'mudanza', 'estanteria', 'lavadora', 'enchufe', 'pasillo', 'puerta', 'ventana', 'خانه', 'آپارتمان', 'اتاق', 'آشپزخانه', 'اجاره', 'اسباب‌کشی', 'مبل', 'پریز', 'راهرو'] },
  { category: 'کار و زندگی', terms: ['trabajo', 'trabajar', 'oficina', 'jornada', 'horario', 'entrevista', 'compañero de trabajo', 'reunion', 'jefe', 'empleo', 'proyecto', 'کار', 'اداره', 'شغل', 'همکار', 'رئیس', 'مصاحبه'] },
  { category: 'مکان و جهت', terms: ['alrededor', 'cerca', 'lejos', 'dentro', 'fuera', 'encima', 'debajo', 'delante', 'detras', 'izquierda', 'derecha', 'norte', 'sur', 'اطراف', 'نزدیک', 'دور', 'داخل', 'بیرون', 'بالا', 'پایین', 'چپ', 'راست'] },
  { category: 'افعال پرکاربرد', terms: ['ser', 'estar', 'tener', 'hacer', 'ir', 'decir', 'saber', 'poder', 'querer', 'venir', 'salir', 'poner', 'traer', 'dormir', 'dormirse', 'pedir', 'seguir', 'conseguir', 'jugar', 'pensar', 'encontrar', 'volver', 'devolver', 'abrir', 'escribir', 'leer', 'elegir', 'empezar', 'comenzar', 'entender', 'comprender', 'recordar', 'perder', 'aprender', 'comprar', 'cocinar', 'beber', 'comer', 'desayunar', 'almorzar', 'merendar', 'cenar', 'tomar', 'probar', 'preparar', 'cortar', 'servir', 'hablar', 'vivir', 'caminar', 'correr', 'nadar', 'cantar', 'bailar', 'escuchar', 'mirar', 'ver', 'dar', 'oir', 'sentir', 'sentirse', 'gustar', 'buscar', 'llamar', 'llamarse', 'esperar', 'llevar', 'necesitar', 'dejar', 'pasar', 'quedar', 'quedarse', 'creer', 'parecer', 'conocer', 'usar', 'utilizar', 'ayudar', 'intentar', 'cambiar', 'terminar', 'acabar', 'olvidar', 'pagar', 'visitar', 'preguntar', 'responder', 'contestar', 'limpiar', 'lavar', 'subir', 'bajar', 'entrar', 'llegar', 'saludar', 'levantarse', 'ducharse', 'acostarse', 'despertarse', 'vestirse', 'sentarse', 'explicar', 'ensenar', 'conducir', 'ofrecer', 'traducir', 'producir', 'reducir', 'ganar', 'gastar', 'decidir', 'preferir', 'desear', 'amar', 'odiar', 'llorar', 'reir', 'sonreir', 'practicar', 'tocar', 'descansar', 'cerrar', 'mostrar', 'contar', 'enviar', 'mandar', 'recibir', 'construir', 'caer', 'romper', 'morir', 'nacer', 'crecer', 'mover', 'پرداخت کردن', 'رفتن', 'آمدن', 'گفتن', 'داشتن', 'کردن', 'خوردن', 'نوشیدن', 'یاد گرفتن', 'نوشتن', 'خواندن', 'صحبت کردن', 'حرف زدن', 'گوش دادن', 'نگاه کردن', 'دیدن', 'شنیدن', 'دویدن', 'راه رفتن', 'پیاده‌روی کردن', 'شنا کردن', 'آواز خواندن', 'رقصیدن', 'زنگ زدن', 'صدا زدن', 'منتظر ماندن', 'نیاز داشتن', 'کمک کردن', 'سعی کردن', 'تغییر دادن', 'تمام کردن', 'فراموش کردن', 'پرسیدن', 'پاسخ دادن', 'تمیز کردن', 'شستن', 'بالا رفتن', 'پایین آمدن', 'وارد شدن', 'رسیدن', 'بیدار شدن', 'خوابیدن', 'نشستن', 'بلند شدن', 'ارسال کردن', 'فرستادن', 'دریافت کردن', 'توضیح دادن', 'آموزش دادن', 'رانندگی کردن', 'ترجمه کردن', 'تصمیم گرفتن', 'ترجیح دادن', 'گریه کردن', 'خندیدن', 'باز کردن', 'بستن', 'خرید کردن'] },
  { category: 'اتصال‌دهنده‌ها', terms: ['aunque', 'ademas', 'sin embargo', 'por lo tanto', 'a pesar de', 'de todas formas', 'mientras', 'por eso', 'ademas', 'pero', 'porque', 'aunque', 'بااین حال', 'با وجود', 'بنابراین', 'علاوه بر این', 'در نتیجه'] },
  { category: 'توصیف و نظر', terms: ['imprescindible', 'importante', 'necesario', 'increible', 'precioso', 'maravilloso', 'parecido', 'diferente', 'opinion', 'valor', 'ضروری', 'مهم', 'زیبا', 'عالی', 'متفاوت', 'مشابه', 'نظر'] },
  { category: 'پوشاک و خرید', terms: ['talla', 'probador', 'rebajas', 'prenda', 'abrigo', 'bufanda', 'vaqueros', 'camiseta', 'vestido', 'falda', 'zapatos', 'ropa', 'tienda', 'سایز لباس', 'لباس', 'پالتو', 'شال', 'شلوار جین', 'تی شرت', 'کفش', 'فروشگاه'] },
  { category: 'سلامت و بدن', terms: ['farmacia', 'receta', 'consulta', 'resfriado', 'mareo', 'herida', 'tobillo', 'sintoma', 'medico', 'hospital', 'salud', 'dolor', 'fiebre', 'cuerpo', 'سرماخوردگی', 'داروخانه', 'نسخه', 'پزشک', 'بیمارستان', 'بدن', 'درد', 'تب', 'مچ پا', 'سرگیجه'] },
  { category: 'تحصیل و آموزش', terms: ['asignatura', 'matricula', 'apuntes', 'beca', 'plazo', 'examen', 'universidad', 'clase', 'profesor', 'estudiar', 'aprobar', 'suspender', 'درس', 'دانشگاه', 'بورسیه', 'جزوه', 'امتحان', 'کلاس', 'استاد', 'مهلت'] },
  { category: 'فناوری و ارتباطات', terms: ['movil', 'pantalla', 'teclado', 'archivo', 'carpeta', 'contraseña', 'enlace', 'aplicacion', 'conexion', 'ordenador', 'correo', 'internet', 'contrasena', 'رمز عبور', 'موبایل', 'صفحه نمایش', 'صفحه کلید', 'فایل', 'پوشه', 'لینک', 'اینترنت', 'برنامه'] },
  { category: 'طبیعت و آب‌وهوا', terms: ['niebla', 'tormenta', 'humedad', 'sequia', 'bosque', 'sendero', 'costa', 'paisaje', 'lluvia', 'nieve', 'viento', 'sol', 'nube', 'montaña', 'rayo', 'مه', 'طوفان', 'رطوبت', 'خشکسالی', 'جنگل', 'ساحل', 'منظره', 'باران', 'برف', 'باد', 'کوه'] },
  { category: 'حمل‌ونقل', terms: ['anden', 'cercanias', 'transbordo', 'atasco', 'aparcamiento', 'semaforo', 'rotonda', 'peaton', 'trayecto', 'metro', 'autobus', 'tren', 'coche', 'taxi', 'قطار', 'اتوبوس', 'مترو', 'ترافیک', 'پارکینگ', 'چراغ راهنمایی', 'عابر پیاده'] },
  { category: 'شهر و خدمات', terms: ['ayuntamiento', 'comisaria', 'juzgado', 'oficina de correos', 'ventanilla', 'tramite', 'padron', 'ferreteria', 'peluqueria', 'banco', 'biblioteca', 'museo', 'شهرداری', 'اداره پلیس', 'دادگاه', 'اداره پست', 'باجه', 'کار اداری', 'ابزارفروشی', 'کتابخانه', 'موزه'] },
  { category: 'هنر و سرگرمی', terms: ['exposicion', 'cuadro', 'lienzo', 'boceto', 'ilustracion', 'guion', 'rodaje', 'estreno', 'butaca', 'cine', 'teatro', 'pintura', 'dibujo', 'musica', 'pelicula', 'تابلو', 'بوم نقاشی', 'اتود', 'تصویرسازی', 'فیلم', 'سینما', 'تئاتر', 'موسیقی', 'نقاشی'] },
  { category: 'پول و امور مالی', terms: ['sueldo', 'nomina', 'ahorro', 'gasto', 'factura', 'recibo', 'efectivo', 'cuota', 'presupuesto', 'prestamo', 'dinero', 'precio', 'descuento', 'tarjeta', 'banco', 'حقوق', 'پس انداز', 'هزینه', 'فاکتور', 'رسید', 'پول نقد', 'قسط', 'بودجه', 'وام', 'قیمت', 'تخفیف'] },
  { category: 'محیط‌زیست و جامعه', terms: ['reciclaje', 'residuos', 'contaminacion', 'sostenible', 'igualdad', 'derecho', 'denuncia', 'convivencia', 'voluntariado', 'barrio', 'medio ambiente', 'آلودگی', 'بازیافت', 'زباله', 'پسماند', 'پایدار', 'برابری', 'حقوق', 'همزیستی', 'داوطلبانه', 'محیط زیست', 'محله'] },
  { category: 'ورزش و فعالیت بدنی', terms: ['entrenamiento', 'calentamiento', 'estiramiento', 'resistencia', 'fuerza', 'senderismo', 'natacion', 'empate', 'competicion', 'deporte', 'ejercicio', 'partido', 'تمرین ورزشی', 'گرم کردن', 'حرکت کششی', 'استقامت', 'قدرت', 'شنا', 'مسابقه', 'ورزش', 'بازی'] },
];

const NON_VERB_AR_ER_IR_WORDS = new Set([
  'ayer', 'bar', 'mar', 'par', 'zar', 'lugar', 'hogar', 'altar', 'azucar',
  'collar', 'dolar', 'mujer', 'taller', 'alquiler', 'chofer', 'cancer',
  'lider', 'laser', 'sueter', 'poster', 'pilar', 'solar', 'lunar', 'radar',
  'popular', 'regular', 'similar', 'particular', 'familiar', 'escolar',
  'militar', 'nuclear', 'ocular', 'paladar', 'pesar', 'pulgar', 'manjar',
  'bazar', 'caviar', 'elixir', 'emir', 'faquir', 'martir', 'zafir',
  'deber', 'placer', 'cadaver', 'eter', 'caracter', 'crater', 'procer',
  'nectar', 'ambar', 'azahar', 'bulevar', 'estandar', 'hangar', 'calamar',
  'palmar', 'pajar', 'telar', 'altamar',
]);

const PERSIAN_INFINITIVE_SUFFIXES = [
  'کردن', 'شدن', 'داشتن', 'دادن', 'گرفتن', 'زدن', 'رفتن', 'آمدن',
  'خوردن', 'نوشیدن', 'خواندن', 'نوشتن', 'دیدن', 'شنیدن', 'گفتن',
  'توانستن', 'خواستن', 'ماندن', 'کشیدن', 'ساختن', 'افتادن', 'گذاشتن',
  'بردن', 'آوردن', 'شستن', 'خوابیدن', 'نشستن', 'ایستادن', 'دویدن',
  'پریدن', 'رسیدن', 'خریدن', 'فروختن', 'پوشیدن', 'بستن', 'شکستن',
  'شناختن', 'دانستن', 'فرستادن', 'پرسیدن',
];

function looksLikeVerbEntry(spanishTokens: string[], persianTokens: string[]): boolean {
  if (spanishTokens.length === 1) {
    const token = spanishTokens[0];
    if (
      token.length >= 4 &&
      /(?:ar|er|ir)(?:se)?$/.test(token) &&
      !NON_VERB_AR_ER_IR_WORDS.has(token)
    ) {
      return true;
    }
  }
  if (persianTokens.length >= 1) {
    const last = persianTokens[persianTokens.length - 1];
    if (PERSIAN_INFINITIVE_SUFFIXES.includes(last)) {
      return true;
    }
  }
  return false;
}

function tokenize(value: string): string[] {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\u200c\u200d]/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function termMatches(textTokens: string[], rawTerm: string): boolean {
  const termTokens = tokenize(rawTerm);
  if (!termTokens.length || termTokens.length > textTokens.length) return false;

  for (let start = 0; start <= textTokens.length - termTokens.length; start++) {
    const matches = termTokens.every((term, offset) => {
      const token = textTokens[start + offset];
      if (token === term) return true;
      // Accept common plural/inflection endings, but never partial short roots
      // (for example, Persian "اسب" must not match "اسباب‌کشی").
      return term.length >= 5 && token.startsWith(term) && token.length <= term.length + 3;
    });
    if (matches) return true;
  }
  return false;
}

function scoreTerms(textTokens: string[], terms: string[], language: 'es' | 'fa'): number {
  return terms.reduce((score, term) => {
    if (!termMatches(textTokens, term)) return score;
    const phraseBonus = tokenize(term).length > 1 ? 4 : 0;
    const specificityBonus = Math.min(term.length, 20) / 10;
    return score + (language === 'es' ? 100 : 10) + phraseBonus + specificityBonus;
  }, 0);
}

/**
 * Infer from the Spanish headword first, then use its Persian meaning as a
 * fallback. Example sentences are deliberately excluded by callers because
 * incidental words such as "cerca", "mañana" or "necesita" can misroute a word.
 */
export function inferVocabularyCategory(
  spanishText: string,
  availableCategories: string[],
  persianText = ''
): string | null {
  const spanishTokens = tokenize(spanishText);
  const persianTokens = tokenize(persianText);
  if (!spanishTokens.length && !persianTokens.length) return null;

  let bestCategory: string | null = null;
  let bestScore = 0;
  for (const rule of RULES) {
    if (!availableCategories.includes(rule.category)) continue;
    const spanishTerms = rule.terms.filter((term) => /[a-z]/i.test(term));
    const persianTerms = rule.terms.filter((term) => !/[a-z]/i.test(term));
    const score =
      scoreTerms(spanishTokens, spanishTerms, 'es') +
      scoreTerms(persianTokens, persianTerms, 'fa');
    if (score > bestScore) {
      bestScore = score;
      bestCategory = rule.category;
    }
  }
  if (!bestCategory && availableCategories.includes('افعال پرکاربرد') && looksLikeVerbEntry(spanishTokens, persianTokens)) {
    return 'افعال پرکاربرد';
  }
  return bestCategory;
}

export function suggestVocabularyCategory(
  spanishText: string,
  availableCategories: string[],
  fallback = 'اسم‌ها',
  persianText = ''
): string {
  return (
    inferVocabularyCategory(spanishText, availableCategories, persianText) ||
    (availableCategories.includes(fallback)
      ? fallback
      : availableCategories.find((cat) => cat === 'واژه‌های من' || cat === 'اسم‌ها') ||
        availableCategories[0] ||
        'واژه‌های من')
  );
}
