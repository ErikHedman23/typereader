import { getBookForReading } from "@/app/actions/books";
import { notFound } from "next/navigation";
import Link from "next/link";
import TypingEngine from "@/app/reader/components/TypingEngine";
import { formatPercent } from "@/lib/utils/text";

type Props = {
    params: Promise<{ bookId: string }>;
};

export default async function ReaderPage({ params }: Props) {
    const { bookId } = await params;
    const { book } = await getBookForReading(bookId);

    if (!book) {
        notFound();
    }

    const progress = book.progress;
    const currentWordIndex = progress?.current_word_index ?? 0;
    const percent =
        book.word_count > 0
            ? Math.min(100, (currentWordIndex / book.word_count) * 100)
            : 0;

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
            {/* Header */}
            <div className="border-b border-gray-200 bg-white shadow-sm">
                <div className="mx-auto max-w-6xl px-8 py-4">
                    <Link
                        href="/dashboard"
                        prefetch={false}
                        className="mb-2 inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-500"
                    >
                        <span>←</span> Back to Dashboard
                    </Link>
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                {book.title}
                            </h1>
                            <p className="text-sm text-gray-500">
                                {book.word_count.toLocaleString()} words
                                {currentWordIndex > 0 && (
                                    <> · {formatPercent(percent)} done</>
                                )}
                            </p>
                        </div>
                        {progress && (
                            <div className="text-right text-sm text-gray-500">
                                <div>
                                    Lifetime words:{" "}
                                    {progress.total_words_typed.toLocaleString()}
                                </div>
                                {progress.last_session_wpm !== null && (
                                    <div>
                                        Last session:{" "}
                                        {progress.last_session_wpm.toFixed(0)} WPM
                                        {progress.last_session_accuracy !==
                                            null &&
                                            ` · ${progress.last_session_accuracy.toFixed(1)}%`}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Typing area */}
            <div className="mx-auto max-w-6xl px-8 py-8">
                <TypingEngine
                    bookId={book.id}
                    bookContent={book.content}
                    initialWordIndex={Math.min(currentWordIndex, book.word_count)}
                    initialWordErrors={progress?.word_errors ?? {}}
                />
            </div>
        </div>
    );
}
