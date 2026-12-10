import { useCallback, useEffect, useRef } from "react";
import { updateReadingProgress } from "@/app/actions/books";

export type SessionProgress = {
  bookId: string;
  currentWordIndex: number;
  totalWordsTyped: number;
  totalErrors: number;
  elapsedSeconds: number;
  lastSessionWpm: number;
  lastSessionAccuracy: number;
  // Wrong words of this session: index of the word -> what the user typed.
  wordErrors: Map<number, string>;
};

/**
 * Saves progress to the database while the user types.
 *
 * The database keeps lifetime totals. This hook sends only the numbers that
 * are new since the last save (deltas), so a save cannot count the same word
 * twice. The save runs 1.5 s after the last change, when a word is finished,
 * and again when the page is hidden or closed.
 */
export function useAutoSave(progress: SessionProgress) {
  const latest = useRef(progress);

  // Keep the newest numbers in a ref so the save function can read them,
  // also when it runs from an event listener.
  useEffect(() => {
    latest.current = progress;
  });

  // What has already been sent to the database in this session.
  const sent = useRef({
    index: progress.currentWordIndex,
    words: 0,
    errors: 0,
    seconds: 0,
  });

  // The wrong words that came from the database are already stored.
  const sentErrors = useRef(new Set(progress.wordErrors.keys()));

  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(async () => {
    const current = latest.current;
    const previous = sent.current;

    const wordsDelta = current.totalWordsTyped - previous.words;
    const errorsDelta = current.totalErrors - previous.errors;
    const secondsDelta = current.elapsedSeconds - previous.seconds;
    const indexChanged = current.currentWordIndex !== previous.index;

    // Wrong words that are not in the database yet.
    const newErrorEntries: [number, string][] = [];
    for (const [index, typed] of current.wordErrors) {
      if (!sentErrors.current.has(index)) {
        newErrorEntries.push([index, typed]);
      }
    }

    if (
      wordsDelta === 0 &&
      errorsDelta === 0 &&
      secondsDelta === 0 &&
      !indexChanged &&
      newErrorEntries.length === 0
    ) {
      return;
    }

    // Mark as sent before the request, so a second save cannot resend it.
    sent.current = {
      index: current.currentWordIndex,
      words: current.totalWordsTyped,
      errors: current.totalErrors,
      seconds: current.elapsedSeconds,
    };
    for (const [index] of newErrorEntries) {
      sentErrors.current.add(index);
    }

    const result = await updateReadingProgress(current.bookId, {
      current_word_index: current.currentWordIndex,
      words_typed_delta: wordsDelta,
      errors_delta: errorsDelta,
      time_seconds_delta: secondsDelta,
      last_session_wpm: current.lastSessionWpm,
      last_session_accuracy: current.lastSessionAccuracy,
      word_errors:
        newErrorEntries.length > 0
          ? Object.fromEntries(
              newErrorEntries.map(([index, typed]) => [String(index), typed]),
            )
          : undefined,
    });

    if (result.error) {
      // Let the next save try these words again.
      for (const [index] of newErrorEntries) {
        sentErrors.current.delete(index);
      }
      console.error("Could not save progress:", result.error);
    }
  }, []);

  // Debounce: save 1.5 s after the user stops typing.
  useEffect(() => {
    if (timeout.current) {
      clearTimeout(timeout.current);
    }
    timeout.current = setTimeout(() => {
      void flush();
    }, 1500);

    return () => {
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
    };
  }, [
    progress.currentWordIndex,
    progress.totalWordsTyped,
    progress.totalErrors,
    progress.elapsedSeconds,
    flush,
  ]);

  // Flush when the tab is hidden or closed, and when the reader unmounts.
  useEffect(() => {
    const save = () => {
      void flush();
    };

    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", save);

    return () => {
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", save);
      void flush();
    };
  }, [flush]);

  return { flush };
}
