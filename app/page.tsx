import Link from "next/link";

export default function Home() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white px-8">
            <div className="max-w-xl text-center">
                <h1 className="text-5xl font-bold text-gray-900">
                    TypeReader
                </h1>
                <p className="mt-4 text-lg text-gray-600">
                    Practice typing by reading your books. Import a .txt file
                    and type through it at your own speed. Your place is saved.
                </p>
                <div className="mt-8 flex justify-center gap-4">
                    <Link
                        href="/signup"
                        className="rounded-md bg-blue-600 px-6 py-3 text-lg font-semibold text-white hover:bg-blue-500"
                    >
                        Get Started
                    </Link>
                    <Link
                        href="/login"
                        className="rounded-md border border-gray-300 bg-white px-6 py-3 text-lg font-semibold text-gray-900 hover:bg-gray-50"
                    >
                        Sign In
                    </Link>
                </div>
            </div>
        </main>
    );
}
