export type WordToken = {
  text: string;
  index: number;
};

/**
 * Parse book content into individual word tokens.
 * Every whitespace-separated chunk is one word, punctuation included.
 */
export function parseBookIntoWords(content: string): WordToken[] {
  const words = content
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);

  return words.map((text, index) => ({
    text,
    index,
  }));
}

/**
 * Return only the words around the current index, so a big book stays fast.
 * The window moves one page at a time, not one word at a time, so the text
 * does not jump on screen.
 *
 * @param words all words of the book
 * @param currentIndex index of the word the user types now
 * @param pageSize how many words one page holds
 */
export function getWordWindow(
  words: WordToken[],
  currentIndex: number,
  pageSize: number = 100,
): WordToken[] {
  const pageStart = Math.floor(currentIndex / pageSize) * pageSize;
  const start = Math.max(0, pageStart - pageSize);
  const end = Math.min(words.length, pageStart + pageSize * 2);
  return words.slice(start, end);
}

/**
 * Write a percentage with enough digits to see small progress.
 * 0 -> "0%", 0.03 -> "0.03%", 4.2 -> "4.2%", 61.7 -> "62%".
 */
export function formatPercent(percent: number): string {
  if (!Number.isFinite(percent) || percent <= 0) return "0%";
  if (percent < 1) return `${percent.toFixed(2)}%`;
  if (percent < 10) return `${percent.toFixed(1)}%`;
  return `${Math.round(percent)}%`;
}

export type CharStatus = "correct" | "wrong" | "untyped";

/**
 * Compare what the user typed with the target word, character by character.
 */
export function compareChars(target: string, input: string): CharStatus[] {
  return Array.from(target, (_char, i) => {
    if (i >= input.length) return "untyped";
    return input[i] === target[i] ? "correct" : "wrong";
  });
}
