"use client";

import { uploadBook } from "@/app/actions/books";
import { useState } from "react";

export default function BookUpload() {
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    async function handleSubmit(formData: FormData) {
        setIsUploading(true);
        setError(null);
        setSuccess(null);

        const result = await uploadBook(formData);

        if (result.error) {
            setError(result.error);
        } else {
            setSuccess("Book uploaded successfully!");
            const form = document.getElementById(
                "upload-form",
            ) as HTMLFormElement;
            form?.reset();
        }

        setIsUploading(false);
    }

    return (
        <div className="rounded-lg border border-line bg-surface p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold text-fg">
                Upload a Book
            </h2>

            {error && (
                <div className="mb-4 rounded-md bg-wrong/10 p-4">
                    <p className="text-sm text-wrong">{error}</p>
                </div>
            )}

            {success && (
                <div className="mb-4 rounded-md bg-correct/10 p-4">
                    <p className="text-sm text-correct">{success}</p>
                </div>
            )}

            <form id="upload-form" action={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="title"
                        className="block text-sm font-medium text-fg"
                    >
                        Book Title (optional)
                    </label>
                    <input
                        type="text"
                        name="title"
                        id="title"
                        placeholder="Leave empty to use filename"
                        className="mt-1 block w-full rounded-md border border-line bg-surface px-3 py-2 text-fg placeholder:text-faint shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
                    />
                </div>

                <div>
                    <label
                        htmlFor="file"
                        className="block text-sm font-medium text-fg"
                    >
                        Text File (.txt)
                    </label>
                    <input
                        type="file"
                        name="file"
                        id="file"
                        accept=".txt"
                        required
                        className="mt-1 block w-full text-sm text-fg
                  file:mr-4 file:rounded-md file:border-0
                  file:bg-accent/10 file:px-4 file:py-2
                  file:text-sm file:font-semibold file:text-accent
                  hover:file:bg-accent/20"
                    />
                    <p className="mt-1 text-xs text-muted">
                        Upload a .txt file containing the book you want to type
                        through
                    </p>
                </div>

                <button
                    type="submit"
                    disabled={isUploading}
                    className="w-full rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-fg shadow-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isUploading ? "Uploading..." : "Upload Book"}
                </button>
            </form>
        </div>
    );
}
