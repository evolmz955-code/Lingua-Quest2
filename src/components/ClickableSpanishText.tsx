import React from 'react';
import { tokenizeSpanishParagraph } from '../utils/linguaLogic';

export type TapWordHandler = (word: string, contextSentence: string, sourceLabel?: string) => void;

interface ClickableSpanishTextProps {
  text: string;
  onTapWord?: TapWordHandler;
  sourceLabel?: string;
  className?: string;
  inverted?: boolean;
}

export const ClickableSpanishText: React.FC<ClickableSpanishTextProps> = ({
  text,
  onTapWord,
  sourceLabel,
  className = '',
  inverted = false,
}) => {
  if (!text) return null;
  if (!onTapWord) {
    return (
      <span dir="ltr" lang="es" className={`font-es ${className}`}>
        {text}
      </span>
    );
  }

  const tokens = tokenizeSpanishParagraph(text);
  return (
    <span dir="ltr" lang="es" className={`font-es ${className}`}>
      {tokens.map((tok, idx) =>
        tok.isWord ? (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTapWord(tok.clean, text, sourceLabel);
            }}
            className={`inline rounded px-0.5 py-0.5 cursor-pointer transition-colors underline decoration-dotted underline-offset-4 focus-visible:outline-2 focus-visible:outline-amber-400 ${
              inverted
                ? 'decoration-amber-300/80 hover:bg-white/20 active:bg-amber-400/35'
                : 'decoration-purple-400/80 dark:decoration-amber-400/60 hover:bg-purple-200/70 dark:hover:bg-purple-700/50 active:bg-amber-300/60'
            }`}
          >
            {tok.raw}
          </button>
        ) : (
          <React.Fragment key={idx}>{tok.raw}</React.Fragment>
        )
      )}
    </span>
  );
};
