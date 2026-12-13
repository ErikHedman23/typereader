import { useCallback, useEffect, useState } from "react";

export type TypingStats = {
  startTime: number | null;
  elapsedSeconds: number;
  totalWordsTyped: number;
  totalErrors: number;
  // Characters in the words that were typed right, plus their spaces.
  correctChars: number;
  // Characters in every finished word, right or wrong, plus their spaces.
  rawChars: number;
  // Key presses: every letter and every space. Backspace is not counted.
  correctKeys: number;
  incorrectKeys: number;
  currentWpm: number;
  currentRawWpm: number;
  currentAccuracy: number;
  isPaused: boolean;
};

type Timer = {
  startedAt: number | null;
  // Time before the current run, in milliseconds. Paused time is not counted.
  accumulatedMs: number;
  // When the current run started. Null while paused or not started.
  runningSince: number | null;
  };

/**
 * Keeps the statistics of one typing session: words, errors, time, WPM,
 * raw WPM and accuracy. The numbers follow MonkeyType:
 *
 * - One word is 5 characters, whatever its real length.
 * - WPM counts only the characters of a word that was typed right, and the
 *   space after it. One wrong letter drops the whole word.
 * - Raw WPM counts every character that was typed.
 * - Accuracy counts key presses, not words. A wrong key that is later fixed
 *   still counts against it.
 *
 * All values come from simple counters, so they can never fall out of sync.
 * The clock stops while the reader is paused.
 */
export function useTypingStats() {
  const [timer, setTimer] = useState<Timer>({
    startedAt: null,
    accumulatedMs: 0,
    runningSince: null,
  });
  const [isPaused, setIsPaused] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [totalWordsTyped, setTotalWordsTyped] = useState(0);
  const [totalErrors, setTotalErrors] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [rawChars, setRawChars] = useState(0);
  const [correctKeys, setCorrectKeys] = useState(0);
  const [incorrectKeys, setIncorrectKeys] = useState(0);

  const runningSince = timer.runningSince;

  // Tick while the clock runs. No tick while paused.
  useEffect(() => {
    if (runningSince === null) return;

    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [runningSince]);

  // Start the clock on the first key press. Later calls do nothing.
  const startTimer = useCallback(() => {
    setTimer((previous) => {
      if (previous.startedAt !== null) return previous;
      const startedAt = Date.now();
      return { startedAt, accumulatedMs: 0, runningSince: startedAt };
    });
    setNow(Date.now());
  }, []);

  const pause = useCallback(() => {
    setTimer((previous) => {
      if (previous.runningSince === null) return previous;
      return {
        ...previous,
        accumulatedMs:
          previous.accumulatedMs + (Date.now() - previous.runningSince),
        runningSince: null,
      };
    });
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    setTimer((previous) => {
      if (previous.startedAt === null || previous.runningSince !== null) {
        return previous;
      }
      return { ...previous, runningSince: Date.now() };
    });
    setNow(Date.now());
    setIsPaused(false);
  }, []);

  // One key press: a letter or a space. A wrong press is remembered even
  // when the user deletes it again.
  const recordKeystroke = useCallback((wasCorrect: boolean) => {
    if (wasCorrect) {
      setCorrectKeys((count) => count + 1);
    } else {
      setIncorrectKeys((count) => count + 1);
    }
  }, []);

  // A finished word. The space that sends it belongs to the word.
  const recordWord = useCallback(
    ({ target, typed }: { target: string; typed: string }) => {
      const isCorrect = typed === target;

      setTotalWordsTyped((count) => count + 1);
      if (!isCorrect) {
        setTotalErrors((count) => count + 1);
      }

      // Only a word that is right adds to WPM, with its space.
      if (isCorrect) {
        setCorrectChars((count) => count + target.length + 1);
      }
      // Every finished word adds what was typed to raw, with its space.
      setRawChars((count) => count + typed.length + 1);

      // The space is a key press. It is right only when the word is right.
      recordKeystroke(isCorrect);
    },
    [recordKeystroke],
  );

  const runningMs =
    timer.runningSince === null ? 0 : Math.max(0, now - timer.runningSince);
  const elapsedSeconds = Math.floor((timer.accumulatedMs + runningMs) / 1000);

  const elapsedMinutes = elapsedSeconds / 60;
  // A word is 5 characters. Scale the characters up to one minute.
  const currentWpm =
    elapsedSeconds >= 1
      ? Math.round(correctChars / 5 / elapsedMinutes)
      : 0;
  const currentRawWpm =
    elapsedSeconds >= 1 ? Math.round(rawChars / 5 / elapsedMinutes) : 0;

  const keyPresses = correctKeys + incorrectKeys;
  const currentAccuracy =
    keyPresses > 0 ? Math.max(0, (correctKeys / keyPresses) * 100) : 100;

  return {
    stats: {
      startTime: timer.startedAt,
      elapsedSeconds,
      totalWordsTyped,
      totalErrors,
      correctChars,
      rawChars,
      correctKeys,
      incorrectKeys,
      currentWpm,
      currentRawWpm,
      currentAccuracy,
      isPaused,
    } satisfies TypingStats,
    startTimer,
    recordKeystroke,
    recordWord,
    pause,
    resume,
  };
}
