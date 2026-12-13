"use client";

import { signup } from "@/app/actions/auth";
import { useState } from "react";
import Link from "next/link";

const inputClass =
    "mt-1 block w-full rounded-md border border-line bg-surface px-3 py-2 text-fg placeholder:text-faint shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40";

export default function SignupPage() {
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(formData: FormData) {
        const result = await signup(formData);

        if (result?.error) {
            setError(result.error);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-app">
            <div className="w-full max-w-md space-y-8 rounded-lg border border-line bg-surface p-8 shadow-md">
                <div>
                    <h2 className="text-center text-3xl font-bold tracking-tight text-fg">
                        Create your account
                    </h2>
                </div>
                <form action={handleSubmit} className="mt-8 space-y-6">
                    {error && (
                        <div className="rounded-md bg-wrong/10 p-4">
                            <p className="text-sm text-wrong">{error}</p>
                        </div>
                    )}
                    <div className="space-y-4">
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-muted"
                            >
                                Email address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-muted"
                            >
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                required
                                minLength={6}
                                className={inputClass}
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-fg shadow-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                    >
                        Sign Up
                    </button>
                    <p className="text-center text-sm text-muted">
                        Already have an account?{" "}
                        <Link
                            href="/login"
                            className="font-medium text-accent hover:opacity-80"
                        >
                            Sign in
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
