import type { CefrLevel, MistakeCategory, NewMistakeInput } from '../types';
import { parseExamListeningScript } from './examAudioLogic';

export function normalizeLoadedExamTasks(rawTasks: unknown): CertificationExamTaskLike[] {
  if (!Array.isArray(rawTasks)) return [];
  return rawTasks.map((raw, index) => {
    const task = (raw && typeof raw === 'object' ? raw : {}) as Partial<CertificationExamTaskLike>;
    const taskFormat: CertificationTaskFormat =
      task.taskFormat === 'matching' || task.taskFormat === 'gap-fill' ? task.taskFormat : 'multiple-choice';
    const rawItems = Array.isArray(task.items) ? task.items : [];
    const items = rawItems.map((rawItem) => {
      const item = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<
        CertificationExamTaskLike['items'][number]
      >;
      return {
        promptFa: String(item.promptFa || '').trim(),
        promptEs: String(item.promptEs || '').trim(),
        options: Array.isArray(item.options) ? item.options.map((opt) => String(opt || '').trim()) : [],
        correctIndex: Number.isFinite(Number(item.correctIndex)) ? Number(item.correctIndex) : 0,
        explanationFa: String(item.explanationFa || '').trim(),
        ...(item.optionGroup === 1 || item.optionGroup === 2 ? { optionGroup: item.optionGroup } : {}),
      };
    });
    const optionBankEs = Array.isArray(task.optionBankEs)
      ? task.optionBankEs.map((opt) => String(opt || '').trim()).filter(Boolean)
      : [];
    const followUpsEs = Array.isArray(task.followUpsEs)
      ? task.followUpsEs.map((f) => String(f || '').trim()).filter(Boolean)
      : [];
    const imagePromptEs =
      typeof task.imagePromptEs === 'string' && task.imagePromptEs.trim()
        ? task.imagePromptEs.trim()
        : undefined;

    return {
      taskNumber:
        Number.isInteger(Number(task.taskNumber)) && Number(task.taskNumber) > 0
          ? Number(task.taskNumber)
          : index + 1,
      titleFa: String(task.titleFa || 'تکلیف ' + (index + 1)).trim(),
      titleEs: String(task.titleEs || 'Tarea ' + (index + 1)).trim(),
      instructionsFa: String(task.instructionsFa || '').trim(),
      stimulusEs: String(task.stimulusEs || '').trim(),
      taskFormat,
      optionBankEs,
      items,
      minWords: Math.max(0, Number(task.minWords) || 0),
      maxWords: Math.max(0, Number(task.maxWords) || 0),
      followUpsEs,
      preparationSeconds: Math.max(0, Number(task.preparationSeconds) || 0),
      ...(imagePromptEs ? { imagePromptEs } : {}),
    };
  });
}
export type CertificationTaskFormat = 'multiple-choice' | 'matching' | 'gap-fill';

export interface CertificationExamTaskLike {
  taskNumber: number;
  titleFa: string;
  titleEs: string;
  instructionsFa: string;
  stimulusEs: string;
  taskFormat: CertificationTaskFormat;
  optionBankEs: string[];
  items: Array<{
    promptFa: string;
    promptEs: string;
    options: string[];
    correctIndex: number;
    explanationFa: string;
    optionGroup?: number;
  }>;
  minWords: number;
  maxWords: number;
  followUpsEs: string[];
  preparationSeconds: number;
  imagePromptEs?: string;
}

export function isSpeakingPhotoTask(
  task: Pick<Partial<CertificationExamTaskLike>, 'taskNumber' | 'titleFa' | 'titleEs' | 'instructionsFa' | 'stimulusEs' | 'imagePromptEs'>,
  family: 'DELE' | 'SIELE',
  level: string,
  section: 'reading' | 'listening' | 'writing' | 'speaking'
): boolean {
  if (section !== 'speaking') return false;
  if (task.imagePromptEs && task.imagePromptEs.trim().length > 8) return true;
  if (family === 'DELE' && level === 'A2' && task.taskNumber === 2) return true;
  if (family === 'DELE' && level === 'B1' && task.taskNumber === 3) return true;
  if (family === 'SIELE' && task.taskNumber === 2) return true;
  const combined = `${task.titleEs || ''} ${task.titleFa || ''} ${task.instructionsFa || ''} ${task.stimulusEs || ''}`;
  return /\b(foto|fotograf[ií]a|imagen|retrato|ilustraci[oó]n)\b|توصیف تصویر|توصیف عکس|عکس زیر|تصویر زیر/i.test(
    combined
  );
}

export function isChartOrDataPhotoPrompt(text: string): boolean {
  const normalized = String(text || '').replace(/\u200c/g, ' ');
  return /\b(gr[aá]fic[oa]|diagrama|infograf[ií]a|encuesta|estad[ií]stica|barras|porcentaje|tabla de datos|datos num[eé]ricos)\b|نمودار|اینفوگرافیک|آمار|درصد|جدول زیر|جدول مقابل|جدول بالا/i.test(
    normalized
  );
}

export function isPosterOrNoticePhotoPrompt(text: string): boolean {
  const normalized = String(text || '').replace(/\u200c/g, ' ');
  if (isChartOrDataPhotoPrompt(normalized)) return false;
  return /\b(cartel|p[oó]ster|folleto|anuncio|horario|programa de actividades|aviso|invitaci[oó]n impresa)\b|پوستر|بروشور|آگهی|اطلاعیه|برنامه زمان‌بندی|برنامه زمانی/i.test(
    normalized
  );
}

export function isExamPhotoTask(
  task: Pick<
    Partial<CertificationExamTaskLike>,
    'taskNumber' | 'titleFa' | 'titleEs' | 'instructionsFa' | 'stimulusEs' | 'imagePromptEs' | 'followUpsEs'
  >,
  family: 'DELE' | 'SIELE',
  level: string,
  section: 'reading' | 'listening' | 'writing' | 'speaking'
): boolean {
  if (section === 'speaking') {
    return isSpeakingPhotoTask(task, family, level, 'speaking');
  }
  if (section === 'writing') {
    if (task.imagePromptEs && task.imagePromptEs.trim().length > 8) return true;
    const followUps = Array.isArray(task.followUpsEs) ? task.followUpsEs.join(' ') : '';
    const combined = `${task.titleEs || ''} ${task.titleFa || ''} ${task.instructionsFa || ''} ${task.stimulusEs || ''} ${followUps}`.replace(
      /\u200c/g,
      ' '
    );
    return /\b(foto|fotograf[ií]a|imagen|im[aá]genes|retrato|ilustraci[oó]n|vi[ñn]eta|dibujo|gr[aá]fic[oa]|diagrama|infograf[ií]a|tabla|mapa|plano|cartel|p[oó]ster|folleto|c[oó]mic|observa la escena|mira la escena)\b|با توجه به تصویر|با نگاه به تصویر|با دیدن تصویر|با مشاهده تصویر|بر اساس تصویر|از روی تصویر|مطابق تصویر|توصیف تصویر|توضیح تصویر|تصویر زیر|تصویر مقابل|تصویر روبرو|تصویر بالا|این تصویر|یک تصویر|در تصویر|به تصویر|روی تصویر|از تصویر|تصویری که|تصاویر|با توجه به عکس|با نگاه به عکس|با دیدن عکس|با مشاهده عکس|بر اساس عکس|از روی عکس|مطابق عکس|توصیف عکس|توضیح عکس|عکس زیر|عکس مقابل|عکس روبرو|عکس بالا|این عکس|یک عکس|در عکس|به عکس|روی عکس|از عکس|عکسی که|عکس ها|عکسها|نمودار|اینفوگرافیک|پوستر|جدول زیر|جدول مقابل|نقشه زیر/i.test(
      combined
    );
  }
  return false;
}


export function getCertificationSpeakingExaminerProtocol(
  family: 'DELE' | 'SIELE',
  level: string,
  taskNumber: number
): string {
  if (!Number.isInteger(taskNumber) || taskNumber < 1) return '';

  if (family === 'SIELE') {
    const protocols: Record<number, string> = {
      1: 'Ask exactly four personal questions, one at a time: the first two at A1 level and the last two at A2 level. Use the supplied questions and finish after all four answers. The total task is 1 minute 30 seconds; do not turn it into an open-ended conversation.',
      2: 'This is a candidate monologue, not an interview. Invite the candidate to choose ONE of the two photographs in the displayed diptych and describe ONLY that scene for 1-2 minutes. Treat the supplied descriptive cues as a checklist for the candidate, not questions to ask. Give one short opening cue, then do not ask follow-up questions or interrupt the description. Allow the candidate to finish.',
      3: 'Conduct exactly two simulated role-play situations: first one personal and then one public. In each situation, present the two alternatives and let the candidate choose ONE. Complete both situations in a combined 2-3 minutes. Do not replace either situation with a generic interview.',
      4: 'Present the two topic choices and let the candidate choose ONE topic. Ask only the three questions belonging to that selected topic, one at a time: an opinion question, an information question and a hypothesis question. Do not mix questions from the unselected topic. Ask exactly these three questions and no extra follow-ups, then end the task. The whole task lasts 2-3 minutes; no preparation.',
      5: 'This is an uninterrupted C1 argumentative monologue, not a conversation. Present the two statements associated with the topic selected in Task 4 and ask the candidate to choose ONE. Allow two minutes for preparation, then invite a 3-4-minute argument for or against the statement, with a clear position, reasons, examples and conclusion. Treat any supplied prompts as preparation cues, not questions to ask. Do not interrupt or ask follow-up questions during the monologue. The generic 4-6-exchange ending rule does not apply.',
    };
    return protocols[taskNumber] || '';
  }

  const normalizedLevel = String(level || '').toUpperCase();
  const deleProtocols: Record<string, string[]> = {
    A1: [
      'Personal presentation: invite the candidate to introduce themselves and provide basic personal information.',
      'Prepared topic: invite the candidate to give a short presentation on the selected familiar topic, using their preparation notes.',
      'Interviewer conversation: ask simple follow-up questions related to the candidate’s presentation and everyday life.',
    ],
    A2: [
      'Prepared topic: invite the candidate to present the selected familiar topic using the preparation material.',
      'Photograph description: ask the candidate to describe the photograph and the everyday situation shown; allow a sustained description before asking a brief follow-up.',
      'Simulated dialogue: conduct the role-play described in the task prompt and respond naturally as the interlocutor.',
    ],
    B1: [
      'Brief presentation: invite the candidate to give the prepared presentation on the selected topic.',
      'Conversation: ask questions and sustain a natural conversation related to the candidate’s presentation.',
      'Photograph description and conversation: invite a description of the photograph, then ask relevant questions about the scene and topic.',
      'Simulated dialogue: conduct the role-play described in the prompt, allowing the candidate to complete the communicative goal.',
    ],
    B2: [
      'Proposals and discussion: invite the candidate to assess the proposals, justify a preference and discuss them with the examiner.',
      'Imagined situation from a photograph: invite the candidate to describe and interpret the imagined situation shown, then discuss it naturally.',
      'Survey and opinion: ask the candidate to interpret the supplied survey information, express a position and justify it with reasons and examples.',
    ],
  };
  return deleProtocols[normalizedLevel]?.[taskNumber - 1] || '';
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) || 1;
}

function seededPermutation(length: number, seed: number): number[] {
  const perm = Array.from({ length }, (_, idx) => idx);
  let state = (seed >>> 0) || 1;
  for (let i = length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = perm[i];
    perm[i] = perm[j];
    perm[j] = tmp;
  }
  return perm;
}

function shuffleLocalMcqItem<T extends { options: string[]; correctIndex: number }>(
  item: T,
  seed: number
): T {
  if (!Array.isArray(item.options) || item.options.length !== 3) return item;
  if (!Number.isInteger(item.correctIndex) || item.correctIndex < 0 || item.correctIndex > 2) {
    return item;
  }
  const perm = seededPermutation(3, seed);
  // Ensure answer does not trivially stay pinned at index 0 when seed mod 3 shifts it
  if (perm.every((v, idx) => v === idx)) {
    const first = perm.shift()!;
    perm.push(first);
  }
  const shuffledOptions = perm.map((oldIdx) => item.options[oldIdx]);
  const newCorrectIndex = perm.indexOf(item.correctIndex);
  return {
    ...item,
    options: shuffledOptions,
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : item.correctIndex,
  };
}

function shuffleMatchingBankRange<
  T extends { correctIndex: number; optionGroup?: number }
>(
  optionBankEs: string[],
  items: T[],
  startIdx: number,
  endIdxExclusive: number,
  filterItem: (item: T) => boolean,
  seed: number
): { optionBankEs: string[]; items: T[] } {
  const sliceLen = endIdxExclusive - startIdx;
  if (sliceLen <= 2 || startIdx < 0 || endIdxExclusive > optionBankEs.length) {
    return { optionBankEs, items };
  }
  let perm = seededPermutation(sliceLen, seed);
  // If permutation leaves 3+ sequential matching items in original ascending order, add rotation
  const remapCheck = (p: number[]) => {
    const mapped = items
      .filter(filterItem)
      .map((it) => p.indexOf(it.correctIndex));
    let runs = 0;
    for (let i = 1; i < mapped.length; i++) {
      if (mapped[i] === mapped[i - 1] + 1) runs += 1;
    }
    return runs;
  };
  if (remapCheck(perm) >= 2) {
    perm = seededPermutation(sliceLen, seed ^ 0x9e3779b9);
  }
  if (perm.every((v, idx) => v === idx)) {
    perm = [...perm.slice(1), perm[0]];
  }
  const nextBank = [...optionBankEs];
  for (let i = 0; i < sliceLen; i++) {
    nextBank[startIdx + i] = optionBankEs[startIdx + perm[i]];
  }
  const nextItems = items.map((item) => {
    if (!filterItem(item)) return item;
    if (item.correctIndex < 0 || item.correctIndex >= sliceLen) return item;
    const remapped = perm.indexOf(item.correctIndex);
    return remapped >= 0 ? { ...item, correctIndex: remapped } : item;
  });
  return { optionBankEs: nextBank, items: nextItems };
}

export const SIELE_SHARED_BANK_SIZES: Record<string, number> = {
  'reading-3': 3,
  'reading-4': 10,
  'listening-1': 15,
  'listening-3': 11,
  'listening-6': 12,
};

export function expectedTaskFormatForCertification(
  family: 'DELE' | 'SIELE',
  section: 'reading' | 'listening' | 'writing' | 'speaking',
  taskIndex: number,
  level = 'A2'
): CertificationTaskFormat {
  if (family === 'SIELE') {
    if (section === 'reading' && (taskIndex === 2 || taskIndex === 3)) return 'matching';
    if (section === 'reading' && taskIndex === 4) return 'gap-fill';
    if (section === 'listening' && (taskIndex === 0 || taskIndex === 2 || taskIndex === 5)) return 'matching';
    return 'multiple-choice';
  }

  const normalizedLevel = String(level || 'A2').toUpperCase();
  if (section === 'reading') {
    if (normalizedLevel === 'A1' && (taskIndex === 1 || taskIndex === 2)) return 'matching';
    if (normalizedLevel === 'A2' && taskIndex === 2) return 'matching';
    if (normalizedLevel === 'B1' && [0, 2, 3].includes(taskIndex)) return 'matching';
    if (normalizedLevel === 'B2' && (taskIndex === 1 || taskIndex === 2)) return 'matching';
  }
  if (section === 'listening') {
    if (
      (normalizedLevel === 'A1' && [1, 2, 3].includes(taskIndex)) ||
      (normalizedLevel === 'A2' && [2, 3].includes(taskIndex)) ||
      (normalizedLevel === 'B1' && taskIndex === 3) ||
      (normalizedLevel === 'B2' && [1, 3].includes(taskIndex))
    ) return 'matching';
  }
  return 'multiple-choice';
}

export function expectedMatchingBankSizeForCertification(
  family: 'DELE' | 'SIELE',
  level: string,
  section: 'reading' | 'listening' | 'writing' | 'speaking',
  taskIndex: number
): number {
  if (family === 'SIELE') {
    return SIELE_SHARED_BANK_SIZES[section + '-' + (taskIndex + 1)] || 0;
  }
  const banks: Record<string, number> = {
    'A1:reading-2': 9,
    'A1:reading-3': 9,
    'A1:listening-2': 8,
    'A1:listening-3': 11,
    'A1:listening-4': 8,
    'A2:reading-3': 3,
    'A2:listening-3': 3,
    'A2:listening-4': 10,
    'B1:reading-1': 9,
    'B1:reading-3': 3,
    'B1:reading-4': 8,
    'B1:listening-4': 9,
    'B2:reading-2': 4,
    'B2:reading-3': 8,
    'B2:listening-2': 3,
    'B2:listening-4': 9,
  };
  return banks[String(level || 'A2').toUpperCase() + ':' + section + '-' + (taskIndex + 1)] || 0;
}

export function isGroupedMatchingBankForCertification(params: {
  family: 'DELE' | 'SIELE';
  section?: 'reading' | 'listening' | 'writing' | 'speaking';
  taskNumber: number;
  taskFormat: CertificationTaskFormat;
  optionBankSize: number;
}): boolean {
  return params.family === 'SIELE' &&
    params.section === 'reading' &&
    params.taskNumber === 4 &&
    params.taskFormat === 'matching' &&
    params.optionBankSize === 10;
}

export function isMatchingOptionSelectedByAnotherItem(
  answers: Record<string, number>,
  taskNumber: number,
  currentItemIndex: number,
  optionIndex: number
): boolean {
  const currentKey = String(taskNumber) + '-' + String(currentItemIndex);
  const taskPrefix = String(taskNumber) + '-';
  return Object.entries(answers).some(
    ([key, selectedIndex]) =>
      key.startsWith(taskPrefix) && key !== currentKey && selectedIndex === optionIndex
  );
}

export function countNumberedMonologueSpeakers(stimulusEs: string): number {
  const nums = new Set<number>();
  const text = String(stimulusEs || '');
  const re = /(?:^|[\r\n\s.!?…"»)])(?:HABLANTE|LOCUTOR|PERSONA|VOZ|ORADOR|ANUNCIO|MENSAJE|AUDIO)\s+(\d{1,2})\s*:/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const n = Number(m[1]);
    if (Number.isInteger(n) && n >= 1 && n <= 20) nums.add(n);
  }
  return nums.size;
}

export type ListeningAudioKind = 'single' | 'dialogue' | 'multi_monologue';

export interface OfficialTaskBlueprint {
  listeningAudioKind?: ListeningAudioKind;
  formatNoteEs: string;
}

function inferExamLevelFromSpec(
  family: 'DELE' | 'SIELE',
  section: 'reading' | 'listening' | 'writing' | 'speaking',
  distribution?: number[],
  explicitLevel?: string
): 'A1' | 'A2' | 'B1' | 'B2' {
  const up = String(explicitLevel || '').trim().toUpperCase();
  if (up === 'A1' || up === 'A2' || up === 'B1' || up === 'B2') return up;
  if (family === 'SIELE') return 'B1';
  if (section === 'reading' && distribution?.length === 4) {
    if (distribution[1] === 6) return 'A1';
    if (distribution[1] === 8) return 'A2';
    if (distribution[1] === 10) return 'B2';
  }
  if (section === 'reading' && distribution?.length === 5) return 'B1';
  if (section === 'listening' && distribution?.length === 4) {
    if (distribution[0] === 5) return 'A1';
    return 'A2';
  }
  if (section === 'listening' && distribution?.length === 5) return 'B1';
  return 'A2';
}

export function getOfficialTaskBlueprint(
  family: 'DELE' | 'SIELE',
  level: string,
  section: 'reading' | 'listening' | 'writing' | 'speaking',
  taskIndex: number
): OfficialTaskBlueprint {
  if (family === 'SIELE') {
    if (section === 'reading') {
      const notes = [
        'Five independent short messages, emails or adapted informational/promotional texts (notices, advertisements, invitations, short blog/forum posts), each 40-80 words; one 3-option question per text. Two items test the main idea and three locate explicit details. Use personal or public contexts.',
        'One personal or public letter/email of 250-300 words, such as a request for information, booking, or clarification about deadlines, schedules or payment; five 3-option questions (two about the main idea and three about explicit details).',
        'Three related descriptive, narrative or informative public texts labeled Texto A, Texto B and Texto C, each 100-120 words; match eight statements/questions to the exact three labels in optionBankEs.',
        'Two incomplete public/educational/professional texts, 230-280 words each, with four numbered gaps [1]..[4]; optionBankEs holds 10 sentence fragments (first five for Text 1 and next five for Text 2), with four correct fragments plus one distractor per text. Each group is independent.',
        'One specialized educational/professional text of 375-425 words with 12 lexical/grammatical/cohesion gaps and three local options per gap. The 12 items comprise four grammar items, four vocabulary items and four cohesion items; two items (one grammar and one vocabulary) are B2 and the other ten are C1.',
      ];
      return { formatNoteEs: notes[taskIndex] || notes[0] };
    }
    if (section === 'listening') {
      const specs: Array<{ kind: ListeningAudioKind; note: string }> = [
        {
          kind: 'dialogue',
          note: 'One everyday two-speaker conversation (150-170 words, max. two minutes; strictly HOMBRE: and MUJER: turns, no numbered speakers); complete five short statements using a shared 15-option bank. The recording is heard twice.',
        },
        {
          kind: 'multi_monologue',
          note: 'Five independent radio/news announcements about predictable everyday public topics ("ANUNCIO 1:" through "ANUNCIO 5:", five distinct speakers), 250-300 words total and no more than three minutes; five 3-option questions. Each recording is heard twice.',
        },
        {
          kind: 'multi_monologue',
          note: 'Eight informal monologues or conversations on one common theme ("HABLANTE 1:" through "HABLANTE 8:", eight distinct recordings), each 50-70 words; match the eight recordings 1-to-1 to eight descriptions in the shared bank of eleven (three distractors). Each recording is heard twice.',
        },
        {
          kind: 'dialogue',
          note: 'One formal two-speaker radio/TV interview (strictly ENTREVISTADOR: and INVITADO: turns, no numbered speakers), 550-600 words and no more than five minutes; eight 3-option questions testing detailed information and implications. The recording is heard twice.',
        },
        {
          kind: 'single',
          note: 'One formal educational/professional conference monologue of 450-500 words (max. four minutes), by ONE continuous speaker (PONENTE: ...), divided into six consecutive audio fragments. Each of the six items asks for the main idea of its corresponding fragment and has three options; exactly two items are B2 and four are C1. The recording is heard twice; do not introduce other voices or numbered speakers.',
        },
        {
          kind: 'single',
          note: 'One C1 educational/professional conference monologue by ONE speaker (PONENTE: ...), 450-500 words and no more than four minutes. The recording is heard twice. Match six main ideas stated in the lecture, in audio order, to six options in a shared bank of twelve Spanish statements; the other six are plausible distractors not expressed in the lecture. No other voices or numbered speakers.',
        },
      ];
      const spec = specs[taskIndex] || specs[0];
      return { listeningAudioKind: spec.kind, formatNoteEs: spec.note };
    }
    if (section === 'writing') {
      const writingNotes = [
        'SIELE Writing Task 1 (A1-B1): read and reply to a personal/public letter, email, forum or blog message. Produce a coherent written reply of 100-150 words, addressing all requested points and including an appropriate greeting and closing.',
        'SIELE Writing Task 2 (B2-C1): choose one of two newspaper-style headlines (50-70 words each) and write an original, structured opinion article or letter to the editor of 250-300 words. Develop a position, reasons, examples and a clear conclusion.',
      ];
      return { formatNoteEs: writingNotes[taskIndex] || writingNotes[0] };
    }
    if (section === 'speaking') {
      const speakingNotes = [
        'SIELE Oral Task 1 (A1-A2 interaction): answer exactly four recorded personal questions (the first two A1 and the last two A2) about nationality, occupation, past experience and future plans. Total task time: 1 minute 30 seconds. No preparation and no visual stimulus.',
        'SIELE Oral Task 2 (A2 expression): choose ONE of two everyday-life photographs and describe only the chosen scene, including people/relationships, appearance/clothing, actions/feelings, setting and objects/positions. Preparation: 1 minute 30 seconds. Speaking time: 1-2 minutes.',
        'SIELE Oral Task 3 (B1 expression): respond in two simulated situations, one personal and one public. For each situation, choose one of two scenarios and fulfil the communicative instructions (e.g. apologise, invite, arrange a meeting, explain, give directions, make a proposal or provide information). Total task time: 2-3 minutes. No preparation time.',
        'SIELE Oral Task 4 (B2 interaction): choose one of two topics, each with a separate written Spanish stimulus of 80-120 words and three spoken questions. The questions respectively elicit an opinion, information (often about the candidate’s country) and a hypothesis. Total task time: 2-3 minutes; no preparation.',
        'SIELE Oral Task 5 (C1 expression): choose one of two argumentative statements linked to the topic chosen in Task 4, two minutes to prepare and then deliver a structured 3-4-minute monologue with a clear position, arguments, examples and conclusion.',
      ];
      return { formatNoteEs: speakingNotes[taskIndex] || speakingNotes[0] };
    }
    return { formatNoteEs: 'SIELE Global open-response communicative task with a written stimulus and an original candidate response.' };
  }

  const lvl = inferExamLevelFromSpec('DELE', section, undefined, level);
  if (section === 'reading') {
    const byLevel: Record<'A1' | 'A2' | 'B1' | 'B2', string[]> = {
      A1: [
        'One short personal email, postcard, or message with five three-option questions.',
        'Nine very short notes, signs, notices, or advertisements; match six statements to six of the nine texts.',
        'Nine short illustrated advertisements or catalog items; match six personal statements to the six suitable texts.',
        'One short informative or practical public text (such as an announcement, timetable, menu, ticket or advertisement) with eight three-option factual questions. The candidate reads the text and selects A, B or C for each item.',
      ],
      A2: [
        'One everyday personal email, letter, or message with 5 three-option questions.',
        'Six to eight short public advertisements, listings, or offers with 8 factual three-option questions.',
        'Three short practical or descriptive texts; match six statements or questions to the relevant text (A, B, or C).',
        'One short narrative, biography, or practical informative article with 6 three-option questions.',
      ],
      B1: [
        'Nine short advertisements, listings, personal messages, or notices; match six reader statements to the appropriate text.',
        'One informative or biographical article (~350-450 words) with 6 three-option questions.',
        'Three short narrative, descriptive, or informative texts; match six statements to the text that contains the information.',
        'One incomplete text with six gaps [1]..[6]; choose six of eight sentence fragments to reconstruct its cohesion and sequence.',
        'One continuous text containing 6 numbered lexical/grammatical gaps [1]..[6]; each item has 3 vocabulary or grammar options.',
      ],
      B2: [
        'One complex public or professional article (~400-450 words) with 6 three-option questions.',
        'Four short related opinion or experience texts (Texto A..D); match ten statements to the text that expresses each view.',
        'One incomplete journalistic or informative text with six gaps [1]..[6]; select six of eight sentence fragments to reconstruct it.',
        'One continuous formal text with 14 numbered lexical/grammatical gaps [1]..[14]; each item has 3 language options.',
      ],
    };
    return { formatNoteEs: byLevel[lvl][taskIndex] || byLevel.A2[0] };
  }

  if (section === 'listening') {
    const byLevel: Record<'A1' | 'A2' | 'B1' | 'B2', Array<{ kind: ListeningAudioKind; note: string }>> = {
      A1: [
        {
          kind: 'dialogue',
          note: 'Five short everyday 2-person dialogues using strictly 2 speakers (HOMBRE: and MUJER:, starting each mini-dialogue naturally with "Conversación uno.", "Conversación dos.", etc.; NEVER HABLANTE 1..5); one 3-option question per dialogue.',
        },
        {
          kind: 'multi_monologue',
          note: 'Five very short public or educational messages ("MENSAJE 1:" through "MENSAJE 5:"); match each message to one of eight possible images or descriptions.',
        },
        {
          kind: 'single',
          note: 'One continuous single-speaker monologue containing eight short everyday statements; match the eight sentence beginnings to eight of eleven possible continuations.',
        },
        {
          kind: 'multi_monologue',
          note: 'One 2-speaker everyday conversation (strictly HOMBRE: and MUJER: turns, NO numbered speakers); complete seven short statements by matching them to seven of eight possible options.',
        },
      ],
      A2: [
        {
          kind: 'dialogue',
          note: 'Six short everyday 2-person conversations in shops, cafés, hotels, or stations using strictly 2 speakers (HOMBRE: and MUJER:, starting each mini-dialogue with "Conversación uno." .. "Conversación seis."; NEVER HABLANTE 1..6); 6 three-option questions.',
        },
        {
          kind: 'multi_monologue',
          note: 'Six short radio ads, notices, or public announcements ("ANUNCIO 1:" through "ANUNCIO 6:", 6 distinct voices), one 3-option question per announcement.',
        },
        {
          kind: 'dialogue',
          note: 'One continuous 2-speaker conversation (strictly HOMBRE: and MUJER: turns, NO numbered speakers); match six statements to HOMBRE, MUJER, or NINGUNO DE LOS DOS.',
        },
        {
          kind: 'multi_monologue',
          note: 'Seven short messages ("MENSAJE 1:" through "MENSAJE 7:"); match each message to one of seven statements from a shared bank of ten (three distractors).',
        },
      ],
      B1: [
        {
          kind: 'multi_monologue',
          note: 'Six short voicemail messages, calls, or announcements ("MENSAJE 1:" through "MENSAJE 6:", 6 distinct voices), one 3-option question each.',
        },
        {
          kind: 'single',
          note: 'One continuous personal monologue / travel or life anecdote spoken by ONE single speaker (LOCUTORA: ..., 1 continuous paragraph/voice only, NEVER HABLANTE 1..6); 6 three-option comprehension questions.',
        },
        {
          kind: 'single',
          note: 'One continuous radio or television news programme with six brief news items, read by one single presenter (LOCUTOR: ...); six three-option questions.',
        },
        {
          kind: 'multi_monologue',
          note: 'Six short informal monologues or conversations ("HABLANTE 1:" through "HABLANTE 6:"); match each recording to one of nine possible statements (three distractors).',
        },
        {
          kind: 'dialogue',
          note: 'One extended 2-speaker informal conversation (strictly HOMBRE: and MUJER: turns, NO numbered speakers), with six speaker-attribution questions. For EVERY item, the only three options must be exactly HOMBRE, MUJER, and NINGUNO DE LOS DOS; ask which person expressed the statement, or whether neither did.',
        },
      ],
      B2: [
        {
          kind: 'dialogue',
          note: 'Six short conversations in public or professional contexts using strictly 2 speakers (HOMBRE: and MUJER:, opening each with "Conversación uno." .. "Conversación seis.", NO numbered speakers); 6 three-option questions.',
        },
        {
          kind: 'dialogue',
          note: 'One extended 2-speaker conversation (strictly HOMBRE: and MUJER: turns, NO numbered speakers); match six ideas to HOMBRE, MUJER, or NINGUNO DE LOS DOS.',
        },
        {
          kind: 'dialogue',
          note: 'One radio or media interview (strictly ENTREVISTADOR: and INVITADA: turns, NO numbered speakers); 6 deep-comprehension three-option questions.',
        },
        {
          kind: 'multi_monologue',
          note: 'Six short monologues or conversations ("HABLANTE 1:" through "HABLANTE 6:"); match each speaker to one of nine possible statements (three distractors).',
        },
        {
          kind: 'single',
          note: 'One long academic or cultural conference talk by ONE single speaker (PONENTE: ..., 1 voice only, NO numbered speakers); 6 three-option questions.',
        },
      ],
    };
    const spec = byLevel[lvl][taskIndex] || byLevel[lvl][0];
    return { listeningAudioKind: spec.kind, formatNoteEs: spec.note };
  }

  return { formatNoteEs: 'Official DELE open-response communicative task.' };
}

function validateObjectiveTask(
  task: CertificationExamTaskLike,
  index: number,
  params: {
    family: 'DELE' | 'SIELE';
    level?: string;
    section: 'reading' | 'listening';
    expectedItems: number;
    expectedFormat: CertificationTaskFormat;
    expectedBankSize: number;
    expectedAudioKind?: ListeningAudioKind;
  }
): string | null {
  if (task.taskFormat !== params.expectedFormat) {
    return `قالب تکلیف ${index + 1} باید ${params.expectedFormat} باشد اما ${task.taskFormat} تولید شد.`;
  }
  if (task.items.length !== params.expectedItems) {
    return `تعداد سؤال‌های تکلیف ${index + 1} برابر ${task.items.length} است؛ ${params.expectedItems} سؤال لازم بود.`;
  }
  if (task.taskFormat === 'matching') {
    if (!params.expectedBankSize || task.optionBankEs.length !== params.expectedBankSize) {
      return `بانک گزینه‌های تکلیف ${index + 1} باید دقیقاً ${params.expectedBankSize} گزینه داشته باشد (الان ${task.optionBankEs.length}).`;
    }
  } else if (task.optionBankEs.length > 0) {
    return `تکلیف ${index + 1} نباید بانک گزینهٔ مشترک داشته باشد.`;
  }

  const isGroupedReadingMatch =
    params.family === 'SIELE' && params.section === 'reading' && index === 3;
  if (isGroupedReadingMatch) {
    const firstGroup = task.items.filter((item) => item.optionGroup === 1);
    const secondGroup = task.items.filter((item) => item.optionGroup === 2);
    if (firstGroup.length !== 4 || secondGroup.length !== 4) {
      return `تکلیف ${index + 1} باید ۴ جای خالی برای متن اول و ۴ جای خالی برای متن دوم داشته باشد.`;
    }
    if (
      new Set(firstGroup.map((item) => item.correctIndex)).size !== 4 ||
      new Set(secondGroup.map((item) => item.correctIndex)).size !== 4
    ) {
      return `پاسخ‌های صحیح در گروه‌های تکلیف ${index + 1} تکراری هستند.`;
    }
  }

  if (
    params.family === 'SIELE' &&
    params.section === 'listening' &&
    (index === 0 || index === 2 || index === 5) &&
    new Set(task.items.map((item) => item.correctIndex)).size !== task.items.length
  ) {
    return `پاسخ‌های صحیح در تکلیف ${index + 1} تکراری هستند.`;
  }

  for (let itemIndex = 0; itemIndex < task.items.length; itemIndex++) {
    const item = task.items[itemIndex];
    if (!item.promptFa?.trim()) {
      return `متن فارسی سؤال ${itemIndex + 1} در تکلیف ${index + 1} خالی است.`;
    }
    if (!Array.isArray(item.options)) {
      return `آرایهٔ گزینه‌های سؤال ${itemIndex + 1} در تکلیف ${index + 1} نامعتبر است.`;
    }
    const maxIndex =
      task.taskFormat === 'matching'
        ? isGroupedReadingMatch
          ? 4
          : task.optionBankEs.length - 1
        : 2;
    if (task.taskFormat === 'matching') {
      if (item.options.length !== 0) {
        return `سؤال ${itemIndex + 1} در تکلیف ${index + 1} نباید گزینهٔ محلی داشته باشد.`;
      }
      if (isGroupedReadingMatch && item.optionGroup !== 1 && item.optionGroup !== 2) {
        return `گروه گزینهٔ سؤال ${itemIndex + 1} در تکلیف ${index + 1} مشخص نیست.`;
      }
    } else {
      if (
        item.options.length !== 3 ||
        new Set(item.options.map((option) => String(option).trim())).size !== 3
      ) {
        return `سؤال ${itemIndex + 1} در تکلیف ${index + 1} باید دقیقاً ۳ گزینهٔ متفاوت داشته باشد.`;
      }
      if (item.options.some((option) => /[\u0600-\u06FF]/.test(String(option)))) {
        return `گزینه‌های سؤال ${itemIndex + 1} در تکلیف ${index + 1} باید به زبان اسپانیایی باشند.`;
      }
    }
    if (
      !Number.isInteger(item.correctIndex) ||
      item.correctIndex < 0 ||
      item.correctIndex > maxIndex
    ) {
      return `شمارهٔ گزینهٔ درست در سؤال ${itemIndex + 1} از تکلیف ${index + 1} خارج از محدوده است.`;
    }
  }

  if (
    task.taskFormat === 'matching' &&
    task.optionBankEs.some((opt) => /[\u0600-\u06FF]/.test(String(opt)))
  ) {
    return `بانک گزینه‌های تکلیف ${index + 1} باید به زبان اسپانیایی باشد.`;
  }

  if (params.section === 'listening' && task.stimulusEs.trim()) {
    const numberedSpeakers = countNumberedMonologueSpeakers(task.stimulusEs);
    const audioKind = params.expectedAudioKind;
    if (audioKind === 'multi_monologue') {
      if (numberedSpeakers !== params.expectedItems) {
        return `تعداد گوینده‌های تکلیف ${index + 1} (${numberedSpeakers} گوینده) با تعداد سؤال‌ها (${params.expectedItems}) برابر نیست.`;
      }
    } else if (audioKind === 'single') {
      if (numberedSpeakers > 0) {
        return `تکلیف ${index + 1} باید یک تک‌گویی پیوسته با یک گوینده باشد، نه چند گویندهٔ شماره‌گذاری‌شده.`;
      }
      const parsed = parseExamListeningScript(task.stimulusEs, params.family, index + 1);
      if (parsed.speakerCount !== 1) {
        return `تکلیف ${index + 1} باید دقیقاً با ۱ گوینده باشد (الان ${parsed.speakerCount} گوینده).`;
      }
    } else if (audioKind === 'dialogue') {
      if (numberedSpeakers > 0) {
        return `تکلیف ${index + 1} باید گفتگوی دونفره باشد، نه گوینده‌های شماره‌گذاری‌شده.`;
      }
      const parsed = parseExamListeningScript(task.stimulusEs, params.family, index + 1);
      if (parsed.speakerCount !== 2) {
        return `تکلیف ${index + 1} باید دقیقاً ۲ گوینده برای مکالمه/مصاحبه داشته باشد (الان ${parsed.speakerCount}).`;
      }
    } else if (numberedSpeakers >= 3 && numberedSpeakers !== params.expectedItems) {
      return `تعداد گوینده‌های تکلیف ${index + 1} (${numberedSpeakers} گوینده) با تعداد سؤال‌ها (${params.expectedItems}) برابر نیست.`;
    }
  }

  return null;
}

export function normalizeAndValidateCertificationTasks(
  rawTasks: Array<Partial<CertificationExamTaskLike>>,
  params: {
    family: 'DELE' | 'SIELE';
    level?: string;
    section: 'reading' | 'listening' | 'writing' | 'speaking';
    taskCount: number;
    distribution: number[];
    itemCount: number;
  }
): CertificationExamTaskLike[] {
  if (!Array.isArray(rawTasks) || rawTasks.length !== params.taskCount) {
    throw new Error('مدل تعداد تکلیف‌های موردنیاز را تولید نکرد؛ دوباره تلاش کنید.');
  }

  const normalized: CertificationExamTaskLike[] = rawTasks.map((task, index) => {
    const expectedFormat = expectedTaskFormatForCertification(
      params.family,
      params.section,
      index,
      params.level || 'A2'
    );
    const expectedBankSize = expectedMatchingBankSizeForCertification(
      params.family,
      params.level || 'A2',
      params.section,
      index
    );

    const rawBank = Array.isArray(task.optionBankEs)
      ? task.optionBankEs.map((value) => String(value).trim()).filter(Boolean)
      : [];
    const rawItems = Array.isArray(task.items) ? task.items : [];

    // Resolve taskFormat safely when SIELE objective tasks match their official bank/option shape
    let taskFormat: CertificationTaskFormat =
      params.family === 'DELE'
        ? expectedFormat
        : task.taskFormat === 'matching' || task.taskFormat === 'gap-fill'
          ? task.taskFormat
          : 'multiple-choice';
    if (
      params.family === 'SIELE' &&
      (params.section === 'reading' || params.section === 'listening') &&
      taskFormat !== expectedFormat
    ) {
      if (expectedFormat === 'matching' && rawBank.length === expectedBankSize) {
        taskFormat = 'matching';
      } else if (expectedFormat === 'gap-fill' && rawBank.length === 0) {
        taskFormat = 'gap-fill';
      }
    }

    const isGroupedReadingMatch =
      params.family === 'SIELE' && params.section === 'reading' && index === 3;

    let items: CertificationExamTaskLike['items'];
    if (
      params.family === 'DELE' &&
      (params.section === 'reading' || params.section === 'listening') &&
      taskFormat === 'matching'
    ) {
      items = rawItems.map((item) => ({
        promptFa: String(item.promptFa || '').trim(),
        promptEs: String(item.promptEs || '').trim(),
        options: [],
        correctIndex: Number(item.correctIndex),
        explanationFa: String(item.explanationFa || '').trim(),
      }));
    } else if (params.family === 'DELE' && (params.section === 'reading' || params.section === 'listening')) {
      items = rawItems.map((item) => {
        const options = Array.isArray(item.options)
          ? item.options.map((value) => String(value).trim()).filter(Boolean)
          : [];
        const rawCorrectIndex = Number(item.correctIndex);
        const correctAnswer =
          Number.isInteger(rawCorrectIndex) && rawCorrectIndex >= 0
            ? options[rawCorrectIndex] || rawBank[rawCorrectIndex] || ''
            : '';
        if (!correctAnswer) {
          return {
            promptFa: String(item.promptFa || '').trim(),
            promptEs: String(item.promptEs || '').trim(),
            options,
            correctIndex: rawCorrectIndex,
            explanationFa: String(item.explanationFa || '').trim(),
          };
        }
        const distinctOptions = [...new Set(options)];
        const resolvedCorrectIndex = distinctOptions.indexOf(correctAnswer);
        return {
          promptFa: String(item.promptFa || '').trim(),
          promptEs: String(item.promptEs || '').trim(),
          options: distinctOptions,
          correctIndex: resolvedCorrectIndex >= 0 ? resolvedCorrectIndex : rawCorrectIndex,
          explanationFa: String(item.explanationFa || '').trim(),
        };
      });
    } else if (params.family === 'SIELE' && taskFormat === 'matching') {
      const cleaned = rawItems.map((item) => ({
        promptFa: String(item.promptFa || '').trim(),
        promptEs: String(item.promptEs || '').trim(),
        // Models occasionally echo the shared bank inside item.options; drop local options when bank matches spec
        options: rawBank.length === expectedBankSize ? [] : (Array.isArray(item.options) ? item.options.map((v) => String(v).trim()).filter(Boolean) : []),
        correctIndex: Number(item.correctIndex),
        explanationFa: String(item.explanationFa || '').trim(),
        optionGroup:
          item.optionGroup === 1 || item.optionGroup === 2 ? item.optionGroup : undefined,
      }));

      if (isGroupedReadingMatch && cleaned.length === 8) {
        const g1Count = cleaned.filter((item) => item.optionGroup === 1).length;
        const g2Count = cleaned.filter((item) => item.optionGroup === 2).length;
        const needsGroupInference = g1Count !== 4 || g2Count !== 4;
        if (needsGroupInference) {
          const globalLow = cleaned.filter((item) => item.correctIndex >= 0 && item.correctIndex <= 4).length;
          const globalHigh = cleaned.filter((item) => item.correctIndex >= 5 && item.correctIndex <= 9).length;
          const useGlobalSplit = globalLow === 4 && globalHigh === 4;
          items = cleaned.map((item, itemIndex) => {
            const inferredGroup = useGlobalSplit
              ? item.correctIndex >= 5
                ? 2
                : 1
              : itemIndex < 4
                ? 1
                : 2;
            const adjustedIndex =
              inferredGroup === 2 && item.correctIndex >= 5 && item.correctIndex <= 9
                ? item.correctIndex - 5
                : item.correctIndex;
            return {
              ...item,
              optionGroup: inferredGroup,
              correctIndex: adjustedIndex,
            };
          });
        } else {
          items = cleaned.map((item) => ({
            ...item,
            correctIndex:
              item.optionGroup === 2 && item.correctIndex >= 5 && item.correctIndex <= 9
                ? item.correctIndex - 5
                : item.correctIndex,
          }));
        }
      } else {
        items = cleaned.map(({ optionGroup: _ignored, ...rest }) => rest);
      }
    } else {
      items = rawItems.map((item) => ({
        promptFa: String(item.promptFa || '').trim(),
        promptEs: String(item.promptEs || '').trim(),
        options: Array.isArray(item.options)
          ? item.options.map((value) => String(value).trim()).filter(Boolean)
          : [],
        correctIndex: Number(item.correctIndex),
        explanationFa: String(item.explanationFa || '').trim(),
      }));
    }

    let optionBankEs = taskFormat === 'matching' ? rawBank : [];

    const expectedTaskItems = params.distribution[index] || 0;
    if (
      (params.section === 'reading' || params.section === 'listening') &&
      taskFormat !== 'matching' &&
      expectedTaskItems > 0 &&
      items.length > expectedTaskItems
    ) {
      items = items.slice(0, expectedTaskItems);
    }

    // Shuffle local MCQ / gap-fill options deterministically so DELE & SIELE never leave all answers at A (0)
    const taskSeedBase = hashSeed(
      `${params.family}:${params.section}:${index}:${String(task.titleEs || '')}:${String(task.stimulusEs || '').slice(0, 80)}`
    );
    if (taskFormat === 'multiple-choice' || taskFormat === 'gap-fill') {
      items = items.map((item, itemIdx) =>
        shuffleLocalMcqItem(
          item,
          hashSeed(`${taskSeedBase}:${itemIdx}:${item.promptFa}:${item.promptEs}`)
        )
      );
    } else if (taskFormat === 'matching' && optionBankEs.length >= 4) {
      // Never shuffle Texto A / Texto B / Texto C labels (Reading Task 3)
      const isTextLabelsOnly =
        params.section === 'reading' && index === 2 && optionBankEs.length === 3;
      if (!isTextLabelsOnly) {
        if (isGroupedReadingMatch && optionBankEs.length === 10) {
          const g1 = shuffleMatchingBankRange(
            optionBankEs,
            items,
            0,
            5,
            (it) => it.optionGroup === 1,
            taskSeedBase ^ 0x11
          );
          const g2 = shuffleMatchingBankRange(
            g1.optionBankEs,
            g1.items,
            5,
            10,
            (it) => it.optionGroup === 2,
            taskSeedBase ^ 0x22
          );
          optionBankEs = g2.optionBankEs;
          items = g2.items;
        } else {
          const shuffled = shuffleMatchingBankRange(
            optionBankEs,
            items,
            0,
            optionBankEs.length,
            () => true,
            taskSeedBase ^ 0x33
          );
          optionBankEs = shuffled.optionBankEs;
          items = shuffled.items;
        }
      }
    }

    const imagePromptEs =
      typeof task.imagePromptEs === 'string' && task.imagePromptEs.trim()
        ? task.imagePromptEs.trim().slice(0, 400)
        : undefined;

    return {
      taskNumber: index + 1,
      titleFa: String(task.titleFa || 'تکلیف ' + (index + 1)).trim(),
      titleEs: String(task.titleEs || 'Tarea ' + (index + 1)).trim(),
      instructionsFa: String(task.instructionsFa || '').trim(),
      stimulusEs: String(task.stimulusEs || '').trim(),
      taskFormat,
      optionBankEs,
      items,
      minWords: Math.max(0, Math.min(1000, Number(task.minWords) || 0)),
      maxWords: Math.max(0, Math.min(1200, Number(task.maxWords) || 0)),
      followUpsEs: Array.isArray(task.followUpsEs)
        ? task.followUpsEs.filter((value) => typeof value === 'string').slice(0, 8)
        : [],
      preparationSeconds: Math.max(0, Math.min(900, Number(task.preparationSeconds) || 0)),
      ...(imagePromptEs ? { imagePromptEs } : {}),
    };
  });

  if (params.section === 'reading' || params.section === 'listening') {
    const actualItems = normalized.reduce((sum, task) => sum + task.items.length, 0);
    if (actualItems !== params.itemCount) {
      throw new Error(
        `سؤالات تولیدشده معتبر نیستند: تعداد سؤال‌ها ${actualItems} است؛ ${params.itemCount} سؤال لازم بود. لطفاً دوباره تلاش کنید.`
      );
    }
    const resolvedLevel = inferExamLevelFromSpec(params.family, params.section, params.distribution, params.level);
    for (let index = 0; index < normalized.length; index++) {
      const blueprint =
        params.section === 'listening'
          ? getOfficialTaskBlueprint(params.family, resolvedLevel, 'listening', index)
          : undefined;
      const reason = validateObjectiveTask(normalized[index], index, {
        family: params.family,
        level: resolvedLevel,
        section: params.section,
        expectedItems: params.distribution[index],
        expectedFormat: expectedTaskFormatForCertification(
          params.family,
          params.section,
          index,
          resolvedLevel
        ),
        expectedBankSize: expectedMatchingBankSizeForCertification(
          params.family,
          resolvedLevel,
          params.section,
          index
        ),
        expectedAudioKind: blueprint?.listeningAudioKind,
      });
      if (reason) {
        throw new Error(`سؤالات تولیدشده معتبر نیستند: ${reason} لطفاً دوباره تلاش کنید.`);
      }
    }
  } else if (
    normalized.some(
      (task) =>
        task.items.length > 0 ||
        task.optionBankEs.length > 0 ||
        task.taskFormat !== 'multiple-choice' ||
        !task.instructionsFa ||
        (!task.stimulusEs && !task.followUpsEs.length)
    )
  ) {
    throw new Error('تکلیف تشریحی تولیدشده کامل نیست؛ دوباره تلاش کنید.');
  }

  return normalized;
}

export interface CertificationEvalMistake {
  taskNumber?: number;
  original?: string;
  corrected?: string;
  category?: string;
  explanationFa?: string;
  ruleTipFa?: string;
}

export function resolveCertificationItemOption(
  task: Pick<CertificationExamTaskLike, 'taskFormat' | 'optionBankEs'>,
  item: { options: string[]; optionGroup?: number },
  optionIndex: number
): string {
  if (!Number.isInteger(optionIndex) || optionIndex < 0) return '';
  if (
    task.taskFormat === 'matching' &&
    task.optionBankEs.length === 10 &&
    (item.optionGroup === 1 || item.optionGroup === 2)
  ) {
    const base = (Number(item.optionGroup) - 1) * 5;
    return String(task.optionBankEs[base + optionIndex] || '').trim();
  }
  if (task.taskFormat === 'matching' && task.optionBankEs.length > 0) {
    return String(task.optionBankEs[optionIndex] || '').trim();
  }
  return String(item.options?.[optionIndex] || '').trim();
}

const VALID_EXAM_MISTAKE_CATEGORIES: ReadonlySet<MistakeCategory> = new Set([
  'grammar',
  'vocab',
  'verb',
  'spelling',
  'conversation',
  'writing',
  'reading',
  'other',
]);

function normalizeExamMistakeLevel(level?: string): CefrLevel | undefined {
  const up = String(level || '').trim().toUpperCase();
  if (up === 'A1' || up === 'A2' || up === 'B1' || up === 'B2') return up;
  if (up === 'C1') return 'B2';
  return undefined;
}

export function buildCertificationExamMistakes(params: {
  family: 'DELE' | 'SIELE';
  level?: string;
  section: 'reading' | 'listening' | 'writing' | 'speaking';
  tasks: CertificationExamTaskLike[];
  answers?: Record<string, number>;
  evaluationMistakes?: CertificationEvalMistake[];
}): NewMistakeInput[] {
  const sectionFaMap: Record<typeof params.section, string> = {
    reading: 'درک مطلب',
    listening: 'درک شنیداری',
    writing: 'نوشتاری',
    speaking: 'شفاهی',
  };
  const ceLevel = normalizeExamMistakeLevel(params.level);
  const levelLabel =
    params.level && params.level !== 'ALL' ? ` ${params.level}` : '';
  const sourceLabel = `امتحان ${params.family}${levelLabel} · ${sectionFaMap[params.section]}`;

  if (params.section === 'reading' || params.section === 'listening') {
    const out: NewMistakeInput[] = [];
    const answers = params.answers || {};
    const category: MistakeCategory =
      params.section === 'reading' ? 'reading' : 'other';

    for (const task of params.tasks || []) {
      (task?.items || []).forEach((item, itemIdx) => {
        const key = `${task.taskNumber}-${itemIdx}`;
        const selected = answers[key];
        if (selected === undefined || selected === item.correctIndex) return;

        const wrongText = resolveCertificationItemOption(task, item, selected);
        const correctedText = resolveCertificationItemOption(
          task,
          item,
          item.correctIndex
        );
        if (!wrongText && !correctedText) return;

        const promptParts = [
          item.promptEs?.trim(),
          item.promptFa?.trim(),
        ].filter(Boolean);
        const promptContext =
          promptParts.join(' — ') ||
          `${task.titleFa || ''} (تکلیف ${task.taskNumber})`;

        const baseExplanation = (item.explanationFa || '').trim();
        const explanationFa = baseExplanation
          ? correctedText && !baseExplanation.includes(correctedText)
            ? `${baseExplanation} (جواب درست: ${correctedText})`
            : baseExplanation
          : correctedText
            ? `پاسخ درست در متن/فایل صوتی «${correctedText}» است.`
            : 'پاسخ انتخابی نادرست بود.';

        out.push({
          wrongText: wrongText || 'گزینهٔ نادرست',
          correctedText: correctedText || 'پاسخ نامشخص',
          category,
          sourceLabel,
          promptContext,
          explanationFa,
          ruleTipFa: `${sourceLabel} · تکلیف ${task.taskNumber}: ${task.titleFa || task.titleEs}`,
          level: ceLevel,
        });
      });
    }
    return out;
  }

  const evalItems = Array.isArray(params.evaluationMistakes)
    ? params.evaluationMistakes
    : [];
  const defaultCategory: MistakeCategory =
    params.section === 'writing' ? 'writing' : 'conversation';
  const out: NewMistakeInput[] = [];

  for (const raw of evalItems) {
    const wrongText = String(raw?.original || '').trim();
    const correctedText = String(raw?.corrected || '').trim();
    if (!wrongText || !correctedText || wrongText === correctedText) continue;

    const rawCat = String(raw?.category || '').trim() as MistakeCategory;
    const category = VALID_EXAM_MISTAKE_CATEGORIES.has(rawCat)
      ? rawCat
      : defaultCategory;
    const taskNum = Number.isInteger(Number(raw?.taskNumber))
      ? Number(raw?.taskNumber)
      : undefined;
    const matchedTask = taskNum
      ? params.tasks.find((t) => t.taskNumber === taskNum)
      : undefined;

    out.push({
      wrongText,
      correctedText,
      category,
      sourceLabel,
      promptContext: matchedTask
        ? `تکلیف ${matchedTask.taskNumber}: ${matchedTask.titleFa || matchedTask.titleEs}`
        : undefined,
      explanationFa:
        String(raw?.explanationFa || '').trim() ||
        `شکل درست عبارت «${correctedText}» است.`,
      ruleTipFa: String(raw?.ruleTipFa || '').trim() || undefined,
      level: ceLevel,
    });
  }

  return out;
}

export interface CertificationExamHistoryEntry {
  topics: string[];
  attempts: number;
}

const CERT_EXAM_HISTORY_STORAGE_KEY = 'lq_cert_exam_history_v1';
const MAX_CERT_HISTORY_TOPICS = 24;

export function buildCertificationExamScopeKey(
  family: 'DELE' | 'SIELE',
  level: string,
  section: 'reading' | 'listening' | 'writing' | 'speaking'
): string {
  const normLevel = family === 'SIELE' ? 'GLOBAL' : String(level || 'A2').trim().toUpperCase();
  return `${family}:${normLevel}:${section}`;
}

export function extractTopicSignaturesFromTasks(
  tasks: Array<Pick<Partial<CertificationExamTaskLike>, 'titleEs' | 'stimulusEs'>>
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const task of tasks) {
    const title = String(task?.titleEs || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 72);
    const snippet = String(task?.stimulusEs || '')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .slice(0, 9)
      .join(' ')
      .slice(0, 72);
    const sig = [title, snippet].filter(Boolean).join(' — ');
    const norm = sig.toLowerCase();
    if (!sig || seen.has(norm)) continue;
    seen.add(norm);
    out.push(sig);
  }
  return out;
}

function getSafeExamStorage(customStorage?: Pick<Storage, 'getItem' | 'setItem'>): Pick<Storage, 'getItem' | 'setItem'> | null {
  if (customStorage) return customStorage;
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadCertificationExamHistory(
  scopeKey: string,
  customStorage?: Pick<Storage, 'getItem' | 'setItem'>
): CertificationExamHistoryEntry {
  const store = getSafeExamStorage(customStorage);
  if (!store) return { topics: [], attempts: 0 };
  try {
    const raw = store.getItem(CERT_EXAM_HISTORY_STORAGE_KEY);
    if (!raw) return { topics: [], attempts: 0 };
    const parsed = JSON.parse(raw) as Record<string, CertificationExamHistoryEntry>;
    const entry = parsed?.[scopeKey];
    return {
      topics: Array.isArray(entry?.topics)
        ? entry.topics.filter((t): t is string => typeof t === 'string').slice(-MAX_CERT_HISTORY_TOPICS)
        : [],
      attempts: Number.isFinite(Number(entry?.attempts)) ? Math.max(0, Number(entry.attempts)) : 0,
    };
  } catch {
    return { topics: [], attempts: 0 };
  }
}

export function recordCertificationExamHistory(
  scopeKey: string,
  tasks: Array<Pick<Partial<CertificationExamTaskLike>, 'titleEs' | 'stimulusEs'>>,
  customStorage?: Pick<Storage, 'getItem' | 'setItem'>
): CertificationExamHistoryEntry {
  const store = getSafeExamStorage(customStorage);
  const prev = loadCertificationExamHistory(scopeKey, store || undefined);
  const incoming = extractTopicSignaturesFromTasks(tasks);
  const seenLower = new Set(prev.topics.map((t) => t.toLowerCase()));
  const merged = [...prev.topics];
  for (const sig of incoming) {
    if (!seenLower.has(sig.toLowerCase())) {
      seenLower.add(sig.toLowerCase());
      merged.push(sig);
    }
  }
  const next: CertificationExamHistoryEntry = {
    topics: merged.slice(-MAX_CERT_HISTORY_TOPICS),
    attempts: prev.attempts + 1,
  };
  if (store) {
    try {
      const raw = store.getItem(CERT_EXAM_HISTORY_STORAGE_KEY);
      const all = raw ? (JSON.parse(raw) as Record<string, CertificationExamHistoryEntry>) : {};
      store.setItem(
        CERT_EXAM_HISTORY_STORAGE_KEY,
        JSON.stringify({ ...all, [scopeKey]: next })
      );
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}


