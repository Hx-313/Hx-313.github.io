// Reading pace for the hero headline: each word appears when a reader would reach it.
// A word costs a fixed beat plus a little per letter, so "commerce" holds longer than "I", and a
// comma or full stop adds a short pause before the next word. That averages about four words a
// second, an ordinary silent-reading speed.
const START_MS = 120;
const WORD_MS = 120;
const LETTER_MS = 28;
const PAUSE_MS = { ',': 140, ';': 180, ':': 180, '—': 180, '.': 260, '?': 260, '!': 260 };

/** How long a reader spends on one word, in milliseconds. */
export const readTime = (word) =>
  WORD_MS + word.replace(/[^\p{L}\p{N}]/gu, '').length * LETTER_MS + (PAUSE_MS[word.at(-1)] ?? 0);

/** The delay before each word appears, in order: the reading time of every word before it. */
export function wordDelays(words) {
  let at = START_MS;
  return words.map((word) => {
    const delay = at;
    at += readTime(word);
    return delay;
  });
}
