export type CaptionWord = {
  text: string;
  startMs: number;
  endMs: number;
};

export type CaptionTrack = {
  id: string;
  file: string;
  hash: string;
  provider: string;
  durationMs: number;
  words: CaptionWord[];
};

export type CaptionPage = {
  startMs: number;
  endMs: number;
  words: CaptionWord[];
};

/** Hold the last page this long after the final word so the CTA lands with copy. */
const TAIL_HOLD_MS = 900;
/** Don't keep a page on screen through a long VO pause (CTA is already up). */
const GAP_HOLD_MS = 420;

/**
 * Group timed words into short readable pages.
 * Break on sentence punctuation or when `maxWords` is reached.
 */
export function paginateWords(
  words: CaptionWord[],
  maxWords = 5,
): CaptionPage[] {
  const pages: CaptionPage[] = [];
  let buf: CaptionWord[] = [];

  const flush = () => {
    if (!buf.length) return;
    pages.push({
      startMs: buf[0].startMs,
      endMs: buf[buf.length - 1].endMs,
      words: buf,
    });
    buf = [];
  };

  for (const raw of words) {
    const text = raw.text.trim();
    if (!text || /^[—–−\-.,;:!?“”"']+$/.test(text)) continue;
    buf.push({ ...raw, text });
    if (/[.!?]$/.test(text) || buf.length >= maxWords) {
      flush();
    }
  }
  flush();

  // Don't leave a one-word orphan page (reads as a stray chip on the CTA).
  if (pages.length >= 2 && pages[pages.length - 1].words.length === 1) {
    const last = pages.pop()!;
    const prev = pages[pages.length - 1];
    prev.words = [...prev.words, ...last.words];
    prev.endMs = last.endMs;
  }

  return pages;
}

export function pageAt(pages: CaptionPage[], timeMs: number): CaptionPage | null {
  if (!pages.length || timeMs < pages[0].startMs) return null;

  for (let i = 0; i < pages.length; i++) {
    const next = pages[i + 1];
    const hold = next ? Math.min(GAP_HOLD_MS, next.startMs - pages[i].endMs) : TAIL_HOLD_MS;
    const end = pages[i].endMs + Math.max(0, hold);
    if (timeMs >= pages[i].startMs && timeMs < end) {
      return pages[i];
    }
  }

  return null;
}

/** Word currently being spoken; stays on the last started word between gaps. */
export function activeWordIndex(words: CaptionWord[], timeMs: number): number {
  let idx = 0;
  for (let i = 0; i < words.length; i++) {
    if (timeMs >= words[i].startMs) idx = i;
  }
  return idx;
}
