"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { getWordWindow, parseBookIntoWords } from "@/lib/utils/text";
import { useTypingStats } from "@/app/reader/hooks/useTypingStats";
import { useAutoSave } from "@/app/reader/hooks/useAutoSave";

type TypingEngineProps = {
  bookId: string;
  bookContent: string;
  initialWordIndex: number;
  // Wrong words from earlier sessions: word index -> what the user typed.
  initialWordErrors: Record<string, string>;
};

export default function TypingEngine({
  bookId,
  bookContent,
  initialWordIndex,
  initialWordErrors,
}: TypingEngineProps) {
  const words = useMemo(() => parseBookIntoWords(bookContent), [bookContent]);

  const [currentWordIndex, setCurrentWordIndex] = useState(() =>
    Math.min(initialWordIndex, words.length),
  );
  // What the user has typed for the current word.
  const [input, setInput] = useState("");
  // Wrong words: index -> what the user typed. A word that is not here and
  // lies before the current word was typed correctly. This map starts with
  // the wrong words from earlier sessions.
  const [errors, setErrors] = useState<Map<number, string>>(
    () =>
      new Map(
        Object.entries(initialWordErrors).map(([index, typed]) => [
          Number(index),
          typed,
        ]),
      ),
  );

  const { stats, startTimer, recordWord, pause, resume } = useTypingStats();

  const inputRef = useRef<HTMLInputElement>(null);
  const currentWordRef = useRef<HTMLSpanElement>(null);

  const isComplete = currentWordIndex >= words.length;

  const { flush } = useAutoSave({
    bookId,
    currentWordIndex,
    totalWordsTyped: stats.totalWordsTyped,
    totalErrors: stats.totalErrors,
    elapsedSeconds: stats.elapsedSeconds,
    lastSessionWpm: stats.currentWpm,
    lastSessionAccuracy: stats.currentAccuracy,
    wordErrors: errors,
  });

  // Save as soon as a word is finished, so the dashboard shows it at once.
  useEffect(() => {
    void flush();
  }, [currentWordIndex, flush]);

  // Focus the hidden input so the keyboard goes to the reader.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Keep the current word in the middle of the text box.
  useEffect(() => {
    currentWordRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [currentWordIndex]);

  useEffect(() => {
    const focusInput = () => inputRef.current?.focus();
    document.addEventListener("click", focusInput);
    return () => document.removeEventListener("click", focusInput);
  }, []);

  // When paused, any key starts the session again. Use keyup, so the key that
  // starts the session is not typed into the word.
  useEffect(() => {
    if (!stats.isPaused) return;

    const onKey = () => {
      resume();
      inputRef.current?.focus();
    };

    document.addEventListener("keyup", onKey);
    return () => document.removeEventListener("keyup", onKey);
  }, [stats.isPaused, resume]);

  // Click the text to start typing again.
  const handleTextClick = useCallback(() => {
    inputRef.current?.focus();
    if (stats.isPaused) {
      resume();
    }
  }, [stats.isPaused, resume]);

  const togglePause = () => {
    if (stats.isPaused) {
      resume();
      inputRef.current?.focus();
    } else {
      pause();
    }
  };

  function submitWord() {
    const word = words[currentWordIndex];
    if (!word || input.length === 0) return;

    const isCorrect = input === word.text;

    if (!isCorrect) {
      setErrors((previous) => new Map(previous).set(currentWordIndex, input));
    }
    recordWord(!isCorrect);
    setInput("");
    setCurrentWordIndex((index) => index + 1);
  }

  function handleChange(value: string) {
    const word = words[currentWordIndex];
    if (!word || stats.isPaused) return;

    startTimer();
    // Never accept more characters than the word has.
    setInput(value.slice(0, word.text.length));
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (stats.isPaused) return;

    // No going back to a word that is already done.
    if (event.key === "Backspace" && input.length === 0) {
      event.preventDefault();
      return;
    }

    // Space checks the word and moves to the next one.
    if (event.key === " ") {
      event.preventDefault();
      submitWord();
    }
  }

  function formatTime(totalSeconds: number) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }

  if (isComplete) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="space-y-4 text-center">
          <h2 className="text-3xl font-bold text-gray-900">Book complete!</h2>
          <p className="text-gray-600">
            You typed through every word of this book.
          </p>

          <div className="mt-8 inline-block rounded-lg bg-gray-50 p-6">
            <h3 className="mb-4 font-semibold text-gray-900">This session</h3>
            <div className="grid grid-cols-2 gap-6 text-left">
              <div>
                <div className="text-sm text-gray-600">Words typed</div>
                <div className="text-2xl font-bold text-gray-900">
                  {stats.totalWordsTyped}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Errors</div>
                <div className="text-2xl font-bold text-gray-900">
                  {stats.totalErrors}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Average WPM</div>
                <div className="text-2xl font-bold text-blue-600">
                  {stats.currentWpm}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Accuracy</div>
                <div className="text-2xl font-bold text-green-600">
                  {stats.currentAccuracy.toFixed(1)}%
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-sm text-gray-600">Time</div>
                <div className="text-2xl font-bold text-gray-900">
                  {formatTime(stats.elapsedSeconds)}
                </div>
              </div>
            </div>
          </div>

          <div>
            <Link
              href="/dashboard"
              className="mt-6 inline-block rounded-md bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-500"
            >
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const visibleWords = getWordWindow(words, currentWordIndex);

  return (
    <div className="space-y-4">
      {/* Book text. The current word shows the typed letters in place. */}
      <div
        className="max-h-[520px] cursor-text overflow-y-auto rounded-lg border border-gray-200 bg-white p-8 select-none"
        onClick={handleTextClick}
      >
        <div className="font-mono text-xl leading-loose">
          {visibleWords.map((word) => {
            if (word.index === currentWordIndex) {
              const target = word.text;

              // No box around the word. A thin blinking cursor marks the spot,
              // like MonkeyType. Typed letters change color in place.
              return (
                <Fragment key={word.index}>
                  <span ref={currentWordRef} className="relative">
                    {Array.from(target).map((letter, index) => {
                      const isTyped = index < input.length;
                      const isCorrect =
                        isTyped && input[index] === target[index];

                      return (
                        <span key={index} className="relative">
                          {/* The cursor sits where the next letter goes. */}
                          {index === input.length && (
                            <span className="reader-caret" aria-hidden="true" />
                          )}
                          <span
                            className={
                              !isTyped
                                ? "text-gray-400"
                                : isCorrect
                                  ? "text-green-600"
                                  : "text-red-500"
                            }
                          >
                            {isTyped ? input[index] : letter}
                          </span>
                        </span>
                      );
                    })}
                    {/* The whole word is typed, so the cursor goes at the
                        end. */}
                    {input.length >= target.length && (
                      <span
                        className="reader-caret reader-caret-end"
                        aria-hidden="true"
                      />
                    )}
                  </span>{" "}
                </Fragment>
              );
            }

            // A word before the current one is done. It shows green when it
            // was typed right, and red with the typed letters when not.
            const isDone = word.index < currentWordIndex;
            const typed = errors.get(word.index);

            if (!isDone || typed === undefined) {
              return (
                <span
                  key={word.index}
                  className={isDone ? "text-green-600" : "text-gray-400"}
                >
                  {word.text}{" "}
                </span>
              );
            }

            return (
              <span key={word.index} className="text-red-500">
                {Array.from(word.text).map((letter, index) => {
                  // The user stopped before this letter.
                  if (index >= typed.length) {
                    return (
                      <span
                        key={index}
                        className="underline decoration-2 opacity-60"
                      >
                        {letter}
                      </span>
                    );
                  }

                  const isCorrect = typed[index] === letter;

                  return (
                    <span
                      key={index}
                      className={
                        isCorrect ? undefined : "underline decoration-2"
                      }
                    >
                      {typed[index]}
                    </span>
                  );
                })}{" "}
              </span>
            );
          })}
        </div>
      </div>

      {/* Stats and pause button, below the text so your eyes stay on it. */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div>
            <span className="text-gray-500">WPM </span>
            <span className="font-bold text-gray-900">{stats.currentWpm}</span>
          </div>
          <div>
            <span className="text-gray-500">Accuracy </span>
            <span className="font-bold text-gray-900">
              {stats.currentAccuracy.toFixed(1)}%
            </span>
          </div>
          <div>
            <span className="text-gray-500">Errors </span>
            <span className="font-bold text-gray-900">
              {stats.totalErrors}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Time </span>
            <span className="font-bold text-gray-900">
              {formatTime(stats.elapsedSeconds)}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Words </span>
            <span className="font-bold text-gray-900">
              {stats.totalWordsTyped}
            </span>
          </div>
          <div>
            <span className="text-gray-500">At </span>
            <span className="font-bold text-gray-900">
              {currentWordIndex + 1} / {words.length}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.blur();
            togglePause();
          }}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          {stats.isPaused ? "Resume" : "Pause"}
        </button>
      </div>

      <div className="text-center text-sm text-gray-500">
        {stats.isPaused ? (
          <p className="font-medium text-blue-600">
            Paused. Press any key or click the text to continue.
          </p>
        ) : (
          <p>
            Type the highlighted word and press{" "}
            <kbd className="rounded bg-gray-200 px-2 py-1 text-xs">Space</kbd>{" "}
            to continue
          </p>
        )}
      </div>

      {/* Hidden input that receives the keystrokes */}
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={handleKeyDown}
        readOnly={stats.isPaused}
        className="pointer-events-none absolute opacity-0"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck="false"
        aria-label="Typing input"
      />
    </div>
  );
}
