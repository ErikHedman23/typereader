"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type ProgressRow = {
  id: string;
  current_word_index: number;
  total_words_typed: number;
  total_errors: number;
  total_time_seconds: number;
  last_session_wpm: number | null;
  last_session_accuracy: number | null;
  // Wrong words, saved as { "word index": "what the user typed" }.
  word_errors: Record<string, string> | null;
};

export type BookWithProgressRow = {
  id: string;
  user_id: string;
  title: string;
  content: string;
  word_count: number;
  created_at: string;
  progress: ProgressRow | null;
};

type ActionResult = {
  success: boolean;
  error: string | null;
};

/** Take the progress row that is furthest ahead from a joined query, or null. */
function firstProgress(value: unknown): ProgressRow | null {
  if (!Array.isArray(value) || value.length === 0) {
    return null;
  }

  return (value as ProgressRow[]).reduce((best, row) =>
    row.current_word_index > best.current_word_index ? row : best,
  );
}

export async function uploadBook(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { success: false, error: "Not authenticated." };
  }

  const file = formData.get("file") as File | null;
  const title = formData.get("title") as string | null;

  if (!file) {
    return { success: false, error: "No file provided." };
  }

  const content = await file.text();
  const wordCount = content.trim().split(/\s+/).filter((word) => word.length > 0)
    .length;

  if (wordCount === 0) {
    return { success: false, error: "File is empty or contains no words." };
  }

  const { data: book, error: bookError } = await supabase
    .from("books")
    .insert({
      user_id: user.id,
      title: title?.trim() || file.name.replace(/\.txt$/i, ""),
      content,
      word_count: wordCount,
    })
    .select()
    .single();

  if (bookError || !book) {
    return { success: false, error: bookError?.message ?? "Could not save book." };
  }

  // Create the progress row for this book. Without it the reader cannot save.
  const { error: progressError } = await supabase
    .from("reading_progress")
    .insert({
      user_id: user.id,
      book_id: book.id,
      current_word_index: 0,
      total_words_typed: 0,
      total_errors: 0,
      total_time_seconds: 0,
      last_session_wpm: null,
      last_session_accuracy: null,
    });

  if (progressError) {
    return { success: false, error: progressError.message };
  }

  revalidatePath("/dashboard");
  return { success: true, error: null };
}

export async function getBooks(): Promise<{
  books: BookWithProgressRow[];
  error: string | null;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { books: [], error: "Not authenticated." };
  }

  const { data: books, error } = await supabase
    .from("books")
    .select("*, progress:reading_progress(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return { books: [], error: error.message };
  }

  const booksWithProgress: BookWithProgressRow[] = (books ?? []).map(
    (book) => ({
      ...book,
      progress: firstProgress(book.progress),
    }),
  );

  return { books: booksWithProgress, error: null };
}

export async function deleteBook(bookId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { success: false, error: "Not authenticated." };
  }

  const { error } = await supabase
    .from("books")
    .delete()
    .eq("id", bookId)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true, error: null };
}

export async function getBookForReading(bookId: string): Promise<{
  book: BookWithProgressRow | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { book: null, error: "Not authenticated." };
  }

  const { data: book, error: bookError } = await supabase
    .from("books")
    .select("*, progress:reading_progress(*)")
    .eq("id", bookId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (bookError) {
    return { book: null, error: bookError.message };
  }

  if (!book) {
    return { book: null, error: "Book not found." };
  }

  return {
    book: { ...book, progress: firstProgress(book.progress) },
    error: null,
  };
}

export type ProgressUpdate = {
  current_word_index: number;
  words_typed_delta: number;
  errors_delta: number;
  time_seconds_delta: number;
  last_session_wpm?: number;
  last_session_accuracy?: number;
  // New wrong words only. They are added to the stored ones.
  word_errors?: Record<string, string>;
};

/**
 * Save the reader position and add the session numbers to the lifetime totals.
 * The client sends only what is new, so a save never counts a word twice.
 */
export async function updateReadingProgress(
  bookId: string,
  data: ProgressUpdate,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { success: false, error: "Not authenticated." };
  }

  const { data: existing, error: selectError } = await supabase
    .from("reading_progress")
    .select(
      "id, total_words_typed, total_errors, total_time_seconds, word_errors",
    )
    .eq("book_id", bookId)
    .eq("user_id", user.id)
    .order("current_word_index", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (selectError) {
    return { success: false, error: selectError.message };
  }

  const values = {
    user_id: user.id,
    book_id: bookId,
    current_word_index: Math.max(0, data.current_word_index),
    total_words_typed:
      (existing?.total_words_typed ?? 0) + Math.max(0, data.words_typed_delta),
    total_errors: (existing?.total_errors ?? 0) + Math.max(0, data.errors_delta),
    total_time_seconds:
      (existing?.total_time_seconds ?? 0) + Math.max(0, data.time_seconds_delta),
    last_session_wpm: data.last_session_wpm ?? null,
    last_session_accuracy: data.last_session_accuracy ?? null,
    // Keep the wrong words from earlier sessions and add the new ones.
    word_errors: {
      ...(existing?.word_errors ?? {}),
      ...(data.word_errors ?? {}),
    },
  };

  // Old books may have no progress row yet, so insert in that case.
  const { error } = existing
    ? await supabase.from("reading_progress").update(values).eq("id", existing.id)
    : await supabase.from("reading_progress").insert(values);

  if (error) {
    return { success: false, error: error.message };
  }

  // Make the dashboard show the new progress when the user goes back.
  revalidatePath("/dashboard");
  revalidatePath(`/reader/${bookId}`);
  return { success: true, error: null };
}
