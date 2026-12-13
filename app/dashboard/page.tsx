import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/actions/auth";
import { getBooks } from "@/app/actions/books";
import BookUpload from "./components/BookUpload";
import BookList from "./components/BookList";
import FreshProgress from "./components/FreshProgress";

export default async function DashboardPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    const username =
        typeof user?.user_metadata?.username === "string"
            ? user.user_metadata.username
            : "";

    const { books, error } = await getBooks();

    return (
        <div className="min-h-screen bg-app p-8">
            <FreshProgress />
            <div className="mx-auto max-w-5xl">
                <div className="mb-8 flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-fg">
                            Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            Welcome, {username || user?.email}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href="/profile"
                            prefetch={false}
                            className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-semibold text-fg hover:bg-app"
                        >
                            Settings
                        </Link>
                        <form action={logout}>
                            <button
                                type="submit"
                                className="rounded-md bg-wrong px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                            >
                                Logout
                            </button>
                        </form>
                    </div>
                </div>

                <div className="grid gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-1">
                        <BookUpload />
                    </div>
                    <div className="lg:col-span-2">
                        <h2 className="mb-4 text-xl font-semibold text-fg">
                            Your Books
                        </h2>
                        {error ? (
                            <div className="rounded-md bg-wrong/10 p-4">
                                <p className="text-sm text-wrong">{error}</p>
                            </div>
                        ) : (
                            <BookList books={books || []} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
