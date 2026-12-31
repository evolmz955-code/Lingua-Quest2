export type ExamVoiceName =
  | 'Puck'
  | 'Charon'
  | 'Fenrir'
  | 'Orus'
  | 'Algenib'
  | 'Umbriel'
  | 'Schedar'
  | 'Iapetus'
  | 'Aoede'
  | 'Kore'
  | 'Leda'
  | 'Zephyr'
  | 'Despina'
  | 'Erinome'
  | 'Gacrux'
  | 'Callirrhoe';

export interface ParsedExamAudioTurn {
  speakerKey: string;
  speakerLabel: string;
  speakerNumber?: number;
  gender: 'male' | 'female';
  voice: ExamVoiceName;
  text: string;
  style: string;
}

export interface ParsedExamAudioScript {
  mode: 'single' | 'dialogue' | 'multi_monologue';
  speakerCount: number;
  variety: 'es-ES' | 'es-MX' | 'es-AR' | 'es';
  turns: ParsedExamAudioTurn[];
  speakers: Array<{
    speakerKey: string;
    speakerLabel: string;
    gender: 'male' | 'female';
    voice: ExamVoiceName;
  }>;
}

export const CORE_MALE_VOICES: readonly ExamVoiceName[] = ['Charon', 'Puck', 'Fenrir', 'Orus'];
export const CORE_FEMALE_VOICES: readonly ExamVoiceName[] = ['Aoede', 'Leda', 'Kore', 'Zephyr'];

// Ordered for maximum verified F0/timbre/age contrast across consecutive speakers
export const MALE_VOICES: readonly ExamVoiceName[] = [
  'Charon',   // deep resonant baritone
  'Puck',     // bright energetic young tenor
  'Fenrir',   // strong gravelly mature man
  'Algenib',  // deep husky older man
  'Orus',     // steady calm mid-low adult
  'Iapetus',  // clear crisp young male
  'Schedar',  // neutral measured radio narrator
  'Umbriel',  // warm relaxed storyteller
];
export const FEMALE_VOICES: readonly ExamVoiceName[] = [
  'Leda',       // youthful light high pitch
  'Gacrux',     // rich mature low alto
  'Kore',       // crisp firm news-anchor
  'Zephyr',     // bright lively fast cadence
  'Aoede',      // warm expressive adult woman
  'Callirrhoe', // easy-going conversational tone
  'Despina',    // smooth calm gentle woman
  'Erinome',    // sharp articulate speaker
];

export const VOICE_PERSONA_DIRECTIONS: Readonly<Record<ExamVoiceName, string>> = {
  Charon: 'Deep, low, resonant baritone voice of a mature man in his 50s. Slow, calm, grounded chest tone.',
  Puck: 'Bright, upbeat, youthful tenor voice of a young man in his early 20s. Lively, smiling, quick-paced.',
  Fenrir: 'Strong, slightly gravelly, authoritative voice of an adult man in his 40s. Firm, confident projection.',
  Orus: 'Steady, smooth, balanced mid-low voice of a man in his 30s. Clear, composed, even rhythm.',
  Algenib: 'Low, husky, raspy voice of an older man in his late 50s. Thoughtful, relaxed, distinctive texture.',
  Iapetus: 'Light, crisp, clear higher male voice of a student in his 20s. Articulate and friendly.',
  Umbriel: 'Warm, relaxed, easy-going voice of a friendly man in his 30s. Casual conversational cadence.',
  Schedar: 'Measured, crisp, neutral radio-host male voice. Clean diction and steady pacing.',
  Aoede: 'Warm, melodic, expressive voice of an adult woman in her 30s. Rich storytelling intonation.',
  Leda: 'Light, delicate, high-pitched youthful voice of a young woman around 20. Soft and cheerful.',
  Kore: 'Firm, sharp, crisp voice of a confident female news presenter in her 40s. Very clear articulation.',
  Zephyr: 'Bright, energetic, breezy voice of a young woman in her mid-20s. Animated and expressive.',
  Gacrux: 'Deep, rich, mature alto voice of a woman in her 50s. Calm, warm, dignified timbre.',
  Despina: 'Smooth, serene, velvety voice of a calm adult woman. Gentle, unhurried phrasing.',
  Erinome: 'Crisp, bright, highly articulate voice of a university professor woman. Clear precise pacing.',
  Callirrhoe: 'Easy-going, relaxed, natural everyday voice of a friendly woman in her 30s.',
};

const SPANISH_NUMBERS: Record<number, string> = {
  1: 'uno',
  2: 'dos',
  3: 'tres',
  4: 'cuatro',
  5: 'cinco',
  6: 'seis',
  7: 'siete',
  8: 'ocho',
  9: 'nueve',
  10: 'diez',
  11: 'once',
  12: 'doce',
};

export function spanishNumberWord(num: number): string {
  const n = Math.max(1, Math.floor(num));
  return SPANISH_NUMBERS[n] || String(n);
}

export function buildSpeakerAnnouncementEs(speakerNumber: number): string {
  const word = spanishNumberWord(speakerNumber);
  return `${word.charAt(0).toUpperCase()}${word.slice(1)}.`;
}

/**
 * Conservative minimum 24kHz mono 16-bit PCM byte count (48,000 bytes/sec)
 * expected for a Spanish utterance so truncated or silent audio chunks are caught and retried.
 */
export function minExpectedPcmBytesForText(text: string): number {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 0;
  const words = clean.split(/\s+/).filter(Boolean).length;
  if (words <= 1) return 8000;
  if (words <= 3) return 16000;
  const minSeconds = Math.min(7.5, Math.max(0.85, words * 0.16));
  return Math.floor(minSeconds * 48000);
}

/**
 * Splits long Spanish exam turns cleanly on sentence boundaries so Live Native Audio
 * never truncates a long SIELE interview, monologue, or conversation mid-paragraph.
 */
export function splitTextIntoSpeakableChunks(rawText: string, maxChars = 220): string[] {
  const clean = (rawText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const sentences = clean
    .split(/(?<=[.!?…;])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  const pushOversized = (segment: string) => {
    const clauses = segment.split(/(?<=[,:\-–—])\s+/).filter(Boolean);
    let buf = '';
    for (const clause of clauses) {
      if (!buf) {
        if (clause.length <= maxChars) {
          buf = clause;
        } else {
          // Hard word-boundary split as final safety net
          const words = clause.split(/\s+/);
          let wbuf = '';
          for (const w of words) {
            if (!wbuf) wbuf = w;
            else if (wbuf.length + 1 + w.length <= maxChars) wbuf += ` ${w}`;
            else {
              chunks.push(wbuf);
              wbuf = w;
            }
          }
          if (wbuf) buf = wbuf;
        }
      } else if (buf.length + 1 + clause.length <= maxChars) {
        buf += ` ${clause}`;
      } else {
        chunks.push(buf);
        buf = clause.length <= maxChars ? clause : '';
        if (!buf) pushOversized(clause);
      }
    }
    if (buf) current = buf;
  };

  for (const sentence of sentences) {
    if (!current) {
      if (sentence.length <= maxChars) current = sentence;
      else pushOversized(sentence);
    } else if (current.length + 1 + sentence.length <= maxChars) {
      current += ` ${sentence}`;
    } else {
      chunks.push(current);
      current = '';
      if (sentence.length <= maxChars) current = sentence;
      else pushOversized(sentence);
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

// Common non-speaker metadata prefixes that must NOT split a monologue into dialogue turns
const NON_SPEAKER_LABELS = new Set([
  'nota',
  'aviso',
  'ejemplo',
  'tema',
  'titulo',
  'título',
  'pregunta',
  'respuesta',
  'texto',
  'fecha',
  'hora',
  'horario',
  'direccion',
  'dirección',
  'lugar',
  'precio',
  'telefono',
  'teléfono',
  'correo',
  'email',
  'web',
  'importante',
  'atencion',
  'atención',
  'recuerda',
  'contexto',
  'resumen',
  'fuente',
  'duracion',
  'duración',
  'seccion',
  'sección',
  'tarea',
  'instrucciones',
  'pista',
  'opcion',
  'opción',
  'opciones',
  'asunto',
  'de',
  'para',
  'pd',
  'p.d',
  'observacion',
  'observación',
  'conclusion',
  'conclusión',
  'conversacion',
  'conversación',
  'dialogo',
  'diálogo',
  'situacion',
  'situación',
  'escena',
  'noticia',
  'fragmento',
  'llamada',
  'caso',
  'parte',
]);

const KNOWN_MALE_NAMES = new Set([
  'hombre', 'varon', 'varón', 'chico', 'señor', 'senor', 'sr', 'don', 'caballero', 'tipo',
  'carlos', 'juan', 'pedro', 'miguel', 'javier', 'luis', 'diego', 'mateo', 'pablo',
  'alejandro', 'jorge', 'andres', 'andrés', 'daniel', 'antonio', 'sergio', 'fernando',
  'roberto', 'alberto', 'rafael', 'mario', 'hugo', 'marcos', 'ivan', 'iván', 'raul', 'raúl',
  'david', 'jose', 'josé', 'manuel', 'francisco', 'hector', 'héctor', 'oscar', 'óscar',
  'alvaro', 'álvaro', 'victor', 'víctor', 'adrian', 'adrián', 'tomas', 'tomás', 'nico',
  'nicolas', 'nicolás', 'gabriel', 'martin', 'martín', 'lucas', 'enrique', 'eduardo',
  'ricardo', 'ruben', 'rubén', 'gonzalo', 'santiago', 'guillermo', 'arturo', 'emilio',
  'felipe', 'ramon', 'ramón', 'cesar', 'césar', 'rodrigo', 'jaime', 'ignacio', 'nacho',
  'locutor', 'presentador', 'profesor', 'medico', 'médico', 'doctor', 'cliente', 'vendedor',
  'camarero', 'mesero', 'mozo', 'entrevistador', 'entrevistado', 'invitado',
  'director', 'dependiente', 'amigo', 'alumno', 'padre',
  'papa', 'papá', 'hijo', 'hermano', 'vecino', 'abuelo', 'jefe', 'compañero', 'companero',
  'empleado', 'trabajador', 'conductor', 'huesped', 'huésped', 'inquilino', 'propietario',
  'usuario', 'pasajero', 'socio', 'juez', 'abogado', 'ingeniero', 'arquitecto', 'chef',
  'cocinero', 'encargado', 'inspector', 'actor', 'escritor',
  'autor', 'cantante', 'musico', 'músico', 'experto', 'investigador',
  'cientifico', 'científico', 'economista', 'psicologo', 'psicólogo', 'cronista', 'reportero',
  'moderador', 'tertuliano', 'narrador',
]);

const KNOWN_FEMALE_NAMES = new Set([
  'mujer', 'chica', 'señora', 'senora', 'sra', 'srta', 'señorita', 'doña', 'dona', 'dama',
  'lucia', 'lucía', 'maria', 'maría', 'ana', 'elena', 'sofia', 'sofía', 'carmen', 'laura',
  'marta', 'paula', 'clara', 'isabel', 'patricia', 'valeria', 'camila', 'andrea', 'natalia',
  'rosa', 'alba', 'julia', 'sara', 'irene', 'beatriz', 'raquel', 'nuria', 'teresa', 'pilar',
  'silvia', 'veronica', 'verónica', 'monica', 'mónica', 'eva', 'ines', 'inés', 'alicia',
  'olga', 'sonia', 'cristina', 'carla', 'daniela', 'luciana', 'florencia', 'fernanda',
  'gabriela', 'alejandra', 'carolina', 'adriana', 'diana', 'elisa', 'lidia', 'noelia',
  'locutora', 'presentadora', 'profesora', 'medica', 'médica', 'doctora', 'clienta',
  'vendedora', 'camarera', 'mesera', 'moza', 'entrevistadora', 'entrevistada', 'invitada',
  'directora', 'dependienta', 'amiga', 'alumna', 'madre', 'mama', 'mamá', 'hija', 'hermana',
  'vecina', 'abuela', 'jefa', 'compañera', 'companera', 'empleada', 'trabajadora', 'conductora',
  'inquilina', 'propietaria', 'pasajera', 'socia', 'abogada', 'ingeniera', 'arquitecta',
  'cocinera', 'encargada', 'inspectora', 'actriz', 'escritora', 'autora', 'experta',
  'investigadora', 'cientifica', 'científica', 'psicologa', 'psicóloga', 'reportera',
  'moderadora', 'narradora', 'azafata', 'secretaria', 'enfermera', 'farmaceutica',
  'farmacéutica', 'bibliotecaria', 'panadera', 'peluquera', 'periodista mujer',
]);

function normalizeLabelToken(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STAGE_DIRECTION_TOKENS = new Set([
  'pausa', 'silencio', 'rie', 'riendo', 'risa', 'risas', 'musica', 'aplauso', 'aplausos',
  'suspiro', 'suspirando', 'tos', 'tose', 'timbre', 'telefono', 'ruido', 'voz en off',
  'cortinilla', 'efecto', 'sonido', 'intro', 'fin', 'music', 'pause', 'silence', 'laughs',
  'laughter', 'sigh', 'applause', 'cough',
]);

export function isBracketedStageDirection(rawInner: string): boolean {
  const norm = normalizeLabelToken(rawInner);
  if (!norm) return true;
  if (STAGE_DIRECTION_TOKENS.has(norm)) return true;
  if (/^(sonido|efecto|musica|ruido|voz en off|tono|pausa|silencio)\b/.test(norm)) return true;
  return false;
}

export function cleanSpokenText(raw: string): string {
  return raw
    .replace(/\*\*/g, '')
    .replace(/[_`]/g, '')
    .replace(/\[([^\]]{1,60})\]/g, (full, inner: string) =>
      isBracketedStageDirection(inner) ? ' ' : full
    )
    .replace(/\((?:ríe|rie|riendo|pausa|suspiro|suspirando|silencio|música|musica|applause|aplausos|tos|tose|tono[^)]{0,30}|en\s+(?:el|la|un|una)\s+[^)]{0,35})\)/gi, ' ')
    .replace(/^[\-–—]\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectSpeakerGender(rawLabel: string, fallbackIndex: number): 'male' | 'female' {
  const cleaned = rawLabel
    .toLowerCase()
    .replace(/\d+/g, '')
    .replace(/[._-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const baseNoAccent = normalizeLabelToken(cleaned);

  if (!baseNoAccent) return fallbackIndex % 2 === 0 ? 'female' : 'male';
  if (KNOWN_FEMALE_NAMES.has(cleaned) || KNOWN_FEMALE_NAMES.has(baseNoAccent)) return 'female';
  if (KNOWN_MALE_NAMES.has(cleaned) || KNOWN_MALE_NAMES.has(baseNoAccent)) return 'male';

  const firstWord = baseNoAccent.split(' ')[0];
  if (KNOWN_FEMALE_NAMES.has(firstWord)) return 'female';
  if (KNOWN_MALE_NAMES.has(firstWord)) return 'male';

  // Generic feminine hints in Spanish role labels
  if (
    /\b(mujer|chica|sra|senora|srta|dona|alumna|amiga|locutora|presentadora|profesora|doctora|directora|entrevistada|entrevistadora|invitada|clienta|vendedora|camarera|dependienta|empleada|vecina|hermana|madre|hija|abuela|jefa|companera|pasajera|experta|reportera|narradora)\b/.test(
      baseNoAccent
    )
  ) {
    return 'female';
  }
  if (
    /\b(hombre|varon|chico|sr|senor|don|alumno|amigo|locutor|presentador|profesor|doctor|director|entrevistado|entrevistador|invitado|cliente|vendedor|camarero|dependiente|empleado|vecino|hermano|padre|hijo|abuelo|jefe|companero|pasajero|experto|reportero|narrador)\b/.test(
      baseNoAccent
    )
  ) {
    return 'male';
  }

  // Fallback alternation so two unlabeled speakers (e.g., HABLANTE 1 / HABLANTE 2 or A / B) always get distinct genders
  return fallbackIndex % 2 === 0 ? 'female' : 'male';
}

export function detectExamSpanishVariety(
  stimulusEs: string,
  family: 'DELE' | 'SIELE'
): 'es-ES' | 'es-MX' | 'es-AR' | 'es' {
  if (family === 'DELE') return 'es-ES';
  const low = ` ${stimulusEs.toLowerCase()} `;
  if (
    /\b(vos|tenes|tenés|podes|podés|queres|querés|hablas|hablás|sos|che|laburo|colectivo|subte|argentina|buenos aires|montevideo|uruguay|re lindo|re bueno|bárbaro|barbaro|pileta|bondi)\b/.test(
      low
    )
  ) {
    return 'es-AR';
  }
  if (
    /\b(órale|orale|platicar|chamba|camión|camion|ahorita|compu|mande|güey|wey|méxico|mexico|cdmx|guadalajara|monterrey|pesos mexicanos|departamento|mesero|carro|plática|platica|estacionamiento|boletos?|banqueta)\b/.test(
      low
    )
  ) {
    return 'es-MX';
  }
  if (/\b(vosotros|vosotras|vale|ordenador|coche|piso|móvil|movil|madrid|barcelona|sevilla|valencia|españa|espana|billete|aparcar|autobus|autobús)\b/.test(low)) {
    return 'es-ES';
  }
  return 'es-ES';
}

function buildStyleForVariety(
  variety: 'es-ES' | 'es-MX' | 'es-AR' | 'es',
  gender: 'male' | 'female',
  roleLabel: string,
  isDialogue: boolean,
  voice?: ExamVoiceName
): string {
  const accentRule =
    variety === 'es-AR'
      ? 'Natural Rioplatense Spanish accent (Argentina/Uruguay, soft yeísmo rehilado, authentic warm cadence).'
      : variety === 'es-MX'
        ? 'Natural standard Mexican Spanish accent (clear neutral Mexico City cadence, natural seseo).'
        : 'Authentic Peninsular Castilian Spanish accent from Madrid, Spain (es-ES, clear distinción for z and ce/ci).';

  const voicePersona = voice ? VOICE_PERSONA_DIRECTIONS[voice] : (gender === 'male' ? 'adult male native Spanish speaker' : 'adult female native Spanish speaker');
  const roleHint = roleLabel && !/^[ab]$/i.test(roleLabel) ? ` playing ${roleLabel}` : '';
  const delivery = isDialogue
    ? 'Natural, expressive, realistic conversational pace with authentic pauses and turn-taking intonation.'
    : 'Clear, engaging, natural broadcast or recording cadence with realistic pauses and expressive intonation.';
  return `${accentRule} ${voicePersona}${roleHint}. ${delivery} Read ONLY the spoken words; never read speaker labels or stage directions aloud.`;
}

const EPICENE_ROLE_LABELS = new Set([
  'recepcionista', 'periodista', 'especialista', 'estudiante', 'turista', 'paciente',
  'guia', 'policia', 'psiquiatra', 'interprete', 'agente', 'asistente', 'representante',
  'gerente', 'responsable', 'artista', 'comercial', 'colega', 'taxista', 'corresponsal',
  'panelista',
]);

function splitInlineSpeakerTurns(text: string): string[] {
  // First split inline bracketed speaker turns like "[Dependienta] Hola. [Cliente] Buenos días."
  const bracketMatches: Array<{ index: number; label: string }> = [];
  const bracketRegex = /(?:^|\s)(\*{0,2}\[([A-Za-zÁÉÍÓÚÑáéíóúñ0-9][A-Za-zÁÉÍÓÚÑáéíóúñ0-9\s._-]{0,28}?)\]\*{0,2}\s*:?\s*)/g;
  let bm: RegExpExecArray | null;
  while ((bm = bracketRegex.exec(text)) !== null) {
    const leadingWs = /^\s/.test(bm[0]) ? 1 : 0;
    const rawLabel = bm[2].trim();
    const norm = normalizeLabelToken(rawLabel.replace(/\d+/g, ''));
    if (!rawLabel || isBracketedStageDirection(rawLabel) || NON_SPEAKER_LABELS.has(norm) || /^\d+$/.test(rawLabel)) {
      continue;
    }
    bracketMatches.push({ index: bm.index + leadingWs, label: rawLabel });
  }
  if (bracketMatches.length >= 2) {
    const bracketSegs: string[] = [];
    for (let i = 0; i < bracketMatches.length; i++) {
      const start = bracketMatches[i].index;
      const end = i + 1 < bracketMatches.length ? bracketMatches[i + 1].index : text.length;
      const seg = text.slice(start, end).trim();
      if (seg) bracketSegs.push(seg);
    }
    if (bracketSegs.length >= 2) return bracketSegs;
  }

  // Next, if the script put multiple colon-labeled speakers on a single paragraph, split cleanly before each label
  // Matches patterns like: "HOMBRE: Hola. MUJER: Buenos días." or "Cliente: ... Camarero: ..."
  const labelPattern =
    /(?:^|[\s.!?…"»)])(\*{0,2}(?:[A-ZÁÉÍÓÚÑ][A-Za-záéíóúñÁÉÍÓÚÑ0-9]+(?:\s+[A-Za-záéíóúñÁÉÍÓÚÑ0-9]{1,14})?)\*{0,2}\s*:)/g;
  const matches: Array<{ index: number; rawLabel: string }> = [];
  let match: RegExpExecArray | null;
  while ((match = labelPattern.exec(text)) !== null) {
    const firstCh = match[0].charAt(0);
    const hasPrefixDelimiter = /[\s.!?…"»)]/.test(firstCh);
    const startOffset = match.index + (hasPrefixDelimiter ? 1 : 0);
    const rawLabel = match[1].replace(/\*/g, '').replace(/:$/, '').trim();
    const norm = normalizeLabelToken(rawLabel.replace(/\d+/g, ''));
    if (!rawLabel || rawLabel.length > 26 || NON_SPEAKER_LABELS.has(norm)) continue;
    // Ignore times like "10:30" or single-letter abbreviations followed by punctuation
    if (/^\d+$/.test(rawLabel)) continue;
    // Must be either all-caps, a known speaker word, a numbered speaker ("Habla 1", "Persona 2"), or preceded by sentence boundary / start
    const beforeChar = startOffset > 0 ? text[startOffset - 1] : '';
    const beforePrev = startOffset > 1 ? text[startOffset - 2] : '';
    const atSentenceStart =
      startOffset === 0 ||
      beforeChar === '\n' ||
      /[.!?…"»)]/.test(beforeChar) ||
      /[.!?…"»)]/.test(beforePrev) ||
      (beforeChar === ' ' && /[.!?…"»):]/.test(text.slice(Math.max(0, startOffset - 4), startOffset)));
    const isKnown =
      KNOWN_MALE_NAMES.has(norm) ||
      KNOWN_FEMALE_NAMES.has(norm) ||
      /^(hablante|persona|mensaje|grabacion|grabación|audio|interlocutor|interlocutora|locutor|locutora|voz|speaker)\s*\d*$/i.test(
        rawLabel
      );
    const isAllCaps = /^[A-ZÁÉÍÓÚÑ0-9\s]{2,20}$/.test(rawLabel) && /[A-ZÁÉÍÓÚÑ]/.test(rawLabel);

    if (atSentenceStart && (isAllCaps || isKnown || /^(?:[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+\d+)?)$/.test(rawLabel))) {
      matches.push({ index: startOffset, rawLabel });
    }
  }

  if (matches.length < 2) return [text];
  const segments: string[] = [];
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index;
    const end = i + 1 < matches.length ? matches[i + 1].index : text.length;
    const seg = text.slice(start, end).trim();
    if (seg) segments.push(seg);
  }
  return segments.length >= 2 ? segments : [text];
}

function makeTtsSpeakerName(rawLabel: string, index: number): string {
  // Sanitize into a clean identifier suitable for Gemini speech_metadata / speakers config
  const ascii = rawLabel
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (ascii && ascii.length >= 2) return ascii.slice(0, 24);
  return `Speaker_${index + 1}`;
}

export function parseExamListeningScript(
  stimulusEs: string,
  family: 'DELE' | 'SIELE',
  taskSeed = 0
): ParsedExamAudioScript {
  const raw = (stimulusEs || '').trim();
  const variety = detectExamSpanishVariety(raw, family);
  if (!raw) {
    return {
      mode: 'single',
      speakerCount: 1,
      variety,
      turns: [],
      speakers: [],
    };
  }

  // Step 1: Normalize newlines, merge standalone "LABEL:\nSpeech" lines, and split inline speaker labels
  const rawLines = raw
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const mergedLines: string[] = [];
  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const headerOnly = line.match(/^\*{0,2}([A-Za-zÁÉÍÓÚÑáéíóúñ0-9][A-Za-zÁÉÍÓÚÑáéíóúñ0-9\s._-]{0,28}?)\*{0,2}\s*:\s*$/);
    if (headerOnly && i + 1 < rawLines.length) {
      const candidateLabel = headerOnly[1].replace(/\*/g, '').trim();
      const norm = normalizeLabelToken(candidateLabel.replace(/\d+/g, ''));
      if (candidateLabel && !NON_SPEAKER_LABELS.has(norm) && !/^\d+$/.test(candidateLabel)) {
        mergedLines.push(`${candidateLabel}: ${rawLines[i + 1]}`);
        i += 1;
        continue;
      }
    }
    mergedLines.push(line);
  }

  const expandedLines: string[] = [];
  for (const line of mergedLines) {
    const split = splitInlineSpeakerTurns(line);
    expandedLines.push(...split);
  }
  const initialLines = rawLines;

  // Step 2: Check for explicit "LABEL: speech", "[LABEL]: speech", or "[LABEL] speech" turns
  const bracketedLineRegex = /^\*{0,2}\[([A-Za-zÁÉÍÓÚÑáéíóúñ0-9][A-Za-zÁÉÍÓÚÑáéíóúñ0-9\s._-]{0,30}?)\]\*{0,2}\s*:?\s*(.+)$/;
  const labeledRegex = /^\*{0,2}([A-Za-zÁÉÍÓÚÑáéíóúñ0-9][A-Za-zÁÉÍÓÚÑáéíóúñ0-9\s._-]{0,28}?)\*{0,2}\s*:\s*(.+)$/;
  const rawTurns: Array<{ label: string; text: string }> = [];
  let matchedLabeledLines = 0;
  let leadingUnlabeledLines: string[] = [];

  for (const line of expandedLines) {
    const bm = line.match(bracketedLineRegex);
    if (bm) {
      const candidateLabel = bm[1].replace(/\*/g, '').trim();
      const norm = normalizeLabelToken(candidateLabel.replace(/\d+/g, ''));
      if (
        candidateLabel &&
        !isBracketedStageDirection(candidateLabel) &&
        !NON_SPEAKER_LABELS.has(norm) &&
        !/^\d+$/.test(candidateLabel)
      ) {
        const spoken = cleanSpokenText(bm[2]);
        if (spoken) {
          matchedLabeledLines++;
          rawTurns.push({ label: candidateLabel, text: spoken });
          continue;
        }
      }
    }

    const m = line.match(labeledRegex);
    if (m) {
      const candidateLabel = m[1].replace(/\*/g, '').trim();
      const norm = normalizeLabelToken(candidateLabel.replace(/\d+/g, ''));
      if (candidateLabel && !NON_SPEAKER_LABELS.has(norm) && !/^\d+$/.test(candidateLabel)) {
        const spoken = cleanSpokenText(m[2]);
        if (spoken) {
          matchedLabeledLines++;
          rawTurns.push({ label: candidateLabel, text: spoken });
          continue;
        }
      }
    }
    // Preserve speech before first explicit label so nothing is silently dropped
    if (rawTurns.length > 0) {
      const extra = cleanSpokenText(line);
      if (extra) rawTurns[rawTurns.length - 1].text += ` ${extra}`;
    } else {
      const lead = cleanSpokenText(line);
      if (lead) leadingUnlabeledLines.push(lead);
    }
  }

  if (matchedLabeledLines >= 2 && leadingUnlabeledLines.length > 0) {
    // Preserve spoken opener before first explicit label without creating a phantom 3rd speaker
    // in a 2-speaker conversation (assign to the other labeled speaker when there are 2 speakers).
    const combinedLead = leadingUnlabeledLines.join(' ').trim();
    const isIntroHeading = /^(?:audio|pista|grabaci[oó]n|tarea|instrucciones|tema|t[ií]tulo)\b/i.test(combinedLead);
    if (!isIntroHeading && combinedLead.split(/\s+/).length >= 3) {
      const distinctLabels: string[] = [];
      for (const turn of rawTurns) {
        const nk = normalizeLabelToken(turn.label);
        if (!distinctLabels.some((lbl) => normalizeLabelToken(lbl) === nk)) {
          distinctLabels.push(turn.label);
        }
      }
      const firstLabeled = distinctLabels[0] || '';
      const secondLabeled = distinctLabels[1] || '';
      const firstHasExplicitIndex = /\b1$/.test(firstLabeled.trim());
      const openerLabel =
        distinctLabels.length === 2 && !firstHasExplicitIndex && secondLabeled
          ? secondLabeled
          : 'Interlocutor 0';
      rawTurns.unshift({ label: openerLabel, text: combinedLead });
    }
    leadingUnlabeledLines = [];
  }

  // Step 3: If no labeled lines worked, check for numbered monologues ("1. ...", "2. ...", "3. ...")
  let numberedTurns: Array<{ label: string; text: string }> = [];
  if (matchedLabeledLines < 2) {
    const numMatches = initialLines
      .map((line) => line.match(/^(\d{1,2})[.)\-–—]\s+(.+)$/))
      .filter((m): m is RegExpMatchArray => Boolean(m));
    if (numMatches.length >= 3) {
      numberedTurns = numMatches
        .map((m) => ({
          label: `HABLANTE ${m[1]}`,
          text: cleanSpokenText(m[2]),
        }))
        .filter((t) => Boolean(t.text));
    }
  }

  // Step 4: Check for em-dash / hyphen lines ("— Hola...")
  let dashTurns: Array<{ label: string; text: string }> = [];
  if (matchedLabeledLines < 2 && numberedTurns.length < 3) {
    const dashLines = initialLines.filter((line) => /^(?:—|–|-\s+)\s*\S/.test(line));
    if (dashLines.length >= 2) {
      // Task 3 in DELE/SIELE is always a multi-monologue set (3-8 distinct speakers).
      // For regular dialogues (2-person back-and-forth), alternate HABLANTE 1 / HABLANTE 2.
      const treatAsMultiMonologue = taskSeed === 3 && dashLines.length >= 3;
      dashTurns = dashLines
        .map((line, idx) => ({
          label: treatAsMultiMonologue
            ? `HABLANTE ${idx + 1}`
            : idx % 2 === 0
              ? 'HABLANTE 1'
              : 'HABLANTE 2',
          text: cleanSpokenText(line.replace(/^(?:—|–|-)\s*/, '')),
        }))
        .filter((t) => Boolean(t.text));
    }
  }

  const candidateTurns =
    matchedLabeledLines >= 2
      ? rawTurns
      : numberedTurns.length >= 3
        ? numberedTurns
        : dashTurns.length >= 2
          ? dashTurns
          : [];

  // Single-speaker monologue path
  if (candidateTurns.length === 0) {
    const singleMatch = raw.match(labeledRegex);
    const singleLabel =
      singleMatch && !NON_SPEAKER_LABELS.has(normalizeLabelToken(singleMatch[1].replace(/\d+/g, '')))
        ? singleMatch[1].replace(/\*/g, '').trim()
        : '';
    const cleaned = cleanSpokenText(singleMatch && singleLabel ? singleMatch[2] : raw);
    const gender = singleLabel
      ? detectSpeakerGender(singleLabel, taskSeed)
      : taskSeed % 2 === 0
        ? 'female'
        : 'male';
    const voice =
      gender === 'male'
        ? MALE_VOICES[Math.abs(taskSeed) % MALE_VOICES.length]
        : FEMALE_VOICES[Math.abs(taskSeed) % FEMALE_VOICES.length];
    const speakerKey = singleLabel ? makeTtsSpeakerName(singleLabel, 0) : gender === 'male' ? 'Carlos' : 'Lucia';
    const speakerLabel = singleLabel || (gender === 'male' ? 'Locutor' : 'Locutora');
    return {
      mode: 'single',
      speakerCount: 1,
      variety,
      speakers: [{ speakerKey, speakerLabel, gender, voice }],
      turns: cleaned
        ? [
            {
              speakerKey,
              speakerLabel,
              gender,
              voice,
              text: cleaned,
              style: buildStyleForVariety(variety, gender, singleLabel, false, voice),
            },
          ]
        : [],
    };
  }

  // Distinct speaker resolution with guaranteed distinct voices
  const speakerMap = new Map<
    string,
    { speakerKey: string; speakerLabel: string; gender: 'male' | 'female'; voice: ExamVoiceName }
  >();
  let maleCursor = Math.abs(taskSeed);
  let femaleCursor = Math.abs(taskSeed);
  const usedVoices = new Set<ExamVoiceName>();

  const getOrCreateSpeaker = (rawLabel: string) => {
    const normKey = normalizeLabelToken(rawLabel) || `speaker_${speakerMap.size + 1}`;
    const existing = speakerMap.get(normKey);
    if (existing) return existing;

    const index = speakerMap.size;
    let gender = detectSpeakerGender(rawLabel, index);
    // Generic role or indexed candidate slots (e.g. Persona 1, Locutor 2, Anuncio 3, Invitado 4)
    // alternate gender across consecutive speakers so 3+ speaker sets never share similar voices.
    const trimmedLabel = rawLabel.trim();
    const bareRoleToken = normalizeLabelToken(rawLabel.replace(/\d+/g, ''));
    const hasExplicitHumanFirstName =
      KNOWN_FEMALE_NAMES.has(bareRoleToken) || KNOWN_MALE_NAMES.has(bareRoleToken);
    const hasSlotIndex = /\s*(?:\d{1,2}|[a-h])$/i.test(trimmedLabel) && !hasExplicitHumanFirstName;
    const isGeneric =
      /^(hablante|persona|interlocutor|interlocutora|locutor|locutora|voz|speaker|audio|mensaje|texto|grabacion|anuncio|aviso|monologo|opinion|testimonio|participante|candidato|candidata|invitado|invitada|entrevistado|entrevistada|narrador|narradora|declaracion|a|b|c|d|e|f|g|h)\s*\d*$/i.test(
        normalizeLabelToken(trimmedLabel)
      ) || hasSlotIndex;
    const isEpiceneRole =
      EPICENE_ROLE_LABELS.has(bareRoleToken) ||
      EPICENE_ROLE_LABELS.has(bareRoleToken.split(' ')[0] || '');
    if ((isGeneric || isEpiceneRole) && index > 0) {
      const prev = Array.from(speakerMap.values())[index - 1];
      gender = prev.gender === 'female' ? 'male' : 'female';
    }

    const pool = gender === 'male' ? MALE_VOICES : FEMALE_VOICES;
    let picked: ExamVoiceName | undefined;
    for (let attempt = 0; attempt < pool.length; attempt++) {
      const cursor = gender === 'male' ? maleCursor + attempt : femaleCursor + attempt;
      const cand = pool[cursor % pool.length];
      if (!usedVoices.has(cand)) {
        picked = cand;
        if (gender === 'male') maleCursor = cursor + 1;
        else femaleCursor = cursor + 1;
        break;
      }
    }
    if (!picked) {
      // Fall back to rotating within the gender pool, avoiding the immediately previous speaker's voice
      const lastVoice = Array.from(speakerMap.values()).at(-1)?.voice;
      const cand = pool[(gender === 'male' ? maleCursor++ : femaleCursor++) % pool.length];
      if (cand === lastVoice) {
        const altPool = gender === 'male' ? FEMALE_VOICES : MALE_VOICES;
        picked = altPool[(gender === 'male' ? femaleCursor++ : maleCursor++) % altPool.length];
      } else {
        picked = cand;
      }
    }

    usedVoices.add(picked);
    const speaker = {
      speakerKey: makeTtsSpeakerName(rawLabel, index),
      speakerLabel: rawLabel,
      gender,
      voice: picked,
    };
    speakerMap.set(normKey, speaker);
    return speaker;
  };

  // Ensure speaker keys stay unique if two labels sanitize identically
  const seenKeys = new Set<string>();
  const speakerNumberByKey = new Map<string, number>();
  const turns: ParsedExamAudioTurn[] = [];
  for (const rawTurn of candidateTurns) {
    const sp = getOrCreateSpeaker(rawTurn.label);
    let uniqueKey = sp.speakerKey;
    if (seenKeys.has(uniqueKey) && !turns.some((t) => t.speakerLabel === sp.speakerLabel)) {
      uniqueKey = `${sp.speakerKey}_${speakerMap.size}`;
      sp.speakerKey = uniqueKey;
    }
    seenKeys.add(sp.speakerKey);
    if (!speakerNumberByKey.has(sp.speakerKey)) {
      speakerNumberByKey.set(sp.speakerKey, speakerNumberByKey.size + 1);
    }
    turns.push({
      speakerKey: sp.speakerKey,
      speakerLabel: sp.speakerLabel,
      speakerNumber: speakerNumberByKey.get(sp.speakerKey),
      gender: sp.gender,
      voice: sp.voice,
      text: rawTurn.text,
      style: buildStyleForVariety(variety, sp.gender, sp.speakerLabel, speakerMap.size >= 2, sp.voice),
    });
  }

  const speakers = Array.from(speakerMap.values());
  const mode: ParsedExamAudioScript['mode'] =
    speakers.length === 1
      ? 'single'
      : speakers.length === 2
        ? 'dialogue'
        : 'multi_monologue';

  // Refresh turn styles with final isDialogue awareness and keep speakerNumber only on 3+ speaker sets.
  // If an intro narrator/presenter line precedes explicit numbered speakers ("Hablante 1", "Persona 1"...),
  // keep the narrator unnumbered so speaker numbering still begins at 1 with the first real speaker.
  if (mode === 'single' && turns.length > 0) {
    turns[0].speakerNumber = undefined;
    turns[0].style = buildStyleForVariety(variety, turns[0].gender, turns[0].speakerLabel, false, turns[0].voice);
  } else if (mode === 'dialogue') {
    for (const t of turns) {
      t.speakerNumber = undefined;
      t.style = buildStyleForVariety(variety, t.gender, t.speakerLabel, true, t.voice);
    }
  } else {
    const firstNorm = normalizeLabelToken(speakers[0]?.speakerLabel || '');
    const secondLabel = speakers[1]?.speakerLabel || '';
    const hasPresenterPrefix =
      speakers.length >= 4 &&
      /^(locutor|locutora|presentador|presentadora|narrador|narradora|moderador|moderadora|introduccion|interlocutor 0)$/.test(
        firstNorm
      ) &&
      /\b1$/.test(secondLabel.trim());
    if (hasPresenterPrefix) {
      const firstKey = speakers[0].speakerKey;
      let nextNum = 1;
      const renumbered = new Map<string, number>();
      for (const t of turns) {
        if (t.speakerKey === firstKey) {
          t.speakerNumber = undefined;
        } else {
          if (!renumbered.has(t.speakerKey)) {
            renumbered.set(t.speakerKey, nextNum++);
          }
          t.speakerNumber = renumbered.get(t.speakerKey);
        }
        t.style = buildStyleForVariety(variety, t.gender, t.speakerLabel, false, t.voice);
      }
    } else {
      for (const t of turns) {
        t.style = buildStyleForVariety(variety, t.gender, t.speakerLabel, false, t.voice);
      }
    }
  }

  return {
    mode,
    speakerCount: speakers.length,
    variety,
    turns,
    speakers,
  };
}

export type ExamTtsModelId =
  | 'gemini-3.1-flash-tts-preview'
  | 'gemini-2.5-flash-preview-tts'
  | 'gemini-3.8-flash-lite-tts'
  | 'gemini-3.8-flash-tts'
  | 'gemini-2.5-pro-preview-tts';

/**
 * Parse a Gemini 429 retry hint like "Please retry in 3h20m41s" or "Please retry in 42.5s"
 * into milliseconds, clamped cleanly between 60s and 6h.
 */
export function parseRetryAfterMs(message: string, fallbackMs = 15 * 60 * 1000): number {
  if (!message) return fallbackMs;
  const hmsMatch = message.match(/retry in\s+(?:(\d+)h)?(?:(\d+)m)?(?:([\d.]+)s)?/i);
  if (hmsMatch && (hmsMatch[1] || hmsMatch[2] || hmsMatch[3])) {
    const hours = Number(hmsMatch[1] || 0);
    const minutes = Number(hmsMatch[2] || 0);
    const seconds = Number(hmsMatch[3] || 0);
    const totalMs = Math.ceil((hours * 3600 + minutes * 60 + seconds) * 1000);
    if (totalMs > 0) {
      return Math.max(60 * 1000, Math.min(totalMs, 6 * 60 * 60 * 1000));
    }
  }
  return fallbackMs;
}

/**
 * Choose the fastest healthy TTS model order for each exam audio mode.
 * - `multi_monologue` (3-8 speakers) prefers `gemini-3.1-flash-tts-preview` first because
 *   it synthesizes all 3-8 distinct speakers in ONE single HTTP call (~4-9s, 1 quota credit).
 * - `dialogue` (2 speakers) prefers `gemini-3.1-flash-tts-preview` / `gemini-2.5-flash-preview-tts`
 *   alongside `gemini-3.8-flash-tts` so exhausted 10/day models are never stalled on.
 */
export function selectExamTtsModels(
  mode: ParsedExamAudioScript['mode'],
  cooldownMap: ReadonlyMap<string, number>,
  nowMs = Date.now()
): ExamTtsModelId[] {
  const ordered: ExamTtsModelId[] =
    mode === 'multi_monologue'
      ? [
          'gemini-3.1-flash-tts-preview',
          'gemini-2.5-flash-preview-tts',
          'gemini-3.8-flash-lite-tts',
          'gemini-3.8-flash-tts',
          'gemini-2.5-pro-preview-tts',
        ]
      : mode === 'dialogue'
        ? [
            'gemini-3.1-flash-tts-preview',
            'gemini-3.8-flash-tts',
            'gemini-2.5-flash-preview-tts',
            'gemini-3.8-flash-lite-tts',
            'gemini-2.5-pro-preview-tts',
          ]
        : [
            'gemini-3.1-flash-tts-preview',
            'gemini-3.8-flash-lite-tts',
            'gemini-2.5-flash-preview-tts',
            'gemini-3.8-flash-tts',
            'gemini-2.5-pro-preview-tts',
          ];

  return ordered.filter((model) => (cooldownMap.get(model) ?? 0) <= nowMs);
}

export interface SpeakerPlaybackProfile {
  rateMultiplier: number;
  preservePitch: boolean;
  speechPitch: number;
  speechRate: number;
}

/**
 * Computes acoustic separation parameters for fallback multi-speaker segment players:
 * - `'studio'` (Gemini multi-voice WAV): preserves native AI voices at 1.0x pitch/rate.
 * - `'mp3'` (single-voice fallback MP3): shifts pitch (`preservePitch: false`) clearly by
 *   speaker gender & same-gender rank so speakers never sound identical.
 * - `'onnx'` (offline neural voices with 1 male + 1 female model): leaves the first speaker
 *   of each gender natural and offsets subsequent same-gender speakers slightly so e.g. two
 *   female or two male speakers remain audibly distinct.
 */
export function getSpeakerPlaybackProfile(params: {
  engine: 'studio' | 'mp3' | 'onnx';
  gender: 'male' | 'female';
  sameGenderRank?: number;
  speakerIndex?: number;
}): SpeakerPlaybackProfile {
  const rank = Math.max(0, params.sameGenderRank ?? 0);
  const idx = Math.max(0, params.speakerIndex ?? rank);

  if (params.engine === 'studio') {
    return {
      rateMultiplier: 1,
      preservePitch: true,
      speechPitch: params.gender === 'male' ? 0.85 : 1.08,
      speechRate: 1,
    };
  }

  if (params.engine === 'onnx') {
    if (rank === 0) {
      return {
        rateMultiplier: 1,
        preservePitch: true,
        speechPitch: params.gender === 'male' ? 0.84 : 1.1,
        speechRate: 1,
      };
    }
    const maleOffsets = [1, 0.9, 1.07, 0.84];
    const femaleOffsets = [1, 1.09, 0.92, 1.16];
    const mult =
      params.gender === 'male'
        ? maleOffsets[rank % maleOffsets.length]
        : femaleOffsets[rank % femaleOffsets.length];
    return {
      rateMultiplier: mult,
      preservePitch: false,
      speechPitch: params.gender === 'male' ? 0.76 + (rank % 2) * 0.14 : 1.18 - (rank % 2) * 0.18,
      speechRate: rank % 2 === 1 ? 1.03 : 0.97,
    };
  }

  // 'mp3' fallback (single underlying female es-ES voice): apply strong, clean gender + speaker separation
  const maleRates = [0.84, 0.78, 0.89];
  const femaleRates = [1.04, 1.13, 0.96];
  const rateMultiplier =
    params.gender === 'male'
      ? maleRates[rank % maleRates.length]
      : femaleRates[rank % femaleRates.length];

  return {
    rateMultiplier,
    preservePitch: false,
    speechPitch: params.gender === 'male' ? 0.8 + (idx % 2) * 0.1 : 1.12 - (idx % 2) * 0.14,
    speechRate: idx % 2 === 1 ? 1.02 : 0.97,
  };
}

export function splitTextIntoSpeechChunks(input: string, maxChars = 160): string[] {
  const normalized = input.trim().replace(/\s+/g, ' ');
  if (!normalized) return [];
  const sentences = normalized.match(/[^.!?؟؛;]+[.!?؟؛;]*/gu) || [normalized];
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    for (const word of sentence.trim().split(/\s+/).filter(Boolean)) {
      if (current && current.length + word.length + 1 > maxChars) {
        chunks.push(current);
        current = '';
      }
      current = current ? current + ' ' + word : word;
    }
    if (current && /[.!?؟؛;]$/.test(sentence.trim())) {
      chunks.push(current);
      current = '';
    }
  }
  if (current) chunks.push(current);
  return chunks.filter(Boolean);
}



