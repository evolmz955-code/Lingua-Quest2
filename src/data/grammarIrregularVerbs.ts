export interface IrregularVerbEntry {
  infinitive: string;
  meaningFa: string;
  formsEs: string;
  noteFa?: string;
}

export interface IrregularVerbGroup {
  titleFa: string;
  ruleFa: string;
  ruleEs?: string;
  entries: IrregularVerbEntry[];
}

export interface IrregularVerbGuide {
  titleFa: string;
  introFa: string;
  groups: IrregularVerbGroup[];
}

const IRREGULAR_PARTICIPLES_ENTRIES: IrregularVerbEntry[] = [
  { infinitive: 'abrir', meaningFa: 'باز کردن', formsEs: 'abierto' },
  { infinitive: 'cubrir', meaningFa: 'پوشاندن', formsEs: 'cubierto', noteFa: 'مشتقات: descubrir → descubierto' },
  { infinitive: 'decir', meaningFa: 'گفتن', formsEs: 'dicho', noteFa: 'مشتقات: predecir → predicho · contradecir → contradicho' },
  { infinitive: 'escribir', meaningFa: 'نوشتن', formsEs: 'escrito', noteFa: 'مشتقات: describir → descrito · inscribir → inscrito' },
  { infinitive: 'hacer', meaningFa: 'انجام دادن / ساختن', formsEs: 'hecho', noteFa: 'مشتقات: deshacer → deshecho · rehacer → rehecho · satisfacer → satisfecho' },
  { infinitive: 'morir', meaningFa: 'مردن', formsEs: 'muerto' },
  { infinitive: 'poner', meaningFa: 'گذاشتن', formsEs: 'puesto', noteFa: 'مشتقات: proponer → propuesto · suponer → supuesto · exponer → expuesto · componer → compuesto · disponer → dispuesto · oponer → opuesto' },
  { infinitive: 'resolver', meaningFa: 'حل کردن', formsEs: 'resuelto', noteFa: 'مشتق: absolver → absuelto' },
  { infinitive: 'romper', meaningFa: 'شکستن', formsEs: 'roto' },
  { infinitive: 'ver', meaningFa: 'دیدن', formsEs: 'visto', noteFa: 'مشتقات: prever → previsto · entrever → entrevisto' },
  { infinitive: 'volver', meaningFa: 'برگشتن', formsEs: 'vuelto', noteFa: 'مشتقات: devolver → devuelto · envolver → envuelto · revolver → revuelto' },
  { infinitive: 'pudrir / podrir', meaningFa: 'پوسیدن', formsEs: 'podrido' },
];

const DOUBLE_PARTICIPLES_ENTRIES: IrregularVerbEntry[] = [
  { infinitive: 'freír', meaningFa: 'سرخ کردن', formsEs: 'freído / frito', noteFa: 'در اسپانیای محاوره «frito» بسیار رایج‌تر است (patatas fritas).' },
  { infinitive: 'imprimir', meaningFa: 'چاپ کردن', formsEs: 'imprimido / impreso', noteFa: 'در زمان‌های مرکب هر دو صورت درست‌اند؛ در نقش صفت، impreso در اسپانیا رایج‌تر است، اما imprimido نیز صورت معتبر participio است.' },
  { infinitive: 'proveer', meaningFa: 'تأمین کردن', formsEs: 'proveído / provisto', noteFa: 'در زمان‌های مرکب هر دو صورت مجازند؛ در کاربرد وصفی، provisto رایج‌تر است.' },
];

const FUTURO_CONDICIONAL_STEMS = (endingNoteFa: string): IrregularVerbEntry[] => [
  { infinitive: 'caber', meaningFa: 'جا شدن', formsEs: 'cabr-', noteFa: `حذف e از مصدر · ${endingNoteFa}` },
  { infinitive: 'haber', meaningFa: 'داشتن (کمکی) / وجود داشتن', formsEs: 'habr-', noteFa: 'حذف e از مصدر' },
  { infinitive: 'poder', meaningFa: 'توانستن', formsEs: 'podr-', noteFa: 'حذف e از مصدر' },
  { infinitive: 'querer', meaningFa: 'خواستن', formsEs: 'querr-', noteFa: 'حذف e (دو r پشت سر هم)' },
  { infinitive: 'saber', meaningFa: 'دانستن', formsEs: 'sabr-', noteFa: 'حذف e از مصدر' },
  { infinitive: 'poner', meaningFa: 'گذاشتن', formsEs: 'pondr-', noteFa: 'جایگزینی e با d · مشتقات: proponer, suponer, exponer, componer, disponer, oponer' },
  { infinitive: 'salir', meaningFa: 'خارج شدن', formsEs: 'saldr-', noteFa: 'جایگزینی i با d · مشتق: sobresalir → sobresaldr-' },
  { infinitive: 'tener', meaningFa: 'داشتن', formsEs: 'tendr-', noteFa: 'جایگزینی e با d · مشتقات: mantener, obtener, contener, detener, retener, sostener, entretener' },
  { infinitive: 'valer', meaningFa: 'ارزش داشتن', formsEs: 'valdr-', noteFa: 'جایگزینی e با d · مشتق: equivaler → equivaldr-' },
  { infinitive: 'venir', meaningFa: 'آمدن', formsEs: 'vendr-', noteFa: 'جایگزینی i با d · مشتقات: prevenir, convenir, intervenir, provenir, devenir' },
  { infinitive: 'decir', meaningFa: 'گفتن', formsEs: 'dir-', noteFa: 'ریشه کوتاه‌شده · مشتقات: predecir → predir-, contradecir → contradir-' },
  { infinitive: 'hacer', meaningFa: 'انجام دادن / ساختن', formsEs: 'har-', noteFa: 'ریشه کوتاه‌شده · مشتقات: deshacer → deshar-, rehacer → rehar-, satisfacer → satisfar-' },
];

const INDEFINIDO_IRREGULARS_GROUPS: IrregularVerbGroup[] = [
  {
    titleFa: 'افعال کاملاً بی‌قاعده (ser / ir / dar / ver)',
    ruleFa: 'دقت کنید صرف «ser» و «ir» در گذشته ساده کاملاً یکسان است و فقط از بافت جمله تشخیص داده می‌شوند. همچنین dar و ver در این زمان هیچ آکسانی نمی‌گیرند.',
    entries: [
      { infinitive: 'ser / ir', meaningFa: 'بودن / رفتن', formsEs: 'fui, fuiste, fue, fuimos, fuisteis, fueron' },
      { infinitive: 'dar', meaningFa: 'دادن', formsEs: 'di, diste, dio, dimos, disteis, dieron', noteFa: 'بدون آکسان' },
      { infinitive: 'ver', meaningFa: 'دیدن', formsEs: 'vi, viste, vio, vimos, visteis, vieron', noteFa: 'بدون آکسان' },
    ],
  },
  {
    titleFa: 'گروه ریشه با U و UV',
    ruleFa: 'پسوندهای مشترک بدون آکسان:',
    ruleEs: '-e, -iste, -o, -imos, -isteis, -ieron',
    entries: [
      { infinitive: 'estar', meaningFa: 'بودن (مکان/حالت)', formsEs: 'estuv- → estuve, estuviste, estuvo, estuvimos, estuvisteis, estuvieron' },
      { infinitive: 'andar', meaningFa: 'راه رفتن', formsEs: 'anduv- → anduve, anduviste, anduvo, anduvimos, anduvisteis, anduvieron' },
      { infinitive: 'tener', meaningFa: 'داشتن', formsEs: 'tuv- → tuve, tuviste, tuvo, tuvimos, tuvisteis, tuvieron', noteFa: 'مشتقات: mantener, obtener, detener, contener, sostener, retener' },
      { infinitive: 'haber', meaningFa: 'وجود داشتن / کمکی', formsEs: 'hub- → hube, hubiste, hubo, hubimos, hubisteis, hubieron', noteFa: 'غیرشخصی: hubo (وجود داشت)' },
      { infinitive: 'poder', meaningFa: 'توانستن', formsEs: 'pud- → pude, pudiste, pudo, pudimos, pudisteis, pudieron' },
      { infinitive: 'poner', meaningFa: 'گذاشتن', formsEs: 'pus- → puse, pusiste, puso, pusimos, pusisteis, pusieron', noteFa: 'مشتقات: proponer, suponer, exponer, componer, disponer, oponer' },
      { infinitive: 'saber', meaningFa: 'دانستن', formsEs: 'sup- → supe, supiste, supo, supimos, supisteis, supieron' },
      { infinitive: 'caber', meaningFa: 'جا شدن', formsEs: 'cup- → cupe, cupiste, cupo, cupimos, cupisteis, cupieron' },
    ],
  },
  {
    titleFa: 'گروه ریشه با I و J',
    ruleFa: 'در گروه J سوم شخص جمع به‌جای «-ieron» به «-eron» ختم می‌شود (dijeron، trajeron، condujeron). همچنین در hacer، سوم شخص مفرد «hizo» است.',
    entries: [
      { infinitive: 'hacer', meaningFa: 'انجام دادن / ساختن', formsEs: 'hic- / hiz- → hice, hiciste, hizo, hicimos, hicisteis, hicieron', noteFa: 'مشتقات: deshacer, rehacer, satisfacer (satisfizo)' },
      { infinitive: 'querer', meaningFa: 'خواستن', formsEs: 'quis- → quise, quisiste, quiso, quisimos, quisisteis, quisieron' },
      { infinitive: 'venir', meaningFa: 'آمدن', formsEs: 'vin- → vine, viniste, vino, vinimos, vinisteis, vinieron', noteFa: 'مشتقات: prevenir, convenir, intervenir, provenir' },
      { infinitive: 'decir', meaningFa: 'گفتن', formsEs: 'dij- → dije, dijiste, dijo, dijimos, dijisteis, dijeron', noteFa: 'مشتقات: predecir, contradecir, bendecir, maldecir' },
      { infinitive: 'traer', meaningFa: 'آوردن', formsEs: 'traj- → traje, trajiste, trajo, trajimos, trajisteis, trajeron', noteFa: 'مشتقات: atraer, distraer, extraer, contraer, retraer' },
      { infinitive: 'conducir (-ducir)', meaningFa: 'رانندگی کردن / هدایت کردن', formsEs: 'conduj- → conduje, condujiste, condujo, condujimos, condujisteis, condujeron', noteFa: 'همه افعال -ducir: producir, traducir, reducir, introducir, deducir' },
    ],
  },
  {
    titleFa: 'تغییر حرف صدادار در افعال -ir و تغییر املایی',
    ruleFa: 'در افعال -ir با تغییر ریشه، فقط در سوم شخص مفرد و جمع تغییر رخ می‌دهد. افعال -car/-gar/-zar فقط در اول شخص مفرد (yo) تغییر املایی دارند.',
    entries: [
      { infinitive: 'pedir (e → i)', meaningFa: 'درخواست کردن / سفارش دادن', formsEs: 'pedí, pediste, pidió, pedimos, pedisteis, pidieron', noteFa: 'هم‌الگو: seguir, conseguir, elegir, repetir, servir, vestir, sentir (sintió), preferir (prefirió), mentir (mintió), divertir (divirtió), convertir (convirtió), reír (rio), sonreír (sonrio). در گذشتهٔ ساده، این دو شکل طبق املای معیار بدون تکیه نوشته می‌شوند: rio و sonrio؛ با حال سادهٔ río و sonrío اشتباه نشوند.' },
      { infinitive: 'dormir / morir (o → u)', meaningFa: 'خوابیدن / مردن', formsEs: 'dormí, dormiste, durmió, dormimos, dormisteis, durmieron · murió, murieron' },
      { infinitive: 'leer / oír / caer / creer / construir (i → y)', meaningFa: 'خواندن / شنیدن / افتادن / باور داشتن / ساختن', formsEs: 'leyó / leyeron · oyó / oyeron · cayó / cayeron · creyó / creyeron · construyó / construyeron', noteFa: 'هم‌الگو: destruir, concluir, incluir, sustituir, distribuir' },
      { infinitive: '-car / -gar / -zar (فقط yo)', meaningFa: 'حفظ صدای تلفظ در اول شخص مفرد', formsEs: 'buscar → busqué · llegar → llegué · empezar → empecé', noteFa: 'سایر نمونه‌ها: tocar → toqué · pagar → pagué · jugar → jugué · almorzar → almorcé · cruzar → crucé' },
    ],
  },
];

const IMPERFECTO_SUBJUNTIVO_ENTRIES: IrregularVerbEntry[] = [
  { infinitive: 'ser / ir', meaningFa: 'بودن / رفتن', formsEs: 'fuera / fuese, fueras, fuera, fuéramos, fuerais, fueran' },
  { infinitive: 'estar', meaningFa: 'بودن (مکان/حالت)', formsEs: 'estuviera / estuviese ... estuviéramos' },
  { infinitive: 'tener', meaningFa: 'داشتن', formsEs: 'tuviera / tuviese ... (+ مشتقات: mantuviera, obtuviera, detuviera)' },
  { infinitive: 'andar', meaningFa: 'راه رفتن', formsEs: 'anduviera / anduviese ...' },
  { infinitive: 'haber', meaningFa: 'کمکی / وجود داشتن', formsEs: 'hubiera / hubiese ... hubiéramos' },
  { infinitive: 'poder', meaningFa: 'توانستن', formsEs: 'pudiera / pudiese ... pudiéramos' },
  { infinitive: 'poner', meaningFa: 'گذاشتن', formsEs: 'pusiera / pusiese ... (+ propusiera, supusiera, expusiera)' },
  { infinitive: 'saber', meaningFa: 'دانستن', formsEs: 'supiera / supiese ...' },
  { infinitive: 'caber', meaningFa: 'جا شدن', formsEs: 'cupiera / cupiese ...' },
  { infinitive: 'hacer', meaningFa: 'انجام دادن / ساختن', formsEs: 'hiciera / hiciese ... (+ deshiciera, rehiciera, satisficiera)' },
  { infinitive: 'querer', meaningFa: 'خواستن', formsEs: 'quisiera / quisiese ...' },
  { infinitive: 'venir', meaningFa: 'آمدن', formsEs: 'viniera / viniese ... (+ previniera, conviniera, interviniera)' },
  { infinitive: 'decir', meaningFa: 'گفتن', formsEs: 'dijera / dijese ... dijéramos (بدون i)' },
  { infinitive: 'traer', meaningFa: 'آوردن', formsEs: 'trajera / trajese ... (بدون i، + atrajera, distrajera, extrajera)' },
  { infinitive: 'conducir (-ducir)', meaningFa: 'رانندگی کردن / تولید کردن', formsEs: 'condujera / condujese ... (produjera, tradujera, redujera)' },
  { infinitive: 'dar', meaningFa: 'دادن', formsEs: 'diera / diese, dieras, diera, diéramos, dierais, dieran' },
  { infinitive: 'ver', meaningFa: 'دیدن', formsEs: 'viera / viese ...' },
  { infinitive: 'pedir / dormir / leer / oír', meaningFa: 'افعال تغییر ریشه در Indefinido', formsEs: 'pidiera · sintiera · prefiriera · durmiera · muriera · leyera · oyera · cayera · construyera' },
];

export const GRAMMAR_IRREGULAR_VERBS: Record<string, IrregularVerbGuide> = {
  'gr-a1-ser-estar': {
    titleFa: 'افعال بی‌قاعدهٔ زمان حال و صرف کامل ser / estar',
    introFa: 'در زمان حال ساده (Presente de Indicativo)، دو فعل پایهٔ ser و estar کاملاً بی‌قاعده هستند. در ادامه صرف کامل این دو فعل و مهم‌ترین گروه‌های افعال بی‌قاعده زمان حال آورده شده تا در همان قدم اول کل نقشه را در اختیار داشته باشی.',
    groups: [
      {
        titleFa: 'صرف کامل ser و estar در زمان حال',
        ruleFa: 'دقت کنید در فعل estar، تمام صیغه‌ها به‌جز yo و nosotros/as دارای آکسان روی حرف a هستند.',
        entries: [
          { infinitive: 'ser', meaningFa: 'بودن (هویت/ماهیت)', formsEs: 'soy, eres, es, somos, sois, son' },
          { infinitive: 'estar', meaningFa: 'بودن (مکان/حالت)', formsEs: 'estoy, estás, está, estamos, estáis, están' },
        ],
      },
      {
        titleFa: 'مهم‌ترین افعال تماماً بی‌قاعده و با yo بی‌قاعده در حال ساده',
        ruleFa: 'این افعال در اول شخص مفرد یا کل صرف زمان حال از الگوی باقاعده پیروی نمی‌کنند و برای تمام مکالمات روزمره ضروری‌اند.',
        entries: [
          { infinitive: 'ir', meaningFa: 'رفتن', formsEs: 'voy, vas, va, vamos, vais, van' },
          { infinitive: 'haber', meaningFa: 'کمکی / وجود داشتن', formsEs: 'he, has, ha, hemos, habéis, han · غیرشخصی: hay' },
          { infinitive: 'dar', meaningFa: 'دادن', formsEs: 'doy, das, da, damos, dais, dan' },
          { infinitive: 'saber', meaningFa: 'دانستن', formsEs: 'sé, sabes, sabe, sabemos, sabéis, saben' },
          { infinitive: 'ver', meaningFa: 'دیدن', formsEs: 'veo, ves, ve, vemos, veis, ven' },
          { infinitive: 'caber', meaningFa: 'جا شدن', formsEs: 'quepo, cabes, cabe, cabemos, cabéis, caben' },
          { infinitive: 'hacer', meaningFa: 'انجام دادن / ساختن', formsEs: 'hago, haces, hace ...', noteFa: 'گروه yo-go' },
          { infinitive: 'poner', meaningFa: 'گذاشتن', formsEs: 'pongo, pones, pone ...', noteFa: 'مشتقات: proponer, suponer, exponer, componer' },
          { infinitive: 'salir', meaningFa: 'خارج شدن', formsEs: 'salgo, sales, sale ...' },
          { infinitive: 'valer', meaningFa: 'ارزش داشتن', formsEs: 'valgo, vales, vale ...' },
          { infinitive: 'traer / caer', meaningFa: 'آوردن / افتادن', formsEs: 'traigo, traes ... · caigo, caes ...' },
          { infinitive: 'oír', meaningFa: 'شنیدن', formsEs: 'oigo, oyes, oye, oímos, oís, oyen' },
          { infinitive: 'tener / venir / decir', meaningFa: 'داشتن / آمدن / گفتن', formsEs: 'tengo, tienes... · vengo, vienes... · digo, dices...', noteFa: 'هم بی‌قاعده در yo و هم تغییر صدادار' },
          { infinitive: 'conocer / parecer / conducir (-cer/-cir)', meaningFa: 'شناختن / به‌نظر رسیدن / راندن', formsEs: 'conozco · parezco · conduzco · traduzco · produzco', noteFa: 'اضافه شدن z قبل از c در اول شخص مفرد' },
          { infinitive: 'construir / incluir (-uir)', meaningFa: 'ساختن / شامل شدن', formsEs: 'construyo, construyes, construye, construimos, construís, construyen' },
        ],
      },
      {
        titleFa: 'افعال تغییر ریشه در حال ساده (فقط در yo/tú/él/ellos)',
        ruleFa: 'در صیغه‌های nosotros و vosotros ریشه دست‌نخورده می‌ماند (شکل چکمه / boot verbs).',
        entries: [
          { infinitive: 'e → ie', meaningFa: 'تغییر e به ie', formsEs: 'querer (quiero) · pensar (pienso) · empezar (empiezo) · cerrar (cierro) · entender (entiendo) · perder (pierdo) · sentir (siento) · preferir (prefiero) · mentir (miento) · comenzar (comienzo)' },
          { infinitive: 'o / u → ue', meaningFa: 'تغییر o و u به ue', formsEs: 'poder (puedo) · volver (vuelvo) · dormir (duermo) · morir (muero) · encontrar (encuentro) · recordar (recuerdo) · contar (cuento) · costar (cuesta) · jugar (juego)' },
          { infinitive: 'e → i', meaningFa: 'تغییر e به i', formsEs: 'pedir (pido) · seguir (sigo) · conseguir (consigo) · elegir (elijo) · repetir (repito) · servir (sirvo) · vestir (visto) · reír (río)' },
        ],
      },
    ],
  },

  'gr-a2-perfecto-indefinido': {
    titleFa: 'افعال بی‌قاعدهٔ Pretérito Perfecto',
    introFa: 'Pretérito Perfecto با haber در زمان حال و participio ساخته می‌شود. در شکل‌های مرکب با haber، participio تغییر جنس و شمار نمی‌کند. بنابراین مهم‌ترین بی‌قاعدگی‌ها در خود participio هستند؛ صورت‌های رایج و دوگانه را در ادامه ببین.',
    groups: [
      {
        titleFa: 'اسم‌های مفعول بی‌قاعده (Participios)',
        ruleFa: 'در همهٔ صیغه‌ها پس از haber شکل participio ثابت می‌ماند: he escrito، has escrito، han escrito.',
        entries: IRREGULAR_PARTICIPLES_ENTRIES,
      },
      {
        titleFa: 'Participios دوگانه',
        ruleFa: 'برخی افعال دو صورت معتبر دارند؛ انتخاب آن‌ها به بافت و کاربرد فعلی/وصفی بستگی دارد.',
        entries: DOUBLE_PARTICIPLES_ENTRIES,
      },
    ],
  },

  'gr-a2-indefinido': {
    titleFa: 'افعال بی‌قاعدهٔ Pretérito Indefinido',
    introFa: 'در گذشتهٔ ساده، گروه‌هایی از افعال ریشهٔ ویژه، صرف کاملاً بی‌قاعده، تغییر ریشه در افعال -ir یا تغییر املایی دارند. ریشه‌های اصلی و صرف کامل هر گروه را همراه با مثال یاد بگیر.',
    groups: [
      {
        titleFa: 'گروه‌های اصلی افعال بی‌قاعده',
        ruleFa: 'ser و ir در این زمان صرف یکسان دارند؛ بسیاری از ریشه‌های بی‌قاعده پسوندهای بدون آکسان -e، -iste، -o، -imos، -isteis، -ieron می‌گیرند. در گروه j، سوم‌شخص جمع به -eron ختم می‌شود.',
        entries: [
          { infinitive: 'ser / ir', meaningFa: 'بودن / رفتن', formsEs: 'fui, fuiste, fue, fuimos, fuisteis, fueron' },
          { infinitive: 'estar', meaningFa: 'بودن (حالت/مکان)', formsEs: 'estuve, estuviste, estuvo, estuvimos, estuvisteis, estuvieron' },
          { infinitive: 'tener', meaningFa: 'داشتن', formsEs: 'tuve, tuviste, tuvo, tuvimos, tuvisteis, tuvieron' },
          { infinitive: 'hacer', meaningFa: 'انجام دادن', formsEs: 'hice, hiciste, hizo, hicimos, hicisteis, hicieron' },
          { infinitive: 'poder', meaningFa: 'توانستن', formsEs: 'pude, pudiste, pudo, pudimos, pudisteis, pudieron' },
          { infinitive: 'poner', meaningFa: 'گذاشتن', formsEs: 'puse, pusiste, puso, pusimos, pusisteis, pusieron' },
          { infinitive: 'venir', meaningFa: 'آمدن', formsEs: 'vine, viniste, vino, vinimos, vinisteis, vinieron' },
          { infinitive: 'querer', meaningFa: 'خواستن', formsEs: 'quise, quisiste, quiso, quisimos, quisisteis, quisieron' },
          { infinitive: 'decir', meaningFa: 'گفتن', formsEs: 'dije, dijiste, dijo, dijimos, dijisteis, dijeron' },
          { infinitive: 'traer', meaningFa: 'آوردن', formsEs: 'traje, trajiste, trajo, trajimos, trajisteis, trajeron' },
        ],
      },
      {
        titleFa: 'تغییر ریشه در سوم‌شخص افعال -ir',
        ruleFa: 'در برخی افعال -ir، تغییر ریشه فقط در سوم‌شخص مفرد و جمع رخ می‌دهد: e → i یا o → u.',
        entries: [
          { infinitive: 'pedir', meaningFa: 'درخواست کردن', formsEs: 'pedí, pediste, pidió, pedimos, pedisteis, pidieron' },
          { infinitive: 'dormir', meaningFa: 'خوابیدن', formsEs: 'dormí, dormiste, durmió, dormimos, dormisteis, durmieron' },
          { infinitive: 'sentir', meaningFa: 'احساس کردن', formsEs: 'sentí, sentiste, sintió, sentimos, sentisteis, sintieron' },
        ],
      },
      {
        titleFa: 'تغییر املایی و شکل‌های بدون آکسان',
        ruleFa: 'برای حفظ صدا در اول‌شخص مفرد: -car → -qué، -gar → -gué، -zar → -cé. شکل‌های fui، fue، dio و vio آکسان نمی‌گیرند.',
        entries: [
          { infinitive: 'buscar / llegar / empezar', meaningFa: 'جست‌وجو کردن / رسیدن / شروع کردن', formsEs: 'busqué · llegué · empecé' },
          { infinitive: 'dar / ver', meaningFa: 'دادن / دیدن', formsEs: 'di, diste, dio, dimos, disteis, dieron · vi, viste, vio, vimos, visteis, vieron', noteFa: 'dio و vio بدون آکسان نوشته می‌شوند.' },
        ],
      },
      ...INDEFINIDO_IRREGULARS_GROUPS,
    ],
  },

  'gr-b1-preterito-imperfecto': {
    titleFa: 'تمام افعال بی‌قاعدهٔ Pretérito Imperfecto (فقط ۳ فعل!)',
    introFa: 'خوشبختانه Pretérito Imperfecto منظم‌ترین زمان اسپانیایی است و در کل زبان فقط و فقط ۳ فعل بی‌قاعده دارد! اگر با گذشته ساده (Indefinido) قاطی‌شان نکنی، این بخش بی‌دردسرترین زمان اسپانیایی است.',
    groups: [
      {
        titleFa: '۳ فعل بی‌قاعدهٔ کل زبان در Imperfecto',
        ruleFa: 'هیچ فعل بی‌قاعده دیگری در کل Pretérito Imperfecto وجود ندارد! دقت کنید فقط اول شخص جمع (nosotros) آکسان می‌گیرد.',
        entries: [
          { infinitive: 'ser', meaningFa: 'بودن', formsEs: 'era, eras, era, éramos, erais, eran' },
          { infinitive: 'ir', meaningFa: 'رفتن', formsEs: 'iba, ibas, iba, íbamos, ibais, iban' },
          { infinitive: 'ver', meaningFa: 'دیدن', formsEs: 'veía, veías, veía, veíamos, veíais, veían', noteFa: 'روی حرف í در تمام صیغه‌ها آکسان دارد' },
        ],
      },
      {
        titleFa: 'مقایسه سریع با حالت غیرشخصی و مشتقات',
        ruleFa: 'افعال پرکاربرد دیگر مثل haber، tener، hacer، poder، decir و estar در Imperfecto کاملاً باقاعده صرف می‌شوند.',
        entries: [
          { infinitive: 'haber (وجود داشت)', meaningFa: 'حالت غیرشخصی پیوسته', formsEs: 'había (کاملاً باقاعده)', noteFa: 'در مقابل Indefinido: hubo' },
          { infinitive: 'prever / entrever', meaningFa: 'مشتقات ver', formsEs: 'preveía, preveías... · entreveía...' },
        ],
      },
    ],
  },

  'gr-b1-pluscuamperfecto': {
    titleFa: 'تمام افعال بی‌قاعده در Pretérito Pluscuamperfecto',
    introFa: 'این زمان از «había, habías, había, habíamos, habíais, habían» + اسم مفعول (participio) ساخته می‌شود. فعل haber در گذشته استمراری کاملاً باقاعده است، بنابراین کل بی‌قاعدگی‌ها همان لیست کامل participios بی‌قاعده است.',
    groups: [
      {
        titleFa: 'تمام Participios بی‌قاعده (به همراه مشتقات)',
        ruleFa: 'کافی است قبل از هرکدام یکی از صیغه‌های había / habías / había / habíamos / habíais / habían را بگذاری.',
        entries: IRREGULAR_PARTICIPLES_ENTRIES,
      },
      {
        titleFa: 'Participios دوگانه',
        ruleFa: 'در زمان ماضی بعید هر دو شکل پذیرفته هستند؛ شکل کوتاه معمولاً طبیعی‌تر شنیده می‌شود.',
        entries: DOUBLE_PARTICIPLES_ENTRIES,
      },
    ],
  },

  'gr-b1-futuro-simple-perfecto': {
    titleFa: 'ریشه‌های بی‌قاعدهٔ Futuro Simple',
    introFa: 'در آیندهٔ ساده، پسوندها برای همهٔ فعل‌ها یکسان‌اند؛ فقط ۱۲ ریشه تغییر می‌کند. پسوندها را به این ریشه‌ها اضافه کن.',
    groups: [
      {
        titleFa: '۱۲ ریشهٔ بی‌قاعدهٔ Futuro Simple و مشتقات آن‌ها',
        ruleFa: 'پسوندهای آینده: -é, -ás, -á, -emos, -éis, -án.',
        ruleEs: '-é, -ás, -á, -emos, -éis, -án',
        entries: FUTURO_CONDICIONAL_STEMS('پسوندهای Futuro Simple: -é, -ás, -á, -emos, -éis, -án'),
      },
    ],
  },

  'gr-b2-futuro-perfecto': {
    titleFa: 'Participios بی‌قاعده در Futuro Perfecto',
    introFa: 'Futuro Perfecto از haber در آینده و اسم مفعول ساخته می‌شود. صرف haber با همهٔ participioها یکسان است؛ بنابراین باید شکل‌های بی‌قاعده و دوگانهٔ participio را بشناسی.',
    groups: [
      {
        titleFa: 'تمام Participios بی‌قاعده',
        ruleFa: 'ساختار: habré / habrás / habrá / habremos / habréis / habrán + participio.',
        entries: IRREGULAR_PARTICIPLES_ENTRIES,
      },
      {
        titleFa: 'Participios دوگانه',
        ruleFa: 'در زمان مرکب هر دو صورت پذیرفته‌اند؛ کاربرد صفتی گاهی ترجیح متفاوتی دارد.',
        entries: DOUBLE_PARTICIPLES_ENTRIES,
      },
    ],
  },

  'gr-b1-imperativo': {
    titleFa: 'تمام افعال بی‌قاعدهٔ امر (Imperativo afirmativo و negativo)',
    introFa: 'در امر مثبت فقط ۸ فعل در صیغهٔ tú شکل کاملاً بی‌قاعده و کوتاه دارند (و فعل ir در vosotros شکل ویژهٔ idos می‌گیرد). اما در امر منفی، و همچنین در صیغه‌های usted، ustedes و nosotros، از همان ساختار Presente de Subjuntivo استفاده می‌شود.',
    groups: [
      {
        titleFa: '۸ فعل بی‌قاعدهٔ امر مثبت برای tú (به همراه رمز حفظ کردن)',
        ruleFa: 'رمز معروف اسپانیایی: «Ven di sal haz ten ve pon sé» (بیا، بگو، برو بیرون، انجام بده، نگه دار، برو، بگذار، باش).',
        entries: [
          { infinitive: 'decir', meaningFa: 'بگو', formsEs: 'tú: di · tú (منفی): no digas' },
          { infinitive: 'hacer', meaningFa: 'انجام بده', formsEs: 'tú: haz · tú (منفی): no hagas', noteFa: 'مشتقات: deshaz, rehaz, satisfaz' },
          { infinitive: 'ir', meaningFa: 'برو', formsEs: 'tú: ve · vosotros: id / idos (انعکاسی) · tú (منفی): no vayas', noteFa: '¡Vete! (برو گم شو/برگرد) · ¡Vámonos! (بریم!)' },
          { infinitive: 'poner', meaningFa: 'بگذار', formsEs: 'tú: pon · tú (منفی): no pongas', noteFa: 'مشتقات: propón, supón, dispón, expón' },
          { infinitive: 'salir', meaningFa: 'خارج شو', formsEs: 'tú: sal · tú (منفی): no salgas' },
          { infinitive: 'ser', meaningFa: 'باش', formsEs: 'tú: sé · tú (منفی): no seas', noteFa: '«sé» بدون آکسان نیست — با ضمیر se اشتباه نشود' },
          { infinitive: 'tener', meaningFa: 'داشته باش / بگیر', formsEs: 'tú: ten · tú (منفی): no tengas', noteFa: 'مشتقات: mantén, obtén, detén, contén' },
          { infinitive: 'venir', meaningFa: 'بیا', formsEs: 'tú: ven · tú (منفی): no vengas', noteFa: 'مشتقات: prevén, intervén' },
        ],
      },
      {
        titleFa: 'افعال بی‌قاعدهٔ امر رسمی (usted / ustedes)، ما (nosotros) و منفی (no tú)',
        ruleFa: 'تمام این صیغه‌ها مستقیماً از Presente de Subjuntivo گرفته می‌شوند، پس هر فعلی که در Subjuntivo بی‌قاعده باشد اینجا هم بی‌قاعده است.',
        entries: [
          { infinitive: 'dar', meaningFa: 'دادن', formsEs: 'dé / den / demos · no des' },
          { infinitive: 'estar', meaningFa: 'بودن', formsEs: 'esté / estén / estemos · no estés' },
          { infinitive: 'saber', meaningFa: 'دانستن', formsEs: 'sepa / sepan / sepamos · no sepas' },
          { infinitive: 'ser', meaningFa: 'بودن', formsEs: 'sea / sean / seamos · no seas' },
          { infinitive: 'ir', meaningFa: 'رفتن', formsEs: 'vaya / vayan / vamos (یا vayamos) · no vayas', noteFa: 'در مثبت برای nosotros تقریباً همیشه «vamos» به‌کار می‌رود' },
          { infinitive: 'yo-go و تغییر ریشه', meaningFa: 'افعال مثل traer، oír، pedir، dormir', formsEs: 'traiga · oiga · pida · duerma · conduzca · conozca' },
        ],
      },
    ],
  },

  'gr-b2-condicional': {
    titleFa: 'تمام ۱۲ ریشهٔ بی‌قاعدهٔ Condicional Simple',
    introFa: 'Condicional Simple دقیقاً همان ۱۲ ریشهٔ بی‌قاعدهٔ Futuro Simple (+ تمام مشتقاتشان) را دارد! فقط پسوندها به «-ía, -ías, -ía, -íamos, -íais, -ían» تغییر می‌کنند.',
    groups: [
      {
        titleFa: 'تمام ۱۲ ریشهٔ بی‌قاعدهٔ Condicional (به همراه مشتقات)',
        ruleFa: 'به هر ریشه پسوندهای زیر را اضافه کنید (همه با آکسان روی í):',
        ruleEs: '-ía, -ías, -ía, -íamos, -íais, -ían',
        entries: FUTURO_CONDICIONAL_STEMS('پسوندها: -ía, -ías, -ía, -íamos, -íais, -ían'),
      },
    ],
  },

  'gr-b2-condicional-compuesto': {
    titleFa: 'تمام افعال بی‌قاعده در Condicional Compuesto',
    introFa: 'ساختار همیشه «habría, habrías, habría, habríamos, habríais, habrían» + participio است. چون ریشهٔ haber در شرطی همان «habr-» است، تنها تغییر بی‌قاعده مربوط به اسم مفعول (participio) است.',
    groups: [
      {
        titleFa: 'تمام Participios بی‌قاعده',
        ruleFa: 'مثال: Yo habría dicho la verdad. / Habríamos vuelto antes.',
        entries: IRREGULAR_PARTICIPLES_ENTRIES,
      },
      {
        titleFa: 'Participios دوگانه',
        ruleFa: 'هر دو صورت معتبر هستند:',
        entries: DOUBLE_PARTICIPLES_ENTRIES,
      },
    ],
  },

  'gr-b2-subjuntivo': {
    titleFa: 'تمام افعال بی‌قاعدهٔ Presente de Subjuntivo',
    introFa: 'قاعدهٔ طلایی: ریشهٔ Presente de Subjuntivo از شکل «yo» در حال ساده ساخته می‌شود و فقط ۶ فعل DISHES کاملاً بی‌قاعده‌اند. پس هر بی‌قاعدگی در yo یا تغییر صدادار در حال ساده مستقیم به Subjuntivo منتقل می‌شود.',
    groups: [
      {
        titleFa: '۶ فعل کاملاً بی‌قاعده — قانون DISHES',
        ruleFa: 'حروف اول: Dar, Ir, Ser, Haber, Estar, Saber. این ۶ فعل را کامل حفظ کن.',
        entries: [
          { infinitive: 'D — dar', meaningFa: 'دادن', formsEs: 'dé, des, dé, demos, deis, den', noteFa: 'دقت کنید dé در اول و سوم شخص مفرد آکسان دارد' },
          { infinitive: 'I — ir', meaningFa: 'رفتن', formsEs: 'vaya, vayas, vaya, vayamos, vayáis, vayan' },
          { infinitive: 'S — ser', meaningFa: 'بودن', formsEs: 'sea, seas, sea, seamos, seáis, sean' },
          { infinitive: 'H — haber', meaningFa: 'کمکی / وجود داشتن', formsEs: 'haya, hayas, haya, hayamos, hayáis, hayan' },
          { infinitive: 'E — estar', meaningFa: 'بودن (مکان/حالت)', formsEs: 'esté, estés, esté, estemos, estéis, estén' },
          { infinitive: 'S — saber', meaningFa: 'دانستن', formsEs: 'sepa, sepas, sepa, sepamos, sepáis, sepan' },
        ],
      },
      {
        titleFa: 'افعال با ریشهٔ yo بی‌قاعده (yo-go، -zco، -igo، -y)',
        ruleFa: 'مصوت پایانی پسوند را برعکس کن: برای افعال -ar از e و برای افعال -er/-ir از a استفاده کن.',
        entries: [
          { infinitive: 'hacer / poner / salir / tener / venir / valer', meaningFa: 'گروه yo-go', formsEs: 'haga · ponga · salga · tenga · venga · valga', noteFa: 'به همراه تمام مشتقات (proponga, mantenga, prevenga, deshaga...)' },
          { infinitive: 'decir / traer / caer / oír / ver / caber', meaningFa: 'سایر yo های بی‌قاعده', formsEs: 'diga · traiga · caiga · oiga · vea · quepa' },
          { infinitive: 'conocer / parecer / conducir (-cer/-cir)', meaningFa: 'اضافه شدن z', formsEs: 'conozca · parezca · conduzca · produzca · traduzca · reduzca' },
          { infinitive: 'construir / incluir (-uir)', meaningFa: 'اضافه شدن y', formsEs: 'construya, construyas, construya, construyamos, construyáis, construyan' },
        ],
      },
      {
        titleFa: 'تغییر حرف صدادار و تغییر املایی در Subjuntivo',
        ruleFa: 'در افعال -ar/-er صیغه‌های nosotros و vosotros تغییر نمی‌کنند، اما در افعال -ir حتی در nosotros و vosotros هم یک تغییر کوتاه (e→i یا o→u) داریم!',
        entries: [
          { infinitive: 'sentir / preferir / mentir / divertir (-ir, e→ie→i)', meaningFa: 'تغییر در تمام صیغه‌ها', formsEs: 'sienta, sientas, sienta, sintamos, sintáis, sientan' },
          { infinitive: 'dormir / morir (-ir, o→ue→u)', meaningFa: 'تغییر در تمام صیغه‌ها', formsEs: 'duerma, duermas, duerma, durmamos, durmáis, duerman' },
          { infinitive: 'pedir / seguir / elegir / servir (-ir, e→i)', meaningFa: 'تغییر i در تمام صیغه‌ها', formsEs: 'pida, pidas, pida, pidamos, pidáis, pidan · siga · elija · sirva' },
          { infinitive: '-car / -gar / -zar / -ger / -guir', meaningFa: 'تغییر املایی در تمام صیغه‌ها', formsEs: 'busque · llegue · empiece · coja (coger) · siga (seguir)' },
        ],
      },
    ],
  },

  'gr-b2-imperfecto-subjuntivo': {
    titleFa: 'تمام افعال بی‌قاعدهٔ Imperfecto de Subjuntivo (-ra / -se)',
    introFa: 'قاعدهٔ ۱۰۰٪ بی‌استثنا: صیغهٔ «ellos» در Pretérito Indefinido را بردار، «-ron» را حذف کن و پسوندهای «-ra, -ras, -ra, -ramos, -rais, -ran» (یا «-se, -ses, -se, -semos, -seis, -sen») را بچسبان. در کل زبان حتی یک استثنا هم وجود ندارد! پس لیست بی‌قاعده‌های این زمان دقیقاً همان بی‌قاعده‌های Indefinido است.',
    groups: [
      {
        titleFa: 'تمام ریشه‌های بی‌قاعدهٔ Imperfecto de Subjuntivo',
        ruleFa: 'دقت کنید صیغهٔ nosotros همیشه قبل از پسوند آکسان می‌گیرد (fuéramos, tuviéramos, pudiéramos, hiciéramos, dijéramos).',
        entries: IMPERFECTO_SUBJUNTIVO_ENTRIES,
      },
    ],
  },

  'gr-b2-perfecto-subjuntivo': {
    titleFa: 'تمام افعال بی‌قاعده در Pretérito Perfecto de Subjuntivo',
    introFa: 'ساختار همیشه «haya, hayas, haya, hayamos, hayáis, hayan» + participio است. بنابراین بی‌قاعدگی‌ها دقیقاً همان لیست کامل اسم‌های مفعول (participios) بی‌قاعده هستند.',
    groups: [
      {
        titleFa: 'تمام Participios بی‌قاعده',
        ruleFa: 'مثال: Espero que hayas hecho los deberes. / Ojalá hayan abierto ya.',
        entries: IRREGULAR_PARTICIPLES_ENTRIES,
      },
      {
        titleFa: 'Participios دوگانه',
        ruleFa: 'در زمان ماضی نقلی التزامی هر دو صورت مجازند:',
        entries: DOUBLE_PARTICIPLES_ENTRIES,
      },
    ],
  },

  'gr-b2-pluscuamperfecto-subjuntivo': {
    titleFa: 'تمام افعال بی‌قاعده در Pluscuamperfecto de Subjuntivo',
    introFa: 'ساختار همیشه «hubiera / hubiese» (hubieras, hubiera, hubiéramos, hubierais, hubieran) + participio است. کل بی‌قاعدگی‌ها همان لیست کامل participios بی‌قاعده است.',
    groups: [
      {
        titleFa: 'تمام Participios بی‌قاعده',
        ruleFa: 'مثال: Si hubiera sabido la verdad, te habría llamado.',
        entries: IRREGULAR_PARTICIPLES_ENTRIES,
      },
      {
        titleFa: 'Participios دوگانه',
        ruleFa: 'شکل‌های دوگانه معتبر:',
        entries: DOUBLE_PARTICIPLES_ENTRIES,
      },
    ],
  },

  'gr-b2-gerundio-participio': {
    titleFa: 'تمام Gerundios و Participios بی‌قاعده زبان اسپانیایی',
    introFa: 'هر دو شکل غیرشخصی فعل در اسپانیایی مجموعه‌ای بسته و مشخص از افعال بی‌قاعده دارند. با یادگیری گروه‌های زیر عملاً هیچ فعل بی‌قاعده‌ای در کل ساختارهای استمراری و مرکب از دستت در نمی‌رود.',
    groups: [
      {
        titleFa: 'تمام Gerundios بی‌قاعده — گروه تغییر صدادار e → i و o → u',
        ruleFa: 'تقریباً همه افعال -ir که در حال ساده یا گذشته ساده تغییر ریشه دارند، در gerundio هم تغییر می‌دهند.',
        entries: [
          { infinitive: 'e → i', meaningFa: 'تبدیل e به i در ریشه', formsEs: 'decir → diciendo · pedir → pidiendo · sentir → sintiendo · preferir → prefiriendo · mentir → mintiendo · divertir → divirtiendo · convertir → convirtiendo · seguir → siguiendo · conseguir → consiguiendo · elegir → eligiendo · repetir → repitiendo · servir → sirviendo · vestir → vistiendo · venir → viniendo · reír → riendo · sonreír → sonriendo' },
          { infinitive: 'o → u', meaningFa: 'تبدیل o به u در ریشه', formsEs: 'dormir → durmiendo · morir → muriendo · poder → pudiendo' },
        ],
      },
      {
        titleFa: 'تمام Gerundios بی‌قاعده — گروه املایی -yendo',
        ruleFa: 'وقتی ریشه فعل به حرف صدادار ختم می‌شود (یا فعل ir باشد)، «i» بین دو مصوت به «y» تبدیل می‌شود.',
        entries: [
          { infinitive: 'ir', meaningFa: 'رفتن', formsEs: 'yendo' },
          { infinitive: 'مصوت + -er / -ir', meaningFa: 'تبدیل iendo به yendo', formsEs: 'leer → leyendo · oír → oyendo · caer → cayendo · creer → creyendo · traer → trayendo · construir → construyendo · destruir → destruyendo · incluir → incluyendo · concluir → concluyendo · influir → influyendo · huir → huyendo · distribuir → distribuyendo' },
        ],
      },
      {
        titleFa: 'تمام Participios بی‌قاعده (به همراه مشتقات)',
        ruleFa: 'این ۱۲ ریشه کل participio های بی‌قاعده زبان اسپانیایی را می‌سازند.',
        entries: IRREGULAR_PARTICIPLES_ENTRIES,
      },
      {
        titleFa: 'Participios دوگانه',
        ruleFa: 'سه فعل با دو شکل معتبر:',
        entries: DOUBLE_PARTICIPLES_ENTRIES,
      },
    ],
  },

  'gr-b2-condicionales': {
    titleFa: 'افعال بی‌قاعدهٔ کلیدی در جملات شرطی (Si-clauses)',
    introFa: 'در جملات شرطی نوع دوم و سوم، بخش «si» از Imperfecto / Pluscuamperfecto de Subjuntivo استفاده می‌کند و بخش نتیجه از Condicional Simple / Compuesto. این فهرست سریع همهٔ ریشه‌های بی‌قاعده‌ای را که هم‌زمان در دو طرف شرطی می‌آیند کنار هم می‌گذارد.',
    groups: [
      {
        titleFa: 'بخش اول: si + Imperfecto de Subjuntivo (تمام ریشه‌های بی‌قاعده)',
        ruleFa: 'در نوع دوم (غیرواقعی حال/آینده)، از ریشهٔ Indefinido + پسوندهای -ra/-se استفاده می‌شود.',
        entries: IMPERFECTO_SUBJUNTIVO_ENTRIES,
      },
      {
        titleFa: 'بخش دوم: جواب شرطی — ۱۲ ریشهٔ بی‌قاعده Condicional',
        ruleFa: 'به ریشه پسوندهای زیر را اضافه کنید:',
        ruleEs: '-ía, -ías, -ía, -íamos, -íais, -ían',
        entries: FUTURO_CONDICIONAL_STEMS('نتیجه شرطی نوع ۲'),
      },
      {
        titleFa: 'نوع سوم (گذشته) — Participios بی‌قاعده',
        ruleFa: 'ساختار: Si + hubiera/hubiese + participio, habría + participio.',
        entries: IRREGULAR_PARTICIPLES_ENTRIES,
      },
    ],
  },

  'gr-a2-reflexivos': {
    titleFa: 'افعال انعکاسی بی‌قاعده و تغییر ریشه در کارهای روزمره',
    introFa: 'ضمایر انعکاسی (me, te, se, nos, os, se) همیشه منظم‌اند، اما بسیاری از پرکاربردترین افعال انعکاسی روزمره تغییر ریشه دارند یا در صیغهٔ اول شخص مفرد و امر بی‌قاعده‌اند.',
    groups: [
      {
        titleFa: 'تغییر ریشه در حال ساده و Subjuntivo (e→ie · o→ue · e→i)',
        ruleFa: 'در حال ساده فقط در صیغه‌های yo / tú / él / ellos تغییر رخ می‌دهد؛ در nosotros و vosotros ریشه ثابت است.',
        entries: [
          { infinitive: 'despertarse (e → ie)', meaningFa: 'بیدار شدن', formsEs: 'me despierto, te despiertas, se despierta, nos despertamos, os despertáis, se despiertan' },
          { infinitive: 'acostarse (o → ue)', meaningFa: 'به رختخواب رفتن', formsEs: 'me acuesto, te acuestas, se acuesta, nos acostamos, os acostáis, se acuestan' },
          { infinitive: 'dormirse (o → ue / u)', meaningFa: 'خوابش بردن', formsEs: 'me duermo ... nos dormimos · Indefinido: se durmió, se durmieron' },
          { infinitive: 'vestirse (e → i)', meaningFa: 'لباس پوشیدن', formsEs: 'me visto ... nos vestimos · Indefinido: se vistió, se vistieron' },
          { infinitive: 'sentirse (e → ie / i)', meaningFa: 'احساس کردن', formsEs: 'me siento ... nos sentimos · Indefinido: se sintió, se sintieron' },
          { infinitive: 'divertirse (e → ie / i)', meaningFa: 'لذت بردن / سرگرم شدن', formsEs: 'me divierto ... nos divertimos · Indefinido: se divirtió, se divirtieron' },
          { infinitive: 'sentarse (e → ie)', meaningFa: 'نشستن', formsEs: 'me siento, te sientas, se sienta, nos sentamos, os sentáis, se sientan' },
          { infinitive: 'acordarse (o → ue)', meaningFa: 'به یاد آوردن', formsEs: 'me acuerdo, te acuerdas, se acuerda, nos acordamos, os acordáis, se acuerdan' },
        ],
      },
      {
        titleFa: 'افعال انعکاسی کاملاً بی‌قاعده و با yo بی‌قاعده',
        ruleFa: 'این افعال علاوه بر ضمیر انعکاسی، در خودِ فعل هم الگوی بی‌قاعده دارند و در امر مثبت ضمیر به انتهای فعل می‌چسبد.',
        entries: [
          { infinitive: 'irse', meaningFa: 'رفتن / ترک کردن', formsEs: 'me voy, te vas, se va, nos vamos, os vais, se van · امر: vete / idos / vámonos' },
          { infinitive: 'ponerse', meaningFa: 'پوشیدن / گذاشتن / شدن', formsEs: 'me pongo ... · Indefinido: me puse · Participio: puesto · امر: ponte' },
          { infinitive: 'hacerse', meaningFa: 'شدن / وانمود کردن', formsEs: 'me hago ... · Indefinido: me hice · Participio: hecho · امر: hazte' },
          { infinitive: 'caerse', meaningFa: 'افتادن', formsEs: 'me caigo ... · Indefinido: se cayó, se cayeron · Gerundio: cayéndose' },
          { infinitive: 'reírse / sonreírse', meaningFa: 'خندیدن / لبخند زدن', formsEs: 'me río, te ríes ... · Indefinido: se rio, se rieron · Gerundio: riéndose' },
          { infinitive: 'despedirse (e → i)', meaningFa: 'خداحافظی کردن', formsEs: 'me despido ... · Indefinido: se despidió, se despidieron' },
        ],
      },
    ],
  },

  'gr-b2-ser-estar-avanzado': {
    titleFa: 'صرف کامل ser و estar در تمام ۹ زمان و وجه پرکاربرد',
    introFa: 'در سطح B2 برای استفادهٔ دقیق از تغییرات معنایی ser و estar باید صرف هر دو فعل را در تمام زمان‌های اخباری، شرطی و التزامی بدون مکث بشناسی.',
    groups: [
      {
        titleFa: 'صرف کامل ser در تمام زمان‌های اصلی',
        ruleFa: 'دقت کنید ser در Indefinido و Imperfecto de Subjuntivo دقیقاً هم‌شکل ir است.',
        entries: [
          { infinitive: 'Presente', meaningFa: 'حال ساده', formsEs: 'soy, eres, es, somos, sois, son' },
          { infinitive: 'Pretérito Indefinido', meaningFa: 'گذشته ساده', formsEs: 'fui, fuiste, fue, fuimos, fuisteis, fueron' },
          { infinitive: 'Pretérito Imperfecto', meaningFa: 'گذشته استمراری', formsEs: 'era, eras, era, éramos, erais, eran' },
          { infinitive: 'Pretérito Perfecto', meaningFa: 'ماضی نقلی', formsEs: 'he sido, has sido, ha sido, hemos sido, habéis sido, han sido' },
          { infinitive: 'Futuro Simple', meaningFa: 'آینده ساده', formsEs: 'seré, serás, será, seremos, seréis, serán' },
          { infinitive: 'Condicional Simple', meaningFa: 'شرطی ساده', formsEs: 'sería, serías, sería, seríamos, seríais, serían' },
          { infinitive: 'Presente de Subjuntivo', meaningFa: 'حال التزامی', formsEs: 'sea, seas, sea, seamos, seáis, sean' },
          { infinitive: 'Imperfecto de Subjuntivo', meaningFa: 'گذشته التزامی', formsEs: 'fuera / fuese, fueras, fuera, fuéramos, fuerais, fueran' },
          { infinitive: 'Imperativo (tú / usted / nosotros / vos. / ustedes)', meaningFa: 'امری مثبت و منفی', formsEs: 'sé / sea / seamos / sed / sean · no seas, no sea' },
        ],
      },
      {
        titleFa: 'صرف کامل estar در تمام زمان‌های اصلی',
        ruleFa: 'در estar ریشهٔ «estuv-» در گذشته ساده و گذشته التزامی می‌آید و در حال التزامی همه‌جا آکسان روی é است.',
        entries: [
          { infinitive: 'Presente', meaningFa: 'حال ساده', formsEs: 'estoy, estás, está, estamos, estáis, están' },
          { infinitive: 'Pretérito Indefinido', meaningFa: 'گذشته ساده', formsEs: 'estuve, estuviste, estuvo, estuvimos, estuvisteis, estuvieron' },
          { infinitive: 'Pretérito Imperfecto', meaningFa: 'گذشته استمراری', formsEs: 'estaba, estabas, estaba, estábamos, estabais, estaban' },
          { infinitive: 'Pretérito Perfecto', meaningFa: 'ماضی نقلی', formsEs: 'he estado, has estado, ha estado, hemos estado, habéis estado, han estado' },
          { infinitive: 'Futuro Simple', meaningFa: 'آینده ساده', formsEs: 'estaré, estarás, estará, estaremos, estaréis, estarán' },
          { infinitive: 'Condicional Simple', meaningFa: 'شرطی ساده', formsEs: 'estaría, estarías, estaría, estaríamos, estaríais, estarían' },
          { infinitive: 'Presente de Subjuntivo', meaningFa: 'حال التزامی', formsEs: 'esté, estés, esté, estemos, estéis, estén' },
          { infinitive: 'Imperfecto de Subjuntivo', meaningFa: 'گذشته التزامی', formsEs: 'estuviera / estuviese, estuvieras, estuviera, estuviéramos, estuvierais, estuvieran' },
          { infinitive: 'Imperativo (tú / usted / nosotros / vos. / ustedes)', meaningFa: 'امری مثبت و منفی', formsEs: 'estate / esté / estemos / estad / estén · no estés, no esté' },
        ],
      },
    ],
  },

  'gr-b2-pasiva': {
    titleFa: 'تمام Participios بی‌قاعده در مجهول با ser و estar',
    introFa: 'برخلاف زمان‌های مرکب با haber (که participio همیشه ثابت می‌ماند)، در ساختار مجهول با ser و وصف حالت با estar، اسم مفعول حتماً با جنس و عدد فاعل مطابقت می‌کند:',
    groups: [
      {
        titleFa: 'تمام Participios بی‌قاعده با مطابقت جنس و عدد',
        ruleFa: 'پسوندهای مطابقت با فاعل:',
        ruleEs: '-o, -a, -os, -as',
        entries: IRREGULAR_PARTICIPLES_ENTRIES.map((e) => ({
          ...e,
          formsEs: e.formsEs.endsWith('o')
            ? `${e.formsEs} / ${e.formsEs.slice(0, -1)}a / ${e.formsEs}s / ${e.formsEs.slice(0, -1)}as`
            : e.formsEs,
        })),
      },
      {
        titleFa: 'Participios دوگانه در ساختار مجهول و صفت',
        ruleFa: 'در مجهول با ser و به‌ویژه به‌عنوان صفت پس از estar تقریباً همیشه از شکل کوتاه بی‌قاعده استفاده می‌شود.',
        entries: [
          { infinitive: 'freír', meaningFa: 'سرخ کردن', formsEs: 'frito / frita / fritos / fritas', noteFa: 'Las patatas están fritas.' },
          { infinitive: 'imprimir', meaningFa: 'چاپ کردن', formsEs: 'impreso / impresa / impresos / impresas', noteFa: 'Los libros fueron impresos en Madrid.' },
          { infinitive: 'proveer', meaningFa: 'تأمین کردن', formsEs: 'provisto / provista / provistos / provistas', noteFa: 'La oficina está provista de material.' },
        ],
      },
    ],
  },

  'gr-b2-estilo-indirecto': {
    titleFa: 'افعال بی‌قاعدهٔ کلیدی در زنجیرهٔ تغییر زمان (Estilo Indirecto)',
    introFa: 'در نقل‌قول غیرمستقیم گذشته (Dijo que... / Me pidió que...)، افعال بی‌قاعده یک پله به عقب می‌روند: Presente به Imperfecto، Pretérito Indefinido / Perfecto به Pluscuamperfecto، Futuro به Condicional و Imperativo به Imperfecto de Subjuntivo.',
    groups: [
      {
        titleFa: 'تبدیل سریع زمان‌های بی‌قاعده در نقل‌قول غیرمستقیم',
        ruleFa: 'شکل سمت چپ حرف اصلی گوینده است و شکل سمت راست گزارش آن در زمان گذشته.',
        entries: [
          { infinitive: 'ser', meaningFa: 'بودن', formsEs: 'es → era · fue → había sido · será → sería · sé → fuera' },
          { infinitive: 'ir', meaningFa: 'رفتن', formsEs: 'voy → iba · fui → había ido · iré → iría · ve → fuera' },
          { infinitive: 'ver', meaningFa: 'دیدن', formsEs: 'veo → veía · vi → había visto · veré → vería · ve (امر ver) → viera' },
          { infinitive: 'tener', meaningFa: 'داشتن', formsEs: 'tengo → tenía · tuve → había tenido · tendré → tendría · ten → tuviera' },
          { infinitive: 'venir', meaningFa: 'آمدن', formsEs: 'vengo → venía · vine → había venido · vendré → vendría · ven → viniera' },
          { infinitive: 'decir', meaningFa: 'گفتن', formsEs: 'digo → decía · dije → había dicho · diré → diría · di → dijera' },
          { infinitive: 'hacer', meaningFa: 'انجام دادن / ساختن', formsEs: 'hago → hacía · hice → había hecho · haré → haría · haz → hiciera' },
          { infinitive: 'poner', meaningFa: 'گذاشتن', formsEs: 'pongo → ponía · puse → había puesto · pondré → pondría · pon → pusiera' },
          { infinitive: 'poder', meaningFa: 'توانستن', formsEs: 'puedo → podía · pude → había podido · podré → podría' },
          { infinitive: 'querer', meaningFa: 'خواستن', formsEs: 'quiero → quería · quise → había querido · querré → querría' },
          { infinitive: 'saber', meaningFa: 'دانستن', formsEs: 'sé → sabía · supe → había sabido · sabré → sabría' },
          { infinitive: 'salir', meaningFa: 'خارج شدن', formsEs: 'salgo → salía · salí → había salido · saldré → saldría · sal → saliera' },
          { infinitive: 'traer', meaningFa: 'آوردن', formsEs: 'traigo → traía · traje → había traído · traeré → traería · trae → trajera' },
          { infinitive: 'dar', meaningFa: 'دادن', formsEs: 'doy → daba · di → había dado · daré → daría · da → diera' },
          { infinitive: 'estar', meaningFa: 'بودن (حالت/مکان)', formsEs: 'estoy → estaba · estuve → había estado · estaré → estaría · estate → estuviera' },
        ],
      },
      {
        titleFa: 'ریشه‌های اصلی عقب‌گرد در گزارش گذشته',
        ruleFa: 'اگر دستور مستقیم (Imperativo) را گزارش می‌کنی، تمام بی‌قاعده‌های Imperfecto de Subjuntivo دوباره به‌کار می‌آیند:',
        entries: IMPERFECTO_SUBJUNTIVO_ENTRIES,
      },
    ],
  },
};
