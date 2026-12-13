// Text statistics that work for Arabic and Latin text alike.

export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  /** Estimated reading time in minutes (200 words a minute). */
  readingMinutes: number;
}

const WORDS_PER_MINUTE = 200;

export function textStats(text: string): TextStats {
  const trimmed = text.trim();
  // Grapheme count so emoji and combined marks count as one character.
  const characters = countGraphemes(text);
  const charactersNoSpaces = countGraphemes(text.replace(/\s+/g, ""));

  // A word is a run of letters/numbers; punctuation on its own isn't a word.
  const words = trimmed ? (trimmed.match(/[\p{L}\p{N}\p{M}_'’-]+/gu) ?? []).length : 0;

  const sentences = trimmed
    ? trimmed
        .split(/[.!?؟。…]+|\n+/u)
        .filter((s) => /[\p{L}\p{N}]/u.test(s)).length
    : 0;

  const paragraphs = trimmed
    ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length
    : 0;

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingMinutes: words === 0 ? 0 : Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
  };
}

function countGraphemes(s: string): number {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return Array.from(new Intl.Segmenter("ar", { granularity: "grapheme" }).segment(s)).length;
  }
  return Array.from(s).length;
}
