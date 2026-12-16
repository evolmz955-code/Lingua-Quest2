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
  { category: 'افعال پرکاربرد', terms: ['ser', 'estar', 'tener', 'hacer', 'ir', 'decir', 'saber', 'poder', 'querer', 'venir', 'salir', 'poner', 'traer', 'dormir', 'pedir', 'seguir', 'jugar', 'pensar', 'encontrar', 'volver', 'abrir', 'escribir', 'leer', 'elegir', 'empezar', 'entender', 'recordar', 'perder', 'aprender', 'comprar', 'cocinar', 'beber', 'پرداخت کردن', 'رفتن', 'آمدن', 'گفتن', 'داشتن', 'کردن', 'خوردن', 'نوشیدن', 'یاد گرفتن', 'نوشتن'] },
  { category: 'اتصال‌دهنده‌ها', terms: ['aunque', 'ademas', 'sin embargo', 'por lo tanto', 'a pesar de', 'de todas formas', 'mientras', 'por eso', 'ademas', 'pero', 'porque', 'aunque', 'بااین حال', 'با وجود', 'بنابراین', 'علاوه بر این', 'در نتیجه'] },
  { category: 'توصیف و نظر', terms: ['imprescindible', 'importante', 'necesario', 'increible', 'precioso', 'maravilloso', 'parecido', 'diferente', 'opinion', 'valor', 'ضروری', 'مهم', 'زیبا', 'عالی', 'متفاوت', 'مشابه', 'نظر'] },
  { category: 'پوشاک و خرید', terms: ['talla', 'probador', 'rebajas', 'prenda', 'abrigo', 'bufanda', 'vaqueros', 'camiseta', 'vestido', 'falda', 'zapatos', 'ropa', 'tienda', 'comprar', 'سایز لباس', 'لباس', 'پالتو', 'شال', 'شلوار جین', 'تی شرت', 'کفش', 'فروشگاه'] },
  { category: 'سلامت و بدن', terms: ['farmacia', 'receta', 'consulta', 'resfriado', 'mareo', 'herida', 'tobillo', 'sintoma', 'medico', 'hospital', 'salud', 'dolor', 'fiebre', 'cuerpo', 'سرماخوردگی', 'داروخانه', 'نسخه', 'پزشک', 'بیمارستان', 'بدن', 'درد', 'تب', 'مچ پا', 'سرگیجه'] },
  { category: 'تحصیل و آموزش', terms: ['asignatura', 'matricula', 'apuntes', 'beca', 'plazo', 'examen', 'universidad', 'clase', 'profesor', 'estudiar', 'aprobar', 'suspender', 'درس', 'دانشگاه', 'بورسیه', 'جزوه', 'امتحان', 'کلاس', 'استاد', 'مهلت'] },
  { category: 'فناوری و ارتباطات', terms: ['movil', 'pantalla', 'teclado', 'archivo', 'carpeta', 'contraseña', 'enlace', 'aplicacion', 'conexion', 'ordenador', 'correo', 'internet', 'contrasena', 'رمز عبور', 'موبایل', 'صفحه نمایش', 'صفحه کلید', 'فایل', 'پوشه', 'لینک', 'اینترنت', 'برنامه'] },
  { category: 'طبیعت و آب‌وهوا', terms: ['niebla', 'tormenta', 'humedad', 'sequia', 'bosque', 'sendero', 'costa', 'paisaje', 'lluvia', 'nieve', 'viento', 'sol', 'nube', 'montaña', 'rayo', 'مه', 'طوفان', 'رطوبت', 'خشکسالی', 'جنگل', 'ساحل', 'منظره', 'باران', 'برف', 'باد', 'کوه'] },
  { category: 'حمل‌ونقل', terms: ['anden', 'cercanias', 'transbordo', 'atasco', 'aparcamiento', 'semaforo', 'rotonda', 'peaton', 'trayecto', 'metro', 'autobus', 'tren', 'coche', 'taxi', 'قطار', 'اتوبوس', 'مترو', 'ترافیک', 'پارکینگ', 'چراغ راهنمایی', 'عابر پیاده'] },
  { category: 'شهر و خدمات', terms: ['ayuntamiento', 'comisaria', 'juzgado', 'oficina de correos', 'ventanilla', 'tramite', 'padron', 'ferreteria', 'peluqueria', 'banco', 'biblioteca', 'museo', 'شهرداری', 'اداره پلیس', 'دادگاه', 'اداره پست', 'باجه', 'کار اداری', 'ابزارفروشی', 'کتابخانه', 'موزه'] },
  { category: 'هنر و سرگرمی', terms: ['exposicion', 'cuadro', 'lienzo', 'boceto', 'ilustracion', 'guion', 'rodaje', 'estreno', 'butaca', 'cine', 'teatro', 'pintura', 'dibujo', 'musica', 'pelicula', 'تابلو', 'بوم نقاشی', 'اتود', 'تصویرسازی', 'فیلم', 'سینما', 'تئاتر', 'موسیقی', 'نقاشی'] },
  { category: 'پول و امور مالی', terms: ['sueldo', 'nomina', 'ahorro', 'gasto', 'factura', 'recibo', 'efectivo', 'cuota', 'presupuesto', 'prestamo', 'dinero', 'precio', 'descuento', 'pagar', 'tarjeta', 'banco', 'حقوق', 'پس انداز', 'هزینه', 'فاکتور', 'رسید', 'پول نقد', 'قسط', 'بودجه', 'وام', 'قیمت', 'تخفیف'] },
  { category: 'محیط‌زیست و جامعه', terms: ['reciclaje', 'residuos', 'contaminacion', 'sostenible', 'igualdad', 'derecho', 'denuncia', 'convivencia', 'voluntariado', 'barrio', 'medio ambiente', 'آلودگی', 'بازیافت', 'زباله', 'پسماند', 'پایدار', 'برابری', 'حقوق', 'همزیستی', 'داوطلبانه', 'محیط زیست', 'محله'] },
  { category: 'ورزش و فعالیت بدنی', terms: ['entrenamiento', 'calentamiento', 'estiramiento', 'resistencia', 'fuerza', 'senderismo', 'natacion', 'empate', 'competicion', 'deporte', 'ejercicio', 'partido', 'تمرین ورزشی', 'گرم کردن', 'حرکت کششی', 'استقامت', 'قدرت', 'شنا', 'مسابقه', 'ورزش', 'بازی'] },
];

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
    (availableCategories.includes(fallback) ? fallback : availableCategories[0] || 'واژه‌های من')
  );
}
