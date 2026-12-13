import Link from "next/link";

export default function Home() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-app px-8">
            <div className="max-w-xl text-center">
                <h1 className="text-5xl font-bold text-fg">TypeReader</h1>
                <p className="mt-4 text-lg text-muted">
                    Practice typing by reading your books. Import a .txt file
                    and type through it at your own speed. Your place is saved.
                </p>
                <div className="mt-8 flex justify-center gap-4">
                    <Link
                        href="/signup"
                        className="rounded-md bg-accent px-6 py-3 text-lg font-semibold text-accent-fg hover:opacity-90"
                    >
                        Get Started
                    </Link>
                    <Link
                        href="/login"
                        className="rounded-md border border-line bg-surface px-6 py-3 text-lg font-semibold text-fg hover:bg-app"
                    >
                        Sign In
                    </Link>
                </div>
            </div>
        </main>
    );
}
