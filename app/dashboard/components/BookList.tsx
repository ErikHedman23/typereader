"use client";
import { deleteBook } from "@/app/actions/books";
import { useState } from "react";
import Link from "next/link";
import { formatPercent } from "@/lib/utils/text";

type Book = {
    id: string;
    title: string;
    word_count: number;
    created_at: string;
    progress: {
        current_word_index: number;
        total_words_typed: number;
        total_errors: number;
        last_session_wpm: number | null;
        last_session_accuracy: number | null;
    } | null;
};

type BookListProps = {
    books: Book[];
};

export default function BookList({ books }: BookListProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null);

    async function handleDelete(bookId: string) {
        if (
            !confirm(
                "Are you sure you want to delete this book?  This action cannot be undone.",
            )
        ) {
            return;
        }

        setDeletingId(bookId);
        await deleteBook(bookId);
        setDeletingId(null);
    }

    if (books.length === 0) {
        return (
            <div className="rounded-lg border border-line bg-surface p-8 text-center shadow-sm">
                <p className="text-muted">
                    No books uploaded yet. Upload your first book to get
                    started!
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {books.map((book) => {
                const wordsDone = book.progress?.current_word_index ?? 0;
                const progressPercentage =
                    book.word_count > 0
                        ? Math.min(100, (wordsDone / book.word_count) * 100)
                        : 0;
                // A book counts as started when the user moved in it or typed
                // one word, even if the percentage is very small.
                const hasProgress =
                    wordsDone > 0 ||
                    (book.progress?.total_words_typed ?? 0) > 0;

                return (
                    <div
                        key={book.id}
                        className="rounded-lg border border-line bg-surface p-6 shadow-sm hover:shadow-md transition-shadow"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold text-fg">
                                    {book.title}
                                </h3>
                                <p className="mt-1 text-sm text-muted">
                                    {book.word_count.toLocaleString()} words
                                </p>

                                {book.progress && hasProgress && (
                                        <div className="mt-3">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-muted">
                                                    Progress
                                                </span>
                                                <span className="font-medium text-fg">
                                                    {formatPercent(
                                                        progressPercentage,
                                                    )}
                                                </span>
                                            </div>
                                            <div className="mt-1 h-2 w-full rounded-full bg-line">
                                                <div
                                                    className="h-2 rounded-full bg-accent transition-all"
                                                    style={{
                                                        // At least 2 px, so small
                                                        // progress is visible.
                                                        width:
                                                            progressPercentage ===
                                                            0
                                                                ? 0
                                                                : `max(${progressPercentage}%, 2px)`,
                                                    }}
                                                />
                                            </div>
                                            <p className="mt-1 text-xs text-muted">
                                                {wordsDone.toLocaleString()} of{" "}
                                                {book.word_count.toLocaleString()}{" "}
                                                words
                                            </p>

                                            {book.progress.last_session_wpm && (
                                                <div className="mt-2 flex gap-4 text-sm text-muted">
                                                    <span>
                                                        WPM:{" "}
                                                        {book.progress.last_session_wpm.toFixed(
                                                            0,
                                                        )}
                                                    </span>
                                                    <span>
                                                        Accuracy:{" "}
                                                        {book.progress.last_session_accuracy?.toFixed(
                                                            1,
                                                        )}
                                                        %
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                            </div>

                            <div className="ml-4 flex flex-col gap-2">
                                <Link
                                    href={`/reader/${book.id}`}
                                    className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-fg hover:opacity-90 text-center"
                                >
                                    {hasProgress ? "Continue" : "Start"}
                                </Link>
                                <button
                                    onClick={() => handleDelete(book.id)}
                                    disabled={deletingId === book.id}
                                    className="rounded-md border border-wrong/40 bg-surface px-4 py-2 text-sm font-semibold text-wrong hover:bg-wrong/10 disabled:opacity-50"
                                >
                                    {deletingId === book.id
                                        ? "Deleting..."
                                        : "Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
