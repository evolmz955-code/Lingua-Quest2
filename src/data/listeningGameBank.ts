import type { ListeningGameChallenge } from '../utils/listeningGameLogic';

export const LISTENING_GAME_BANK: ListeningGameChallenge[] = [
  // ===================== DELE A1 =====================
  {
    id: 'dele-a1-bakery-morning',
    examFormat: 'DELE',
    level: 'A1',
    taskNumber: 1,
    audioFormat: 'dialogue',
    variety: 'es-ES',
    topicKey: 'bakery-order-madrid',
    titleFa: 'خرید صبحانه در نانوایی مادرید',
    titleEs: 'En la panadería del barrio',
    taskLabelFa: 'DELE A1 · تکلیف ۱ (گفت‌وگوی روزمره)',
    contextFa: 'مشتری به نانوایی محله می‌رود تا نان و شیرینی بخرد. با دقت گوش دهید؛ سؤالات پس از پایان صوت نمایان می‌شوند.',
    scriptEs:
      '[Dependienta] ¡Buenos días! ¿Qué desea hoy?\n' +
      '[Cliente] Hola, buenos días. Quiero dos barras de pan y tres magdalenas, por favor.\n' +
      '[Dependienta] Muy bien. ¿Las magdalenas las quiere de limón o de chocolate?\n' +
      '[Cliente] De limón, por favor. ¿Tienen también zumo de naranja natural?\n' +
      '[Dependienta] Hoy no tenemos zumo de naranja, pero tenemos café con leche recién hecho.\n' +
      '[Cliente] Vale, pues deme solo el pan y las magdalenas. ¿Cuánto es todo?\n' +
      '[Dependienta] Son cuatro euros con veinte céntimos. Aquí tiene la bolsa.',
    transcriptFa:
      'فروشنده: روز بخیر! امروز چه میل دارید؟ مشتری: سلام، روز بخیر. دو عدد نان باگت و سه عدد مادلن لطفاً. فروشنده: بسیار خب. مادلن‌ها را لیمویی می‌خواهید یا شکلاتی؟ مشتری: لیمویی لطفاً. آب پرتقال طبیعی هم دارید؟ فروشنده: امروز آب پرتقال نداریم، ولی قهوه با شیر تازه داریم. مشتری: باشه، پس فقط نان و مادلن‌ها را بدهید. همه‌اش چقدر می‌شود؟ فروشنده: چهار یورو و بیست سنت می‌شود. بفرمایید این هم ساک شما.',
    estimatedDurationSec: 26,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-a1-bakery-q1',
        questionFa: 'مشتری چند عدد نان می‌خرد؟',
        questionEs: '¿Cuántas barras de pan compra el cliente?',
        options: ['Dos barras de pan', 'Tres barras de pan', 'Cuatro barras de pan'],
        correctIndex: 0,
        explanationFa: 'مشتری در آغاز مکالمه می‌گوید: «Quiero dos barras de pan».',
        evidenceQuoteEs: 'Quiero dos barras de pan y tres magdalenas',
      },
      {
        id: 'dele-a1-bakery-q2',
        questionFa: 'مشتری مادلن‌ها را با چه طعمی انتخاب می‌کند؟',
        questionEs: '¿De qué sabor quiere las magdalenas?',
        options: ['De limón', 'De chocolate', 'De naranja'],
        correctIndex: 0,
        explanationFa: 'پس از سؤال فروشنده بین لیمو و شکلات، مشتری می‌گوید «De limón, por favor».',
        evidenceQuoteEs: 'De limón, por favor.',
      },
      {
        id: 'dele-a1-bakery-q3',
        questionFa: 'چرا مشتری آب پرتقال نمی‌گیرد؟',
        questionEs: '¿Por qué no compra zumo de naranja?',
        options: [
          'Porque hoy no hay en la tienda',
          'Porque prefiere tomar té frío',
          'Porque es demasiado caro',
        ],
        correctIndex: 0,
        explanationFa: 'فروشنده توضیح می‌دهد که امروز آب پرتقال ندارند («Hoy no tenemos zumo de naranja»).',
        evidenceQuoteEs: 'Hoy no tenemos zumo de naranja',
      },
      {
        id: 'dele-a1-bakery-q4',
        questionFa: 'مبلغ کل خرید چقدر است؟',
        questionEs: '¿Cuánto cuesta toda la compra?',
        options: ['4,20 euros', '3,40 euros', '5,20 euros'],
        correctIndex: 0,
        explanationFa: 'فروشنده مبلغ نهایی را چهار یورو و بیست سنت اعلام می‌کند.',
        evidenceQuoteEs: 'Son cuatro euros con veinte céntimos.',
      },
    ],
  },
  {
    id: 'dele-a1-train-station',
    examFormat: 'DELE',
    level: 'A1',
    taskNumber: 2,
    audioFormat: 'announcement',
    variety: 'es-ES',
    topicKey: 'station-announcement-valencia',
    titleFa: 'اعلان ایستگاه قطار والنسیا',
    titleEs: 'Aviso en la estación de tren',
    taskLabelFa: 'DELE A1 · تکلیف ۲ (اعلان عمومی)',
    contextFa: 'به صدای بلندگوی ایستگاه قطار درباره تغییر زمان و سکوی حرکت قطار گوش دهید.',
    scriptEs:
      'Atención, señores viajeros. El tren de alta velocidad con destino a Valencia saldrá hoy a las diez y cuarto de la mañana desde el andén número seis, y no desde el andén cuatro como estaba previsto. ' +
      'El viaje tiene una duración aproximada de una hora y cincuenta minutos. ' +
      'Les recordamos que los pasajeros con bicicleta deben subir al vagón número dos. Gracias por viajar con nosotros.',
    transcriptFa:
      'مسافران گرامی توجه فرمایید. قطار سریع‌السیر به مقصد والنسیا امروز ساعت ۱۰:۱۵ صبح از سکوی شماره ۶ حرکت می‌کند و نه از سکوی شماره ۴ آن‌طور که قبلاً پیش‌بینی شده بود. مدت زمان سفر حدود یک ساعت و پنجاه دقیقه است. یادآوری می‌کنیم مسافرانی که دوچرخه دارند باید سوار واگن شماره ۲ شوند. از همراهی شما متشکریم.',
    estimatedDurationSec: 24,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-a1-train-q1',
        questionFa: 'قطار امروز از کدام سکو حرکت می‌کند؟',
        questionEs: '¿Desde qué andén sale hoy el tren?',
        options: ['Desde el andén seis', 'Desde el andén cuatro', 'Desde el andén dos'],
        correctIndex: 0,
        explanationFa: 'اگرچه قبلاً سکوی ۴ اعلام شده بود، امروز از سکوی شماره ۶ حرکت می‌کند.',
        evidenceQuoteEs: 'saldrá hoy a las diez y cuarto de la mañana desde el andén número seis',
      },
      {
        id: 'dele-a1-train-q2',
        questionFa: 'ساعت حرکت قطار به والنسیا چه ساعتی است؟',
        questionEs: '¿A qué hora sale el tren hacia Valencia?',
        options: ['A las 10:15', 'A las 10:50', 'A las 11:15'],
        correctIndex: 0,
        explanationFa: 'عبارت «a las diez y cuarto de la mañana» یعنی ساعت ۱۰:۱۵ صبح.',
        evidenceQuoteEs: 'a las diez y cuarto de la mañana',
      },
      {
        id: 'dele-a1-train-q3',
        questionFa: 'مسافران دارای دوچرخه باید سوار کدام واگن شوند؟',
        questionEs: '¿En qué vagón deben entrar los viajeros con bicicleta?',
        options: ['En el vagón dos', 'En el vagón cuatro', 'En el vagón seis'],
        correctIndex: 0,
        explanationFa: 'اعلان تأکید می‌کند مسافران دارای دوچرخه به واگن شماره ۲ بروند.',
        evidenceQuoteEs: 'los pasajeros con bicicleta deben subir al vagón número dos',
      },
      {
        id: 'dele-a1-train-q4',
        questionFa: 'سفر تقریباً چقدر طول می‌کشد؟',
        questionEs: '¿Cuánto dura aproximadamente el viaje?',
        options: ['Casi dos horas', 'Media hora', 'Tres horas exactas'],
        correctIndex: 0,
        explanationFa: 'مدت سفر یک ساعت و پنجاه دقیقه است که تقریباً دو ساعت می‌شود.',
        evidenceQuoteEs: 'duración aproximada de una hora y cincuenta minutos',
      },
    ],
  },
  {
    id: 'dele-a1-weekend-plans',
    examFormat: 'DELE',
    level: 'A1',
    taskNumber: 3,
    audioFormat: 'dialogue',
    variety: 'es-ES',
    topicKey: 'weekend-park-plans',
    titleFa: 'برنامه آخر هفته دو دوست',
    titleEs: 'Planes para el sábado',
    taskLabelFa: 'DELE A1 · تکلیف ۳ (گفت‌وگوی برنامه‌ریزی)',
    contextFa: 'پابلو و کارمن درباره برنامه روز شنبه صحبت می‌کنند. پس از اتمام صدا پاسخ دهید.',
    scriptEs:
      '[Carmen] Pablo, ¿qué vas a hacer este sábado por la tarde?\n' +
      '[Pablo] Pues primero voy a comer en casa de mis abuelos y después quiero ir al parque del Retiro a caminar.\n' +
      '[Carmen] ¡Qué bien! Yo tengo clase de guitarra hasta las cuatro, pero luego estoy libre.\n' +
      '[Pablo] ¿Quieres venir conmigo al parque a las cinco? Podemos tomar un helado cerca del lago.\n' +
      '[Carmen] Sí, perfecto. Llevo mi cámara para hacer unas fotos.',
    transcriptFa:
      'کارمن: پابلو، این شنبه بعدازظهر قراره چیکار کنی؟ پابلو: خب اول میرم خونه مادربزرگ و پدربزرگم ناهار بخورم و بعد می‌خوام برم پارک رتیرو قدم بزنم. کارمن: چه عالی! من تا ساعت چهار کلاس گیتار دارم، ولی بعدش آزادم. پابلو: می‌خوای ساعت پنج با من بیای پارک؟ می‌تونیم کنار دریاچه بستنی بخوریم. کارمن: آره، عالیه. دوربینم رو میارم تا چند تا عکس بگیرم.',
    estimatedDurationSec: 23,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-a1-week-q1',
        questionFa: 'پابلو ابتدا در روز شنبه چه کار می‌کند؟',
        questionEs: '¿Qué hace Pablo primero el sábado?',
        options: ['Come con sus abuelos', 'Toca la guitarra', 'Hace fotos en el lago'],
        correctIndex: 0,
        explanationFa: 'پابلو می‌گوید اول به خانه پدربزرگ و مادربزرگش می‌رود و ناهار می‌خورد.',
        evidenceQuoteEs: 'primero voy a comer en casa de mis abuelos',
      },
      {
        id: 'dele-a1-week-q2',
        questionFa: 'کارمن تا ساعت چهار مشغول چه کاری است؟',
        questionEs: '¿Qué actividad tiene Carmen hasta las cuatro?',
        options: ['Clase de guitarra', 'Un partido de tenis', 'Curso de fotografía'],
        correctIndex: 0,
        explanationFa: 'کارمن توضیح می‌دهد تا ساعت ۴ کلاس گیتار دارد.',
        evidenceQuoteEs: 'tengo clase de guitarra hasta las cuatro',
      },
      {
        id: 'dele-a1-week-q3',
        questionFa: 'دو دوست چه ساعتی در پارک قرار می‌گذارند؟',
        questionEs: '¿A qué hora quedan en el parque?',
        options: ['A las cinco de la tarde', 'A las cuatro en punto', 'A las dos y media'],
        correctIndex: 0,
        explanationFa: 'پابلو پیشنهاد می‌دهد ساعت پنج در پارک همدیگر را ببینند.',
        evidenceQuoteEs: '¿Quieres venir conmigo al parque a las cinco?',
      },
      {
        id: 'dele-a1-week-q4',
        questionFa: 'کارمن چه وسیله‌ای با خود می‌آورد؟',
        questionEs: '¿Qué objeto lleva Carmen al encuentro?',
        options: ['Su cámara', 'Su bicicleta', 'Un libro'],
        correctIndex: 0,
        explanationFa: 'در جمله آخر می‌گوید «Llevo mi cámara para hacer unas fotos».',
        evidenceQuoteEs: 'Llevo mi cámara para hacer unas fotos.',
      },
    ],
  },

  // ===================== DELE A2 =====================
  {
    id: 'dele-a2-hotel-change',
    examFormat: 'DELE',
    level: 'A2',
    taskNumber: 1,
    audioFormat: 'dialogue',
    variety: 'es-ES',
    topicKey: 'hotel-room-sevilla',
    titleFa: 'تغییر اتاق در هتل سویل',
    titleEs: 'Cambio de habitación en el hotel',
    taskLabelFa: 'DELE A2 · تکلیف ۱ (پذیرش هتل)',
    contextFa: 'مهمانی به پذیرش هتل مراجعه کرده و درباره اتاق خود توضیح می‌دهد.',
    scriptEs:
      '[Recepcionista] Buenas tardes, señor. ¿En qué puedo ayudarle?\n' +
      '[Huésped] Hola, mire: llegué ayer por la noche y mi habitación da a la avenida principal. Hay mucho ruido de autobuses desde muy temprano.\n' +
      '[Recepcionista] Lo siento mucho. Déjeme comprobar si tenemos otra libre hacia el patio interior.\n' +
      '[Huésped] Se lo agradecería mucho, porque trabajo con el ordenador por las mañanas.\n' +
      '[Recepcionista] Aquí tengo una habitación doble en la tercera planta con balcón al jardín. No tiene coste adicional y el desayuno sigue incluido.\n' +
      '[Huésped] Estupendo, bajo las maletas en diez minutos.',
    transcriptFa:
      'پذیرش: عصر بخیر آقا، چطور می‌تونم کمکتون کنم؟ مهمان: سلام، ببینید دیشب رسیدم و اتاقم رو به خیابان اصلیه. از خیلی صبح صدای اتوبوس‌ها زیاده. پذیرش: خیلی متأسفم. اجازه بدید چک کنم ببینم اتاق خالی رو به حیاط داخلی داریم یا نه. مهمان: ممنون می‌شم، چون صبح‌ها با لپ‌تاپ کار می‌کنم. پذیرش: اینجا یک اتاق دونفره در طبقه سوم با بالکن رو به باغ داریم. هزینه اضافی نداره و صبحانه هم همچنان شاملش می‌شه. مهمان: فوق‌العاده است، تا ده دقیقه دیگه چمدان‌ها رو میارم پایین.',
    estimatedDurationSec: 29,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-a2-hotel-q1',
        questionFa: 'مشکل اتاق فعلی مهمان چیست؟',
        questionEs: '¿Cuál es el problema de su habitación actual?',
        options: [
          'Se oye mucho tráfico desde temprano',
          'No funciona la conexión de internet',
          'El aire acondicionado hace frío',
        ],
        correctIndex: 0,
        explanationFa: 'اتاق رو به خیابان اصلی است و سر و صدای زیاد اتوبوس‌ها از صبح زود می‌آید.',
        evidenceQuoteEs: 'Hay mucho ruido de autobuses desde muy temprano.',
      },
      {
        id: 'dele-a2-hotel-q2',
        questionFa: 'اتاق جدید چه ویژگی‌ای دارد؟',
        questionEs: '¿Cómo es la habitación nueva que ofrece el recepcionista?',
        options: [
          'Está en la tercera planta y da al jardín',
          'Está en la planta baja junto a la puerta',
          'Es más pequeña y sin balcón',
        ],
        correctIndex: 0,
        explanationFa: 'پذیرش اتاقی در طبقه سوم با بالکن رو به باغ پیشنهاد می‌دهد.',
        evidenceQuoteEs: 'en la tercera planta con balcón al jardín',
      },
      {
        id: 'dele-a2-hotel-q3',
        questionFa: 'آیا این جابه‌جایی هزینه اضافی دارد؟',
        questionEs: '¿Tiene que pagar dinero extra por el cambio?',
        options: [
          'No, cuesta exactamente lo mismo',
          'Sí, veinte euros por noche',
          'Solo si quiere desayunar allí',
        ],
        correctIndex: 0,
        explanationFa: 'پذیرش می‌گوید «No tiene coste adicional y el desayuno sigue incluido».',
        evidenceQuoteEs: 'No tiene coste adicional',
      },
      {
        id: 'dele-a2-hotel-q4',
        questionFa: 'چرا مهمان به سکوت صبحگاهی نیاز دارد؟',
        questionEs: '¿Por qué necesita tranquilidad por la mañana?',
        options: [
          'Porque trabaja con su ordenador',
          'Porque duerme hasta el mediodía',
          'Porque estudia música clásica',
        ],
        correctIndex: 0,
        explanationFa: 'مهمان می‌گوید صبح‌ها با رایانه کار می‌کند.',
        evidenceQuoteEs: 'trabajo con el ordenador por las mañanas',
      },
    ],
  },
  {
    id: 'dele-a2-clinic-appointment',
    examFormat: 'DELE',
    level: 'A2',
    taskNumber: 2,
    audioFormat: 'monologue',
    variety: 'es-ES',
    topicKey: 'clinic-voicemail-garcia',
    titleFa: 'پیام صوتی مرکز درمانی',
    titleEs: 'Mensaje del centro de salud',
    taskLabelFa: 'DELE A2 · تکلیف ۲ (پیام تلفنی)',
    contextFa: 'به پیام صوتی کلینیک برای خانم سارا گومز گوش دهید.',
    scriptEs:
      'Hola, Sara Gómez, le llamamos de la clínica San Martín para confirmar su revisión dental. ' +
      'Su cita con la doctora Navarro estaba prevista para el martes dieciséis a las once, pero la doctora ha tenido que asistir a un congreso médico en Bilbao. ' +
      'Por eso hemos reservado para usted un nuevo horario el jueves dieciocho a las cinco y media de la tarde. ' +
      'Si no puede venir ese día, llámenos antes de mañana a mediodía al 914 55 20 10. Recuerde traer su tarjeta sanitaria.',
    transcriptFa:
      'سلام سارا گومز، از کلینیک سن مارتین برای تأیید معاینه دندان‌پزشکی شما تماس می‌گیریم. وقت شما با دکتر ناوارو برای سه‌شنبه شانزدهم ساعت ۱۱ بود، اما دکتر مجبور شدند در یک کنگره پزشکی در بیلبائو شرکت کنند. به همین دلیل زمان جدیدی برایتان در پنج‌شنبه هجدهم ساعت ۵:۳۰ عصر رزرو کردیم. اگر آن روز نمی‌توانید بیایید، تا قبل از ظهر فردا به شماره ۹۱۴ ۵۵ ۲۰ ۱۰ تماس بگیرید. یادتان باشد کارت بیمه درمانی را همراه بیاورید.',
    estimatedDurationSec: 28,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-a2-clinic-q1',
        questionFa: 'علت تماس مرکز درمانی با سارا چیست؟',
        questionEs: '¿Para qué llaman desde la clínica a Sara?',
        options: [
          'Para cambiar la fecha de su cita',
          'Para pedir los resultados de un análisis',
          'Para cancelar el seguro médico',
        ],
        correctIndex: 0,
        explanationFa: 'وقت سه‌شنبه به دلیل سفر دکتر تغییر کرده و زمان جدید پنج‌شنبه پیشنهاد می‌شود.',
        evidenceQuoteEs: 'hemos reservado para usted un nuevo horario el jueves dieciocho',
      },
      {
        id: 'dele-a2-clinic-q2',
        questionFa: 'دکتر ناوارو به چه دلیلی در روز سه‌شنبه حضور ندارد؟',
        questionEs: '¿Por qué no estará disponible la doctora el martes?',
        options: [
          'Asiste a un congreso en otra ciudad',
          'Está de vacaciones en la playa',
          'Tiene una operación urgente por la tarde',
        ],
        correctIndex: 0,
        explanationFa: 'دکتر باید در یک کنگره پزشکی در بیلبائو شرکت کند.',
        evidenceQuoteEs: 'asistir a un congreso médico en Bilbao',
      },
      {
        id: 'dele-a2-clinic-q3',
        questionFa: 'وقت جدید چه روزی و چه ساعتی است؟',
        questionEs: '¿Cuándo es la nueva cita propuesta?',
        options: [
          'El jueves por la tarde, a las 17:30',
          'El martes por la mañana, a las 11:00',
          'El viernes al mediodía, a las 12:30',
        ],
        correctIndex: 0,
        explanationFa: 'پنج‌شنبه هجدهم ساعت پنج و نیم بعدازظهر («a las cinco y media de la tarde»).',
        evidenceQuoteEs: 'el jueves dieciocho a las cinco y media de la tarde',
      },
      {
        id: 'dele-a2-clinic-q4',
        questionFa: 'سارا چه مدرکی را باید با خود ببرد؟',
        questionEs: '¿Qué debe llevar consigo el día de la consulta?',
        options: [
          'La tarjeta sanitaria',
          'El pasaporte original',
          'Una radiografía antigua',
        ],
        correctIndex: 0,
        explanationFa: 'در پایان پیام یادآوری می‌شود کارت درمانی خود را بیاورد.',
        evidenceQuoteEs: 'Recuerde traer su tarjeta sanitaria.',
      },
    ],
  },
  {
    id: 'dele-a2-sports-center',
    examFormat: 'DELE',
    level: 'A2',
    taskNumber: 3,
    audioFormat: 'interview',
    variety: 'es-ES',
    topicKey: 'swimming-club-signup',
    titleFa: 'ثبت‌نام در باشگاه ورزشی محله',
    titleEs: 'Inscripción en el polideportivo',
    taskLabelFa: 'DELE A2 · تکلیف ۳ (پرسش‌وپاسخ خدماتی)',
    contextFa: 'دانیل درباره شرایط و شهریه استخر و کلاس‌های ورزشی سؤال می‌پرسد.',
    scriptEs:
      '[Daniel] Buenos días, quiero apuntarme a las clases de natación para adultos.\n' +
      '[Empleada] Claro. Tenemos dos grupos de nivel intermedio: lunes y miércoles a las siete de la tarde, o martes y jueves a las ocho de la mañana.\n' +
      '[Daniel] Por la mañana trabajo, así que prefiero el grupo de las siete.\n' +
      '[Empleada] Perfecto. La matrícula cuesta quince euros una sola vez, y el abono mensual es de cuarenta euros, que incluye también acceso libre al gimnasio los fines de semana.\n' +
      '[Daniel] ¿Y necesito traer gorro y gafas desde el primer día?\n' +
      '[Empleada] Sí, el gorro es obligatorio en todas las piscinas.',
    transcriptFa:
      'دانیل: روز بخیر، می‌خواهم در کلاس‌های شنای بزرگسالان ثبت‌نام کنم. کارمند: حتماً. دو گروه سطح متوسط داریم: دوشنبه و چهارشنبه ساعت ۷ عصر، یا سه‌شنبه و پنج‌شنبه ساعت ۸ صبح. دانیل: صبح‌ها سر کار هستم، پس گروه ساعت ۷ عصر را ترجیح می‌دهم. کارمند: عالیه. هزینه ثبت‌نام اولیه فقط یک‌بار ۱۵ یورو است و شهریه ماهانه ۴۰ یورو، که شامل استفاده آزاد از باشگاه بدنسازی در آخر هفته‌ها هم می‌شود. دانیل: آیا باید از روز اول کلاه و عینک شنا بیاورم؟ کارمند: بله، استفاده از کلاه شنا در همه استخرها اجباری است.',
    estimatedDurationSec: 29,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-a2-gym-q1',
        questionFa: 'چرا دانیل کلاس عصر را انتخاب می‌کند؟',
        questionEs: '¿Por qué elige Daniel el grupo de la tarde?',
        options: [
          'Porque trabaja durante las mañanas',
          'Porque es más barato que la mañana',
          'Porque va con un amigo los lunes',
        ],
        correctIndex: 0,
        explanationFa: 'دانیل می‌گوید صبح‌ها سر کار است («Por la mañana trabajo»).',
        evidenceQuoteEs: 'Por la mañana trabajo, así que prefiero el grupo de las siete.',
      },
      {
        id: 'dele-a2-gym-q2',
        questionFa: 'شهریه ماهانه باشگاه چقدر است و چه چیزی را شامل می‌شود؟',
        questionEs: '¿Qué incluye el pago mensual de cuarenta euros?',
        options: [
          'Natación y entrada al gimnasio los fines de semana',
          'Clases de natación y alquiler de toallas diarias',
          'Solo dos horas de piscina al mes',
        ],
        correctIndex: 0,
        explanationFa: 'علاوه بر کلاس شنا، دسترسی آزاد به سالن بدنسازی در آخر هفته‌ها نیز شامل می‌شود.',
        evidenceQuoteEs: 'incluye también acceso libre al gimnasio los fines de semana',
      },
      {
        id: 'dele-a2-gym-q3',
        questionFa: 'کدام وسیله برای ورود به استخر اجباری است؟',
        questionEs: '¿Qué prenda es obligatoria en las piscinas?',
        options: ['El gorro de baño', 'Unas sandalias negras', 'La camiseta del club'],
        correctIndex: 0,
        explanationFa: 'کارمند تأکید می‌کند کلاه شنا در همه استخرها اجباری است.',
        evidenceQuoteEs: 'el gorro es obligatorio en todas las piscinas',
      },
      {
        id: 'dele-a2-gym-q4',
        questionFa: 'کلاس دانیل در کدام روزهای هفته برگزار می‌شود؟',
        questionEs: '¿Qué días tiene clase el grupo elegido por Daniel?',
        options: ['Lunes y miércoles', 'Martes y jueves', 'Sábados y domingos'],
        correctIndex: 0,
        explanationFa: 'گروه ساعت ۷ عصر مربوط به روزهای دوشنبه و چهارشنبه است.',
        evidenceQuoteEs: 'lunes y miércoles a las siete de la tarde',
      },
    ],
  },

  // ===================== DELE B1 =====================
  {
    id: 'dele-b1-radio-cycling',
    examFormat: 'DELE',
    level: 'B1',
    taskNumber: 2,
    audioFormat: 'interview',
    variety: 'es-ES',
    topicKey: 'urban-cycling-podcast-spain',
    titleFa: 'مصاحبه رادیویی درباره دوچرخه‌سواری شهری',
    titleEs: 'Entrevista sobre movilidad en bicicleta',
    taskLabelFa: 'DELE B1 · تکلیف ۲ (مصاحبه رادیویی)',
    contextFa: 'به گفت‌وگوی مجری رادیو با مدیر یک برنامه اشتراک دوچرخه گوش دهید.',
    scriptEs:
      '[Locutor] Bienvenidos al programa Ciudad Viva. Hoy hablamos con Lucía Serrano, responsable del servicio municipal de bicicletas eléctricas. Lucía, ¿ha cambiado el perfil de los usuarios este último año?\n' +
      '[Lucía] Muchísimo. Antes la mayoría utilizaba la bicicleta solo los fines de semana por ocio, pero desde que ampliamos los carriles bici en el centro, casi el setenta por ciento de los viajes ocurre entre semana para ir a trabajar o estudiar.\n' +
      '[Locutor] Aun así, muchos vecinos se quejan de que cuesta encontrar bicicletas libres en las estaciones cercanas a las universidades a primera hora.\n' +
      '[Lucía] Es cierto y ya estamos actuando. A partir del mes próximo incorporaremos furgonetas eléctricas que redistribuyen las bicis antes de las ocho, y además ofreceremos descuentos en el abono anual a quienes aparquen en estaciones con poca demanda.',
    transcriptFa:
      'مجری: به برنامه شهر زنده خوش آمدید. امروز با لوسیا سرانو، مسئول سرویس شهری دوچرخه‌های برقی گفتگو می‌کنیم. لوسیا، آیا الگوی کاربران در این یک سال اخیر تغییر کرده؟ لوسیا: بسیار زیاد. قبلاً بیشتر افراد فقط آخر هفته‌ها برای تفریح از دوچرخه استفاده می‌کردند، اما از وقتی مسیرهای دوچرخه‌سواری مرکز شهر را گسترش دادیم، تقریباً ۷۰ درصد سفرها در طول هفته برای رفتن به کار یا دانشگاه انجام می‌شود. مجری: با این حال، بسیاری از شهروندان گلایه دارند که اول صبح پیدا کردن دوچرخه خالی در ایستگاه‌های نزدیک دانشگاه سخت است. لوسیا: درست است و همین الان در حال اقدام هستیم. از ماه آینده ون‌های برقی اضافه می‌کنیم که قبل از ساعت هشت دوچرخه‌ها را جابه‌جا کنند و همچنین برای کسانی که در ایستگاه‌های کم‌تقاضا پارک کنند، تخفیف اشتراک سالانه می‌دهیم.',
    estimatedDurationSec: 36,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-b1-bike-q1',
        questionFa: 'به گفته لوسیا، الگوی استفاده از دوچرخه‌های شهری چگونه تغییر کرده است؟',
        questionEs: 'Según Lucía, ¿cómo ha cambiado el uso principal de las bicicletas?',
        options: [
          'Ahora se usan sobre todo en días laborables para ir al trabajo o estudiar',
          'Ahora solo se alquilan para excursiones turísticas de domingo',
          'La gente las utiliza menos desde la creación de carriles nuevos',
        ],
        correctIndex: 0,
        explanationFa: 'حدود ۷۰ درصد سفرها اکنون در روزهای هفته برای رفت‌وآمد کاری و تحصیلی انجام می‌شود.',
        evidenceQuoteEs: 'casi el setenta por ciento de los viajes ocurre entre semana para ir a trabajar o estudiar',
      },
      {
        id: 'dele-b1-bike-q2',
        questionFa: 'شهروندان از چه مشکلی در ساعات ابتدایی صبح شکایت دارند؟',
        questionEs: '¿De qué se quejan algunos vecinos a primera hora de la mañana?',
        options: [
          'Faltan bicicletas disponibles junto a las universidades',
          'Las tarifas anuales han subido demasiado este mes',
          'Las baterías tardan muchas horas en cargarse',
        ],
        correctIndex: 0,
        explanationFa: 'مجری اشاره می‌کند که اول صبح در ایستگاه‌های نزدیک دانشگاه‌ها دوچرخه خالی کم پیدا می‌شود.',
        evidenceQuoteEs: 'cuesta encontrar bicicletas libres en las estaciones cercanas a las universidades',
      },
      {
        id: 'dele-b1-bike-q3',
        questionFa: 'لوسیا برای تشویق کاربران به متعادل‌کردن ایستگاه‌ها چه راهکاری اعلام می‌کند؟',
        questionEs: '¿Qué incentivo ofrecerán el mes que viene para equilibrar las estaciones?',
        options: [
          'Descuentos en el abono anual por devolver la bici en puntos con menos demanda',
          'Viajes gratuitos durante todo el fin de semana para estudiantes',
          'Premios en efectivo por reparar bicicletas dañadas',
        ],
        correctIndex: 0,
        explanationFa: 'کسانی که دوچرخه را در ایستگاه‌های کم‌تقاضا پارک کنند، تخفیف اشتراک سالانه می‌گیرند.',
        evidenceQuoteEs: 'descuentos en el abono anual a quienes aparquen en estaciones con poca demanda',
      },
      {
        id: 'dele-b1-bike-q4',
        questionFa: 'ون‌های برقی چه وظیفه‌ای خواهند داشت؟',
        questionEs: '¿Qué función cumplirán las furgonetas eléctricas?',
        options: [
          'Redistribuir las bicicletas antes de las ocho de la mañana',
          'Transportar a los viajeros cuando llueve fuerte',
          'Recoger bicicletas antiguas para venderlas',
        ],
        correctIndex: 0,
        explanationFa: 'ون‌ها قبل از ساعت هشت صبح دوچرخه‌ها را بین ایستگاه‌ها بازتوزیع می‌کنند.',
        evidenceQuoteEs: 'redistribuyen las bicis antes de las ocho',
      },
    ],
  },
  {
    id: 'dele-b1-bookshop-event',
    examFormat: 'DELE',
    level: 'B1',
    taskNumber: 1,
    audioFormat: 'dialogue',
    variety: 'es-ES',
    topicKey: 'book-club-granada',
    titleFa: 'هماهنگی باشگاه کتابخوانی در گرانادا',
    titleEs: 'Organización del club de lectura',
    taskLabelFa: 'DELE B1 · تکلیف ۱ (گفت‌وگوی برنامه‌ریزی)',
    contextFa: 'نوریا و خاویر درباره مکان و کتاب ماه آینده باشگاه کتابخوانی صحبت می‌کنند.',
    scriptEs:
      '[Javier] Nuria, tenemos que confirmar la reunión del club de lectura para el último jueves de mayo. ¿Seguimos en la cafetería de siempre?\n' +
      '[Nuria] Mejor no, Javier. La semana pasada había un cumpleaños al lado y casi no pudimos comentar los capítulos. La librería Albayzín nos presta su sala interior gratis si compramos allí los libros del mes.\n' +
      '[Javier] Me parece una idea fantástica, además tienen muy buena iluminación. ¿Y qué novela elegimos finalmente?\n' +
      '[Nuria] Aunque mucha gente votó por la novela policiaca, como es demasiado larga para leerla en tres semanas, acordamos dejarla para julio y empezar en mayo con los relatos cortos de viajes.',
    transcriptFa:
      'خاویر: نوریا، باید جلسه باشگاه کتابخوانی را برای آخرین پنج‌شنبه ماه مه قطعی کنیم. همان کافه همیشگی می‌مانیم؟ نوریا: بهتره نه، خاویر. هفته پیش کنارمان جشن تولد بود و تقریباً نتوانستیم فصل‌ها را نقد کنیم. کتاب‌فروشی آلبایثین سالن داخلی‌اش را رایگان در اختیارمان می‌گذارد به شرطی که کتاب‌های ماه را از همان‌جا بخریم. خاویر: به نظرم ایده فوق‌العاده‌ای است، نورپردازی خیلی خوبی هم دارد. بالاخره کدام رمان را انتخاب می‌کنیم؟ نوریا: با اینکه خیلی‌ها به رمان پلیسی رأی دادند، چون برای خواندن در سه هفته زیادی طولانی است، توافق کردیم آن را بگذاریم برای ژوئیه و ماه مه را با داستان‌های کوتاه سفرنامه شروع کنیم.',
    estimatedDurationSec: 32,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-b1-book-q1',
        questionFa: 'چرا نوریا نمی‌خواهد جلسه بعدی در کافه همیشگی برگزار شود؟',
        questionEs: '¿Por qué prefiere Nuria cambiar de lugar para la próxima reunión?',
        options: [
          'Porque había mucho ruido que impedía conversar',
          'Porque la cafetería cerró por reformas',
          'Porque los camareros exigían un consumo mínimo alto',
        ],
        correctIndex: 0,
        explanationFa: 'هفته قبل جشن تولدی کنارشان بود و صدای زیاد مانع بحث درباره کتاب شد.',
        evidenceQuoteEs: 'había un cumpleaños al lado y casi no pudimos comentar los capítulos',
      },
      {
        id: 'dele-b1-book-q2',
        questionFa: 'شرط کتاب‌فروشی برای دادن سالن رایگان چیست؟',
        questionEs: '¿Qué condición pone la librería Albayzín para ceder su sala?',
        options: [
          'Comprar los libros mensuales en esa librería',
          'Organizar una firma de libros abierta al público',
          'Pagar las bebidas de todos los participantes',
        ],
        correctIndex: 0,
        explanationFa: 'کتاب‌فروشی سالن را رایگان می‌دهد اگر اعضای باشگاه کتاب‌های آن ماه را از آنجا بخرند.',
        evidenceQuoteEs: 'nos presta su sala interior gratis si compramos allí los libros del mes',
      },
      {
        id: 'dele-b1-book-q3',
        questionFa: 'در ماه مه کدام کتاب خوانده خواهد شد؟',
        questionEs: '¿Qué libro leerán finalmente en mayo?',
        options: [
          'Una colección de relatos de viajes',
          'Una novela policiaca extensa',
          'Una biografía histórica de Granada',
        ],
        correctIndex: 0,
        explanationFa: 'رمان پلیسی به ژوئیه موکول شد و در ماه مه داستان‌های کوتاه سفرنامه را می‌خوانند.',
        evidenceQuoteEs: 'empezar en mayo con los relatos cortos de viajes',
      },
      {
        id: 'dele-b1-book-q4',
        questionFa: 'چرا رمان پلیسی به تعویق افتاد؟',
        questionEs: '¿Por qué aplazaron la novela policiaca hasta julio?',
        options: [
          'Porque es demasiado larga para leer en tres semanas',
          'Porque no quedaban ejemplares en la tienda',
          'Porque solo gustó a dos miembros',
        ],
        correctIndex: 0,
        explanationFa: 'نوریا می‌گوید این رمان برای سه هفته بیش از حد طولانی است.',
        evidenceQuoteEs: 'es demasiado larga para leerla en tres semanas',
      },
    ],
  },
  {
    id: 'dele-b1-museum-audio',
    examFormat: 'DELE',
    level: 'B1',
    taskNumber: 4,
    audioFormat: 'monologue',
    variety: 'es-ES',
    topicKey: 'prado-night-exhibition',
    titleFa: 'گزارش نمایشگاه شبانه در موزه',
    titleEs: 'Visita nocturna al museo de arte',
    taskLabelFa: 'DELE B1 · تکلیف ۴ (گزارش فرهنگی)',
    contextFa: 'به معرفی برنامه بازدید شبانه موزه و مقررات آن گوش دهید.',
    scriptEs:
      'Durante este verano, el Museo de Arte Contemporáneo abrirá sus salas principales todos los viernes hasta las once de la noche para ofrecer recorridos con música acústica en directo. ' +
      'La entrada nocturna cuesta seis euros para el público general y es gratuita para menores de veinticinco años y personas desempleadas, siempre que reserven por internet con al menos cuarenta y ocho horas de antelación. ' +
      'Aunque se permite hacer fotografías sin flash en las galerías permanentes, queda prohibido grabar vídeos en la exposición temporal de escultura luminosa.',
    transcriptFa:
      'در طول این تابستان، موزه هنر معاصر سالن‌های اصلی خود را هر جمعه تا ساعت ۱۱ شب باز می‌گذارد تا بازدیدهایی همراه با اجرای زنده موسیقی آکوستیک ارائه دهد. بلیت شبانه برای عموم ۶ یورو و برای افراد زیر ۲۵ سال و افراد جویای کار رایگان است، به شرط آنکه حداقل ۴۸ ساعت قبل به‌صورت اینترنتی رزرو کنند. اگرچه عکاسی بدون فلاش در گالری‌های دائمی مجاز است، فیلم‌برداری در نمایشگاه موقت مجسمه‌های نوری ممنوع است.',
    estimatedDurationSec: 31,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-b1-museum-q1',
        questionFa: 'ویژگی خاص بازدیدهای جمعه‌شب موزه چیست؟',
        questionEs: '¿Qué ofrece de especial el museo los viernes por la noche?',
        options: [
          'Recorridos con música acústica en directo',
          'Talleres gratuitos de pintura al óleo',
          'Proyecciones de cine al aire libre',
        ],
        correctIndex: 0,
        explanationFa: 'در جمعه‌شب‌ها بازدیدها همراه با موسیقی زنده آکوستیک برگزار می‌شوند.',
        evidenceQuoteEs: 'recorridos con música acústica en directo',
      },
      {
        id: 'dele-b1-museum-q2',
        questionFa: 'برای دریافت بلیت رایگان چه شرطی وجود دارد؟',
        questionEs: '¿Qué requisito deben cumplir quienes tienen entrada gratuita?',
        options: [
          'Reservar en línea con dos días de antelación',
          'Presentarse en taquilla antes de las seis',
          'Asistir en grupos de al menos cinco personas',
        ],
        correctIndex: 0,
        explanationFa: 'افراد واجد شرایط باید حداقل ۴۸ ساعت قبل (دو روز زودتر) آنلاین رزرو کنند.',
        evidenceQuoteEs: 'reserven por internet con al menos cuarenta y ocho horas de antelación',
      },
      {
        id: 'dele-b1-museum-q3',
        questionFa: 'مقررات تصویربرداری در نمایشگاه موقت چگونه است؟',
        questionEs: '¿Qué norma rige en la exposición temporal de escultura luminosa?',
        options: [
          'Está prohibido grabar vídeos',
          'Solo se puede fotografiar con flash',
          'No se permite entrar con teléfono móvil',
        ],
        correctIndex: 0,
        explanationFa: 'ضبط ویدیو در نمایشگاه موقت مجسمه‌های نوری ممنوع است.',
        evidenceQuoteEs: 'queda prohibido grabar vídeos en la exposición temporal',
      },
      {
        id: 'dele-b1-museum-q4',
        questionFa: 'موزه در جمعه‌های تابستان تا چه ساعتی باز می‌ماند؟',
        questionEs: '¿Hasta qué hora abre el museo los viernes de verano?',
        options: ['Hasta las 23:00', 'Hasta las 21:00', 'Hasta medianoche'],
        correctIndex: 0,
        explanationFa: 'عبارت «hasta las once de la noche» به معنی ساعت ۱۱ شب (۲۳:۰۰) است.',
        evidenceQuoteEs: 'hasta las once de la noche',
      },
    ],
  },

  // ===================== DELE B2 =====================
  {
    id: 'dele-b2-remote-work',
    examFormat: 'DELE',
    level: 'B2',
    taskNumber: 2,
    audioFormat: 'dialogue',
    variety: 'es-ES',
    topicKey: 'hybrid-work-debate-madrid',
    titleFa: 'مناظره درباره مدل کار ترکیبی',
    titleEs: 'Debate sobre el trabajo híbrido',
    taskLabelFa: 'DELE B2 · تکلیف ۲ (بحث تخصصی)',
    contextFa: 'به گفت‌وگوی دو مدیر درباره مزایا و چالش‌های دورکاری و کار ترکیبی گوش دهید.',
    scriptEs:
      '[Marcos] Elena, después de dos años aplicando la semana híbrida de tres días en oficina y dos en casa, ¿crees que la productividad ha mejorado realmente?\n' +
      '[Elena] Los informes trimestrales confirman que cumplimos los objetivos con mayor rapidez, sobre todo en tareas que exigen concentración individual. Sin embargo, me preocupa que los empleados recién incorporados tarden mucho más en aprender la dinámica informal del equipo.\n' +
      '[Marcos] Coincido contigo. Cuando alguien empieza desde cero, resolver una duda en treinta segundos junto a la mesa de un compañero vale más que cinco correos largos. Quizá deberíamos fijar dos días comunes obligatorios para todos los departamentos en lugar de dejar que cada uno elija libremente.',
    transcriptFa:
      'مارکوس: النا، پس از دو سال اجرای هفته ترکیبی سه روز در دفتر و دو روز در خانه، آیا فکر می‌کنی بهره‌وری واقعاً بهتر شده؟ النا: گزارش‌های فصلی تأیید می‌کنند که اهداف را سریع‌تر محقق می‌کنیم، به‌ویژه در کارهایی که نیاز به تمرکز فردی دارند. با این حال، نگرانم کارکنان تازه‌وارد خیلی دیرتر پویایی غیررسمی تیم را یاد بگیرند. مارکوس: با تو موافقم. وقتی کسی از صفر شروع می‌کند، حل کردن یک ابهام در سی ثانیه کنار میز همکار ارزشمندتر از پنج ایمیل طولانی است. شاید بهتر باشد به‌جای انتخاب آزادانه هر فرد، دو روز مشترک اجباری برای همه بخش‌ها تعیین کنیم.',
    estimatedDurationSec: 38,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-b2-work-q1',
        questionFa: 'طبق گفته النا، کار ترکیبی در چه بخشی بهترین نتیجه را داشته است؟',
        questionEs: '¿En qué ámbito ha dado mejores resultados el modelo híbrido según Elena?',
        options: [
          'En tareas que requieren concentración individual',
          'En la integración rápida de personal nuevo',
          'En reuniones informales sin agenda previa',
        ],
        correctIndex: 0,
        explanationFa: 'النا بیان می‌کند گزارش‌های فصلی نشان‌دهنده سرعت بالاتر به‌خصوص در کارهای نیازمند تمرکز فردی است.',
        evidenceQuoteEs: 'sobre todo en tareas que exigen concentración individual',
      },
      {
        id: 'dele-b2-work-q2',
        questionFa: 'نگرانی اصلی النا درباره دورکاری چیست؟',
        questionEs: '¿Cuál es la principal preocupación de Elena?',
        options: [
          'Que los nuevos empleados tarden más en integrarse en la dinámica del equipo',
          'Que aumenten los gastos de electricidad en las viviendas',
          'Que los informes trimestrales se entreguen fuera de plazo',
        ],
        correctIndex: 0,
        explanationFa: 'او نگران است نیروهای تازه‌وارد دیرتر با پویایی غیررسمی تیم آشنا شوند.',
        evidenceQuoteEs: 'tarden mucho más en aprender la dinámica informal del equipo',
      },
      {
        id: 'dele-b2-work-q3',
        questionFa: 'مارکوس چه راه‌حلی برای بهبود هماهنگی پیشنهاد می‌کند؟',
        questionEs: '¿Qué solución propone Marcos al final del diálogo?',
        options: [
          'Establecer dos días presenciales comunes para toda la empresa',
          'Eliminar por completo el teletrabajo desde el próximo mes',
          'Sustituir las reuniones por correos electrónicos más detallados',
        ],
        correctIndex: 0,
        explanationFa: 'او پیشنهاد می‌دهد دو روز مشترک اجباری در دفتر برای همه بخش‌ها تعیین شود.',
        evidenceQuoteEs: 'fijar dos días comunes obligatorios para todos los departamentos',
      },
      {
        id: 'dele-b2-work-q4',
        questionFa: 'چرا مارکوس حضور فیزیکی کنار همکاران را برای تازه‌واردان مفید می‌داند؟',
        questionEs: '¿Por qué valora Marcos la presencia física para quienes empiezan?',
        options: [
          'Permite aclarar dudas al instante sin largos correos',
          'Facilita el control estricto del horario laboral',
          'Reduce el tiempo de descanso durante la jornada',
        ],
        correctIndex: 0,
        explanationFa: 'حل کردن یک سؤال در سی ثانیه کنار میز همکار بسیار مؤثرتر از پنج ایمیل طولانی است.',
        evidenceQuoteEs: 'resolver una duda en treinta segundos junto a la mesa de un compañero',
      },
    ],
  },
  {
    id: 'dele-b2-urban-trees',
    examFormat: 'DELE',
    level: 'B2',
    taskNumber: 4,
    audioFormat: 'monologue',
    variety: 'es-ES',
    topicKey: 'urban-climate-canopy-seville',
    titleFa: 'تحلیل زیست‌محیطی سایه‌بان سبز شهری',
    titleEs: 'Refugios climáticos y arbolado urbano',
    taskLabelFa: 'DELE B2 · تکلیف ۴ (سخنرانی تخصصی)',
    contextFa: 'به سخنرانی یک پژوهشگر شهرسازی درباره مقابله با موج گرما در شهرهای اسپانیا گوش دهید.',
    scriptEs:
      'En los últimos años, varias ciudades del sur de Europa han comprobado que plantar árboles al azar no basta para reducir las islas de calor urbanas. ' +
      'Según un estudio publicado por la Universidad Politécnica, la clave no reside únicamente en la cantidad de ejemplares, sino en combinar especies autóctonas resistentes a la sequía con pavimentos permeables que retengan la humedad nocturna. ' +
      'Además, los urbanistas insisten en evitar errores frecuentes del pasado, como sustituir plazas arboladas por amplias superficies de granito sin sombra, una práctica que eleva la temperatura del suelo hasta diez grados durante las tardes de julio.',
    transcriptFa:
      'در سال‌های اخیر، چند شهر جنوب اروپا دریافته‌اند که کاشت تصادفی درخت برای کاهش جزایر حرارتی شهری کافی نیست. طبق پژوهشی از دانشگاه پلی‌تکنیک، کلید موضوع فقط در تعداد درختان نیست، بلکه در ترکیب گونه‌های بومی مقاوم به خشکسالی با کف‌پوش‌های نفوذپذیر است که رطوبت شبانه را حفظ کنند. علاوه بر این، شهرسازان بر پرهیز از اشتباهات رایج گذشته تأکید دارند؛ از جمله جایگزین کردن میدان‌های پردرخت با سطوح وسیع گرانیتی بدون سایه که دمای سطح زمین را در بعدازظهرهای ژوئیه تا ده درجه افزایش می‌دهد.',
    estimatedDurationSec: 36,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-b2-tree-q1',
        questionFa: 'یافته اصلی پژوهش دانشگاه پلی‌تکنیک چیست؟',
        questionEs: '¿Cuál es la conclusión principal del estudio mencionado?',
        options: [
          'Hay que combinar especies resistentes con suelos permeables',
          'Basta con plantar el mayor número posible de árboles exóticos',
          'El granito claro enfría más que la vegetación tradicional',
        ],
        correctIndex: 0,
        explanationFa: 'در متن تأکید می‌شود که ترکیب گونه‌های بومی مقاوم به خشکی و کف‌پوش نفوذپذیر راهکار اصلی است.',
        evidenceQuoteEs: 'combinar especies autóctonas resistentes a la sequía con pavimentos permeables',
      },
      {
        id: 'dele-b2-tree-q2',
        questionFa: 'سنگ‌فرش‌های وسیع گرانیتی بدون سایه چه تأثیری در تابستان دارند؟',
        questionEs: '¿Qué efecto provocan las plazas de granito sin sombra en julio?',
        options: [
          'Aumentan el calor del suelo hasta diez grados',
          'Conservan el frescor de la lluvia durante más tiempo',
          'Reducen el consumo eléctrico de los edificios cercanos',
        ],
        correctIndex: 0,
        explanationFa: 'این کار باعث افزایش دمای سطح زمین تا ده درجه در عصرهای ژوئیه می‌شود.',
        evidenceQuoteEs: 'eleva la temperatura del suelo hasta diez grados',
      },
      {
        id: 'dele-b2-tree-q3',
        questionFa: 'چرا از گونه‌های گیاهی بومی استفاده می‌شود؟',
        questionEs: '¿Por qué recomiendan los expertos especies autóctonas?',
        options: [
          'Porque soportan mejor la falta de agua',
          'Porque crecen el doble de rápido que otras plantas',
          'Porque no pierden las hojas en invierno',
        ],
        correctIndex: 0,
        explanationFa: 'گونه‌های بومی در برابر خشکسالی («resistentes a la sequía») مقاوم‌ترند.',
        evidenceQuoteEs: 'especies autóctonas resistentes a la sequía',
      },
      {
        id: 'dele-b2-tree-q4',
        questionFa: 'سخنران چه انتقادی از طراحی برخی میدان‌ها در گذشته دارد؟',
        questionEs: '¿Qué error del pasado critican los urbanistas?',
        options: [
          'Haber eliminado el arbolado para colocar piedra sin sombra',
          'Haber cerrado las calles principales al tráfico privado',
          'Haber instalado demasiadas fuentes decorativas',
        ],
        correctIndex: 0,
        explanationFa: 'جایگزینی میدان‌های پردرخت با سطوح وسیع گرانیتی بدون سایه به‌عنوان اشتباه رایج نقد می‌شود.',
        evidenceQuoteEs: 'sustituir plazas arboladas por amplias superficies de granito sin sombra',
      },
    ],
  },
  {
    id: 'dele-b2-editorial-craft',
    examFormat: 'DELE',
    level: 'B2',
    taskNumber: 3,
    audioFormat: 'interview',
    variety: 'es-ES',
    topicKey: 'audiobooks-publishing-interview',
    titleFa: 'گفت‌وگو با سردبیر درباره کتاب‌های صوتی',
    titleEs: 'El auge del audiolibro literario',
    taskLabelFa: 'DELE B2 · تکلیف ۳ (مصاحبه تخصصی)',
    contextFa: 'به مصاحبه با مدیر یک انتشارات مستقل درباره تحول بازار کتاب‌های صوتی گوش دهید.',
    scriptEs:
      '[Periodista] Raúl, en los últimos años muchos lectores temían que el audiolibro sustituyera al libro impreso. ¿Qué muestran realmente sus cifras?\n' +
      '[Raúl] Todo lo contrario de una amenaza. Hemos observado que casi la mitad de quienes escuchan novelas narradas en el transporte público acaban comprando después la edición en papel para regalarla o subrayar sus pasajes favoritos. Lo curioso es que la producción requiere hoy un cuidado casi teatral: no basta con leer correctamente, sino que elegimos voces capaces de sostener la tensión narrativa sin sobreactuar.',
    transcriptFa:
      'خبرنگار: رائول، در سال‌های اخیر بسیاری از خوانندگان نگران بودند که کتاب صوتی جایگزین کتاب چاپی شود. آمارهای شما واقعاً چه نشان می‌دهد؟ رائول: دقیقاً برعکس یک تهدید است. مشاهده کرده‌ایم که تقریباً نیمی از کسانی که رمان‌های روایت‌شده را در وسایل نقلیه عمومی گوش می‌دهند، در نهایت نسخه چاپی را برای هدیه دادن یا خط کشیدن زیر بخش‌های محبوبشان می‌خرند. نکته جالب این است که تولید آن امروز نیازمند دقتی تقریباً تئاتری است: صرفاً درست خواندن کافی نیست، بلکه صداهایی را انتخاب می‌کنیم که بتوانند کشش روایی را بدون اغراق حفظ کنند.',
    estimatedDurationSec: 32,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'dele-b2-audio-q1',
        questionFa: 'رائول درباره تأثیر کتاب صوتی بر فروش کتاب چاپی چه می‌گوید؟',
        questionEs: '¿Cómo afecta el audiolibro al libro impreso según Raúl?',
        options: [
          'Impulsa la compra posterior de la edición en papel',
          'Reduce a la mitad las ventas de las librerías tradicionales',
          'Interesa únicamente a quienes nunca leen novelas',
        ],
        correctIndex: 0,
        explanationFa: 'نیمی از شنوندگان کتاب صوتی بعداً نسخه کاغذی را برای هدیه یا یادداشت‌برداری می‌خرند.',
        evidenceQuoteEs: 'acaban comprando después la edición en papel',
      },
      {
        id: 'dele-b2-audio-q2',
        questionFa: 'انتشارات هنگام انتخاب راوی کتاب صوتی به دنبال چه ویژگی‌ای است؟',
        questionEs: '¿Qué cualidad busca la editorial al seleccionar una voz narradora?',
        options: [
          'Que mantenga el ritmo narrativo con naturalidad, sin exagerar',
          'Que imite efectos sonoros con música de fondo continua',
          'Que lea lo más rápido posible para acortar la grabación',
        ],
        correctIndex: 0,
        explanationFa: 'انتشارات صدایی می‌خواهد که کشش داستان را بدون بازی اغراق‌آمیز («sin sobreactuar») حفظ کند.',
        evidenceQuoteEs: 'sostener la tensión narrativa sin sobreactuar',
      },
      {
        id: 'dele-b2-audio-q3',
        questionFa: 'شنوندگان کتاب صوتی معمولاً کجا به رمان‌ها گوش می‌دهند؟',
        questionEs: '¿Dónde suelen escuchar estas novelas muchos usuarios mencionados por Raúl?',
        options: [
          'En el transporte público',
          'En bibliotecas silenciosas',
          'En talleres literarios',
        ],
        correctIndex: 0,
        explanationFa: 'رائول به‌طور مشخص به گوش دادن در حمل‌ونقل عمومی اشاره می‌کند.',
        evidenceQuoteEs: 'escuchan novelas narradas en el transporte público',
      },
      {
        id: 'dele-b2-audio-q4',
        questionFa: 'نگرانی اولیه برخی خوانندگان چه بود؟',
        questionEs: '¿Qué temor existía entre algunos lectores al principio?',
        options: [
          'Que el formato sonoro hiciera desaparecer el libro impreso',
          'Que los precios de las novelas aumentaran el doble',
          'Que faltaran narradores profesionales en español',
        ],
        correctIndex: 0,
        explanationFa: 'خوانندگان می‌ترسیدند کتاب صوتی جایگزین کتاب چاپی شود.',
        evidenceQuoteEs: 'temían que el audiolibro sustituyera al libro impreso',
      },
    ],
  },

  // ===================== SIELE A1 =====================
  {
    id: 'siele-a1-cafe-mexico',
    examFormat: 'SIELE',
    level: 'A1',
    taskNumber: 1,
    audioFormat: 'dialogue',
    variety: 'es-MX',
    topicKey: 'cafe-order-mexico',
    titleFa: 'سفارش ناهار در کافه‌ای در مکزیکوسیتی',
    titleEs: 'En una cafetería de Ciudad de México',
    taskLabelFa: 'SIELE A1 · تکلیف ۱ (گفت‌وگوی روزمره es-MX)',
    contextFa: 'به مکالمه مشتری و گارسون در کافه‌ای در مکزیک گوش دهید.',
    scriptEs:
      '[Mesero] ¡Buenas tardes! Bienvenida al Café del Sol. ¿Ya sabe qué va a ordenar?\n' +
      '[Clienta] Sí, por favor. Quiero una sopa de verduras y dos tacos de pollo.\n' +
      '[Mesero] Con mucho gusto. ¿Desea algo de tomar? Tenemos agua fresca de jamaica y limonada.\n' +
      '[Clienta] Una limonada fría sin azúcar, por favor.\n' +
      '[Mesero] Enseguida se la traigo. Su mesa está junto a la ventana.',
    transcriptFa:
      'گارسون: عصر بخیر! به کافه دل سول خوش آمدید. می‌دانید چه سفارش می‌دهید؟ مشتری: بله لطفاً. یک سوپ سبزیجات و دو تاکو مرغ می‌خواهم. گارسون: با کمال میل. نوشیدنی هم میل دارید؟ شربت تازه ختمی (خامائیکا) و لیموناد داریم. مشتری: یک لیموناد خنک بدون شکر لطفاً. گارسون: الان برایتان می‌آورم. میز شما کنار پنجره است.',
    estimatedDurationSec: 23,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-a1-mx-q1',
        questionFa: 'مشتری چه غذایی سفارش می‌دهد؟',
        questionEs: '¿Qué comida pide la clienta?',
        options: [
          'Una sopa de verduras y tacos de pollo',
          'Ensalada verde y carne asada',
          'Arroz blanco con pescado frito',
        ],
        correctIndex: 0,
        explanationFa: 'در سفارش او یک سوپ سبزیجات و دو تاکوی مرغ ذکر می‌شود.',
        evidenceQuoteEs: 'una sopa de verduras y dos tacos de pollo',
      },
      {
        id: 'siele-a1-mx-q2',
        questionFa: 'نوشیدنی مشتری را چگونه باید آماده کنند؟',
        questionEs: '¿Cómo quiere la clienta su bebida?',
        options: ['Fría y sin azúcar', 'Caliente y con miel', 'Con hielo y menta'],
        correctIndex: 0,
        explanationFa: 'مشتری یک لیموناد سرد بدون شکر سفارش می‌دهد.',
        evidenceQuoteEs: 'Una limonada fría sin azúcar',
      },
      {
        id: 'siele-a1-mx-q3',
        questionFa: 'میز مشتری در کجا قرار دارد؟',
        questionEs: '¿Dónde está ubicada su mesa?',
        options: ['Junto a la ventana', 'En la terraza exterior', 'Cerca de la cocina'],
        correctIndex: 0,
        explanationFa: 'گارسون می‌گوید میز کنار پنجره است.',
        evidenceQuoteEs: 'Su mesa está junto a la ventana.',
      },
      {
        id: 'siele-a1-mx-q4',
        questionFa: 'گارسون چه نوشیدنی دیگری پیشنهاد کرده بود؟',
        questionEs: '¿Qué otra bebida ofrecía el mesero?',
        options: ['Agua fresca de jamaica', 'Zumo de piña natural', 'Té verde con limón'],
        correctIndex: 0,
        explanationFa: 'در منوی پیشنهادی گارسون به «agua fresca de jamaica» و لیموناد اشاره شد.',
        evidenceQuoteEs: 'Tenemos agua fresca de jamaica y limonada.',
      },
    ],
  },
  {
    id: 'siele-a1-library-hours',
    examFormat: 'SIELE',
    level: 'A1',
    taskNumber: 2,
    audioFormat: 'announcement',
    variety: 'es-ES',
    topicKey: 'city-library-schedule',
    titleFa: 'اطلاعیه ساعات کاری کتابخانه مرکزی',
    titleEs: 'Horario de la biblioteca central',
    taskLabelFa: 'SIELE A1 · تکلیف ۲ (اطلاعیه عمومی)',
    contextFa: 'به پیام خودکار درباره ساعات کاری جدید کتابخانه در ماه ژوئن گوش دهید.',
    scriptEs:
      'Bienvenido al servicio de información de la Biblioteca Central. ' +
      'A partir del lunes tres de junio, la sala de estudio abrirá desde las nueve de la mañana hasta las ocho de la tarde de lunes a viernes. ' +
      'Los sábados estaremos abiertos solo por la mañana, de diez a dos. ' +
      'Recuerde que para llevar libros a casa es necesario presentar el carné de socio en la planta baja.',
    transcriptFa:
      'به سرویس اطلاع‌رسانی کتابخانه مرکزی خوش آمدید. از دوشنبه سوم ژوئن، سالن مطالعه از دوشنبه تا جمعه از ساعت ۹ صبح تا ۸ شب باز خواهد بود. شنبه‌ها فقط صبح‌ها از ساعت ۱۰ تا ۲ بعدازظهر باز هستیم. یادتان باشد برای امانت گرفتن کتاب به خانه، ارائه کارت عضویت در طبقه همکف ضروری است.',
    estimatedDurationSec: 25,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-a1-lib-q1',
        questionFa: 'ساعت کاری کتابخانه در روزهای دوشنبه تا جمعه چگونه است؟',
        questionEs: '¿Cuál es el horario de lunes a viernes?',
        options: ['De 9:00 a 20:00', 'De 10:00 a 14:00', 'De 8:00 a 21:00'],
        correctIndex: 0,
        explanationFa: 'از ساعت ۹ صبح تا ۸ شب («desde las nueve de la mañana hasta las ocho de la tarde»).',
        evidenceQuoteEs: 'desde las nueve de la mañana hasta las ocho de la tarde',
      },
      {
        id: 'siele-a1-lib-q2',
        questionFa: 'کتابخانه روزهای شنبه چه زمانی باز است؟',
        questionEs: '¿Cuándo abre la biblioteca los sábados?',
        options: [
          'Solo por la mañana, hasta las dos',
          'Todo el día sin cerrar al mediodía',
          'Permanece cerrada todo el fin de semana',
        ],
        correctIndex: 0,
        explanationFa: 'شنبه‌ها فقط صبح از ۱۰ تا ۲ باز است.',
        evidenceQuoteEs: 'Los sábados estaremos abiertos solo por la mañana, de diez a dos.',
      },
      {
        id: 'siele-a1-lib-q3',
        questionFa: 'برای بردن کتاب به خانه چه چیزی لازم است؟',
        questionEs: '¿Qué se necesita para sacar libros a domicilio?',
        options: [
          'Mostrar el carné de socio en la planta baja',
          'Rellenar una solicitud en el tercer piso',
          'Dejar un depósito de diez euros',
        ],
        correctIndex: 0,
        explanationFa: 'باید کارت عضویت را در طبقه همکف نشان دهید.',
        evidenceQuoteEs: 'presentar el carné de socio en la planta baja',
      },
      {
        id: 'siele-a1-lib-q4',
        questionFa: 'برنامه جدید از چه روزی آغاز می‌شود؟',
        questionEs: '¿Qué día comienza el nuevo horario?',
        options: ['El lunes 3 de junio', 'El sábado 10 de junio', 'El martes 1 de julio'],
        correctIndex: 0,
        explanationFa: 'تاریخ شروع ساعت جدید دوشنبه سوم ژوئن اعلام شده است.',
        evidenceQuoteEs: 'A partir del lunes tres de junio',
      },
    ],
  },
  {
    id: 'siele-a1-lost-backpack',
    examFormat: 'SIELE',
    level: 'A1',
    taskNumber: 1,
    audioFormat: 'dialogue',
    variety: 'es-AR',
    topicKey: 'lost-backpack-buenos-aires',
    titleFa: 'پیدا کردن کوله‌پشتی گمشده در مترو',
    titleEs: 'Objeto perdido en el subte',
    taskLabelFa: 'SIELE A1 · تکلیف ۱ (گفت‌وگوی شهری es-AR)',
    contextFa: 'دانشجویی در ایستگاه مترو بوئنوس‌آیرس درباره کوله‌پشتی خود سؤال می‌پرسد.',
    scriptEs:
      '[Estudiante] Disculpe, señor. Perdí mi mochila en el tren hace veinte minutos.\n' +
      '[Empleado] Quédese tranquilo. ¿De qué color es la mochila y qué tiene adentro?\n' +
      '[Estudiante] Es azul oscuro con una etiqueta amarilla. Adentro tengo dos cuadernos rojos y un estuche negro.\n' +
      '[Empleado] Ah, mire: el guardia acaba de traer una mochila azul con etiqueta amarilla. Firme este papel para llevársela.',
    transcriptFa:
      'دانشجو: ببخشید آقا. بیست دقیقه پیش کوله‌پشتی‌ام را در قطار گم کردم. کارمند: آرام باشید. کوله‌پشتی چه رنگی است و چه چیزهایی داخلش است؟ دانشجو: آبی تیره با یک برچسب زرد است. داخلش دو دفتر قرمز و یک جامدادی مشکی دارم. کارمند: آه، ببینید: نگهبان همین الان یک کوله آبی با برچسب زرد آورد. این برگه را امضا کنید تا تحویل بگیرید.',
    estimatedDurationSec: 23,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-a1-ar-q1',
        questionFa: 'رنگ کوله‌پشتی دانشجو چیست؟',
        questionEs: '¿De qué color es la mochila perdida?',
        options: ['Azul oscuro con etiqueta amarilla', 'Negra con cremallera roja', 'Verde con rayas blancas'],
        correctIndex: 0,
        explanationFa: 'دانشجو می‌گوید کوله‌اش آبی تیره با برچسب زرد است.',
        evidenceQuoteEs: 'Es azul oscuro con una etiqueta amarilla.',
      },
      {
        id: 'siele-a1-ar-q2',
        questionFa: 'چه چیزهایی داخل کوله قرار دارد؟',
        questionEs: '¿Qué objetos hay dentro de la mochila?',
        options: [
          'Dos cuadernos rojos y un estuche negro',
          'Una computadora y un paraguas',
          'Tres libros de español y llaves',
        ],
        correctIndex: 0,
        explanationFa: 'داخل کوله دو دفتر قرمز و یک جامدادی مشکی هست.',
        evidenceQuoteEs: 'dos cuadernos rojos y un estuche negro',
      },
      {
        id: 'siele-a1-ar-q3',
        questionFa: 'دانشجو برای تحویل گرفتن کوله چه کار باید بکند؟',
        questionEs: '¿Qué debe hacer el estudiante para recoger su mochila?',
        options: ['Firmar un documento', 'Pagar una multa', 'Volver al día siguiente'],
        correctIndex: 0,
        explanationFa: 'کارمند از او می‌خواهد کاغذ را امضا کند («Firme este papel»).',
        evidenceQuoteEs: 'Firme este papel para llevársela.',
      },
      {
        id: 'siele-a1-ar-q4',
        questionFa: 'کی کوله گم شده بود؟',
        questionEs: '¿Cuándo perdió el estudiante su mochila?',
        options: ['Hace veinte minutos', 'Ayer por la noche', 'Hace dos horas'],
        correctIndex: 0,
        explanationFa: 'در جمله اول می‌گوید بیست دقیقه پیش («hace veinte minutos»).',
        evidenceQuoteEs: 'hace veinte minutos',
      },
    ],
  },

  // ===================== SIELE A2 =====================
  {
    id: 'siele-a2-flat-rental',
    examFormat: 'SIELE',
    level: 'A2',
    taskNumber: 2,
    audioFormat: 'dialogue',
    variety: 'es-MX',
    topicKey: 'apartment-visit-guadalajara',
    titleFa: 'بازدید از آپارتمان اجاره‌ای',
    titleEs: 'Visita a un departamento amueblado',
    taskLabelFa: 'SIELE A2 · تکلیف ۲ (اجاره خانه es-MX)',
    contextFa: 'دختری برای اجاره آپارتمان با صاحبخانه صحبت می‌کند.',
    scriptEs:
      '[Propietaria] Como ves, la sala tiene mucha luz natural y la cocina ya cuenta con refrigerador y microondas nuevos.\n' +
      '[Inquilina] Se ve muy limpio. ¿El precio mensual de la renta incluye el servicio de agua e internet?\n' +
      '[Propietaria] El agua sí viene incluida en el pago mensual, pero la luz y el internet corren por cuenta del inquilino. Además, la estación del autobús queda a solo dos cuadras.\n' +
      '[Inquilina] Qué práctico. ¿Puedo mudarme el próximo viernes si firmamos el contrato hoy?',
    transcriptFa:
      'صاحبخانه: همان‌طور که می‌بینی، سالن نور طبیعی زیادی دارد و آشپزخانه همین الان یخچال و مایکروفر نو دارد. مستأجر: خیلی تمیز به نظر می‌رسد. آیا اجاره ماهانه شامل هزینه آب و اینترنت می‌شود؟ صاحبخانه: آب در پرداخت ماهانه لحاظ شده، اما برق و اینترنت به عهده مستأجر است. ضمناً ایستگاه اتوبوس فقط دو بلوک فاصله دارد. مستأجر: چقدر راحت! اگر امروز قرارداد را امضا کنیم می‌توانم جمعه آینده اسباب‌کشی کنم؟',
    estimatedDurationSec: 27,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-a2-flat-q1',
        questionFa: 'کدام هزینه در اجاره ماهانه لحاظ شده است؟',
        questionEs: '¿Qué gasto está incluido en la renta mensual?',
        options: ['El servicio de agua', 'El internet de fibra óptica', 'La factura de electricidad'],
        correctIndex: 0,
        explanationFa: 'صاحبخانه می‌گوید آب شامل اجاره است ولی برق و اینترنت به عهده مستأجر است.',
        evidenceQuoteEs: 'El agua sí viene incluida en el pago mensual',
      },
      {
        id: 'siele-a2-flat-q2',
        questionFa: 'آشپزخانه چه امکاناتی دارد؟',
        questionEs: '¿Qué electrodomésticos ya tiene la cocina?',
        options: [
          'Refrigerador y microondas nuevos',
          'Lavavajillas y horno eléctrico',
          'Cafetera y lavadora automática',
        ],
        correctIndex: 0,
        explanationFa: 'در متن به یخچال و مایکروفر جدید اشاره شده است.',
        evidenceQuoteEs: 'refrigerador y microondas nuevos',
      },
      {
        id: 'siele-a2-flat-q3',
        questionFa: 'ایستگاه اتوبوس در چه فاصله‌ای است؟',
        questionEs: '¿A qué distancia queda la parada de autobús?',
        options: ['A dos cuadras', 'A diez minutos en taxi', 'En la esquina de enfrente'],
        correctIndex: 0,
        explanationFa: 'فاصله ایستگاه اتوبوس فقط دو بلوک («dos cuadras») اعلام می‌شود.',
        evidenceQuoteEs: 'queda a solo dos cuadras',
      },
      {
        id: 'siele-a2-flat-q4',
        questionFa: 'مستأجر چه زمانی قصد اسباب‌کشی دارد؟',
        questionEs: '¿Cuándo quiere mudarse la inquilina?',
        options: ['El próximo viernes', 'El lunes siguiente', 'A fin de mes'],
        correctIndex: 0,
        explanationFa: 'او می‌پرسد اگر امروز قرارداد امضا شود آیا جمعه آینده می‌تواند اسباب‌کشی کند.',
        evidenceQuoteEs: '¿Puedo mudarme el próximo viernes',
      },
    ],
  },
  {
    id: 'siele-a2-weather-excursion',
    examFormat: 'SIELE',
    level: 'A2',
    taskNumber: 3,
    audioFormat: 'monologue',
    variety: 'es-AR',
    topicKey: 'mountain-tour-mendoza',
    titleFa: 'توضیحات راهنمای تور کوهستان',
    titleEs: 'Indicaciones para la excursión en montaña',
    taskLabelFa: 'SIELE A2 · تکلیف ۳ (راهنمای گردشگری es-AR)',
    contextFa: 'به توصیه‌های راهنمای تور برای سفر یک‌روزه کوهستانی در مندوسا گوش دهید.',
    scriptEs:
      'Buen día a todos los pasajeros del grupo. Les cuento el plan para nuestra excursión de hoy hacia la laguna verde. ' +
      'Aunque ahora hace sol en la ciudad, arriba en la montaña la temperatura baja rápido y corre viento frío, así que les recomiendo tener a mano una campera impermeable. ' +
      'Al mediodía haremos una pausa de una hora en el refugio para almorzar, y a las tres empezaremos el regreso para llegar antes de que oscurezca.',
    transcriptFa:
      'روز همگی اعضای گروه بخیر. برنامه گردش امروزمان به سمت تالاب سبز را برایتان می‌گویم. اگرچه الان در شهر هوا آفتابی است، بالا در کوهستان دما سریع پایین می‌آید و باد سردی می‌وزد؛ بنابراین پیشنهاد می‌کنم یک کاپشن ضدآب دم دست داشته باشید. ظهر یک ساعت در پناهگاه برای ناهار توقف می‌کنیم و ساعت ۳ بازگشت را شروع می‌کنیم تا قبل از تاریکی هوا برسیم.',
    estimatedDurationSec: 28,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-a2-tour-q1',
        questionFa: 'چرا راهنما توصیه می‌کند کاپشن ضدآب همراه داشته باشند؟',
        questionEs: '¿Por qué recomienda el guía llevar una campera impermeable?',
        options: [
          'Porque en la montaña hace más frío y viento',
          'Porque está lloviendo fuerte en la ciudad',
          'Porque van a cruzar un río en lancha',
        ],
        correctIndex: 0,
        explanationFa: 'بالای کوه دما سریع کاهش می‌یابد و باد سرد می‌وزد.',
        evidenceQuoteEs: 'la temperatura baja rápido y corre viento frío',
      },
      {
        id: 'siele-a2-tour-q2',
        questionFa: 'توقف ناهار کجا و چقدر است؟',
        questionEs: '¿Cuánto tiempo dura la parada del almuerzo?',
        options: ['Una hora en el refugio', 'Media hora junto al autobús', 'Dos horas en el centro'],
        correctIndex: 0,
        explanationFa: 'ظهر یک ساعت در پناهگاه توقف دارند.',
        evidenceQuoteEs: 'una pausa de una hora en el refugio para almorzar',
      },
      {
        id: 'siele-a2-tour-q3',
        questionFa: 'حرکت برگشت چه ساعتی آغاز می‌شود؟',
        questionEs: '¿A qué hora inicia el viaje de regreso?',
        options: ['A las tres de la tarde', 'A las cinco en punto', 'Justo al mediodía'],
        correctIndex: 0,
        explanationFa: 'ساعت ۳ بعدازظهر بازگشت شروع می‌شود تا پیش از تاریکی برسند.',
        evidenceQuoteEs: 'a las tres empezaremos el regreso',
      },
      {
        id: 'siele-a2-tour-q4',
        questionFa: 'مقصد اصلی این گردش کجاست؟',
        questionEs: '¿Cuál es el destino de la excursión?',
        options: ['La laguna verde', 'Un viñedo antiguo', 'Las ruinas de piedra'],
        correctIndex: 0,
        explanationFa: 'مقصد گردش تالاب سبز («la laguna verde») است.',
        evidenceQuoteEs: 'hacia la laguna verde',
      },
    ],
  },
  {
    id: 'siele-a2-online-order',
    examFormat: 'SIELE',
    level: 'A2',
    taskNumber: 2,
    audioFormat: 'dialogue',
    variety: 'es-ES',
    topicKey: 'customer-support-package',
    titleFa: 'پیگیری بسته پستی در پشتیبانی فروشگاه',
    titleEs: 'Reclamación de un pedido en línea',
    taskLabelFa: 'SIELE A2 · تکلیف ۲ (خدمات مشتریان es-ES)',
    contextFa: 'مشتری با خدمات پس از فروش تماس می‌گیرد چون سفارش اشتباهی دریافت کرده است.',
    scriptEs:
      '[Agente] Atención al cliente de Tienda Norte, le atiende Sofía. ¿Cuál es su número de pedido?\n' +
      '[Cliente] Hola, es el 8452. Pedí una lámpara de escritorio blanca, pero en la caja llegó un teclado inalámbrico.\n' +
      '[Agente] Vaya, disculpe la confusión en el almacén. Ahora mismo gestionamos el envío urgente de su lámpara sin coste alguno.\n' +
      '[Cliente] ¿Y qué hago con el teclado? ¿Tengo que ir a correos?\n' +
      '[Agente] No hace falta. El mismo repartidor que le entregue la lámpara mañana por la tarde recogerá el paquete equivocado.',
    transcriptFa:
      'اپراتور: خدمات مشتریان فروشگاه نورته، سوفیا صحبت می‌کند. شماره سفارش شما چیست؟ مشتری: سلام، ۸۴۵۲ است. یک چراغ مطالعه سفید سفارش دادم، اما داخل جعبه یک صفحه‌کلید بی‌سیم آمده. اپراتور: امان، بابت اشتباه انبار عذرخواهی می‌کنم. همین الان ارسال فوری چراغ شما را بدون هیچ هزینه‌ای ثبت می‌کنیم. مشتری: و با صفحه‌کلید چکار کنم؟ باید بروم اداره پست؟ اپراتور: نیازی نیست. همان پیک که فردا عصر چراغ را تحویل می‌دهد، بسته اشتباه را پس می‌گیرد.',
    estimatedDurationSec: 27,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-a2-order-q1',
        questionFa: 'اشتباه رخ‌داده در سفارش چیست؟',
        questionEs: '¿Qué error hubo con el pedido?',
        options: [
          'Recibió un teclado en lugar de una lámpara',
          'La lámpara llegó con el cristal roto',
          'El paquete se entregó en otra dirección',
        ],
        correctIndex: 0,
        explanationFa: 'مشتری چراغ مطالعه سفید سفارش داده بود ولی صفحه‌کلید بی‌سیم دریافت کرده است.',
        evidenceQuoteEs: 'Pedí una lámpara de escritorio blanca, pero en la caja llegó un teclado',
      },
      {
        id: 'siele-a2-order-q2',
        questionFa: 'چگونه بسته اشتباه بازگردانده می‌شود؟',
        questionEs: '¿Cómo se devolverá el teclado inalámbrico?',
        options: [
          'Lo recogerá el repartidor al entregar la lámpara',
          'El cliente debe enviarlo por correo certificado',
          'El cliente puede quedárselo como regalo',
        ],
        correctIndex: 0,
        explanationFa: 'همان پیک هنگام تحویل چراغ، بسته اشتباهی را برمی‌دارد.',
        evidenceQuoteEs: 'El mismo repartidor que le entregue la lámpara mañana por la tarde recogerá el paquete',
      },
      {
        id: 'siele-a2-order-q3',
        questionFa: 'بسته جدید چه زمانی تحویل داده می‌شود؟',
        questionEs: '¿Cuándo recibirá el cliente la lámpara correcta?',
        options: ['Mañana por la tarde', 'Esta misma noche', 'Dentro de cinco días'],
        correctIndex: 0,
        explanationFa: 'پیک فردا عصر («mañana por la tarde») چراغ را می‌آورد.',
        evidenceQuoteEs: 'mañana por la tarde',
      },
      {
        id: 'siele-a2-order-q4',
        questionFa: 'آیا مشتری باید هزینه ارسال مجدد بپردازد؟',
        questionEs: '¿Debe pagar algo el cliente por el nuevo envío?',
        options: ['No, es totalmente gratuito', 'Sí, cinco euros por envío urgente', 'Solo el coste de devolución'],
        correctIndex: 0,
        explanationFa: 'ارسال فوری بدون هیچ هزینه‌ای («sin coste alguno») انجام می‌شود.',
        evidenceQuoteEs: 'sin coste alguno',
      },
    ],
  },

  // ===================== SIELE B1 =====================
  {
    id: 'siele-b1-university-radio',
    examFormat: 'SIELE',
    level: 'B1',
    taskNumber: 4,
    audioFormat: 'interview',
    variety: 'es-MX',
    topicKey: 'student-exchange-mexico',
    titleFa: 'تجربه بورس تبادل دانشجویی',
    titleEs: 'Experiencia de intercambio universitario',
    taskLabelFa: 'SIELE B1 · تکلیف ۴ (مصاحبه رادیویی es-MX)',
    contextFa: 'به گفت‌وگو با دانشجویی که یک ترم در خارج از کشورش درس خوانده گوش دهید.',
    scriptEs:
      '[Presentador] Hoy nos acompaña Mateo, que estudió seis meses de arquitectura en Valencia gracias a una beca de movilidad. Mateo, ¿qué fue lo más difícil al llegar?\n' +
      '[Mateo] Curiosamente no fueron las clases, sino adaptarme a los horarios comerciales y encontrar piso en septiembre, cuando miles de estudiantes buscan al mismo tiempo. Por suerte, la oficina de relaciones internacionales me puso en contacto con otros dos alumnos y compartimos un departamento cerca del campus.\n' +
      '[Presentador] ¿Qué consejo le darías a quien solicite la beca el año próximo?\n' +
      '[Mateo] Que no espere al último día para reunir los certificados de idioma y que participe desde la primera semana en las actividades culturales de la facultad.',
    transcriptFa:
      'مجری: امروز متئو همراه ماست که شش ماه معماری را به لطف بورس جابه‌جایی در والنسیا خوانده. متئو، سخت‌ترین بخش هنگام رسیدن چه بود؟ متئو: جالب است که خود کلاس‌ها نبود، بلکه عادت کردن به ساعت‌های کاری مغازه‌ها و پیدا کردن آپارتمان در ماه سپتامبر بود که هزاران دانشجو هم‌زمان دنبال خانه می‌گردند. خوشبختانه دفتر روابط بین‌الملل من را به دو دانشجوی دیگر معرفی کرد و آپارتمانی نزدیک پردیس را شریک شدیم. مجری: چه توصیه‌ای به کسی که سال آینده این بورس را درخواست می‌دهد می‌کنی؟ متئو: که برای جمع‌آوری مدارک زبان تا روز آخر صبر نکند و از همان هفته اول در فعالیت‌های فرهنگی دانشکده شرکت کند.',
    estimatedDurationSec: 34,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-b1-exch-q1',
        questionFa: 'سخت‌ترین چالش متئو در بدو ورود چه بود؟',
        questionEs: '¿Qué le resultó más complicado a Mateo al llegar a Valencia?',
        options: [
          'Encontrar vivienda en septiembre y adaptarse a los horarios',
          'Seguir el nivel técnico de las asignaturas de arquitectura',
          'Comprender el español hablado por los profesores',
        ],
        correctIndex: 0,
        explanationFa: 'چالش اصلی او یافتن خانه در سپتامبر و تطبیق با ساعات کاری بود، نه خود کلاس‌ها.',
        evidenceQuoteEs: 'adaptarme a los horarios comerciales y encontrar piso en septiembre',
      },
      {
        id: 'siele-b1-exch-q2',
        questionFa: 'متئو چگونه مشکل مسکن خود را حل کرد؟',
        questionEs: '¿Cómo resolvió finalmente el problema del alojamiento?',
        options: [
          'Compartió piso con otros estudiantes gracias a la universidad',
          'Se hospedó tres meses en una residencia turística',
          'Alquiló un estudio individual lejos del centro',
        ],
        correctIndex: 0,
        explanationFa: 'دفتر روابط بین‌الملل او را با دو دانشجوی دیگر آشنا کرد و خانه شریک شدند.',
        evidenceQuoteEs: 'la oficina de relaciones internacionales me puso en contacto con otros dos alumnos',
      },
      {
        id: 'siele-b1-exch-q3',
        questionFa: 'متئو چه توصیه‌ای درباره مدارک بورس دارد؟',
        questionEs: '¿Qué recomienda respecto a la solicitud de la beca?',
        options: [
          'Preparar con tiempo los certificados de idioma',
          'Solicitar únicamente ciudades con poca población',
          'Esperar a tener todas las notas finales en julio',
        ],
        correctIndex: 0,
        explanationFa: 'توصیه می‌کند برای مدارک زبان تا روز آخر صبر نکنند.',
        evidenceQuoteEs: 'Que no espere al último día para reunir los certificados de idioma',
      },
      {
        id: 'siele-b1-exch-q4',
        questionFa: 'دوره تحصیل متئو در والنسیا چه مدت طول کشید؟',
        questionEs: '¿Cuánto duró su estancia académica en Valencia?',
        options: ['Seis meses', 'Un año completo', 'Tres meses'],
        correctIndex: 0,
        explanationFa: 'در معرفی آمده که او شش ماه معماری خواند.',
        evidenceQuoteEs: 'estudió seis meses de arquitectura',
      },
    ],
  },
  {
    id: 'siele-b1-neighborhood-market',
    examFormat: 'SIELE',
    level: 'B1',
    taskNumber: 5,
    audioFormat: 'monologue',
    variety: 'es-AR',
    topicKey: 'farmers-market-cordoba',
    titleFa: 'گزارش درباره بازار هفتگی تولیدکنندگان محلی',
    titleEs: 'Feria de productores locales en Córdoba',
    taskLabelFa: 'SIELE B1 · تکلیف ۵ (گزارش رادیویی es-AR)',
    contextFa: 'به گزارش صوتی درباره بازگشایی بازار کشاورزان محلی و تأثیر آن بر محله گوش دهید.',
    scriptEs:
      'Cada domingo por la mañana, la plaza San Vicente recupera el ambiente de feria tradicional gracias a más de cuarenta pequeños productores de la región. ' +
      'La iniciativa nació hace tres años con el objetivo de ofrecer frutas, quesos y panes artesanales sin intermediarios, lo que permite precios más justos tanto para el consumidor como para quien cultiva la tierra. ' +
      'Además, desde esta primavera el municipio prohíbe las bolsas plásticas de un solo uso dentro del recinto e invita a los vecinos a traer envases reutilizables.',
    transcriptFa:
      'هر یکشنبه صبح، میدان سن ویسنته به لطف بیش از چهل تولیدکننده کوچک منطقه، حال‌وهوای بازار سنتی را بازمی‌یابد. این طرح سه سال پیش با هدف عرضه میوه‌ها، پنیرها و نان‌های خانگی بدون واسطه شکل گرفت که قیمت‌های منصفانه‌تری هم برای مصرف‌کننده و هم برای کشاورز ایجاد می‌کند. علاوه بر این، از بهار امسال شهرداری کیسه‌های پلاستیکی یک‌بارمصرف را در محوطه ممنوع کرده و از همسایه‌ها دعوت می‌کند ظروف چندبارمصرف همراه بیاورند.',
    estimatedDurationSec: 30,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-b1-market-q1',
        questionFa: 'هدف اصلی از راه‌اندازی این بازار هفتگی چه بوده است؟',
        questionEs: '¿Con qué finalidad surgió esta feria dominical?',
        options: [
          'Vender alimentos directos del productor sin intermediarios',
          'Promover únicamente artesanías para turistas extranjeros',
          'Competir con los grandes centros comerciales nocturnos',
        ],
        correctIndex: 0,
        explanationFa: 'هدف عرضه مستقیم محصولات بدون واسطه برای قیمت منصفانه‌تر است.',
        evidenceQuoteEs: 'ofrecer frutas, quesos y panes artesanales sin intermediarios',
      },
      {
        id: 'siele-b1-market-q2',
        questionFa: 'چه قانون زیست‌محیطی جدیدی از بهار امسال اجرا شده است؟',
        questionEs: '¿Qué medida ecológica se aplica desde esta primavera?',
        options: [
          'Se prohíben las bolsas plásticas desechables',
          'Solo se permite llegar en bicicleta o a pie',
          'Los puestos deben funcionar con paneles solares',
        ],
        correctIndex: 0,
        explanationFa: 'کیسه‌های پلاستیکی یک‌بارمصرف ممنوع شده‌اند.',
        evidenceQuoteEs: 'prohíbe las bolsas plásticas de un solo uso',
      },
      {
        id: 'siele-b1-market-q3',
        questionFa: 'خریداران تشویق می‌شوند چه چیزی همراه بیاورند؟',
        questionEs: '¿Qué se recomienda llevar a los vecinos que asisten?',
        options: ['Envases reutilizables', 'Cupones impresos del barrio', 'Monedas de colección'],
        correctIndex: 0,
        explanationFa: 'از اهالی خواسته شده ظروف قابل استفاده مجدد بیاورند.',
        evidenceQuoteEs: 'traer envases reutilizables',
      },
      {
        id: 'siele-b1-market-q4',
        questionFa: 'این بازار چه روزی از هفته برپا می‌شود؟',
        questionEs: '¿Cuándo tiene lugar la feria en la plaza San Vicente?',
        options: ['Los domingos por la mañana', 'Los viernes por la tarde', 'Todos los sábados'],
        correctIndex: 0,
        explanationFa: 'هر یکشنبه صبح («Cada domingo por la mañana») برگزار می‌شود.',
        evidenceQuoteEs: 'Cada domingo por la mañana',
      },
    ],
  },
  {
    id: 'siele-b1-sleep-habits',
    examFormat: 'SIELE',
    level: 'B1',
    taskNumber: 4,
    audioFormat: 'dialogue',
    variety: 'es-ES',
    topicKey: 'digital-habits-conversation',
    titleFa: 'گفت‌وگو درباره تأثیر صفحه‌نمایش بر خواب',
    titleEs: 'Pantallas y descanso nocturno',
    taskLabelFa: 'SIELE B1 · تکلیف ۴ (گفت‌وگوی سلامت)',
    contextFa: 'پاتریشیا و توماس درباره تغییر عادت استفاده از موبایل قبل از خواب صحبت می‌کنند.',
    scriptEs:
      '[Tomás] Patricia, te veo mucho más descansada últimamente. ¿Cambiaste algo en tu rutina?\n' +
      '[Patricia] Sí, hace un mes dejé de llevar el móvil al dormitorio. Me compré un despertador clásico de mesa y dejo el teléfono cargando en el salón desde las diez y media.\n' +
      '[Tomás] ¿Y de verdad se nota tanta diferencia en la calidad del sueño?\n' +
      '[Patricia] Totalmente. Antes me quedaba leyendo noticias o contestando mensajes hasta la una de la madrugada sin darme cuenta; ahora leo quince minutos un libro en papel y me duermo enseguida.',
    transcriptFa:
      'توماس: پاتریشیا، این اواخر خیلی سرحال‌تر و استراحت‌کرده به نظر می‌رسی. تغییری در روتین روزانه‌ات دادی؟ پاتریشیا: بله، یک ماه پیش بردن موبایل به اتاق خواب را کنار گذاشتم. یک ساعت زنگ‌دار رومیزی کلاسیک خریدم و گوشی را از ساعت ۱۰:۳۰ در پذیرایی به شارژ می‌زنم. توماس: واقعاً این‌قدر در کیفیت خواب فرق دارد؟ پاتریشیا: کاملاً. قبلاً بی‌آنکه متوجه شوم تا یک بامداد خبر می‌خواندم یا پیام جواب می‌دادم؛ الان ۱۵ دقیقه کتاب کاغذی می‌خوانم و خیلی زود خوابم می‌برد.',
    estimatedDurationSec: 30,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-b1-sleep-q1',
        questionFa: 'پاتریشیا یک ماه پیش چه تغییری در عاداتش داد؟',
        questionEs: '¿Qué hábito cambió Patricia hace un mes?',
        options: [
          'Deja el móvil fuera del dormitorio por la noche',
          'Empezó a correr media hora antes de cenar',
          'Eliminó el café durante toda la semana',
        ],
        correctIndex: 0,
        explanationFa: 'او گوشی را در اتاق پذیرایی به شارژ می‌گذارد و داخل اتاق خواب نمی‌برد.',
        evidenceQuoteEs: 'dejé de llevar el móvil al dormitorio',
      },
      {
        id: 'siele-b1-sleep-q2',
        questionFa: 'برای بیدار شدن صبحگاهی از چه وسیله‌ای استفاده می‌کند؟',
        questionEs: '¿Cómo se despierta ahora por las mañanas?',
        options: [
          'Con un despertador tradicional de mesa',
          'Con la alarma de su reloj inteligente',
          'Con la luz natural sin usar alarma',
        ],
        correctIndex: 0,
        explanationFa: 'او یک ساعت زنگ‌دار رومیزی کلاسیک خریده است.',
        evidenceQuoteEs: 'Me compré un despertador clásico de mesa',
      },
      {
        id: 'siele-b1-sleep-q3',
        questionFa: 'پاتریشیا اکنون پیش از خواب چه کاری انجام می‌دهد؟',
        questionEs: '¿Qué hace ahora antes de dormirse?',
        options: [
          'Lee un libro impreso durante un cuarto de hora',
          'Escucha un pódcast con auriculares inalámbricos',
          'Responde los últimos mensajes del trabajo',
        ],
        correctIndex: 0,
        explanationFa: 'یک ربع کتاب کاغذی می‌خواند و سریع به خواب می‌رود.',
        evidenceQuoteEs: 'leo quince minutos un libro en papel',
      },
      {
        id: 'siele-b1-sleep-q4',
        questionFa: 'مشکل قبلی او با تلفن همراه چه بود؟',
        questionEs: '¿Qué le ocurría antes al tener el teléfono en la cama?',
        options: [
          'Se distraía hasta la madrugada sin notarlo',
          'La batería se agotaba antes de sonar la alarma',
          'Recibía demasiadas llamadas equivocadas',
        ],
        correctIndex: 0,
        explanationFa: 'تا یک نیمه‌شب بی‌اختیار خبر می‌خواند یا پیام جواب می‌داد.',
        evidenceQuoteEs: 'hasta la una de la madrugada sin darme cuenta',
      },
    ],
  },

  // ===================== SIELE B2 =====================
  {
    id: 'siele-b2-astronomy-observatory',
    examFormat: 'SIELE',
    level: 'B2',
    taskNumber: 5,
    audioFormat: 'monologue',
    variety: 'es-MX',
    topicKey: 'light-pollution-astronomy',
    titleFa: 'سخنرانی علمی درباره آلودگی نوری',
    titleEs: 'Protección de los cielos nocturnos',
    taskLabelFa: 'SIELE B2 · تکلیف ۵ (سخنرانی علمی es-MX)',
    contextFa: 'به بخش کوتاهی از یک سخنرانی دانشگاهی درباره آلودگی نوری و رصدخانه‌ها گوش دهید.',
    scriptEs:
      'Cuando pensamos en contaminación ambiental, casi siempre imaginamos gases industriales o plásticos en el océano, pero pocas veces reparamos en la pérdida progresiva del cielo nocturno. ' +
      'El exceso de alumbrado público dirigido hacia arriba no solo dificulta la labor de los observatorios astronómicos, sino que altera los ciclos biológicos de aves migratorias e insectos polinizadores. ' +
      'Por fortuna, la solución técnica es más sencilla de lo que parece: orientar las luminarias hacia el suelo y emplear tonos cálidos de baja intensidad permite mantener la seguridad vial reduciendo hasta en un sesenta por ciento el resplandor artificial.',
    transcriptFa:
      'وقتی به آلودگی زیست‌محیطی فکر می‌کنیم، تقریباً همیشه گازهای صنعتی یا پلاستیک در اقیانوس به ذهنمان می‌آید، اما به ندرت به از دست رفتن تدریجی آسمان شب توجه می‌کنیم. روشنایی بیش از حد معابر که رو به بالا تابیده می‌شود نه‌تنها کار رصدخانه‌های نجومی را دشوار می‌کند، بلکه چرخه‌های زیستی پرندگان مهاجر و حشرات گرده‌افشان را نیز مختل می‌سازد. خوشبختانه راه‌حل فنی ساده‌تر از آن چیزی است که به نظر می‌رسد: هدایت چراغ‌ها به سمت زمین و استفاده از نورهای گرم با شدت کنترل‌شده امکان حفظ امنیت جاده‌ها را هم‌زمان با کاهش تا ۶۰ درصدی درخشش مصنوعی فراهم می‌کند.',
    estimatedDurationSec: 36,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-b2-sky-q1',
        questionFa: 'طبق این سخنرانی، آلودگی نوری علاوه بر اخترشناسی چه آسیبی می‌زند؟',
        questionEs: 'Además de perjudicar a la astronomía, ¿qué otro impacto provoca la luz excesiva?',
        options: [
          'Altera los ritmos naturales de aves e insectos',
          'Acelera el desgaste del asfalto en carreteras',
          'Reduce la visibilidad durante las mañanas nubladas',
        ],
        correctIndex: 0,
        explanationFa: 'چرخه‌های زیستی پرندگان مهاجر و حشرات گرده‌افشان را مختل می‌کند.',
        evidenceQuoteEs: 'altera los ciclos biológicos de aves migratorias e insectos polinizadores',
      },
      {
        id: 'siele-b2-sky-q2',
        questionFa: 'سخنران چه راه‌حلی برای روشنایی شهری پیشنهاد می‌کند؟',
        questionEs: '¿Qué solución técnica propone el conferenciante?',
        options: [
          'Apuntar las farolas hacia abajo y usar luz cálida',
          'Apagar por completo el alumbrado público tras la medianoche',
          'Trasladar todas las ciudades lejos de los observatorios',
        ],
        correctIndex: 0,
        explanationFa: 'هدایت چراغ‌ها به سمت زمین و استفاده از طیف نور گرم با شدت پایین.',
        evidenceQuoteEs: 'orientar las luminarias hacia el suelo y emplear tonos cálidos',
      },
      {
        id: 'siele-b2-sky-q3',
        questionFa: 'نتیجه استفاده از چراغ‌های اصلاح‌شده چیست؟',
        questionEs: '¿Qué beneficio logra este cambio según la grabación?',
        options: [
          'Mantiene la seguridad vial reduciendo el brillo en un 60%',
          'Duplica el presupuesto de las universidades',
          'Permite observar galaxias desde cualquier centro comercial',
        ],
        correctIndex: 0,
        explanationFa: 'امنیت جاده‌ها حفظ می‌شود و درخشش مصنوعی تا ۶۰ درصد کاهش می‌یابد.',
        evidenceQuoteEs: 'mantener la seguridad vial reduciendo hasta en un sesenta por ciento',
      },
      {
        id: 'siele-b2-sky-q4',
        questionFa: 'لحن کلی سخنران درباره حل این مشکل چگونه است؟',
        questionEs: '¿Cuál es la actitud del hablante respecto a la solución del problema?',
        options: [
          'Optimista, porque es técnicamente viable y sencilla',
          'Pesimista, pues exige inversiones imposibles',
          'Indiferente frente a la fauna nocturna',
        ],
        correctIndex: 0,
        explanationFa: 'او با عبارت «Por fortuna, la solución técnica es más sencilla» نشان می‌دهد راه‌حل شدنی و ساده است.',
        evidenceQuoteEs: 'Por fortuna, la solución técnica es más sencilla',
      },
    ],
  },
  {
    id: 'siele-b2-architecture-heritage',
    examFormat: 'SIELE',
    level: 'B2',
    taskNumber: 6,
    audioFormat: 'dialogue',
    variety: 'es-AR',
    topicKey: 'industrial-heritage-reuse',
    titleFa: 'بازآفرینی ساختمان‌های صنعتی قدیمی',
    titleEs: 'Reconversión de fábricas históricas',
    taskLabelFa: 'SIELE B2 · تکلیف ۶ (گفت‌وگوی تخصصی es-AR)',
    contextFa: 'دو کارشناس درباره تبدیل کارخانه‌های متروکه قرن نوزدهم به فضاهای فرهنگی گفتگو می‌کنند.',
    scriptEs:
      '[Moderadora] Julián, ¿no resulta más económico demoler antiguas fábricas abandonadas que rehabilitarlas para uso vecinal?\n' +
      '[Julián] En apariencia sí, porque reparar cubiertas y estructuras centenarias exige presupuestos elevados al comienzo. Sin embargo, cuando analizamos la huella energética total, conservar los muros originales ahorra miles de toneladas de hormigón nuevo y preserva la memoria de los barrios obreros.\n' +
      '[Moderadora] Pero también existen críticas cuando esos centros atraen turismo masivo y encarecen los alquileres de la zona.\n' +
      '[Julián] Ese es el verdadero riesgo. Por eso la renovación debe acompañarse de normas que reserven parte del espacio para talleres locales, bibliotecas y cooperativas de vecinos, no solo para galerías comerciales.',
    transcriptFa:
      'مجری: خولیان، آیا تخریب کارخانه‌های قدیمی متروکه به‌جای بازسازی آن‌ها برای استفاده محلی ارزان‌تر تمام نمی‌شود؟ خولیان: در ظاهر بله، چون مرمت سقف‌ها و سازه‌های صدساله در ابتدا بودجه بالایی می‌طلبد. اما وقتی کل ردپای انرژی را بررسی می‌کنیم، حفظ دیوارهای اصلی هزاران تن بتن جدید را صرفه‌جویی می‌کند و حافظه تاریخی محله‌های کارگری را زنده نگه می‌دارد. مجری: اما وقتی این مراکز گردشگری انبوه جذب می‌کنند و اجاره‌های منطقه را بالا می‌برند، انتقادهایی هم هست. خولیان: آن خطر واقعی است. به همین دلیل نوسازی باید همراه با قوانینی باشد که بخشی از فضا را برای کارگاه‌های محلی، کتابخانه‌ها و تعاونی‌های همسایه‌ها حفظ کند، نه فقط گالری‌های تجاری.',
    estimatedDurationSec: 39,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-b2-arch-q1',
        questionFa: 'خولیان چه استدلالی برای حفظ دیوارهای کارخانه‌های قدیمی می‌آورد؟',
        questionEs: '¿Qué argumento defiende Julián a favor de conservar los edificios originales?',
        options: [
          'Ahorra energía de construcción y protege la identidad del barrio',
          'Evita cualquier gasto inicial durante las obras',
          'Permite duplicar la altura de cada planta sin permiso',
        ],
        correctIndex: 0,
        explanationFa: 'حفظ سازه اصلی باعث صرفه‌جویی در بتن و انرژی و حفظ حافظه محله می‌شود.',
        evidenceQuoteEs: 'ahorra miles de toneladas de hormigón nuevo y preserva la memoria',
      },
      {
        id: 'siele-b2-arch-q2',
        questionFa: 'مجری به چه پیامد منفی احتمالی اشاره می‌کند؟',
        questionEs: '¿Qué problema señala la moderadora sobre estos proyectos culturales?',
        options: [
          'El aumento de los alquileres en el vecindario',
          'La falta total de visitantes durante el invierno',
          'La pérdida de interés por la arquitectura moderna',
        ],
        correctIndex: 0,
        explanationFa: 'گردشگری انبوه می‌تواند باعث افزایش قیمت اجاره‌بها در منطقه شود.',
        evidenceQuoteEs: 'atraen turismo masivo y encarecen los alquileres de la zona',
      },
      {
        id: 'siele-b2-arch-q3',
        questionFa: 'برای جلوگیری از این مشکل، خولیان چه پیشنهادی می‌دهد؟',
        questionEs: '¿Qué medida propone Julián para proteger a los residentes?',
        options: [
          'Reservar parte del recinto para servicios comunitarios y talleres locales',
          'Prohibir la entrada a personas de otros barrios',
          'Cobrar entradas muy altas a todos los visitantes',
        ],
        correctIndex: 0,
        explanationFa: 'باید بخشی از فضا به کتابخانه، کارگاه محلی و تعاونی‌های ساکنان اختصاص یابد.',
        evidenceQuoteEs: 'reserven parte del espacio para talleres locales, bibliotecas y cooperativas',
      },
      {
        id: 'siele-b2-arch-q4',
        questionFa: 'چرا در نگاه اول تخریب ارزان‌تر به نظر می‌رسد؟',
        questionEs: '¿Por qué parece más barata la demolición a primera vista?',
        options: [
          'Porque reparar estructuras antiguas requiere una inversión inicial alta',
          'Porque nadie sabe trabajar con ladrillo tradicional',
          'Porque los seguros prohíben el uso público de fábricas',
        ],
        correctIndex: 0,
        explanationFa: 'ترمیم سقف‌ها و سازه‌های قدیمی در ابتدا بودجه بالایی نیاز دارد.',
        evidenceQuoteEs: 'reparar cubiertas y estructuras centenarias exige presupuestos elevados al comienzo',
      },
    ],
  },
  {
    id: 'siele-b2-ai-translation',
    examFormat: 'SIELE',
    level: 'B2',
    taskNumber: 4,
    audioFormat: 'interview',
    variety: 'es-ES',
    topicKey: 'literary-translation-conference',
    titleFa: 'نگاه مترجم ادبی به هوش مصنوعی',
    titleEs: 'Traducción literaria y matices culturales',
    taskLabelFa: 'SIELE B2 · تکلیف ۴ (مصاحبه تخصصی es-ES)',
    contextFa: 'به صحبت‌های یک مترجم ادبی درباره تفاوت ترجمه ماشینی و ترجمه انسانی در رمان‌ها گوش دهید.',
    scriptEs:
      '[Entrevistador] Clara, como traductora de novelas contemporáneas, ¿sientes que las herramientas automáticas han cambiado tu manera de trabajar?\n' +
      '[Clara] Sin duda ayudan a consultar glosarios técnicos o acelerar borradores en textos informativos. Pero en literatura, el reto rara vez está en el diccionario: una ironía sutil, un juego de palabras o el ritmo respiratorio de un personaje exigen intuición cultural. Si traduces literalmente una expresión coloquial de Madrid o Buenos Aires, puedes destruir el tono entero de la escena.\n' +
      '[Entrevistador] ¿Crees entonces que el criterio humano sigue siendo insustituible?\n' +
      '[Clara] Totalmente, porque traducir ficción consiste en recrear una voz viva para otro lector, no en sustituir palabras una por una.',
    transcriptFa:
      'مصاحبه‌گر: کلارا، به‌عنوان مترجم رمان‌های معاصر، آیا حس می‌کنی ابزارهای خودکار روش کار تو را تغییر داده‌اند؟ کلارا: بی‌تردید در بررسی واژه‌نامه‌های فنی یا سرعت بخشیدن به پیش‌نویس متون خبری کمک می‌کنند. اما در ادبیات، چالش به‌ندرت در فرهنگ لغت است: یک طعنه ظریف، یک بازی کلامی یا آهنگ نفس‌گیری یک شخصیت نیازمند شهود فرهنگی است. اگر یک اصطلاح محاوره‌ای مادرید یا بوئنوس‌آیرس را تحت‌اللفظی ترجمه کنی، ممکن است تمام لحن صحنه را خراب کنی. مصاحبه‌گر: پس فکر می‌کنی قضاوت انسانی همچنان جایگزین‌ناپذیر است؟ کلارا: کاملاً، چون ترجمه داستان یعنی بازآفرینی یک صدای زنده برای خواننده‌ای دیگر، نه جایگزین کردن کلمه‌به‌کلمه.',
    estimatedDurationSec: 36,
    sourceEngine: 'curated',
    questions: [
      {
        id: 'siele-b2-trans-q1',
        questionFa: 'به گفته کلارا، ابزارهای ترجمه خودکار کجا مفید هستند؟',
        questionEs: '¿En qué casos reconoce Clara la utilidad de las herramientas automáticas?',
        options: [
          'En glosarios técnicos y borradores de textos informativos',
          'Al adaptar juegos de palabras en poesía clásica',
          'Para elegir la ironía adecuada en diálogos locales',
        ],
        correctIndex: 0,
        explanationFa: 'در بررسی واژه‌نامه‌های تخصصی و پیش‌نویس متون خبری مفیدند.',
        evidenceQuoteEs: 'consultar glosarios técnicos o acelerar borradores en textos informativos',
      },
      {
        id: 'siele-b2-trans-q2',
        questionFa: 'چالش اصلی در ترجمه ادبی از نظر کلارا چیست؟',
        questionEs: '¿Dónde reside el verdadero reto de la traducción literaria según Clara?',
        options: [
          'En captar la ironía, el ritmo y los matices culturales',
          'En memorizar miles de palabras raras del diccionario',
          'En reducir la extensión de los capítulos originales',
        ],
        correctIndex: 0,
        explanationFa: 'طعنه‌های ظریف، بازی کلامی و ریتم جمله‌ها نیازمند درک فرهنگی است.',
        evidenceQuoteEs: 'una ironía sutil, un juego de palabras o el ritmo respiratorio',
      },
      {
        id: 'siele-b2-trans-q3',
        questionFa: 'ترجمه تحت‌اللفظی اصطلاحات محاوره‌ای چه خطری دارد؟',
        questionEs: '¿Qué ocurre si se traduce literalmente una expresión coloquial?',
        options: [
          'Puede arruinar el tono completo de la escena',
          'Aumenta la rapidez de lectura del público joven',
          'Mejora la fidelidad histórica del relato',
        ],
        correctIndex: 0,
        explanationFa: 'ممکن است تمام لحن صحنه را خراب کند («destruir el tono entero»).',
        evidenceQuoteEs: 'puedes destruir el tono entero de la escena',
      },
      {
        id: 'siele-b2-trans-q4',
        questionFa: 'کلارا ترجمه ادبی را چگونه تعریف می‌کند؟',
        questionEs: '¿Cómo define Clara el acto de traducir ficción?',
        options: [
          'Como recrear una voz viva para otro lector',
          'Como sustituir términos equivalentes uno por uno',
          'Como resumir la trama principal de la novela',
        ],
        correctIndex: 0,
        explanationFa: 'او می‌گوید ترجمه داستان بازآفرینی یک صدای زنده برای خواننده دیگر است.',
        evidenceQuoteEs: 'recrear una voz viva para otro lector',
      },
    ],
  },
];
