import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getBooks } from "@/app/actions/books";
import { formatPercent } from "@/lib/utils/text";
import AccountForms from "./components/AccountForms";
import ThemePicker from "@/app/components/ThemePicker";

/** A list of books with a small progress line for each one. */
function BookRows({
  books,
  emptyText,
}: {
  books: {
    id: string;
    title: string;
    word_count: number;
    progress: { current_word_index: number } | null;
  }[];
  emptyText: string;
}) {
  if (books.length === 0) {
    return <p className="mt-2 text-sm text-muted">{emptyText}</p>;
  }

  return (
    <ul className="mt-2 divide-y divide-line">
      {books.map((book) => {
        const wordsDone = book.progress?.current_word_index ?? 0;
        const percent =
          book.word_count > 0 ? (wordsDone / book.word_count) * 100 : 0;

        return (
          <li key={book.id}>
            <Link
              href={`/reader/${book.id}`}
              prefetch={false}
              className="flex items-center justify-between gap-4 py-2 hover:opacity-80"
            >
              <span className="truncate text-sm text-fg">{book.title}</span>
              <span className="shrink-0 text-xs text-muted">
                {formatPercent(Math.min(100, percent))} ·{" "}
                {wordsDone.toLocaleString()} of{" "}
                {book.word_count.toLocaleString()} words
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { books, error } = await getBooks();

  const username =
    typeof user?.user_metadata?.username === "string"
      ? user.user_metadata.username
      : "";

  // A book is complete when the place has reached the last word.
  const completed = books.filter(
    (book) =>
      book.word_count > 0 &&
      (book.progress?.current_word_index ?? 0) >= book.word_count,
  );
  const inProgress = books.filter((book) => !completed.includes(book));

  return (
    <div className="min-h-screen bg-app p-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard"
          prefetch={false}
          className="mb-3 inline-block text-sm text-accent hover:opacity-80"
        >
          ← Back to dashboard
        </Link>

        <h1 className="text-3xl font-bold text-fg">Settings</h1>
        <p className="mt-1 text-sm text-muted">
          {username ? `Signed in as ${username}` : `Signed in as ${user?.email}`}
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section className="rounded-lg border border-line bg-surface p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-fg">Your account</h2>
            <AccountForms username={username} email={user?.email ?? ""} />
          </section>

          <section className="rounded-lg border border-line bg-surface p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-fg">Your books</h2>

            {error ? (
              <p className="mt-2 text-sm text-wrong">{error}</p>
            ) : (
              <div className="mt-4 space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-fg">
                    In progress ({inProgress.length})
                  </h3>
                  <BookRows
                    books={inProgress}
                    emptyText="No books in progress. Upload one on the dashboard."
                  />
                </div>

                <div>
                  <h3 className="text-sm font-medium text-fg">
                    Completed ({completed.length})
                  </h3>
                  <BookRows
                    books={completed}
                    emptyText="No completed books yet. Keep typing!"
                  />
                </div>
              </div>
            )}
          </section>
        </div>

        <section className="mt-8 rounded-lg border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-fg">Theme</h2>
          <p className="mb-4 mt-1 text-sm text-muted">
            Pick the colors for the site. The choice applies to every page and
            stays in this browser.
          </p>
          <ThemePicker />
        </section>
      </div>
    </div>
  );
}
