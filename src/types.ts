export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type AppTab =
  | 'home'
  | 'games'
  | 'vocab'
  | 'grammar'
  | 'conversation'
  | 'audio'
  | 'library'
  | 'mistakes';

export type UiLanguage = 'fa' | 'en' | 'es';

export type MascotId = 'owl' | 'fox' | 'dragon';

export interface VocabItem {
  id: string;
  es: string;
  fa: string;
  pronunciation: string;
  level: CefrLevel;
  category: string;
  exampleEs: string;
  exampleFa: string;
  isCustom?: boolean;
}

export interface SlangItem {
  id: string;
  es: string;
  fa: string;
  pronunciation: string;
  region: string;
  exampleEs: string;
  exampleFa: string;
  isCustom?: boolean;
}

export interface ConjugationForm {
  pronoun: string;
  form: string;
  translationFa: string;
}

export type VerbTenseKey =
  | 'Presente'
  | 'Pretérito Indefinido'
  | 'Pretérito Imperfecto'
  | 'Futuro Simple'
  | 'Condicional Simple'
  | 'Pretérito Perfecto'
  | 'Pretérito Perfecto de Subjuntivo'
  | 'Futuro Próximo (Ir a + infinitivo)'
  | 'Pretérito Pluscuamperfecto'
  | 'Futuro Perfecto'
  | 'Condicional Perfecto'
  | 'Presente de Subjuntivo'
  | 'Imperfecto de Subjuntivo'
  | 'Pluscuamperfecto de Subjuntivo'
  | 'Imperativo'
  | 'Imperativo negativo';

export interface VerbEntry {
  infinitive: string;
  translationFa: string;
  type: 'منظم (-ar/-er/-ir)' | 'بی‌قاعده';
  tenses: Record<VerbTenseKey, ConjugationForm[]>;
  exampleSentences?: Partial<Record<VerbTenseKey, { es: string; fa: string }>>;
  isCustom?: boolean;
}

export interface GrammarRuleRow {
  label: string;
  formulaEs: string;
  meaningFa: string;
}

export interface GrammarExample {
  es: string;
  fa: string;
  noteFa: string;
}

export interface GrammarQuizQuestion {
  questionFa: string;
  promptEs: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
}

export interface GrammarLesson {
  id: string;
  level: CefrLevel;
  titleFa: string;
  titleEs: string;
  summaryFa: string;
  explanationFa: string;
  rules: GrammarRuleRow[];
  examples: GrammarExample[];
  quiz: GrammarQuizQuestion[];
  isCustom?: boolean;
}

export interface StoryParagraph {
  es: string;
  fa: string;
  speaker?: 'narrator' | 'male' | 'female';
}

export interface StoryGlossaryEntry {
  word: string;
  meaningFa: string;
  pronunciation?: string;
}

export interface ReadingQuestion {
  id: string;
  questionFa: string;
  questionEs: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
}

export type AcademicCoverCategory =
  | 'sci-physics'
  | 'sci-space'
  | 'sci-computing'
  | 'sci-earth'
  | 'sci-ocean'
  | 'sci-botany'
  | 'sci-biology'
  | 'lit-classic'
  | 'lit-poetry'
  | 'lit-essay'
  | 'lit-travel'
  | 'lit-chronicle';

export interface StoryItem {
  id: string;
  level: CefrLevel;
  genre?: 'story' | 'scientific' | 'literary';
  coverCategory?: AcademicCoverCategory;
  storyCoverKey?: string;
  disciplineFa?: string;
  disciplineEs?: string;
  authorOrSourceFa?: string;
  sourceUrl?: string;
  titleEs: string;
  titleFa: string;
  summaryFa: string;
  readingMinutes: number;
  coverImage?: string;
  paragraphs: StoryParagraph[];
  glossary: StoryGlossaryEntry[];
  readingQuestions?: ReadingQuestion[];
  isCustom?: boolean;
}

export interface DialogueLine {
  id: string;
  speaker: 'male' | 'female';
  textEs: string;
  textFa: string;
}

export interface SavedDialogue {
  id: string;
  title: string;
  createdAt: string;
  lines: DialogueLine[];
}

export interface SavedAudioClip {
  id: string;
  mode: 'tts' | 'stt';
  title: string;
  textEs: string;
  textFa: string;
  voiceName?: string;
  createdAt: string;
}

export interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  textEs: string;
  textFa?: string;
  quickTipFa?: string;
}

export interface SavedAiConversation {
  id: string;
  title: string;
  scenario: string;
  level: CefrLevel;
  createdAt: string;
  turns: ChatTurn[];
  reviewReport?: ConversationReviewReport | null;
}

export interface ConversationMistake {
  original: string;
  corrected: string;
  explanationFa: string;
  ruleTipFa: string;
}

export interface ConversationReviewReport {
  overallScore: number;
  summaryFa: string;
  strengthsFa: string[];
  mistakes: ConversationMistake[];
  suggestedVocab: Array<{ es: string; fa: string }>;
}

export interface GameQuizItem {
  id: string;
  kind: 'vocab' | 'grammar' | 'verb' | 'listening';
  level?: CefrLevel;
  promptFa: string;
  promptEs: string;
  speakText: string;
  translationFa: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
}

export interface SentenceScrambleItem {
  id: string;
  esSentence: string;
  faTranslation: string;
  level: CefrLevel;
  tokens: string[];
  scrambledTokens: string[];
}

export interface MatchPair {
  id: string;
  es: string;
  fa: string;
}

export interface WordLookupResult {
  word: string;
  lemma: string;
  partOfSpeech: string;
  persianMeaning: string;
  pronunciation: string;
  exampleEs: string;
  exampleFa: string;
}

export interface WritingPromptData {
  level: CefrLevel;
  topicTitleFa: string;
  topicTitleEs: string;
  instructionsFa: string;
  minSentences: number;
  maxSentences: number;
  targetWords: Array<{ es: string; fa: string }>;
  targetGrammar: {
    titleFa: string;
    titleEs: string;
    tipFa: string;
  };
  starterHintEs: string;
}

export interface WritingMistakeItem {
  original: string;
  corrected: string;
  typeFa: string;
  explanationFa: string;
}

export interface WritingEvaluationResult {
  score: number;
  sentenceCount: number;
  overallFeedbackFa: string;
  usedTargetWords: string[];
  grammarApplied: boolean;
  grammarFeedbackFa: string;
  mistakes: WritingMistakeItem[];
  correctedVersionEs: string;
  correctedTranslationFa: string;
  xpEarned: number;
}

export interface SavedWritingEntry {
  id: string;
  createdAt: string;
  topicTitleFa: string;
  topicTitleEs: string;
  level: CefrLevel;
  promptData: WritingPromptData;
  originalText: string;
  evaluation: WritingEvaluationResult;
}

export interface UserStats {
  xp: number;
  streakDays: number;
  gamesCompleted: number;
  completedLessons: string[];
  awardedGrammarIds?: string[];
  currentLevel?: CefrLevel;
}

export type MistakeCategory =
  | 'grammar'
  | 'vocab'
  | 'verb'
  | 'spelling'
  | 'conversation'
  | 'writing'
  | 'reading'
  | 'external'
  | 'other';

export interface MistakeEntry {
  id: string;
  wrongText: string;
  correctedText: string;
  category: MistakeCategory;
  sourceLabel: string;
  explanationFa: string;
  ruleTipFa?: string;
  promptContext?: string;
  level?: CefrLevel;
  isManual?: boolean;
  reviewed?: boolean;
  repeatCount: number;
  createdAt: string;
  lastSeenAt: string;
}

export type NewMistakeInput = Omit<
  MistakeEntry,
  'id' | 'repeatCount' | 'createdAt' | 'lastSeenAt'
>;
