import type { ReadingQuestion, StoryItem } from '../types';

type QuestionDraft = Omit<ReadingQuestion, 'id'>;

function q(
  questionFa: string,
  questionEs: string,
  options: [string, string, string],
  correctIndex: number,
  explanationFa: string
): QuestionDraft {
  return { questionFa, questionEs, options, correctIndex, explanationFa };
}

const BANK: Record<string, QuestionDraft[]> = {
  'st-madrid-cafe': [
    q('سوفیا در کدام میدان قدم می‌زند؟', '¿Por dónde camina Sofía?', ['Por la Plaza Mayor.', 'Por el puerto.', 'Por el Parque del Retiro.'], 0, 'پاراگراف اول صریحاً Plaza Mayor را نام می‌برد.'),
    q('سوفیا در کافه چه چیزی سفارش می‌دهد؟', '¿Qué pide Sofía en la cafetería?', ['Una infusión y una tostada.', 'Un café con leche y dos churros.', 'Un zumo y un bocadillo.'], 1, 'سوفیا یک قهوه با شیر و دو چوروس می‌خواهد.'),
    q('سوفیا در پایان به کجا می‌رود؟', '¿Adónde va Sofía al final?', ['Al museo.', 'A la estación.', 'A casa de su amiga.'], 0, 'کارلوس مسیر را توضیح می‌دهد و سوفیا از کافه بیرون می‌رود تا به موزه برود.'),
  ],
  'st-barcelona-market': [
    q('بازار در کدام منطقه قرار دارد؟', '¿Dónde está el mercado?', ['En la Barceloneta, cerca del mar.', 'En el centro de Toledo.', 'Junto a la estación de Granada.'], 0, 'داستان بازار را نزدیک دریا و در Barceloneta معرفی می‌کند.'),
    q('قیمت پرتقال‌ها چقدر است؟', '¿Cuánto cuestan las naranjas?', ['Un euro el kilo.', 'Dos euros el kilo.', 'Tres euros el kilo.'], 1, 'فروشنده می‌گوید کیلویی دو یورو.'),
    q('پس از خرید، زن به کدام سمت می‌رود؟', '¿Hacia dónde camina al final?', ['Hacia el puerto.', 'Hacia el museo.', 'Hacia la estación.'], 0, 'در پایان سبدش را پر می‌کند و به طرف بندر می‌رود.'),
  ],
  'st-granada-courtyard': [
    q('نور خورشید در داستان روی چه چیزهایی منعکس می‌شود؟', '¿Dónde se refleja la luz dorada?', ['En la fuente y los arcos.', 'En los barcos y las ventanas.', 'En los libros y las mesas.'], 0, 'شخصیت به فوارهٔ مرکزی و طاق‌های قدیمی اشاره می‌کند.'),
    q('حیاط قرن‌ها پیش بخشی از چه مکانی بوده است؟', '¿De qué lugar formaba parte el patio hace siglos?', ['De una casa familiar.', 'De una estación de tren.', 'De una escuela moderna.'], 0, 'راهنما توضیح می‌دهد که این حیاط قرن‌ها پیش بخشی از یک خانهٔ خانوادگی بوده است.'),
    q('فضای حیاط در آغاز عصر چگونه توصیف می‌شود؟', '¿Cómo se vuelve el patio al atardecer?', ['Ruidoso y lleno de gente.', 'Silencioso y tranquilo.', 'Oscuro y peligroso.'], 1, 'با پایین رفتن خورشید، حیاط آرام و ساکت می‌شود.'),
  ],
  'st-toledo-clock': [
    q('ساعت برج چه زمانی را نشان می‌دهد؟', '¿Qué hora marca el reloj?', ['Las seis y cuarto.', 'Las siete en punto.', 'Las doce y media.'], 0, 'ساعت همیشه شش و ربع را نشان می‌داده است.'),
    q('چه کسی راز ساعت را پیگیری می‌کند؟', '¿Quién insiste en que el reloj guarda un secreto?', ['El viejo relojero.', 'Una turista.', 'El alcalde.'], 0, 'خود ساعت‌ساز پیر بر وجود راز تأکید می‌کند.'),
    q('برای فهمیدن دلیل توقف ساعت، شخصیت‌ها به چه چیزی نیاز دارند؟', '¿Qué necesitan para abrir la caja?', ['Una llave.', 'Un mapa del metro.', 'Una fotografía.'], 0, 'در متن از پیدا کردن کلید برای باز کردن جعبه صحبت می‌شود.'),
  ],
  'repo-story-a1': [
    q('مارتا هر روز ساعت چند بیدار می‌شود؟', '¿A qué hora se levanta Marta?', ['A las seis.', 'A las siete.', 'A las ocho.'], 1, 'در متن آمده است: Cada mañana se levanta a las siete.'),
    q('مارتا برای صبحانه چه می‌خورد؟', '¿Qué desayuna Marta?', ['Pan con tomate.', 'Un croissant con chocolate.', 'Fruta y yogur.'], 0, 'صبحانهٔ او نان با گوجه و قهوه با شیر است.'),
    q('مارتا چگونه به ایستگاه می‌رود؟', '¿Cómo llega a la estación?', ['En taxi.', 'En bicicleta.', 'Caminando.'], 2, 'او تا ایستگاه مترو پیاده می‌رود.'),
  ],
  'repo-story-a2': [
    q('لوسیا در کجا کار می‌کند؟', '¿Dónde trabaja Lucía?', ['En una pequeña galería de arte.', 'En una biblioteca.', 'En una estación de tren.'], 0, 'پاراگراف اول محل کار لوسیا را معرفی می‌کند.'),
    q('چه چیزی ناپدید شده به نظر می‌رسد؟', '¿Qué falta en la galería?', ['Una escultura.', 'Un cuadro.', 'Una cámara.'], 1, 'لوسیا متوجه می‌شود که یک تابلو سر جایش نیست.'),
    q('لوسیا تابلو را کجا پیدا می‌کند؟', '¿Dónde encuentra el cuadro?', ['Detrás de una cortina.', 'En la calle.', 'En el almacén.'], 0, 'در پایان تابلو پشت پرده پیدا می‌شود.'),
  ],
  'repo-story-b1': [
    q('آندرس چرا قصد داشت کتاب‌فروشی را ببندد؟', '¿Por qué quería cerrar Andrés la librería?', ['Porque las ventas habían bajado.', 'Porque iba a mudarse.', 'Porque el edificio estaba en obras.'], 0, 'فروش کتاب‌فروشی به‌شدت کاهش یافته بود.'),
    q('دانشجو چه پیشنهادی می‌دهد؟', '¿Qué propone la estudiante?', ['Organizar lecturas abiertas los viernes.', 'Vender todos los libros por internet.', 'Convertir la tienda en una cafetería.'], 0, 'او پیشنهاد دورهمی‌های کتاب‌خوانی آزاد در هر جمعه را می‌دهد.'),
    q('در پایان چه تغییری رخ می‌دهد؟', '¿Qué ocurre poco a poco?', ['La librería se llena de gente y nuevas ideas.', 'Andrés abandona la ciudad.', 'La tienda se convierte en un museo.'], 0, 'پیشنهاد باعث می‌شود کتاب‌فروشی دوباره جان بگیرد.'),
  ],
  'repo-story-b2': [
    q('النا ستاره‌ها را از کجا تماشا می‌کرد؟', '¿Desde dónde observaba Elena las estrellas?', ['Desde la azotea de su abuela.', 'Desde una playa.', 'Desde una torre de un museo.'], 0, 'پشت‌بام خانهٔ مادربزرگ برای او مکانی خاطره‌انگیز بود.'),
    q('مادربزرگ چه چیزی برای النا گذاشته بود؟', '¿Qué le había dejado su abuela?', ['Un cuaderno con dibujos y notas astronómicas.', 'Una cámara antigua.', 'Una colección de mapas de carreteras.'], 0, 'دفترچه پر از طراحی و یادداشت‌های نجومی بود.'),
    q('النا با دیجیتالی کردن دفترچه چه هدفی دارد؟', '¿Por qué decide digitalizar el cuaderno?', ['Para compartirlo sin perder el valor de sus páginas.', 'Para venderlo a un museo.', 'Para borrar los recuerdos familiares.'], 0, 'می‌خواهد آن را به اشتراک بگذارد و در عین حال ارزش نسخهٔ اصلی را حفظ کند.'),
  ],
  'classic-a1-princess': [
    q('دختر جوان چه زمانی به قلعه می‌رسد؟', '¿Cuándo llega la joven al castillo?', ['Una noche de lluvia.', 'Una mañana de verano.', 'Al mediodía.'], 0, 'داستان با یک شب بارانی آغاز می‌شود.'),
    q('ملکه زیر تشک‌ها چه چیزی می‌گذارد؟', '¿Qué pone la reina debajo de los colchones?', ['Una moneda.', 'Un pequeño guisante.', 'Una flor.'], 1, 'نخودفرنگی کوچک زیر تشک‌ها پنهان می‌شود.'),
    q('دختر صبح دربارهٔ تخت چه می‌گوید؟', '¿Qué dice la joven sobre la cama?', ['Que es muy blanda, pero algo pequeño le molesta.', 'Que es muy dura y quiere otra cama.', 'Que es pequeña y está rota.'], 0, 'او می‌گوید تخت بسیار نرم است، اما چیز کوچکی اذیتش می‌کند.'),
  ],
  'classic-a1-rana': [
    q('شاهزاده کنار چاه با چه چیزی بازی می‌کند؟', '¿Con qué juega la princesa?', ['Con una pelota dorada.', 'Con una muñeca.', 'Con una corona.'], 0, 'توپ طلایی هنگام بازی در چاه می‌افتد.'),
    q('قورباغه در برابر کمک چه می‌خواهد؟', '¿Qué pide la rana a cambio de su ayuda?', ['Comer con la princesa y sentarse a su lado.', 'Recibir una bolsa de oro.', 'Vivir en el bosque.'], 0, 'قورباغه همراهی و غذا خوردن با شاهزاده را درخواست می‌کند.'),
    q('شاهزاده در پایان چه چیزی یاد می‌گیرد؟', '¿Qué aprende la princesa?', ['Que debe cumplir su palabra.', 'Que debe evitar los pozos.', 'Que debe vender su pelota.'], 0, 'پیام داستان وفادار ماندن به قول است.'),
  ],
  'classic-a2-bremen': [
    q('چرا الاغ تصمیم می‌گیرد مزرعه را ترک کند؟', '¿Por qué decide marcharse el burro?', ['Ya no puede trabajar en la granja.', 'Quiere comprar una casa.', 'Tiene miedo del bosque.'], 0, 'او پیر شده و دیگر نمی‌تواند کار کند.'),
    q('چه حیواناتی در راه به الاغ ملحق می‌شوند؟', '¿Qué animales encuentra por el camino?', ['Un perro, un gato y un gallo.', 'Una vaca, un caballo y un pato.', 'Un zorro y dos conejos.'], 0, 'سه همراه او سگ، گربه و خروس هستند.'),
    q('حیوانات چگونه دزدها را فراری می‌دهند؟', '¿Cómo hacen huir a los ladrones?', ['Hacen mucho ruido juntos.', 'Llaman a la policía.', 'Apagan todas las luces.'], 0, 'با سروصدای گروهی، دزدها فرار می‌کنند.'),
  ],
  'classic-a2-fosforos': [
    q('دختر در خیابان چه چیزی می‌فروشد؟', '¿Qué intenta vender la niña?', ['Fósforos.', 'Flores.', 'Periódicos.'], 0, 'او جعبه‌ای کبریت همراه دارد.'),
    q('چرا دختر یک کبریت روشن می‌کند؟', '¿Por qué enciende un fósforo?', ['Para calentarse las manos.', 'Para iluminar una tienda.', 'Para cocinar.'], 0, 'او از سرما دست‌هایش را با شعله گرم می‌کند.'),
    q('صبح روز بعد چه کسی دختر را پیدا می‌کند؟', '¿Quién la encuentra?', ['Una vecina.', 'Un comerciante.', 'Un policía.'], 0, 'همسایه او را پیدا می‌کند و برایش کمک می‌خواهد.'),
  ],
  'classic-b1-ugly-duckling': [
    q('جوجه‌اردک خاکستری چه تفاوتی با بقیه داشت؟', '¿En qué se diferenciaba de los demás patitos?', ['Era grande y gris.', 'Tenía alas doradas.', 'Era más pequeño y amarillo.'], 0, 'همه زرد بودند به‌جز جوجه‌ای بزرگ و خاکستری.'),
    q('در زمستان چه می‌کند؟', '¿Qué hace durante el invierno?', ['Busca refugio y aprende a resistir el frío.', 'Se queda en el lago con los cisnes.', 'Vuelve inmediatamente a la granja.'], 0, 'او برای زنده ماندن پناهگاه پیدا می‌کند.'),
    q('در پایان چه چیزی کشف می‌کند؟', '¿Qué descubre al mirarse en el agua?', ['Que también es un cisne.', 'Que ha perdido sus plumas.', 'Que es el dueño de la granja.'], 0, 'او می‌فهمد که خودش هم قو است.'),
  ],
  'classic-b1-aladino': [
    q('چه کسی به علاءالدین پیشنهاد ثروت می‌دهد؟', '¿Quién le promete riquezas a Aladino?', ['Un extraño.', 'Un mercader conocido.', 'El rey.'], 0, 'غریبه‌ای از او می‌خواهد چراغ قدیمی را پیدا کند.'),
    q('علاءالدین چراغ را کجا پیدا می‌کند؟', '¿Dónde encuentra la lámpara?', ['En una cueva.', 'En un jardín.', 'En el palacio.'], 0, 'او وارد غاری پر از اشیای درخشان می‌شود.'),
    q('مهم‌ترین چیزی که علاءالدین یاد می‌گیرد چیست؟', '¿Qué aprende Aladino al final?', ['Que sus decisiones valen más que los tesoros.', 'Que debe buscar más lámparas.', 'Que la riqueza resuelve todos los problemas.'], 0, 'پیام پایان داستان ارزش انتخاب درست و هوشمندی است.'),
  ],
  'classic-b2-snow-queen': [
    q('چه چیزی نگاه کِی را تغییر می‌دهد؟', '¿Qué cambia la mirada de Kay?', ['Un fragmento de un espejo mágico.', 'Una piedra brillante.', 'Un libro antiguo.'], 0, 'تکه‌ای از آینهٔ جادویی وارد چشم/نگاه او می‌شود.'),
    q('چه کسی برای پیدا کردن کِی سفر می‌کند؟', '¿Quién emprende el viaje para encontrar a Kay?', ['Gerda.', 'La reina.', 'La madre de Kay.'], 0, 'گردا با وجود تردید دیگران راهی جست‌وجوی او می‌شود.'),
    q('چه چیزی یخ اطراف قلب کِی را آب می‌کند؟', '¿Qué derrite el hielo alrededor del corazón de Kay?', ['Las lágrimas de Gerda.', 'El sol del verano.', 'El fuego de una chimenea.'], 0, 'اشک‌های گردا نماد محبت و پیوند دوباره‌اند.'),
  ],
  'classic-b2-emperador': [
    q('امپراتور بیشتر پولش را برای چه خرج می‌کرد؟', '¿En qué gastaba casi todo el dinero el emperador?', ['En ropa nueva.', 'En viajes.', 'En fiestas para el pueblo.'], 0, 'او بیش از هر چیز نگران ظاهرش بود.'),
    q('چرا مردم وانمود می‌کردند پارچه را می‌بینند؟', '¿Por qué fingían ver la tela?', ['Por miedo a parecer incapaces.', 'Porque la tela brillaba demasiado.', 'Porque querían comprarla.'], 0, 'ترس از قضاوت شدن باعث سکوت و تظاهر آن‌ها می‌شود.'),
    q('چه کسی سکوت را می‌شکند؟', '¿Quién rompe el silencio?', ['Una niña.', 'Un sastre.', 'Un soldado.'], 0, 'دختربچه سؤال صادقانه‌ای می‌پرسد و حقیقت آشکار می‌شود.'),
  ],
  'story-a1-paraguas-azul': [
    q('آنا در آغاز داستان چه چیزی همراه ندارد؟', '¿Qué no lleva Ana al salir de casa?', ['Un paraguas.', 'Una mochila.', 'Un abrigo.'], 0, 'در آغاز داستان باران می‌بارد و آنا چتر ندارد.'),
    q('چتر آبی را کجا پیدا می‌کند؟', '¿Dónde ve Ana el paraguas azul?', ['Junto a un banco en la parada del autobús.', 'Dentro de una cafetería.', 'En el asiento del tren.'], 0, 'چتر کنار نیمکت ایستگاه اتوبوس افتاده است.'),
    q('در پایان چه چیزی میان آنا و زن شکل می‌گیرد؟', '¿Qué hacen al final?', ['Caminan juntas bajo el paraguas.', 'Discuten por el paraguas.', 'Van en autobús a otra ciudad.'], 0, 'زن پیشنهاد می‌دهد چتر را با هم استفاده کنند.'),
  ],
  'story-a1-bicicleta-lucia': [
    q('دوچرخهٔ لوسیا چه رنگی است؟', '¿De qué color es la bicicleta de Lucía?', ['Roja.', 'Azul.', 'Verde.'], 0, 'در پاراگراف نخست دوچرخه قرمز توصیف شده است.'),
    q('لوسیا پیش از حرکت چه چیزی را بررسی می‌کند؟', '¿Qué comprueba antes de salir?', ['Los frenos.', 'Las luces de la casa.', 'El mapa del autobús.'], 0, 'او ترمزها را بررسی می‌کند و آب آماده می‌کند.'),
    q('آن‌ها کجا توقف می‌کنند تا عکس بگیرند؟', '¿Dónde paran para hacer una foto?', ['En un puente de madera.', 'En una playa.', 'Frente a un museo.'], 0, 'در راه به یک پل چوبی می‌رسند.'),
  ],
  'story-a2-receta-abuela': [
    q('مارتا در خانهٔ مادربزرگش کجا می‌رود؟', '¿Dónde pasa unos días Marta?', ['En un pueblo cerca de Salamanca.', 'En el centro de Madrid.', 'En una isla.'], 0, 'خانهٔ مادربزرگ در روستایی نزدیک سالامانکا است.'),
    q('مارتا در ابتدا چه اشتباهی می‌کند؟', '¿Qué hace mal al principio?', ['Corta la cebolla demasiado grande.', 'Quema el pan.', 'Olvida añadir agua.'], 0, 'او پیاز را به قطعات بیش از حد بزرگ خرد می‌کند.'),
    q('مادربزرگ می‌خواهد مارتا چه چیزی را هم یاد بگیرد؟', '¿Qué le enseña también la abuela?', ['A disfrutar del momento sin prisas.', 'A cocinar siempre deprisa.', 'A seguir una receta sin preguntar.'], 0, 'مادربزرگ می‌گوید آشپزی فقط انجام کار نیست؛ لذت بردن از لحظه هم هست.'),
  ],
  'story-a2-tarde-sin-movil': [
    q('دیه‌گو و نوریا کجا قرار می‌گذارند؟', '¿Dónde quedan Diego y Nuria?', ['En el centro de Zaragoza.', 'En una estación de León.', 'En un mercado de Barcelona.'], 0, 'داستان محل قرار آن‌ها را مرکز ساراگوسا معرفی می‌کند.'),
    q('نوریا چه پیشنهادی می‌دهد؟', '¿Qué propone Nuria?', ['Guardar los móviles durante una hora.', 'Comprar teléfonos nuevos.', 'Ir al cine.'], 0, 'او پیشنهاد می‌کند یک ساعت بدون اعلان‌ها قدم بزنند.'),
    q('دیه‌گو در طول قدم‌زدن چه چیزی کشف می‌کند؟', '¿Qué descubre Diego durante el paseo?', ['Una pequeña librería.', 'Un restaurante cerrado.', 'Una estación antigua.'], 0, 'او یک کتاب‌فروشی کوچک پیدا می‌کند که قبلاً واردش نشده بود.'),
  ],
  'story-b1-llave-taller': [
    q('چه کسی کلید زنگ‌زده را به ایرنه می‌دهد؟', '¿Quién le entrega la llave a Irene?', ['Su madre.', 'Su abuelo.', 'Una vecina.'], 0, 'مادرش کلید و جعبهٔ عکس‌ها را به او می‌دهد.'),
    q('ایرنه در کشوی میز کار چه چیزی پیدا می‌کند؟', '¿Qué encuentra en el cajón?', ['Dibujos, medidas y una carta.', 'Dinero y joyas.', 'Un teléfono antiguo.'], 0, 'داخل کشو طرح مبلمان، اندازه‌ها و نامه‌ای خطاب به اوست.'),
    q('نامه چه پیامی دارد؟', '¿Qué quiere transmitir la carta?', ['Que puede construir algo propio.', 'Que debe vender las herramientas.', 'Que no debe volver al taller.'], 0, 'پدربزرگ می‌خواهد بداند او می‌تواند از صفر چیزی از خودش بسازد.'),
  ],
  'story-b1-estacion-pequena': [
    q('قطار به مقصد کدام شهر تأخیر دارد؟', '¿Hacia dónde va el tren retrasado?', ['A León.', 'A Sevilla.', 'A Valencia.'], 0, 'در پاراگراف نخست قطار به لئون معرفی می‌شود.'),
    q('زن چرا به لئون سفر می‌کند؟', '¿Por qué viaja Isabel a León?', ['Para presentar un proyecto educativo.', 'Para visitar a su hermana.', 'Para asistir a un concierto.'], 0, 'ایزابل برای ارائهٔ یک طرح آموزشی به لئون می‌رود.'),
    q('تأخیر قطار در پایان چه نتیجه‌ای دارد؟', '¿Qué les regala finalmente la espera?', ['Una conversación inesperada.', 'Un billete gratuito.', 'Una visita guiada.'], 0, 'با وجود ناخوشایند بودن تأخیر، آن‌ها گفت‌وگویی تازه پیدا می‌کنند.'),
  ],
  'story-b2-archivo-voces': [
    q('کلارا چه کاری را به عهده می‌گیرد؟', '¿Qué trabajo le encargan a Clara?', ['Digitalizar grabaciones de una emisora local.', 'Restaurar una pintura.', 'Diseñar una plaza.'], 0, 'او آرشیو ضبط‌های یک رادیوی محلی را دیجیتالی می‌کند.'),
    q('چه چیزی شک کلارا را برمی‌انگیزد؟', '¿Qué le hace sospechar que alguien intervino las cintas?', ['Hay fragmentos borrados antes de una entrevista.', 'Todas las fechas están escritas a mano.', 'La música suena demasiado baja.'], 0, 'بخش‌های حذف‌شده درست پیش از مصاحبه‌ها تصادفی به نظر نمی‌رسند.'),
    q('کلارا پیش از انتشار کشفش چه تصمیمی می‌گیرد؟', '¿Qué decide hacer antes de publicar el hallazgo?', ['Compararlo con documentos y explicar sus límites.', 'Publicarlo sin verificar nada.', 'Destruir las cintas originales.'], 0, 'او برای جلوگیری از اتهام ناعادلانه، اسناد را بررسی و محدودیت‌ها را روشن می‌کند.'),
  ],
  'story-b2-ciudad-escucha': [
    q('طرح نخست النا چه ویژگی‌هایی داشت؟', '¿Qué incluía el primer proyecto de Elena?', ['Bancos nuevos, buena iluminación y una zona peatonal.', 'Un centro comercial y un aparcamiento.', 'Una fuente y una pista de carreras.'], 0, 'طرح اولیه از نظر فنی بی‌نقص به نظر می‌رسید، اما نیاز واقعی مردم را نشان نمی‌داد.'),
    q('ساکنان برای چه چیزهایی نیازهای متفاوتی مطرح می‌کنند؟', '¿Qué necesidades mencionan los vecinos?', ['Sombra, espacio de descarga y un lugar seguro para jugar.', 'Más tiendas y una estación de metro.', 'Un escenario y una piscina.'], 0, 'سالمندان، مغازه‌داران و کودکان هر کدام نیاز متفاوتی دارند.'),
    q('النا در پایان دربارهٔ طراحی چه می‌فهمد؟', '¿Qué comprende Elena al final?', ['Que debe escuchar a quienes usan el espacio.', 'Que el diseño solo importa en los planos.', 'Que una plaza debe ser espectacular.'], 0, 'طراحی خوب باید با زندگی واقعی مردم و استفادهٔ آنان از فضا هماهنگ باشد.'),
  ],
  'story-b2-color-faltaba': [
    q('کلارا هنگام مرمت چه چیزی کشف می‌کند؟', '¿Qué descubre Clara al retirar la capa oscura?', ['Una franja de azul intenso.', 'Una firma moderna.', 'Una fotografía escondida.'], 0, 'زیر لایهٔ تیره، بخشی آبی از لباس ظاهر می‌شود.'),
    q('چرا رنگ خاکستری روی لباس اضافه شده بود؟', '¿Por qué se había añadido el gris?', ['Para adaptar el retrato al gusto de otra época.', 'Para reparar una grieta.', 'Para protegerlo de la luz.'], 0, 'مالک اثر می‌خواست پرتره را مطابق سلیقهٔ زمان خود تغییر دهد.'),
    q('کلارا چگونه با یافته‌اش برخورد می‌کند؟', '¿Qué actitud adopta Clara ante el descubrimiento?', ['Investiga antes de decidir y documenta el hallazgo.', 'Sigue limpiando sin analizar.', 'Oculta el color azul.'], 0, 'او پیش از اقدام بیشتر تحلیل می‌کند و نتیجه را با شواهد مستند می‌سازد.'),
  ],
  'story-b2-ultima-carta-faro': [
    q('دختر برای چه به فانوس دریایی بازمی‌گردد؟', '¿Para qué vuelve la protagonista al faro?', ['Para ordenar el archivo.', 'Para comprar un barco.', 'Para organizar un concierto.'], 0, 'خلاصهٔ داستان می‌گوید او برای مرتب‌کردن آرشیو بازمی‌گردد.'),
    q('در آرشیو چه چیزی پیدا می‌کند؟', '¿Qué encuentra entre los documentos?', ['Cartas que nunca llegaron a su destino.', 'Un mapa del tesoro.', 'Un diario de navegación reciente.'], 0, 'نامه‌هایی پیدا می‌کند که هرگز به گیرندگانشان نرسیده بودند.'),
    q('کدام مضمون به داستان نزدیک‌تر است؟', '¿Qué tema está más relacionado con la historia?', ['Los mensajes pendientes y la memoria.', 'La competición deportiva.', 'La vida en una granja.'], 0, 'نامه‌های نرسیده محور کشف و یادآوری در داستان‌اند.'),
  ],
  'story-b2-ciudad-olvido-llover': [
    q('در شهر چه اتفاق غیرعادی افتاده است؟', '¿Qué fenómeno ocurre en la ciudad?', ['Hace años que no llueve.', 'Nieva todos los días.', 'El sol nunca sale.'], 0, 'داستان شهری را توصیف می‌کند که سال‌ها باران در آن نباریده است.'),
    q('دختر جوان چه چیزی را در ضبط‌های قدیمی پیدا می‌کند؟', '¿Qué encuentra la joven en las grabaciones antiguas?', ['El sonido de la lluvia.', 'La voz de un alcalde.', 'Música de una fiesta.'], 0, 'او صدای باران را در فایل‌های ضبط‌شده کشف می‌کند.'),
    q('پس از این کشف، او چه کاری می‌کند؟', '¿Qué hace después de encontrar el sonido?', ['Investiga el secreto de la sequía.', 'Abandona la ciudad inmediatamente.', 'Borra las grabaciones.'], 0, 'او با دنبال کردن صدا، راز خشک‌شدن آسمان را پیگیری می‌کند.'),
  ],
  'story-b2-mapa-decisiones': [
    q('نقشهٔ قدیمی چه چیزی را نشان می‌دهد؟', '¿Qué representa el mapa antiguo?', ['Decisiones que la gente había descartado.', 'Las rutas de los trenes.', 'Los límites de una ciudad.'], 0, 'به‌جای خیابان، انتخاب‌هایی را نشان می‌دهد که مردم از آن‌ها صرف‌نظر کرده‌اند.'),
    q('چه کسی نقشه را پیدا می‌کند؟', '¿Quién encuentra el mapa?', ['Irene, la sobrina de la dueña.', 'El último farero.', 'Un marinero del pueblo.'], 0, 'ایرنه پس از به‌دست آوردن کلیدهای مغازهٔ عتیقه‌فروشی خاله‌اش، میان وسایل مغازه نقشه را پیدا می‌کند.'),
    q('کدام ایده به مضمون داستان نزدیک‌تر است؟', '¿Qué idea refleja mejor el relato?', ['Las decisiones y las posibilidades que dejamos atrás.', 'La importancia de memorizar direcciones.', 'La construcción de carreteras nuevas.'], 0, 'نقشه استعاره‌ای از انتخاب‌های زندگی و راه‌های کنارگذاشته‌شده است.'),
  ],
  'story-a1-luz-bosque': [
    q('آلبا در جنگل چه چیزی پیدا می‌کند؟', '¿Qué encuentra Alba?', ['Una caja de madera.', 'Una bicicleta.', 'Un libro.'], 0, 'او جعبه‌ای چوبی کنار درخت پیدا می‌کند.'),
    q('چه حیوانی از پشت سنگ بیرون می‌آید؟', '¿Qué animal aparece?', ['Un zorro.', 'Un lobo.', 'Un conejo.'], 0, 'روباهی از پشت سنگ بیرون می‌آید.'),
    q('درون جعبه چه چیزی قرار دارد؟', '¿Qué hay dentro de la caja?', ['Una moneda antigua.', 'Una pequeña lámpara.', 'Una llave de oro.'], 1, 'در پایان داستان آمده است که داخل جعبه یک چراغ کوچک قرار دارد.'),
  ],
  'story-a2-tren-luna': [
    q('دانیل چه ساعتی به ایستگاه می‌رسد؟', '¿A qué hora llega Daniel?', ['A las diez.', 'A las once y media.', 'A medianoche.'], 1, 'او ساعت یازده‌ونیم به ایستگاه می‌رسد.'),
    q('قطار مسافران را به کجا می‌برد؟', '¿Adónde lleva el tren a cada pasajero?', ['Al lugar que necesita recordar.', 'A la capital.', 'A la playa.'], 0, 'مسئول قطار می‌گوید هرکس را به جایی می‌برد که باید به یاد بیاورد.'),
    q('دانیل هنگام سپیده‌دم در جیبش چه چیزی پیدا می‌کند؟', '¿Qué encuentra Daniel en su bolsillo al amanecer?', ['Una fotografía antigua de su hermana y él.', 'Un billete de vuelta a la capital.', 'Un reloj de oro.'], 0, 'در پایان داستان او عکسی قدیمی از خودش و خواهرش را در جیبش پیدا می‌کند.'),
  ],
  'story-b1-jardin-silencioso': [
    q('چرا در باغ صدای پرندگان شنیده نمی‌شد؟', '¿Por qué no llegaba suficiente agua a los árboles?', ['Porque una tubería estaba bloqueada.', 'Porque Marina cortó los árboles.', 'Porque el estanque estaba lleno.'], 0, 'لوله‌ای مسدود شده بود و آب به ریشه‌ها نمی‌رسید.'),
    q('پس از تعمیر لوله چه اتفاقی افتاد؟', '¿Qué ocurrió después de reparar la tubería?', ['Volvieron los pájaros.', 'El jardín se cerró.', 'Llegó una tormenta.'], 0, 'چند روز بعد پرندگان به باغ برگشتند.'),
    q('کتابدار چه کمکی به مارینا می‌کند؟', '¿Qué ayuda ofrece el bibliotecario a Marina?', ['Conoce a un fontanero del barrio.', 'Compra plantas nuevas.', 'Limpia el estanque sin ayuda.'], 0, 'کتابدار یک لوله‌کش محلی را می‌شناسد و او را به مارینا معرفی می‌کند.'),
  ],
  'story-b2-casa-espejos': [
    q('الویرا در آینه‌ها چه چیزی پیدا می‌کند؟', '¿Qué esconden los espejos?', ['Notas y recuerdos.', 'Joyas antiguas.', 'Mapas de la ciudad.'], 0, 'هر آینه یادداشتی دربارهٔ خاطره یا حرفی ناگفته پنهان کرده بود.'),
    q('الویرا در نهایت با خانه چه می‌کند؟', '¿Qué decide hacer Elvira con la casa?', ['Restaurarla y abrirla al público.', 'Venderla inmediatamente.', 'Convertirla en una tienda.'], 0, 'او تصمیم می‌گیرد خانه را مرمت کند و برای بازدید عموم باز کند.'),
    q('طبق جملهٔ روی قاب، آینه‌ها چه چیزی را نشان می‌دهند؟', 'Según la frase del marco, ¿qué muestran los espejos?', ['Lo que intentamos olvidar.', 'Solo el rostro perfecto del visitante.', 'La fecha exacta de cada viaje.'], 0, 'روی قاب نوشته شده بود که آن‌ها چیزی را نشان می‌دهند که تلاش می‌کنیم فراموش کنیم.'),
  ],
};

export function getReadingQuestionsForStory(story: StoryItem): ReadingQuestion[] {
  const supplied = Array.isArray(story.readingQuestions)
    ? story.readingQuestions.filter((item) =>
        item &&
        typeof item.questionFa === 'string' && item.questionFa.trim() &&
        typeof item.questionEs === 'string' && item.questionEs.trim() &&
        Array.isArray(item.options) && item.options.length >= 2 &&
        item.options.every((option) => typeof option === 'string' && option.trim()) &&
        new Set(item.options).size === item.options.length &&
        Number.isInteger(item.correctIndex) && item.correctIndex >= 0 &&
        item.correctIndex < item.options.length
      )
    : [];
  const existing: QuestionDraft[] = supplied.length
    ? supplied.map(({ id: _id, ...item }) => item)
    : BANK[story.id] || [];
  const targetQuestionCount = 8;
  const needed = Math.max(0, targetQuestionCount - existing.length);
  const paragraphs = story.paragraphs
    .map((paragraph, index) => ({
      index,
      es: paragraph.es.trim().split(/(?<=[.!?¿¡])\s+/)[0]?.trim().slice(0, 180) || '',
      fa: paragraph.fa.trim(),
    }))
    .filter((paragraph) => paragraph.es && paragraph.fa);

  if (needed === 0) {
    return existing.map((item, index) => ({ ...item, id: `${story.id}-reading-${index + 1}` }));
  }

  // Very short or user-imported stories still get three grounded checks.
  if (paragraphs.length < 3) {
    const shortParagraphs = story.paragraphs
      .map((item) => ({ es: item.es.trim(), fa: item.fa.trim() }))
      .filter((item) => item.es.length > 0);
    if (!shortParagraphs.length) return existing.map((item, index) => ({ ...item, id: `${story.id}-reading-${index + 1}` }));

    const segments = shortParagraphs.flatMap((paragraph, paragraphIndex) =>
      paragraph.es
        .split(/(?<=[.!?¿¡])\s+/)
        .map((es) => es.trim())
        .filter(Boolean)
        .map((es) => ({ es, fa: paragraph.fa, paragraphIndex }))
    );
    let excerpts = segments;
    if (excerpts.length < 3) {
      const source = shortParagraphs.map((item) => item.es).join(' ').replace(/\s+/g, ' ').trim();
      const words = source.split(' ').filter(Boolean);
      if (words.length < 3) return existing.map((item, index) => ({ ...item, id: `${story.id}-reading-${index + 1}` }));
      const chunkSize = Math.ceil(words.length / 3);
      excerpts = [0, 1, 2].map((index) => ({
        es: words.slice(index * chunkSize, index === 2 ? words.length : (index + 1) * chunkSize).join(' '),
        fa: shortParagraphs[Math.min(index, shortParagraphs.length - 1)].fa,
        paragraphIndex: Math.min(index, shortParagraphs.length - 1),
      })).filter((item) => item.es.length > 0);
    }
    if (excerpts.length < 3) return existing.map((item, index) => ({ ...item, id: `${story.id}-reading-${index + 1}` }));

    const positions = [0, Math.floor((excerpts.length - 1) / 2), excerpts.length - 1];
    const selected = positions.map((position) => excerpts[position]);
    const options = selected.map((item) =>
      item.es.length > 138 ? item.es.slice(0, 135).trimEnd() + '…' : item.es
    );
    if (new Set(options).size !== 3) return existing.map((item, index) => ({ ...item, id: `${story.id}-reading-${index + 1}` }));

    const prompts = [
      { fa: 'کدام عبارت از آغاز داستان آمده است؟', es: '¿Qué fragmento pertenece al comienzo de la historia?' },
      { fa: 'کدام عبارت به بخش میانی داستان مربوط است؟', es: '¿Qué fragmento corresponde a la parte central?' },
      { fa: 'کدام عبارت پایان داستان را نشان می‌دهد؟', es: '¿Qué fragmento corresponde al final de la historia?' },
    ];
    return prompts.map((prompt, index) => ({
      id: `${story.id}-reading-${index + 1}`,
      questionFa: prompt.fa,
      questionEs: prompt.es,
      options,
      correctIndex: index,
      explanationFa: selected[index].fa || 'این عبارت مستقیماً از متن داستان انتخاب شده است.',
    }));
  }

  const generatedPool: QuestionDraft[] = [];
  const buildOptions = (
    questionFa: string,
    questionEs: string,
    correct: string,
    distractors: string[],
    explanationFa: string,
    rotation: number
  ): QuestionDraft | null => {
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

  if (generatedPool.length === 0) {
    return existing.map((item, index) => ({ ...item, id: `${story.id}-reading-${index + 1}` }));
  }
  const count = Math.min(needed, generatedPool.length);
  const selected = Array.from({ length: count }, (_, index) =>
    generatedPool[Math.min(generatedPool.length - 1, Math.floor(((index + 0.5) * generatedPool.length) / count))]
  );
  return [...existing, ...selected].map((item, index) => ({
    ...item,
    id: `${story.id}-reading-${index + 1}`,
  }));
}
