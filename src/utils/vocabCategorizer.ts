type CategoryRule = {
  category: string;
  terms: string[];
};

const RULES: CategoryRule[] = [
  {
    category: 'غذاها و میوه‌ها',
    terms: [
      'comida', 'fruta', 'verdura', 'manzana', 'naranja', 'fresa', 'melocoton', 'tomate', 'patata', 'cebolla',
      'arroz', 'pescado', 'pollo', 'huevo', 'queso', 'aceite', 'pan', 'postre', 'dulce', 'salado',
      'agua', 'leche', 'carne', 'ensalada', 'sopa', 'pasta', 'pizza', 'paella', 'tortilla', 'jamon',
      'sal', 'azucar', 'mantequilla', 'yogur', 'helado', 'chocolate', 'galleta', 'pastel', 'tarta',
      'platano', 'banana', 'uva', 'pera', 'limon', 'sandia', 'melon', 'cereza', 'pina', 'mango', 'kiwi',
      'aguacate', 'calabacin', 'berenjena', 'espinaca', 'zanahoria', 'lechuga', 'pepino', 'ajo', 'pimiento',
      'champinon', 'lenteja', 'garbanzo', 'almendra', 'nuez', 'miel', 'vinagre', 'salsa', 'bocadillo',
      'hamburguesa', 'chorizo', 'gazpacho', 'croqueta', 'empanada', 'churro', 'pimienta', 'mermelada',
      'میوه', 'غذا', 'سبزی', 'مرغ', 'ماهی', 'برنج', 'نان', 'پنیر', 'سیب', 'پرتقال', 'توت فرنگی',
      'هلو', 'گوجه', 'سیب زمینی', 'پیاز', 'تخم مرغ', 'دسر', 'شیرین', 'شور', 'روغن',
      'آب', 'شیر', 'گوشت', 'سالاد', 'سوپ', 'پاستا', 'پیتزا', 'پائیا', 'نمک', 'شکر', 'کره', 'ماست',
      'بستنی', 'شکلات', 'بیسکویت', 'کیک', 'موز', 'انگور', 'گلابی', 'لیمو', 'هندوانه', 'خربزه', 'گیلاس',
      'آناناس', 'انبه', 'آووکادو', 'بادمجان', 'اسفناج', 'هویج', 'کاهو', 'خیار', 'سیر', 'فلفل', 'قارچ',
      'عدس', 'نخود', 'بادام', 'گردو', 'عسل', 'سرکه', 'سس', 'ساندویچ', 'همبرگر', 'مربا',
    ],
  },
  {
    category: 'حیوانات',
    terms: [
      'perro', 'gato', 'caballo', 'pajaro', 'mariposa', 'conejo', 'pez', 'animal',
      'leon', 'tigre', 'oso', 'lobo', 'zorro', 'elefante', 'jirafa', 'mono', 'vaca', 'cerdo',
      'oveja', 'cabra', 'gallina', 'pato', 'aguila', 'serpiente', 'tortuga', 'rana', 'ballena',
      'delfin', 'tiburon', 'abeja', 'hormiga', 'arana', 'raton', 'mascota', 'ciervo', 'camello', 'burro',
      'سگ', 'گربه', 'اسب', 'پرنده', 'پروانه', 'خرگوش', 'حیوان', 'ببر', 'خرس', 'گرگ', 'روباه',
      'فیل', 'زرافه', 'میمون', 'گاو', 'خوک', 'گوسفند', 'بز', 'مرغابی', 'اردک', 'عقاب', 'مار',
      'لاک پشت', 'قورباغه', 'نهنگ', 'دلفین', 'کوسه', 'زنبور', 'مورچه', 'عنکبوت', 'موش', 'شتر', 'حیوان خانگی',
    ],
  },
  {
    category: 'توصیف ظاهر و شخصیت',
    terms: [
      'alto', 'bajo', 'guapo', 'feo', 'pelirrojo', 'simpatico', 'timido', 'generoso', 'amable', 'pelirroja',
      'moreno', 'rubio', 'delgado', 'gordo', 'joven', 'viejo', 'mayor', 'inteligente', 'gracioso', 'serio',
      'honesto', 'valiente', 'perezoso', 'trabajador', 'educado', 'grosero', 'orgulloso', 'paciente', 'curioso',
      'ظاهر', 'قدبلند', 'خوش تیپ', 'زیبا', 'زشت', 'خجالتی', 'مهربان', 'سخاوتمند', 'باهوش', 'شوخ',
      'جدی', 'صادق', 'شجاع', 'تنبل', 'پرتلاش', 'باادب', 'صبور', 'کنجکاو', 'لاغر', 'چاق', 'جوان', 'پیر',
    ],
  },
  {
    category: 'خوراکی و کافه',
    terms: [
      'cafe', 'restaurante', 'bar', 'carta', 'tapa', 'tostada', 'zumo', 'camarero', 'desayuno', 'comida para llevar', 'cuenta', 'cucharilla',
      'cafeteria', 'cerveza', 'vino', 'refresco', 'infusion', 'te', 'copa', 'vaso', 'taza', 'plato', 'servilleta',
      'tenedor', 'cuchillo', 'cuchara', 'camarera', 'propina', 'barra', 'terraza', 'aperitivo', 'menu del dia', 'almuerzo', 'merienda', 'cena',
      'کافه', 'رستوران', 'منو', 'قهوه', 'صبحانه', 'آبمیوه', 'چای', 'نوشیدنی', 'آبجو', 'شراب', 'نوشابه',
      'فنجان', 'لیوان', 'بشقاب', 'قاشق', 'چنگال', 'چاقو', 'دستمال سفره', 'گارسون', 'انعام', 'صورتحساب', 'ناهار', 'شام', 'عصرانه',
    ],
  },
  {
    category: 'سفر',
    terms: [
      'viaje', 'viajar', 'hotel', 'alojamiento', 'reserva', 'equipaje', 'maleta', 'frontera', 'excursion', 'destino', 'aeropuerto', 'pasaporte', 'vacaciones',
      'vuelo', 'avioneta', 'turista', 'turismo', 'guia turistica', 'visado', 'visa', 'recepcion', 'habitacion doble', 'crucero', 'camping', 'mochila de viaje',
      'سفر', 'هتل', 'چمدان', 'فرودگاه', 'مرز', 'اقامت', 'گذرنامه', 'پاسپورت', 'تعطیلات', 'پرواز', 'گردشگر', 'گردشگری', 'ویزا', 'رزرو', 'بار سفر', 'مقصد',
    ],
  },
  {
    category: 'احساسات و ارتباط',
    terms: [
      'feliz', 'triste', 'miedo', 'alegria', 'ilusion', 'decepcion', 'alivio', 'verguenza', 'apoyo', 'cariño', 'amor', 'amistad', 'enfado', 'preocupado', 'emocion',
      'amigo', 'amiga', 'familia', 'padre', 'madre', 'hermano', 'hermana', 'hijo', 'hija', 'abuelo', 'abuela',
      'tio', 'tia', 'primo', 'prima', 'novio', 'novia', 'esposo', 'esposa', 'marido', 'mujer', 'vecino', 'bebe', 'nino', 'nina',
      'beso', 'abrazo', 'sonrisa', 'risa', 'lagrima', 'nervioso', 'tranquilo', 'contento', 'enfadado', 'sorpresa', 'esperanza', 'confianza', 'soledad', 'celos', 'rabia', 'orgullo', 'gratitud', 'saludo',
      'خوشحال', 'غمگین', 'ترس', 'عشق', 'دوستی', 'احساس', 'حمایت', 'خجالت', 'ناامیدی', 'شادی', 'امید', 'اعتماد',
      'دوست', 'خانواده', 'پدر', 'مادر', 'برادر', 'خواهر', 'پسر', 'دختر', 'پدربزرگ', 'مادربزرگ', 'همسر', 'شوهر',
      'همسایه', 'کودک', 'بچه', 'نوزاد', 'بوسه', 'آغوش', 'لبخند', 'خنده', 'اشک', 'عصبی', 'آرام', 'نگران', 'شگفتی', 'تنهایی', 'عصبانی',
    ],
  },
  {
    category: 'زمان و روزمرگی',
    terms: [
      'hoy', 'ayer', 'anoche', 'anteayer', 'mañana', 'madrugada', 'tarde', 'noche', 'semana', 'mes', 'a menudo', 'de vez en cuando', 'ultimamente',
      'segundo', 'minuto', 'hora', 'dia', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo',
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
      'ano', 'siglo', 'temprano', 'siempre', 'nunca', 'a veces', 'pronto', 'despues', 'antes', 'rutina', 'pasado', 'presente', 'futuro', 'calendario', 'fecha',
      'وقت', 'امروز', 'دیروز', 'دیشب', 'فردا', 'صبح', 'شب', 'هفته', 'ماه', 'سحر', 'بامداد', 'عصر', 'ثانیه', 'دقیقه', 'ساعت', 'روز',
      'شنبه', 'یکشنبه', 'دوشنبه', 'سه شنبه', 'چهارشنبه', 'پنج شنبه', 'جمعه', 'سال', 'قرن', 'زود', 'همیشه', 'هرگز', 'گاهی', 'بعدا', 'قبلا', 'تاریخ', 'تقویم', 'روزمره',
    ],
  },
  {
    category: 'خانه و فضا',
    terms: [
      'casa', 'piso', 'habitacion', 'cocina', 'baño', 'salon', 'dormitorio', 'alquiler', 'casero', 'mudanza', 'estanteria', 'lavadora', 'enchufe', 'pasillo', 'puerta', 'ventana',
      'mesa', 'silla', 'sofa', 'sillon', 'cama', 'armario', 'espejo', 'alfombra', 'cortina', 'almohada', 'sabana', 'manta',
      'ducha', 'banera', 'inodoro', 'lavabo', 'nevera', 'frigorifico', 'horno', 'microondas', 'fregadero', 'techo', 'suelo', 'pared',
      'balcon', 'jardin', 'garaje', 'escalera', 'ascensor', 'llave', 'mueble', 'apartamento', 'edificio', 'comedor', 'despacho', 'escritorio', 'cajon', 'toalla',
      'خانه', 'آپارتمان', 'اتاق', 'آشپزخانه', 'اجاره', 'اسباب‌کشی', 'مبل', 'پریز', 'راهرو', 'حمام', 'اتاق خواب', 'در', 'پنجره',
      'میز', 'صندلی', 'کاناپه', 'تخت', 'کمد', 'آینه', 'فرش', 'پرده', 'بالش', 'ملحفه', 'پتو', 'دوش', 'وان', 'یخچال', 'فر',
      'مایکروویو', 'سقف', 'کف', 'دیوار', 'بالکن', 'باغچه', 'گاراژ', 'پله', 'آسانسور', 'کلید', 'مبلمان', 'ساختمان', 'حوله',
    ],
  },
  {
    category: 'کار و زندگی',
    terms: [
      'trabajo', 'trabajar', 'oficina', 'jornada', 'horario', 'entrevista', 'compañero de trabajo', 'reunion', 'jefe', 'empleo', 'proyecto',
      'empresa', 'negocio', 'fabrica', 'contrato', 'curriculum', 'profesion', 'carrera', 'abogado', 'ingeniero', 'arquitecto',
      'periodista', 'cocinero', 'policia', 'vendedor', 'secretario', 'gerente', 'cliente', 'socio', 'despacho profesional', 'salario', 'pension',
      'کار', 'اداره', 'شغل', 'همکار', 'رئیس', 'مصاحبه', 'پروژه', 'شرکت', 'تجارت', 'کسب و کار', 'کارخانه', 'قرارداد', 'رزومه',
      'حرفه', 'وکیل', 'مهندس', 'معمار', 'روزنامه نگار', 'آشپز', 'پلیس', 'فروشنده', 'منشی', 'مدیر', 'مشتری',
    ],
  },
  {
    category: 'مکان و جهت',
    terms: [
      'alrededor', 'cerca', 'lejos', 'dentro', 'fuera', 'encima', 'debajo', 'delante', 'detras', 'izquierda', 'derecha', 'norte', 'sur', 'este', 'oeste', 'esquina', 'centro', 'fondo', 'lado', 'lugar', 'sitio', 'zona',
      'اطراف', 'نزدیک', 'دور', 'داخل', 'بیرون', 'بالا', 'پایین', 'چپ', 'راست', 'شمال', 'جنوب', 'شرق', 'غرب', 'گوشه', 'مرکز', 'وسط', 'سمت', 'مکان', 'جهت',
    ],
  },
  {
    category: 'افعال پرکاربرد',
    terms: [
      'ser', 'estar', 'tener', 'hacer', 'ir', 'decir', 'saber', 'poder', 'querer', 'venir', 'salir', 'poner', 'traer', 'dormir', 'dormirse', 'pedir', 'seguir', 'conseguir', 'jugar', 'pensar', 'encontrar', 'volver', 'devolver', 'abrir', 'escribir', 'leer', 'elegir', 'empezar', 'comenzar', 'entender', 'comprender', 'recordar', 'perder', 'aprender', 'comprar', 'cocinar', 'beber', 'comer', 'desayunar', 'almorzar', 'merendar', 'cenar', 'tomar', 'probar', 'preparar', 'cortar', 'servir', 'hablar', 'vivir', 'caminar', 'correr', 'nadar', 'cantar', 'bailar', 'escuchar', 'mirar', 'ver', 'dar', 'oir', 'sentir', 'sentirse', 'gustar', 'buscar', 'llamar', 'llamarse', 'esperar', 'llevar', 'necesitar', 'dejar', 'pasar', 'quedar', 'quedarse', 'creer', 'parecer', 'conocer', 'usar', 'utilizar', 'ayudar', 'intentar', 'cambiar', 'terminar', 'acabar', 'olvidar', 'pagar', 'visitar', 'preguntar', 'responder', 'contestar', 'limpiar', 'lavar', 'subir', 'bajar', 'entrar', 'llegar', 'saludar', 'levantarse', 'ducharse', 'acostarse', 'despertarse', 'vestirse', 'sentarse', 'explicar', 'ensenar', 'conducir', 'ofrecer', 'traducir', 'producir', 'reducir', 'ganar', 'gastar', 'decidir', 'preferir', 'desear', 'amar', 'odiar', 'llorar', 'reir', 'sonreir', 'practicar', 'tocar', 'descansar', 'cerrar', 'mostrar', 'contar', 'enviar', 'mandar', 'recibir', 'construir', 'caer', 'romper', 'morir', 'nacer', 'crecer', 'mover', 'haber', 'deber', 'valer', 'caber', 'aparecer', 'desaparecer', 'reconocer', 'introducir', 'corregir', 'proteger', 'coger', 'recoger', 'escoger', 'dirigir', 'exigir', 'fingir', 'mentir', 'divertir', 'divertirse', 'despedir', 'despedirse', 'impedir', 'medir', 'repetir', 'freir', 'llover', 'nevar', 'sonar', 'encender', 'apagar', 'ensuciar', 'cubrir', 'descubrir', 'describir', 'resolver', 'envolver', 'suponer', 'proponer', 'disponer', 'componer', 'deshacer', 'satisfacer', 'bendecir', 'predecir', 'prevenir', 'convenir', 'mantener', 'contener', 'obtener', 'detener', 'sostener', 'entretener', 'pasear', 'saltar', 'pintar', 'dibujar', 'gritar', 'susurrar', 'abrazar', 'besar', 'agradecer', 'perdonar', 'disculpar', 'aceptar', 'rechazar', 'invitar', 'partir', 'cruzar', 'girar', 'doblar', 'parar', 'continuar', 'observar', 'oler', 'imaginar', 'hornear', 'hervir', 'mezclar', 'planchar', 'barrer', 'ordenar', 'vender', 'cobrar', 'prestar', 'arreglar', 'reparar', 'destruir', 'crear', 'inventar', 'mejorar', 'empeorar', 'aumentar', 'disminuir', 'darse cuenta', 'tener que', 'hacer falta',
      'پرداخت کردن', 'رفتن', 'آمدن', 'گفتن', 'داشتن', 'کردن', 'خوردن', 'نوشیدن', 'یاد گرفتن', 'نوشتن', 'خواندن', 'صحبت کردن', 'حرف زدن', 'گوش دادن', 'نگاه کردن', 'دیدن', 'شنیدن', 'دویدن', 'راه رفتن', 'پیاده‌روی کردن', 'شنا کردن', 'آواز خواندن', 'رقصیدن', 'زنگ زدن', 'صدا زدن', 'منتظر ماندن', 'نیاز داشتن', 'کمک کردن', 'سعی کردن', 'تغییر دادن', 'تمام کردن', 'فراموش کردن', 'پرسیدن', 'پاسخ دادن', 'تمیز کردن', 'شستن', 'بالا رفتن', 'پایین آمدن', 'وارد شدن', 'رسیدن', 'بیدار شدن', 'خوابیدن', 'نشستن', 'بلند شدن', 'ارسال کردن', 'فرستادن', 'دریافت کردن', 'توضیح دادن', 'آموزش دادن', 'رانندگی کردن', 'ترجمه کردن', 'تصمیم گرفتن', 'ترجیح دادن', 'گریه کردن', 'خندیدن', 'لبخند زدن', 'باز کردن', 'بستن', 'خرید کردن', 'فروختن', 'ساختن', 'شکستن', 'افتادن', 'بردن', 'آوردن', 'پوشیدن', 'گذاشتن', 'شناختن', 'دانستن', 'فهمیدن', 'متوجه شدن', 'درخشیدن',
    ],
  },
  {
    category: 'اتصال‌دهنده‌ها',
    terms: [
      'aunque', 'ademas', 'sin embargo', 'por lo tanto', 'a pesar de', 'de todas formas', 'mientras', 'por eso', 'pero', 'porque',
      'entonces', 'luego', 'despues de que', 'antes de que', 'sino', 'puesto que', 'ya que', 'asi que', 'no obstante', 'es decir', 'o sea', 'en cambio',
      'بااین حال', 'با وجود', 'بنابراین', 'علاوه بر این', 'در نتیجه', 'هرچند', 'زیرا', 'چون', 'اما', 'ولی', 'در حالی که', 'به همین دلیل', 'یعنی',
    ],
  },
  {
    category: 'توصیف و نظر',
    terms: [
      'imprescindible', 'importante', 'necesario', 'increible', 'precioso', 'maravilloso', 'parecido', 'diferente', 'opinion', 'valor',
      'bueno', 'malo', 'mejor', 'peor', 'grande', 'pequeno', 'facil', 'dificil', 'posible', 'imposible', 'interesante', 'aburrido',
      'util', 'inutil', 'rapido', 'lento', 'fuerte', 'debil', 'nuevo', 'antiguo', 'moderno', 'claro', 'oscuro', 'limpio', 'sucio', 'lleno', 'vacio', 'cierto', 'falso', 'verdadero', 'seguro',
      'ضروری', 'مهم', 'زیبا', 'عالی', 'متفاوت', 'مشابه', 'نظر', 'ارزش', 'خوب', 'بد', 'بهتر', 'بدتر', 'آسان', 'سخت', 'جالب', 'خسته کننده', 'مفید', 'سریع', 'آهسته', 'جدید', 'قدیمی',
    ],
  },
  {
    category: 'پوشاک و خرید',
    terms: [
      'talla', 'probador', 'rebajas', 'prenda', 'abrigo', 'bufanda', 'vaqueros', 'camiseta', 'vestido', 'falda', 'zapatos', 'ropa', 'tienda',
      'camisa', 'pantalon', 'pantalones', 'chaqueta', 'jersey', 'sueter', 'calcetin', 'calcetines', 'bota', 'botas', 'zapatilla', 'zapatillas',
      'sandalia', 'gorra', 'sombrero', 'cinturon', 'bolso', 'cartera', 'gafas', 'reloj', 'anillo', 'collar', 'traje', 'corbata', 'pijama', 'centro comercial', 'escaparate', 'compra',
      'سایز لباس', 'لباس', 'پالتو', 'شال', 'شلوار جین', 'تی شرت', 'تی‌شرت', 'کفش', 'فروشگاه', 'اتاق پرو', 'حراج',
      'پیراهن', 'شلوار', 'ژاکت', 'جوراب', 'چکمه', 'کتانی', 'کلاه', 'کمربند', 'کیف', 'کیف پول', 'عینک', 'ساعت مچی', 'انگشتر', 'گردنبند', 'کراوات', 'دامن', 'مغازه',
    ],
  },
  {
    category: 'سلامت و بدن',
    terms: [
      'farmacia', 'receta', 'consulta', 'resfriado', 'mareo', 'herida', 'tobillo', 'sintoma', 'medico', 'hospital', 'salud', 'dolor', 'fiebre', 'cuerpo',
      'cabeza', 'cara', 'ojo', 'ojos', 'nariz', 'boca', 'diente', 'dientes', 'oreja', 'cuello', 'hombro', 'brazo', 'codo', 'mano', 'dedo',
      'pecho', 'espalda', 'estomago', 'pierna', 'rodilla', 'pie', 'pies', 'piel', 'sangre', 'corazon', 'pulmon', 'cerebro',
      'enfermedad', 'enfermo', 'enfermero', 'dentista', 'pastilla', 'jarabe', 'ambulancia', 'clinica', 'urgencias',
      'سرماخوردگی', 'داروخانه', 'نسخه', 'پزشک', 'دکتر', 'بیمارستان', 'بدن', 'درد', 'تب', 'مچ پا', 'سرگیجه', 'سلامت',
      'سر', 'صورت', 'چشم', 'بینی', 'دهان', 'دندان', 'گوش', 'گردن', 'شانه', 'بازو', 'دست', 'انگشت', 'سینه', 'کمر', 'معده', 'شکم', 'پا', 'زانو', 'پوست', 'خون', 'قلب', 'مغز', 'بیماری', 'بیمار', 'پرستار', 'دندانپزشک', 'قرص', 'آمبولانس',
    ],
  },
  {
    category: 'تحصیل و آموزش',
    terms: [
      'asignatura', 'matricula', 'apuntes', 'beca', 'plazo', 'examen', 'universidad', 'clase', 'profesor', 'estudiar', 'aprobar', 'suspender',
      'escuela', 'colegio', 'instituto', 'libro', 'cuaderno', 'libreta', 'lapiz', 'boligrafo', 'pluma', 'goma de borrar', 'regla escolar', 'mochila',
      'pizarra', 'diccionario', 'palabra', 'idioma', 'lengua', 'gramatica', 'vocabulario', 'lectura', 'escritura', 'pregunta', 'respuesta', 'nota', 'titulo', 'diploma', 'alumno', 'estudiante', 'maestro', 'deberes', 'tarea',
      'درس', 'دانشگاه', 'بورسیه', 'جزوه', 'امتحان', 'کلاس', 'استاد', 'مهلت', 'ثبت نام', 'واحد درسی',
      'مدرسه', 'کتاب', 'دفتر', 'مداد', 'خودکار', 'تخته', 'لغت نامه', 'دیکشنری', 'زبان', 'گرامر', 'واژه', 'کلمه', 'سوال', 'پاسخ', 'نمره', 'مدرک', 'دانش آموز', 'دانشجو', 'معلم', 'تکلیف',
    ],
  },
  {
    category: 'فناوری و ارتباطات',
    terms: [
      'movil', 'pantalla', 'teclado', 'archivo', 'carpeta', 'contraseña', 'enlace', 'aplicacion', 'conexion', 'ordenador', 'correo', 'internet', 'contrasena',
      'telefono', 'computadora', 'portatil', 'tableta', 'impresora', 'cargador', 'bateria', 'wifi', 'redes sociales', 'mensaje',
      'correo electronico', 'email', 'usuario', 'software', 'programa', 'datos', 'pagina web', 'sitio web', 'videojuego', 'camara', 'auriculares', 'altavoz', 'microfono', 'llamada',
      'رمز عبور', 'موبایل', 'تلفن', 'گوشی', 'صفحه نمایش', 'صفحه کلید', 'فایل', 'پوشه', 'لینک', 'اینترنت', 'برنامه', 'اپلیکیشن', 'ایمیل', 'کامپیوتر', 'رایانه', 'لپ تاپ', 'تبلت', 'شارژر', 'باتری', 'پیام', 'دوربین', 'هدفون', 'میکروفون', 'نرم افزار',
    ],
  },
  {
    category: 'طبیعت و آب‌وهوا',
    terms: [
      'niebla', 'tormenta', 'humedad', 'sequia', 'bosque', 'sendero', 'costa', 'paisaje', 'lluvia', 'nieve', 'viento', 'sol', 'nube', 'montaña', 'rayo',
      'arbol', 'flor', 'planta', 'hierba', 'hoja', 'rio', 'lago', 'mar', 'oceano', 'playa', 'isla', 'desierto', 'valle', 'cielo',
      'estrella', 'luna', 'tierra', 'fuego', 'piedra', 'arena', 'hielo', 'calor', 'frio', 'primavera', 'verano', 'otono', 'invierno', 'clima', 'temperatura', 'parque natural', 'naturaleza',
      'مه', 'طوفان', 'رطوبت', 'خشکسالی', 'جنگل', 'ساحل', 'منظره', 'باران', 'برف', 'باد', 'کوه', 'خورشید', 'آفتاب', 'ابر',
      'درخت', 'گل', 'گیاه', 'برگ', 'رودخانه', 'دریاچه', 'دریا', 'اقیانوس', 'جزیره', 'کویر', 'دره', 'آسمان', 'ستاره', 'زمین', 'آتش', 'سنگ', 'شن', 'یخ', 'گرما', 'سرما', 'بهار', 'تابستان', 'پاییز', 'زمستان', 'آب و هوا', 'طبیعت',
    ],
  },
  {
    category: 'حمل‌ونقل',
    terms: [
      'anden', 'cercanias', 'transbordo', 'atasco', 'aparcamiento', 'semaforo', 'rotonda', 'peaton', 'trayecto', 'metro', 'autobus', 'tren', 'coche', 'taxi',
      'avion', 'barco', 'bicicleta', 'bici', 'moto', 'motocicleta', 'camion', 'furgoneta', 'tranvia', 'vehiculo', 'carretera', 'autopista',
      'estacion', 'parada', 'billete', 'pasajero', 'conductor', 'gasolina', 'rueda', 'volante', 'freno', 'casco', 'trafico', 'puente',
      'قطار', 'اتوبوس', 'مترو', 'ترافیک', 'پارکینگ', 'چراغ راهنمایی', 'عابر پیاده', 'خودرو', 'ماشین', 'تاکسی', 'سکو', 'میدان',
      'هواپیما', 'کشتی', 'دوچرخه', 'موتورسیکلت', 'کامیون', 'تراموا', 'بزرگراه', 'جاده', 'ایستگاه', 'بلیط', 'مسافر', 'راننده', 'بنزین', 'چرخ', 'کلاه ایمنی', 'حمل و نقل',
    ],
  },
  {
    category: 'شهر و خدمات',
    terms: [
      'ayuntamiento', 'comisaria', 'juzgado', 'oficina de correos', 'ventanilla', 'tramite', 'padron', 'ferreteria', 'peluqueria', 'banco', 'biblioteca', 'museo',
      'ciudad', 'pueblo', 'calle', 'avenida', 'plaza', 'parque', 'iglesia', 'catedral', 'correos', 'embajada', 'bomberos', 'supermercado', 'mercado', 'panaderia', 'carniceria', 'fruteria', 'libreria', 'sello',
      'شهرداری', 'اداره پلیس', 'دادگاه', 'اداره پست', 'باجه', 'کار اداری', 'ابزارفروشی', 'کتابخانه', 'موزه', 'آرایشگاه', 'بانک',
      'شهر', 'روستا', 'خیابان', 'بلوار', 'پارک', 'کلیسا', 'سفارت', 'آتش نشانی', 'سوپرمارکت', 'بازار', 'نانوایی', 'قصابی', 'کتاب فروشی', 'تمبر',
    ],
  },
  {
    category: 'هنر و سرگرمی',
    terms: [
      'exposicion', 'cuadro', 'lienzo', 'boceto', 'ilustracion', 'guion', 'rodaje', 'estreno', 'butaca', 'cine', 'teatro', 'pintura', 'dibujo', 'musica', 'pelicula',
      'novela', 'poema', 'poesia', 'cuento', 'cancion', 'concierto', 'banda', 'guitarra', 'piano', 'violin', 'baile', 'danza', 'fotografia', 'foto', 'escultura', 'revista', 'periodico', 'espectaculo', 'entrada de cine',
      'تابلو', 'بوم نقاشی', 'اتود', 'تصویرسازی', 'فیلم', 'سینما', 'تئاتر', 'موسیقی', 'نقاشی', 'نمایشگاه', 'طراحی',
      'رمان', 'شعر', 'داستان', 'آهنگ', 'ترانه', 'کنسرت', 'گیتار', 'پیانو', 'ویولن', 'رقص', 'عکس', 'عکاسی', 'مجسمه', 'مجله', 'روزنامه', 'سرگرمی',
    ],
  },
  {
    category: 'پول و امور مالی',
    terms: [
      'sueldo', 'nomina', 'ahorro', 'gasto', 'factura', 'recibo', 'efectivo', 'cuota', 'presupuesto', 'prestamo', 'dinero', 'precio', 'descuento', 'tarjeta', 'banco',
      'moneda', 'euro', 'dolar', 'centimo', 'impuesto', 'deuda', 'credito', 'interes', 'inversion', 'riqueza', 'pobreza', 'barato', 'caro', 'gratis', 'pago',
      'حقوق', 'فیش حقوقی', 'پس انداز', 'هزینه', 'فاکتور', 'رسید', 'پول نقد', 'قسط', 'بودجه', 'وام', 'قیمت', 'تخفیف', 'کارت بانکی', 'پول', 'سکه', 'یورو', 'دلار', 'مالیات', 'بدهی', 'ارزان', 'گران', 'رایگان',
    ],
  },
  {
    category: 'محیط‌زیست و جامعه',
    terms: [
      'reciclaje', 'residuos', 'contaminacion', 'sostenible', 'igualdad', 'derecho', 'denuncia', 'convivencia', 'voluntariado', 'barrio', 'medio ambiente', 'ecologia', 'sociedad', 'ciudadano', 'solidaridad', 'energia renovable',
      'آلودگی', 'بازیافت', 'زباله', 'پسماند', 'پایدار', 'برابری', 'حقوق', 'همزیستی', 'داوطلبانه', 'محیط زیست', 'محله', 'جامعه', 'شهروند',
    ],
  },
  {
    category: 'ورزش و فعالیت بدنی',
    terms: [
      'entrenamiento', 'calentamiento', 'estiramiento', 'resistencia', 'fuerza', 'senderismo', 'natacion', 'empate', 'competicion', 'deporte', 'ejercicio', 'partido',
      'futbol', 'baloncesto', 'tenis', 'ciclismo', 'gimnasio', 'estadio', 'equipo', 'jugador', 'gol', 'campeon', 'medalla', 'torneo', 'atletismo', 'yoga', 'pilates',
      'تمرین ورزشی', 'گرم کردن', 'حرکت کششی', 'استقامت', 'قدرت', 'شنا', 'مسابقه', 'ورزش', 'بازی', 'طبیعت گردی',
      'فوتبال', 'بسکتبال', 'تنیس', 'دوچرخه سواری', 'باشگاه', 'ورزشگاه', 'تیم', 'بازیکن', 'قهرمان', 'مدال', 'یوگا',
    ],
  },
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
  'palmar', 'pajar', 'telar', 'altamar', 'celular', 'ejemplar', 'titular',
  'pinar', 'olivar', 'alfiler', 'primer', 'tercer', 'cualquier', 'porvenir',
  'menester', 'pulover', 'escaner', 'bunker', 'trailer', 'master', 'folder',
  'souvenir', 'casimir', 'kefir', 'nadir', 'hamster',
]);

const SHORT_SPANISH_INFINITIVES = new Set([
  'ser', 'ir', 'ver', 'dar', 'oir', 'reir', 'freir', 'sonreir', 'irse', 'verse', 'darse', 'reirse',
]);

const SPANISH_NOUN_ARTICLES = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas']);

const PERSIAN_INFINITIVE_SUFFIXES = new Set([
  'کردن', 'شدن', 'داشتن', 'دادن', 'گرفتن', 'زدن', 'رفتن', 'آمدن',
  'خوردن', 'نوشیدن', 'خواندن', 'نوشتن', 'دیدن', 'شنیدن', 'گفتن',
  'توانستن', 'خواستن', 'ماندن', 'کشیدن', 'ساختن', 'افتادن', 'گذاشتن',
  'بردن', 'آوردن', 'شستن', 'خوابیدن', 'نشستن', 'ایستادن', 'دویدن',
  'پریدن', 'رسیدن', 'خریدن', 'فروختن', 'پوشیدن', 'بستن', 'شکستن',
  'شناختن', 'دانستن', 'فرستادن', 'پرسیدن', 'فهمیدن', 'آموختن', 'پختن',
  'دوختن', 'ریختن', 'افزودن', 'کاستن', 'بخشیدن', 'ترسیدن', 'خندیدن',
  'گریستن', 'بوسیدن', 'رقصیدن', 'چرخیدن', 'جهیدن', 'تابیدن', 'درخشیدن',
  'تراشیدن', 'لرزیدن', 'چشیدن', 'بوییدن', 'گزیدن', 'کوبیدن', 'کوشیدن',
  'جوشیدن', 'گشودن', 'پیوستن', 'خاستن', 'زیستن', 'گریختن', 'انداختن',
  'پرداختن', 'نواختن', 'باختن', 'بافتن', 'یافتن', 'شتافتن', 'گشادن',
  'پذیرفتن', 'یافتن', 'نهادن',
]);

const VERB_COMPATIBLE_CATEGORIES = new Set([
  'افعال پرکاربرد',
  'سفر',
  'کار و زندگی',
  'تحصیل و آموزش',
  'ورزش و فعالیت بدنی',
]);

const BLOCKED_SUGGESTION_CATEGORIES = new Set(['واژه واردشده']);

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

function isSpanishInfinitiveToken(token: string): boolean {
  if (!token) return false;
  if (SHORT_SPANISH_INFINITIVES.has(token)) return true;
  return (
    token.length >= 4 &&
    /(?:ar|er|ir)(?:se)?$/.test(token) &&
    !NON_VERB_AR_ER_IR_WORDS.has(token)
  );
}

function hasPersianInfinitivePhrase(persianText: string): boolean {
  if (!persianText.trim()) return false;
  const segments = persianText.split(/[\/،,;؛()\[\]]+/);
  for (const segment of segments) {
    const tokens = tokenize(segment);
    if (tokens.length === 0) continue;
    const last = tokens[tokens.length - 1];
    if (PERSIAN_INFINITIVE_SUFFIXES.has(last)) {
      return true;
    }
  }
  return false;
}

export function looksLikeVerbEntry(spanishText: string, persianText = ''): boolean {
  const spanishTokens = tokenize(spanishText);
  if (spanishTokens.length === 1 && isSpanishInfinitiveToken(spanishTokens[0])) {
    return true;
  }
  if (
    spanishTokens.length >= 2 &&
    !SPANISH_NOUN_ARTICLES.has(spanishTokens[0]) &&
    isSpanishInfinitiveToken(spanishTokens[0])
  ) {
    return true;
  }
  return hasPersianInfinitivePhrase(persianText);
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
  if (!bestCategory && availableCategories.includes('افعال پرکاربرد') && looksLikeVerbEntry(spanishText, persianText)) {
    return 'افعال پرکاربرد';
  }
  return bestCategory;
}

export function resolveNeutralVocabCategory(
  availableCategories: string[],
  preferred = 'اسم‌ها'
): string {
  if (availableCategories.includes(preferred)) return preferred;
  if (availableCategories.includes('اسم‌ها')) return 'اسم‌ها';
  if (availableCategories.includes('واژه‌های من')) return 'واژه‌های من';
  return availableCategories[0] || 'اسم‌ها';
}

export function suggestVocabularyCategory(
  spanishText: string,
  availableCategories: string[],
  fallback = 'اسم‌ها',
  persianText = ''
): string {
  return (
    inferVocabularyCategory(spanishText, availableCategories, persianText) ||
    resolveNeutralVocabCategory(availableCategories, fallback)
  );
}

/**
 * Unified classification guard shared across manual entry, AI auto-fill,
 * PDF import, and tap-to-lookup saves so words or verbs never land in an
 * unrelated category (such as verbs falling into غذاها و میوه‌ها).
 */
export function classifyVocabularyEntry(params: {
  es: string;
  fa?: string;
  serverCategory?: string | null;
  availableCategories: string[];
  partOfSpeech?: string | null;
  fallback?: string;
}): string {
  const { es, fa = '', serverCategory, availableCategories, partOfSpeech = '', fallback = 'اسم‌ها' } = params;
  const inferred = inferVocabularyCategory(es, availableCategories, fa);
  if (inferred) {
    return inferred;
  }

  const posLower = (partOfSpeech || '').trim().toLowerCase();
  const isVerb =
    looksLikeVerbEntry(es, fa) ||
    posLower.includes('فعل') ||
    /\bverb\b/.test(posLower);

  const cleanServer = (serverCategory || '').trim();
  const serverValid =
    cleanServer.length > 0 &&
    availableCategories.includes(cleanServer) &&
    !BLOCKED_SUGGESTION_CATEGORIES.has(cleanServer);

  if (isVerb) {
    if (serverValid && VERB_COMPATIBLE_CATEGORIES.has(cleanServer)) {
      return cleanServer;
    }
    if (availableCategories.includes('افعال پرکاربرد')) {
      return 'افعال پرکاربرد';
    }
  }

  if (serverValid && cleanServer !== 'واژه‌های من') {
    return cleanServer;
  }

  return resolveNeutralVocabCategory(availableCategories, fallback);
}

