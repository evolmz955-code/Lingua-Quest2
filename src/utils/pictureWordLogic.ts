export interface PictureWordAnswerSpeechPlan {
  isCorrect: boolean;
  shouldPronounce: boolean;
  textToPronounce: string | null;
  activeKey: string | null;
}

export function getPictureWordPronunciationOnAnswer(params: {
  choice: string;
  targetWordEs: string;
  voiceName?: string;
}): PictureWordAnswerSpeechPlan {
  const trimmedTarget = params.targetWordEs.trim();
  const isCorrect = params.choice === params.targetWordEs && trimmedTarget.length > 0;
  if (!isCorrect) {
    return {
      isCorrect: false,
      shouldPronounce: false,
      textToPronounce: null,
      activeKey: null,
    };
  }
  const voiceName = params.voiceName || 'Kore';
  return {
    isCorrect: true,
    shouldPronounce: true,
    textToPronounce: trimmedTarget,
    activeKey: `${voiceName}::${trimmedTarget}`,
  };
}
