import React, { memo, useMemo } from 'react';
import { tokenizeSpanishParagraph } from '../utils/linguaLogic';

export type TapWordHandler = (word: string, contextSentence: string, sourceLabel?: string) => void;

interface ClickableSpanishTextProps {
  text: string;
  onTapWord?: TapWordHandler;
  sourceLabel?: string;
  className?: string;
  inverted?: boolean;
  highlightWordIndex?: number;
}

export const ClickableSpanishText: React.FC<ClickableSpanishTextProps> = memo(({
  text,
  onTapWord,
  sourceLabel,
  className = '',
  inverted = false,
  highlightWordIndex = -1,
}) => {
  const tokens = useMemo(() => (text && onTapWord ? tokenizeSpanishParagraph(text) : []), [text, onTapWord]);

  if (!text) return null;
  if (!onTapWord) {
    return (
      <span dir="ltr" lang="es" className={`font-es ${className}`}>
        {text}
      </span>
    );
  }

  let wordIndex = 0;
  return (
    <span dir="ltr" lang="es" className={`font-es ${className}`}>
      {tokens.map((tok, idx) => {
        if (!tok.isWord) return <React.Fragment key={idx}>{tok.raw}</React.Fragment>;
        const currentWordIndex = wordIndex++;
        const highlighted = currentWordIndex === highlightWordIndex;
        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTapWord(tok.clean, text, sourceLabel);
            }}
            aria-current={highlighted ? 'true' : undefined}
            className={`inline rounded px-0.5 py-0.5 cursor-pointer transition-colors underline decoration-dotted underline-offset-4 focus-visible:outline-2 focus-visible:outline-amber-400 ${
              highlighted
                ? 'bg-amber-300 text-purple-950 ring-2 ring-amber-400/70 shadow-sm scale-[1.04] decoration-transparent'
                : inverted
                  ? 'decoration-amber-300/80 hover:bg-white/20 active:bg-amber-400/35'
                  : 'decoration-purple-400/80 dark:decoration-amber-400/60 hover:bg-purple-200/70 dark:hover:bg-purple-700/50 active:bg-amber-300/60'
            }`}
          >
            {tok.raw}
          </button>
        );
      })}
    </span>
  );
});
