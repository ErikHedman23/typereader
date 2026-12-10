import { useCallback, useEffect, useState } from "react";

export type TypingStats = {
  startTime: number | null;
  elapsedSeconds: number;
  totalWordsTyped: number;
  totalErrors: number;
  currentWpm: number;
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
 * Keeps the statistics of one typing session: words, errors, time, WPM.
 * WPM and accuracy are calculated from the other values, so they can never
 * fall out of sync. The clock stops while the reader is paused.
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

  const recordWord = useCallback((hadError: boolean) => {
    setTotalWordsTyped((count) => count + 1);
    if (hadError) {
      setTotalErrors((count) => count + 1);
    }
  }, []);

  const runningMs =
    timer.runningSince === null ? 0 : Math.max(0, now - timer.runningSince);
  const elapsedSeconds = Math.floor((timer.accumulatedMs + runningMs) / 1000);

  const elapsedMinutes = elapsedSeconds / 60;
  const currentWpm =
    elapsedMinutes > 0.05 ? Math.round(totalWordsTyped / elapsedMinutes) : 0;
  const currentAccuracy =
    totalWordsTyped > 0
      ? Math.max(0, ((totalWordsTyped - totalErrors) / totalWordsTyped) * 100)
      : 100;

  return {
    stats: {
      startTime: timer.startedAt,
      elapsedSeconds,
      totalWordsTyped,
      totalErrors,
      currentWpm,
      currentAccuracy,
      isPaused,
    } satisfies TypingStats,
    startTimer,
    recordWord,
    pause,
    resume,
  };
}
