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
  };
  controls: {
    soundOn: string;
    soundOff: string;
    themeDark: string;
    themeLight: string;
    closeError: string;
    languageLabel: string;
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
    statVault: string;
    statMastered: string;
    companionLabel: string;
    speedTitle: string;
    speedSlow: string;
    speedFast: string;
    modulesHeading: string;
    modulesHint: string;
    vaultHeading: string;
    vaultSubtitle: string;
    filterAll: string;
    filterLearning: string;
    filterMastered: string;
    vaultSearchPlaceholder: string;
    vaultEmpty: string;
    vaultNoMatch: string;
    vaultEmptyTip: string;
    sourceLabel: string;
    markMastered: string;
    masteredDone: string;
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
  };
  common: {
    allLevels: string;
    all: string;
    saveInVault: string;
    savedInVault: string;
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
    home: 'پیشخوان و گنجینه',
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
  },
  controls: {
    soundOn: 'صدای برنامه روشن',
    soundOff: 'صدای برنامه بی‌صدا',
    themeDark: 'حالت شب',
    themeLight: 'حالت روز',
    closeError: 'بستن پیام خطا',
    languageLabel: 'زبان رابط',
    speak: 'شنیدن',
    speaking: 'در حال پخش...',
  },
  home: {
    eyebrow: 'مسیر یادگیری اسپانیایی اسپانیا (es-ES) · سطح A1 تا B2',
    heroTitle: 'اسپانیایی اصیل اسپانیا را با داستان، بازی و صدای طبیعی یاد بگیرید',
    heroDesc:
      'مکالمه زنده با تحلیل ایرادها، کتابخانه ۱۶ داستانی با معنی لمسی کلمات، استودیو صدا و تبدیل PDF به درس.',
    ctaChat: 'شروع مکالمه با مربی هوشمند',
    ctaLibrary: 'خواندن داستان‌های کتابخانه',
    statXp: 'امتیاز کل',
    statStreak: 'زنجیره روزانه',
    daysUnit: 'روز',
    statVault: 'واژگان گنجینه',
    statMastered: 'تسلط‌یافته',
    companionLabel: 'همراه مطالعه شما',
    speedTitle: 'سرعت پخش تلفظ اسپانیایی',
    speedSlow: 'آهسته',
    speedFast: 'سریع',
    modulesHeading: 'بخش‌های آموزشی',
    modulesHint: 'انتخاب سریع ماژول',
    vaultHeading: 'گنجینه واژگان من',
    vaultSubtitle: 'کلمات ذخیره‌شده از کتابخانه، بخش واژگان و اسلنگ‌ها',
    filterAll: 'همه',
    filterLearning: 'در حال یادگیری',
    filterMastered: 'یادگرفته‌شده',
    vaultSearchPlaceholder: 'جستجو در گنجینه واژگان (اسپانیایی یا فارسی)...',
    vaultEmpty: 'گنجینه واژگان شما هنوز خالی است.',
    vaultNoMatch: 'واژه‌ای مطابق فیلتر شما پیدا نشد.',
    vaultEmptyTip:
      'در بخش کتابخانه روی هر کلمه اسپانیایی کلیک کنید یا از بخش واژگان کلمات جدید را ذخیره کنید.',
    sourceLabel: 'منبع',
    markMastered: 'علامت‌گذاری تسلط',
    masteredDone: 'یادگرفته شد',
    wordsCountUnit: 'واژه',
    cards: {
      gamesTitle: 'بازی‌ها و آزمون‌ها',
      gamesSub: 'تست واژگان، جای‌خالی، نوشتاری، جفت‌سازی کارت و صرف فعل با تلفظ اسپانیا',
      gamesMeta: '۱۰ حالت + امتحان',
      vocabTitle: 'واژگان، اسلنگ و افعال',
      vocabSub: 'لغات روزمره، ۲۲ اصطلاح اسلنگ اسپانیا، صرف ۸ زمان فعل و بارگذاری PDF',
      vocabMetaSuffix: 'واژه افزوده',
      grammarTitle: 'گرامر A1 تا B2',
      grammarSub: '۱۵ درس تعاملی گرامر اسپانیایی با مثال‌های صوتی و ساخت درس از PDF',
      grammarMetaSuffix: 'درس تکمیل‌شده',
      conversationTitle: 'مکالمه هوشمند و دوصدا',
      conversationSub: 'مکالمه زنده با تحلیل ایرادها + ساخت دیالوگ دوصدای مرد و زن',
      conversationMeta: 'لهجه مادرید es-ES',
      audioTitle: 'استودیو صدا',
      audioSub: 'تبدیل متن به صدای طبیعی اسپانیا و تبدیل صدا به متن همراه با ترجمه',
      audioMeta: 'TTS و STT',
      libraryTitle: 'کتابخانه داستان‌ها',
      librarySub: '۱۶ داستان سطح‌بندی‌شده با معنی لمسی هر کلمه و ذخیره در گنجینه',
      libraryMetaSuffix: 'داستان افزوده',
    },
  },
  sections: {
    gamesTitle: 'بازی‌ها و آزمون‌های اسپانیایی',
    gamesSub: 'تست واژگان، جای‌خالی هوشمند، املای اسپانیایی، گرامر، صرف فعل و جفت‌سازی کارت',
    vocabTitle: 'واژگان، اسلنگ‌ها و صرف افعال',
    vocabSub: 'لغات کاربردی، ۲۲ اصطلاح روزمره اسپانیا و صرف ۸ زمان با تلفظ کاستیلی',
    grammarTitle: 'گرامر تعاملی اسپانیایی (A1 تا B2)',
    grammarSub: 'درس‌های ساختاریافته با ترجمه فارسی، پخش تلفظ طبیعی و آزمون پایان درس',
    conversationTitle: 'آزمایشگاه مکالمه اسپانیایی',
    conversationSub: 'مکالمه زنده با هوش مصنوعی (لهجه اسپانیا) و ساخت دیالوگ دوصدای مرد و زن',
    audioTitle: 'استودیو صدای طبیعی (اسپانیا es-ES)',
    audioSub: 'تبدیل متن به صدای کاستیلی اسپانیا و تبدیل صدا به متن همراه با ترجمه و ذخیره',
    libraryTitle: 'کتابخانه داستان‌های سطح‌بندی‌شده',
    librarySub: 'روی هر کلمه اسپانیایی کلیک کنید تا معنی و تلفظش باز شود و در گنجینه ذخیره کنید',
  },
  common: {
    allLevels: 'همه سطوح',
    all: 'همه',
    saveInVault: 'ذخیره در گنجینه واژگان',
    savedInVault: 'ذخیره‌شده در گنجینه',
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
    home: 'Dashboard & Vault',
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
  },
  controls: {
    soundOn: 'App sound effects on',
    soundOff: 'App sound effects muted',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    closeError: 'Dismiss error',
    languageLabel: 'Interface language',
    speak: 'Listen',
    speaking: 'Playing...',
  },
  home: {
    eyebrow: 'Castilian Spanish (Spain es-ES) · Levels A1 to B2',
    heroTitle: 'Master Spain Spanish with stories, games & natural Madrid voices',
    heroDesc:
      'Live AI conversation with error feedback, a 16-story interactive reader with tap-to-lookup, natural TTS/STT studio, and PDF lesson builder.',
    ctaChat: 'Start Live AI Conversation',
    ctaLibrary: 'Read Leveled Stories',
    statXp: 'Total XP',
    statStreak: 'Daily Streak',
    daysUnit: 'days',
    statVault: 'Vault Words',
    statMastered: 'Mastered',
    companionLabel: 'Your study companion',
    speedTitle: 'Spanish audio playback speed',
    speedSlow: 'Slow',
    speedFast: 'Fast',
    modulesHeading: 'Learning Modules',
    modulesHint: 'Quick Jump',
    vaultHeading: 'My Vocabulary Vault',
    vaultSubtitle: 'Words saved from the Library, Vocabulary cards, and Conversation',
    filterAll: 'All',
    filterLearning: 'Learning',
    filterMastered: 'Mastered',
    vaultSearchPlaceholder: 'Search your vocabulary vault (Spanish or Persian)...',
    vaultEmpty: 'Your vocabulary vault is still empty.',
    vaultNoMatch: 'No saved words match this filter.',
    vaultEmptyTip:
      'Tap any Spanish word inside Library stories or click save in Vocabulary to build your personal deck.',
    sourceLabel: 'Source',
    markMastered: 'Mark mastered',
    masteredDone: 'Mastered',
    wordsCountUnit: 'words',
    cards: {
      gamesTitle: 'Games & Quizzes',
      gamesSub: 'Vocab quizzes, smart cloze, Spanish spelling, matching cards & verb drills',
      gamesMeta: '9 Modes + Exam',
      vocabTitle: 'Vocab, Spain Slang & Verbs',
      vocabSub: 'Core words, 22 Spanish idioms, 8-tense verb conjugator & PDF import',
      vocabMetaSuffix: 'added words',
      grammarTitle: 'Grammar A1 to B2',
      grammarSub: '15 interactive grammar lessons with natural audio & PDF lesson builder',
      grammarMetaSuffix: 'lessons done',
      conversationTitle: 'AI Live & Dual-Voice Chat',
      conversationSub: 'Live AI tutor with mistake report + custom male & female dialogues',
      conversationMeta: 'Madrid es-ES',
      audioTitle: 'Natural Audio Studio',
      audioSub: 'Natural Spain Spanish text-to-speech & speech-to-text with translation',
      audioMeta: 'TTS & STT',
      libraryTitle: 'Story Library',
      librarySub: '16 leveled stories with instant tap-to-translate words & Vault saving',
      libraryMetaSuffix: 'added stories',
    },
  },
  sections: {
    gamesTitle: 'Spanish Games & Challenges',
    gamesSub: 'Vocab tests, smart cloze, Spanish typing, grammar, verb drills & card matching',
    vocabTitle: 'Vocabulary, Spain Slang & Verbs',
    vocabSub: 'Everyday Spain Spanish words, 22 idioms, and 8-tense verb conjugation',
    grammarTitle: 'Interactive Grammar (A1 to B2)',
    grammarSub: 'Structured lessons with translations, Spain pronunciation & lesson quizzes',
    conversationTitle: 'Spanish Conversation Lab',
    conversationSub: 'Live AI voice conversation with error review & two-voice dialogue builder',
    audioTitle: 'Natural Audio Studio (Spain es-ES)',
    audioSub: 'Natural Castilian Spanish speech synthesis & transcription with translation',
    libraryTitle: 'Leveled Story Library',
    librarySub: 'Tap any Spanish word for meaning & Spain pronunciation, then save to your Vault',
  },
  common: {
    allLevels: 'All Levels',
    all: 'All',
    saveInVault: 'Save to Vault',
    savedInVault: 'Saved in Vault',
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
    home: 'Inicio y Tesoro',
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
  },
  controls: {
    soundOn: 'Efectos de sonido activados',
    soundOff: 'Efectos de sonido silenciados',
    themeDark: 'Modo oscuro',
    themeLight: 'Modo claro',
    closeError: 'Cerrar aviso',
    languageLabel: 'Idioma de la app',
    speak: 'Escuchar',
    speaking: 'Reproduciendo...',
  },
  home: {
    eyebrow: 'Español peninsular de España (es-ES) · Niveles A1 a B2',
    heroTitle: 'Aprende español de España con historias, juegos y voces naturales',
    heroDesc:
      'Conversación en vivo con corrección de errores, 16 cuentos interactivos tocando cada palabra, estudio de voz y lecciones desde PDF.',
    ctaChat: 'Empezar charla en vivo',
    ctaLibrary: 'Leer cuentos por nivel',
    statXp: 'Puntos XP',
    statStreak: 'Racha diaria',
    daysUnit: 'días',
    statVault: 'En tu tesoro',
    statMastered: 'Dominadas',
    companionLabel: 'Tu compañero de estudio',
    speedTitle: 'Velocidad de pronunciación',
    speedSlow: 'Lento',
    speedFast: 'Rápido',
    modulesHeading: 'Módulos de aprendizaje',
    modulesHint: 'Acceso rápido',
    vaultHeading: 'Mi Tesoro de Vocabulario',
    vaultSubtitle: 'Palabras guardadas desde la Biblioteca, Léxico y Conversación',
    filterAll: 'Todas',
    filterLearning: 'Aprendiendo',
    filterMastered: 'Dominadas',
    vaultSearchPlaceholder: 'Buscar en tu tesoro (español o persa)...',
    vaultEmpty: 'Tu tesoro de vocabulario aún está vacío.',
    vaultNoMatch: 'Ninguna palabra coincide con el filtro.',
    vaultEmptyTip:
      'Toca cualquier palabra en la Biblioteca o guárdala desde Vocabulario para crear tu mazo.',
    sourceLabel: 'Origen',
    markMastered: 'Marcar dominada',
    masteredDone: 'Dominada',
    wordsCountUnit: 'palabras',
    cards: {
      gamesTitle: 'Juegos y Retos',
      gamesSub: 'Tests de léxico, huecos, ortografía, parejas y verbos con acento de España',
      gamesMeta: '9 Modos + Examen',
      vocabTitle: 'Vocabulario, Argot y Verbos',
      vocabSub: 'Léxico diario, 22 expresiones de España, 8 tiempos verbales y carga PDF',
      vocabMetaSuffix: 'añadidas',
      grammarTitle: 'Gramática A1 a B2',
      grammarSub: '15 lecciones interactivas con audio peninsular y creador desde PDF',
      grammarMetaSuffix: 'completadas',
      conversationTitle: 'Conversación IA y Dos Voces',
      conversationSub: 'Tutor en vivo con análisis de fallos y diálogos hombre/mujer',
      conversationMeta: 'Madrid es-ES',
      audioTitle: 'Estudio de Voz Natural',
      audioSub: 'Texto a voz de España y transcripción de audio con traducción',
      audioMeta: 'TTS y STT',
      libraryTitle: 'Biblioteca de Cuentos',
      librarySub: '16 historias por nivel tocando cualquier palabra para ver su significado',
      libraryMetaSuffix: 'cuentos extra',
    },
  },
  sections: {
    gamesTitle: 'Juegos y Pruebas de Español',
    gamesSub: 'Tests de vocabulario, huecos, escritura, gramática, verbos y parejas',
    vocabTitle: 'Vocabulario, Argot de España y Verbos',
    vocabSub: 'Palabras útiles, 22 expresiones peninsulares y conjugación en 8 tiempos',
    grammarTitle: 'Gramática Interactiva (A1 a B2)',
    grammarSub: 'Lecciones claras con traducción, pronunciación de España y práctica',
    conversationTitle: 'Laboratorio de Conversación',
    conversationSub: 'Charla en directo con IA y creador de diálogos con dos voces',
    audioTitle: 'Estudio de Audio Natural (España es-ES)',
    audioSub: 'Síntesis de voz castellana de España y transcripción inteligente',
    libraryTitle: 'Biblioteca de Historias por Nivel',
    librarySub: 'Toca cualquier palabra para descubrir su sentido y guardarla en tu Tesoro',
  },
  common: {
    allLevels: 'Todos',
    all: 'Todo',
    saveInVault: 'Guardar en Tesoro',
    savedInVault: 'Guardada en Tesoro',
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
