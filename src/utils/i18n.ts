import type { UiLanguage } from '../types';

export interface UiStrings {
  lang: UiLanguage;
  dir: 'rtl' | 'ltr';
  brandTagline: string;
  accentBadge: string;
  nav: {
    home: string;
    homeShort: string;
    games: string;
    gamesShort: string;
    vocab: string;
    vocabShort: string;
    grammar: string;
    grammarShort: string;
    conversation: string;
    conversationShort: string;
    audio: string;
    audioShort: string;
    library: string;
    libraryShort: string;
    mistakes: string;
    mistakesShort: string;
  };
  controls: {
    soundOn: string;
    soundOff: string;
    themeDark: string;
    themeLight: string;
    closeError: string;
    languageLabel: string;
    settingsLabel: string;
    speak: string;
    speaking: string;
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroDesc: string;
    ctaChat: string;
    ctaLibrary: string;
    statXp: string;
    statStreak: string;
    daysUnit: string;
    statLevel: string;
    statLearned: string;
    companionLabel: string;
    speedTitle: string;
    speedSlow: string;
    speedFast: string;
    modulesHeading: string;
    modulesHint: string;
    dailyWordHeading: string;
    dailyWordSubtitle: string;
    wordsCountUnit: string;
    cards: {
      gamesTitle: string;
      gamesSub: string;
      gamesMeta: string;
      vocabTitle: string;
      vocabSub: string;
      vocabMetaSuffix: string;
      grammarTitle: string;
      grammarSub: string;
      grammarMetaSuffix: string;
      conversationTitle: string;
      conversationSub: string;
      conversationMeta: string;
      audioTitle: string;
      audioSub: string;
      audioMeta: string;
      libraryTitle: string;
      librarySub: string;
      libraryMetaSuffix: string;
      mistakesTitle: string;
      mistakesSub: string;
      mistakesMetaSuffix: string;
    };
  };
  sections: {
    gamesTitle: string;
    gamesSub: string;
    vocabTitle: string;
    vocabSub: string;
    grammarTitle: string;
    grammarSub: string;
    conversationTitle: string;
    conversationSub: string;
    audioTitle: string;
    audioSub: string;
    libraryTitle: string;
    librarySub: string;
    mistakesTitle: string;
    mistakesSub: string;
  };
  common: {
    allLevels: string;
    all: string;
    uploadPdfBtn: string;
    buildingFromPdf: string;
    pronounce: string;
    nextQuestion: string;
    seeResults: string;
    showTranslation: string;
    hideTranslation: string;
    startOver: string;
    send: string;
    save: string;
    correct: string;
    incorrect: string;
  };
  tabs: {
    games: {
      mixed: string;
      vocab: string;
      cloze: string;
      typing: string;
      scramble: string;
      listening: string;
      grammar: string;
      verb: string;
      match: string;
      sudoku: string;
      crossword: string;
      writing: string;
      picture: string;
      exam: string;
    };
    vocab: {
      words: string;
      slang: string;
      verbs: string;
    };
    conversation: {
      ai: string;
      custom: string;
    };
    audio: {
      tts: string;
      stt: string;
    };
  };
}

const FA_STRINGS: UiStrings = {
  lang: 'fa',
  dir: 'rtl',
  brandTagline: 'اسپانیایی مادرید (es-ES)',
  accentBadge: 'تلفظ اسپانیایی اسپانیا (es-ES)',
  nav: {
    home: 'پیشخوان و کلمه روز',
    homeShort: 'پیشخوان',
    games: 'بازی‌ها',
    gamesShort: 'بازی',
    vocab: 'واژگان',
    vocabShort: 'واژگان',
    grammar: 'گرامر',
    grammarShort: 'گرامر',
    conversation: 'مکالمه',
    conversationShort: 'مکالمه',
    audio: 'استودیو صدا',
    audioShort: 'صدا',
    library: 'کتابخانه',
    libraryShort: 'کتابخانه',
    mistakes: 'اشکالات من',
    mistakesShort: 'اشکالات',
  },
  controls: {
    soundOn: 'صدای برنامه روشن',
    soundOff: 'صدای برنامه بی‌صدا',
    themeDark: 'حالت شب',
    themeLight: 'حالت روز',
    closeError: 'بستن پیام خطا',
    languageLabel: 'زبان رابط',
    settingsLabel: 'تنظیمات',
    speak: 'شنیدن',
    speaking: 'در حال پخش...',
  },
  home: {
    eyebrow: 'مسیر یادگیری اسپانیایی اسپانیا (es-ES) سطح A1 تا B2',
    heroTitle: '¡Hola, aventurero!',
    heroDesc:
      'مکالمه زنده با تحلیل ایرادها، کتابخانه ۳۲ داستانی و ۱۶ متن علمی‌ادبی با معنی لمسی کلمات، استودیو صدا و تبدیل PDF به درس',
    ctaChat: 'شروع مکالمه',
    ctaLibrary: 'خواندن داستان',
    statXp: 'امتیاز کل',
    statStreak: 'زنجیره روزانه',
    daysUnit: 'روز',
    statLevel: 'سطح فعال',
    statLearned: 'یادگرفته‌شده',
    companionLabel: 'همراه مطالعه شما',
    speedTitle: 'سرعت پخش تلفظ اسپانیایی',
    speedSlow: 'آهسته',
    speedFast: 'سریع',
    modulesHeading: 'بخش‌های آموزشی',
    modulesHint: 'انتخاب سریع ماژول',
    dailyWordHeading: 'کلمه روز',
    dailyWordSubtitle: 'انتخاب خودکار روزانه براساس سطح یادگیری شما',
    wordsCountUnit: 'واژه',
    cards: {
      gamesTitle: 'بازی‌ها و آزمون‌ها',
      gamesSub: 'رایتینگ هوشمند، سودوکو و جدول گرامر، تست واژگان، جای‌خالی، نوشتاری و صرف فعل',
      gamesMeta: '۱۶ بازی + آزمون',
      vocabTitle: 'واژگان، اسلنگ و افعال',
      vocabSub: 'لغات روزمره، ۱۰۰ اصطلاح اسلنگ اسپانیا، صرف ۱۶ زمان فعل و بارگذاری PDF',
      vocabMetaSuffix: 'واژه افزوده',
      grammarTitle: 'گرامر A1 تا B2',
      grammarSub: '۱۰۰ درس تعاملی گرامر اسپانیایی با مثال‌های صوتی و ساخت درس از PDF',
      grammarMetaSuffix: 'درس تکمیل‌شده',
      conversationTitle: 'مکالمه هوشمند و دوصدا',
      conversationSub: 'مکالمه زنده با تحلیل ایرادها + ساخت دیالوگ دوصدای مرد و زن',
      conversationMeta: 'لهجه مادرید es-ES',
      audioTitle: 'استودیو صدا',
      audioSub: 'تبدیل متن به صدای طبیعی اسپانیا و تبدیل صدا به متن همراه با ترجمه',
      audioMeta: 'TTS و STT',
      libraryTitle: 'کتابخانه داستان‌ها',
      librarySub: '۳۲ داستان و ۱۶ متن علمی‌ادبی سطح‌بندی‌شده با معنی لمسی کلمات و تلفظ مادرید',
      libraryMetaSuffix: 'داستان افزوده',
      mistakesTitle: 'اشکالات و اشتباهات',
      mistakesSub: 'ثبت خودکار ایرادها از همه بخش‌ها، افزودن اشکال بیرونی، مرور فلش‌کارت و حذف',
      mistakesMetaSuffix: 'نیاز به مرور',
    },
  },
  sections: {
    gamesTitle: 'بازی‌ها و آزمون‌های اسپانیایی',
    gamesSub: 'تست واژگان، جای‌خالی هوشمند، املای اسپانیایی، گرامر، صرف فعل و جفت‌سازی کارت',
    vocabTitle: 'واژگان، اسلنگ‌ها و صرف افعال',
    vocabSub: 'لغات کاربردی، ۱۰۰ اصطلاح روزمره اسپانیا و صرف ۱۶ زمان با تلفظ کاستیلی',
    grammarTitle: 'گرامر تعاملی اسپانیایی (A1 تا B2)',
    grammarSub: 'درس‌های ساختاریافته با ترجمه فارسی، پخش تلفظ طبیعی و آزمون پایان درس',
    conversationTitle: 'آزمایشگاه مکالمه اسپانیایی',
    conversationSub: 'مکالمه زنده با هوش مصنوعی (لهجه اسپانیا) و ساخت دیالوگ دوصدای مرد و زن',
    audioTitle: 'استودیو صدای طبیعی',
    audioSub: 'تبدیل متن به صدای کاستیلی اسپانیا و تبدیل صدا به متن همراه با ترجمه و ذخیره',
    libraryTitle: 'کتابخانه داستان‌های سطح‌بندی‌شده',
    librarySub: 'روی هر کلمه اسپانیایی کلیک کنید تا معنی، مثال و تلفظش نمایش داده شود',
    mistakesTitle: 'دفتر اشکالات و اشتباهات',
    mistakesSub: 'همه ایرادهای گرامر، واژگان، مکالمه، رایتینگ و آزمون‌ها به صورت خودکار اینجا جمع می‌شوند',
  },
  common: {
    allLevels: 'همه سطوح',
    all: 'همه',
    uploadPdfBtn: 'بارگذاری PDF / متن',
    buildingFromPdf: 'در حال ساخت محتوا...',
    pronounce: 'تلفظ',
    nextQuestion: 'سؤال بعدی',
    seeResults: 'مشاهده نتیجه',
    showTranslation: 'نمایش ترجمه',
    hideTranslation: 'پنهان کردن ترجمه',
    startOver: 'شروع مجدد',
    send: 'ارسال',
    save: 'ذخیره',
    correct: 'صحیح',
    incorrect: 'نادرست',
  },
  tabs: {
    games: {
      mixed: 'آزمون ترکیبی',
      vocab: 'تست واژگان',
      cloze: 'جای‌خالی هوشمند',
      typing: 'تمرین نوشتاری',
      scramble: 'جمله‌سازی',
      listening: 'چالش شنیداری',
      grammar: 'تست گرامر',
      verb: 'چالش افعال',
      match: 'جفت‌سازی کارت',
      sudoku: 'سودوکوی گرامر',
      crossword: 'جدول کلمات',
      writing: 'رایتینگ هوشمند',
      picture: 'حدس کلمه با تصویر',
      exam: 'بخش امتحان',
    },
    vocab: {
      words: 'واژگان اسپانیایی',
      slang: 'اسلنگ‌های اسپانیا',
      verbs: 'صرف افعال',
    },
    conversation: {
      ai: '۱. مکالمه زنده با AI',
      custom: '۲. مکالمه‌ساز دوصدا',
    },
    audio: {
      tts: '۱. متن به صدا (TTS)',
      stt: '۲. صدا به متن (STT)',
    },
  },
};

const EN_STRINGS: UiStrings = {
  lang: 'en',
  dir: 'ltr',
  brandTagline: 'Spain Castilian (es-ES)',
  accentBadge: 'Spain Castilian Accent (es-ES)',
  nav: {
    home: 'Home & Daily Word',
    homeShort: 'Home',
    games: 'Games',
    gamesShort: 'Games',
    vocab: 'Vocabulary',
    vocabShort: 'Vocab',
    grammar: 'Grammar',
    grammarShort: 'Grammar',
    conversation: 'Conversation',
    conversationShort: 'Speak',
    audio: 'Audio Studio',
    audioShort: 'Audio',
    library: 'Library',
    libraryShort: 'Library',
    mistakes: 'Mistakes',
    mistakesShort: 'Mistakes',
  },
  controls: {
    soundOn: 'App sound effects on',
    soundOff: 'App sound effects muted',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    closeError: 'Dismiss error',
    languageLabel: 'Interface language',
    settingsLabel: 'Settings',
    speak: 'Listen',
    speaking: 'Playing...',
  },
  home: {
    eyebrow: 'Castilian Spanish (Spain es-ES) Levels A1 to B2',
    heroTitle: '¡Hola, aventurero!',
    heroDesc:
      'Live AI conversation with error feedback, 32 stories and 16 scientific/literary texts with tap-to-lookup, natural TTS/STT studio, and PDF lesson builder',
    ctaChat: 'Start Live AI Conversation',
    ctaLibrary: 'Read Leveled Stories',
    statXp: 'Total XP',
    statStreak: 'Daily Streak',
    daysUnit: 'days',
    statLevel: 'Active Level',
    statLearned: 'Learned',
    companionLabel: 'Your study companion',
    speedTitle: 'Spanish audio playback speed',
    speedSlow: 'Slow',
    speedFast: 'Fast',
    modulesHeading: 'Learning Modules',
    modulesHint: 'Quick Jump',
    dailyWordHeading: 'Word of the Day',
    dailyWordSubtitle: 'Automatically selected daily for your CEFR level',
    wordsCountUnit: 'words',
    cards: {
      gamesTitle: 'Games & Quizzes',
      gamesSub: 'AI Writing, Word Sudoku, Crosswords, vocab quizzes, cloze, spelling & verbs',
      gamesMeta: '16 Games + Exams',
      vocabTitle: 'Vocab, Spain Slang & Verbs',
      vocabSub: 'Core words, 100 Spanish idioms, 16-tense verb conjugator & PDF import',
      vocabMetaSuffix: 'added words',
      grammarTitle: 'Grammar A1 to B2',
      grammarSub: '100 interactive grammar lessons with natural audio & PDF lesson builder',
      grammarMetaSuffix: 'lessons done',
      conversationTitle: 'AI Live & Dual-Voice Chat',
      conversationSub: 'Live AI tutor with mistake report + custom male & female dialogues',
      conversationMeta: 'Madrid es-ES',
      audioTitle: 'Natural Audio Studio',
      audioSub: 'Natural Spain Spanish text-to-speech & speech-to-text with translation',
      audioMeta: 'TTS & STT',
      libraryTitle: 'Story Library',
      librarySub: '32 leveled stories & 16 scientific/literary texts with tap-to-translate words & Madrid audio',
      libraryMetaSuffix: 'added stories',
      mistakesTitle: 'Mistake Notebook',
      mistakesSub: 'Auto-saved mistakes across every module plus manual entry and flashcard review',
      mistakesMetaSuffix: 'to review',
    },
  },
  sections: {
    gamesTitle: 'Spanish Games & Challenges',
    gamesSub: 'Vocab tests, smart cloze, Spanish typing, grammar, verb drills & card matching',
    vocabTitle: 'Vocabulary, Spain Slang & Verbs',
    vocabSub: 'Everyday Spain Spanish words, 100 idioms, and 16-tense verb conjugation',
    grammarTitle: 'Interactive Grammar (A1 to B2)',
    grammarSub: 'Structured lessons with translations, Spain pronunciation & lesson quizzes',
    conversationTitle: 'Spanish Conversation Lab',
    conversationSub: 'Live AI voice conversation with error review & two-voice dialogue builder',
    audioTitle: 'Natural Audio Studio',
    audioSub: 'Natural Castilian Spanish speech synthesis & transcription with translation',
    libraryTitle: 'Leveled Story Library',
    librarySub: 'Tap any Spanish word for instant meaning, example & Spain pronunciation',
    mistakesTitle: 'Mistake Notebook',
    mistakesSub: 'All errors from grammar, vocabulary, speaking, writing & quizzes collected here',
  },
  common: {
    allLevels: 'All Levels',
    all: 'All',
    uploadPdfBtn: 'Upload PDF / Text',
    buildingFromPdf: 'Building content...',
    pronounce: 'Pronounce',
    nextQuestion: 'Next Question',
    seeResults: 'See Results',
    showTranslation: 'Show Translation',
    hideTranslation: 'Hide Translation',
    startOver: 'Start Over',
    send: 'Send',
    save: 'Save',
    correct: 'Correct',
    incorrect: 'Incorrect',
  },
  tabs: {
    games: {
      mixed: 'Mixed Quiz',
      vocab: 'Vocab Quiz',
      cloze: 'Smart Cloze',
      typing: 'Spelling',
      scramble: 'Sentence Builder',
      listening: 'Listening',
      grammar: 'Grammar Quiz',
      verb: 'Verb Drill',
      match: 'Card Match',
      sudoku: 'Word Sudoku',
      crossword: 'Crossword',
      writing: 'AI Writing',
      picture: 'Picture Word Guess',
      exam: 'Exam Mode',
    },
    vocab: {
      words: 'Spanish Words',
      slang: 'Spain Slang',
      verbs: 'Verb Conjugator',
    },
    conversation: {
      ai: '1. Live AI Tutor',
      custom: '2. Dual-Voice Builder',
    },
    audio: {
      tts: '1. Text to Speech (TTS)',
      stt: '2. Speech to Text (STT)',
    },
  },
};

const ES_STRINGS: UiStrings = {
  lang: 'es',
  dir: 'ltr',
  brandTagline: 'Español de España (es-ES)',
  accentBadge: 'Acento de España (es-ES)',
  nav: {
    home: 'Inicio y Palabra del Día',
    homeShort: 'Inicio',
    games: 'Juegos',
    gamesShort: 'Juegos',
    vocab: 'Vocabulario',
    vocabShort: 'Léxico',
    grammar: 'Gramática',
    grammarShort: 'Gramática',
    conversation: 'Conversación',
    conversationShort: 'Hablar',
    audio: 'Estudio Audio',
    audioShort: 'Audio',
    library: 'Biblioteca',
    libraryShort: 'Lectura',
    mistakes: 'Mis errores',
    mistakesShort: 'Errores',
  },
  controls: {
    soundOn: 'Efectos de sonido activados',
    soundOff: 'Efectos de sonido silenciados',
    themeDark: 'Modo oscuro',
    themeLight: 'Modo claro',
    closeError: 'Cerrar aviso',
    languageLabel: 'Idioma de la app',
    settingsLabel: 'Ajustes',
    speak: 'Escuchar',
    speaking: 'Reproduciendo...',
  },
  home: {
    eyebrow: 'Español peninsular de España (es-ES) Niveles A1 a B2',
    heroTitle: '¡Hola, aventurero!',
    heroDesc:
      'Conversación en vivo con corrección de errores, 32 cuentos y 16 textos académicos tocando cada palabra, estudio de voz y lecciones desde PDF',
    ctaChat: 'Empezar charla en vivo',
    ctaLibrary: 'Leer cuentos por nivel',
    statXp: 'Puntos XP',
    statStreak: 'Racha diaria',
    daysUnit: 'días',
    statLevel: 'Nivel activo',
    statLearned: 'Aprendidas',
    companionLabel: 'Tu compañero de estudio',
    speedTitle: 'Velocidad de pronunciación',
    speedSlow: 'Lento',
    speedFast: 'Rápido',
    modulesHeading: 'Módulos de aprendizaje',
    modulesHint: 'Acceso rápido',
    dailyWordHeading: 'Palabra del día',
    dailyWordSubtitle: 'Elegida cada día según tu nivel actual de español',
    wordsCountUnit: 'palabras',
    cards: {
      gamesTitle: 'Juegos y Retos',
      gamesSub: 'Escritura IA, Sudoku gramatical, crucigramas, léxico, huecos y verbos',
      gamesMeta: '16 Juegos + Examen',
      vocabTitle: 'Vocabulario, Argot y Verbos',
      vocabSub: 'Léxico diario, 100 expresiones de España, 16 tiempos verbales y carga PDF',
      vocabMetaSuffix: 'añadidas',
      grammarTitle: 'Gramática A1 a B2',
      grammarSub: '100 lecciones interactivas con audio peninsular y creador desde PDF',
      grammarMetaSuffix: 'completadas',
      conversationTitle: 'Conversación IA y Dos Voces',
      conversationSub: 'Tutor en vivo con análisis de fallos y diálogos hombre/mujer',
      conversationMeta: 'Madrid es-ES',
      audioTitle: 'Estudio de Voz Natural',
      audioSub: 'Texto a voz de España y transcripción de audio con traducción',
      audioMeta: 'TTS y STT',
      libraryTitle: 'Biblioteca de Cuentos',
      librarySub: '32 historias y 16 textos científicos y literarios tocando cualquier palabra para ver su significado',
      libraryMetaSuffix: 'cuentos extra',
      mistakesTitle: 'Cuaderno de Errores',
      mistakesSub: 'Fallos guardados automáticamente de cada sección, notas externas y repaso',
      mistakesMetaSuffix: 'por repasar',
    },
  },
  sections: {
    gamesTitle: 'Juegos y Pruebas de Español',
    gamesSub: 'Tests de vocabulario, huecos, escritura, gramática, verbos y parejas',
    vocabTitle: 'Vocabulario, Argot de España y Verbos',
    vocabSub: 'Palabras útiles, 100 expresiones peninsulares y conjugación en 16 tiempos',
    grammarTitle: 'Gramática Interactiva (A1 a B2)',
    grammarSub: 'Lecciones claras con traducción, pronunciación de España y práctica',
    conversationTitle: 'Laboratorio de Conversación',
    conversationSub: 'Charla en directo con IA y creador de diálogos con dos voces',
    audioTitle: 'Estudio de Audio Natural',
    audioSub: 'Síntesis de voz castellana de España y transcripción inteligente',
    libraryTitle: 'Biblioteca de Historias por Nivel',
    librarySub: 'Toca cualquier palabra para descubrir su sentido y escuchar la pronunciación',
    mistakesTitle: 'Cuaderno de Errores',
    mistakesSub: 'Todos tus fallos de gramática, léxico, conversación, escritura y tests',
  },
  common: {
    allLevels: 'Todos',
    all: 'Todo',
    uploadPdfBtn: 'Subir PDF / Texto',
    buildingFromPdf: 'Creando contenido...',
    pronounce: 'Pronunciar',
    nextQuestion: 'Siguiente',
    seeResults: 'Ver resultado',
    showTranslation: 'Ver traducción',
    hideTranslation: 'Ocultar traducción',
    startOver: 'Reiniciar',
    send: 'Enviar',
    save: 'Guardar',
    correct: 'Correcto',
    incorrect: 'Incorrecto',
  },
  tabs: {
    games: {
      mixed: 'Test Mixto',
      vocab: 'Vocabulario',
      cloze: 'Huecos',
      typing: 'Ortografía',
      scramble: 'Ordenar Frases',
      listening: 'Comprensión',
      grammar: 'Gramática',
      verb: 'Verbos',
      match: 'Parejas',
      sudoku: 'Sudoku Léxico',
      crossword: 'Crucigrama',
      writing: 'Escritura IA',
      picture: 'Adivina con Imagen',
      exam: 'Examen',
    },
    vocab: {
      words: 'Palabras',
      slang: 'Argot España',
      verbs: 'Conjugar Verbos',
    },
    conversation: {
      ai: '1. Tutor IA en Vivo',
      custom: '2. Diálogo Dos Voces',
    },
    audio: {
      tts: '1. Texto a Voz (TTS)',
      stt: '2. Voz a Texto (STT)',
    },
  },
};

const DICTIONARY: Record<UiLanguage, UiStrings> = {
  fa: FA_STRINGS,
  en: EN_STRINGS,
  es: ES_STRINGS,
};

export function getUiStrings(lang: UiLanguage): UiStrings {
  return DICTIONARY[lang] || FA_STRINGS;
}
