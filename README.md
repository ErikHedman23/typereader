# TypeReader

Practice typing by typing through a book. You import a `.txt` file, type the
text word by word, and the app saves your place and keeps your lifetime
totals.

Tech: TypeScript, Bun, Next.js 16 (App Router), Supabase (Postgres + Auth),
Tailwind CSS.

## Run it

1. Create a Supabase project.
2. Copy the project URL and the anon key (now called publishable key) into
   `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

The code also reads `NEXT_PUBLIC_SUPABASE_ANON_KEY`, so either name works. A
new key starts with `sb_publishable_`, an old key with `eyJ`. `.env.local` is
in `.gitignore`, so your keys do not go to GitHub.

3. Install and start:

```bash
bun install
bun run dev
```

Open http://localhost:3000.

## Database

`profiles` – one row per user (linked to `auth.users`).

`books` – `id`, `user_id`, `title`, `content`, `word_count`, `created_at`,
`updated_at`.

`reading_progress` – `id`, `user_id`, `book_id`, `current_word_index`,
`total_words_typed`, `total_errors`, `total_time_seconds`,
`last_session_wpm`, `last_session_accuracy`, `word_errors`, `created_at`,
`updated_at`.

`word_errors` holds the wrong words as `{ "12": "teh" }`. The key is the word
index and the value is the text the user typed. Only wrong words are stored,
so a word before your place that is not in the column was typed right.

### SQL you must run once

Dashboard → SQL Editor → paste → Run. Without this column, saving progress
fails:

```sql
alter table reading_progress
  add column if not exists word_errors jsonb not null default '{}'::jsonb;
```

`total_*` are lifetime totals. The reader sends only what is new, so a save
never counts the same word twice.

### Optional backfill

Books you uploaded before the progress-row fix have no progress row. This SQL
gives each book one, so the dashboard bars show up at once:

```sql
insert into reading_progress (user_id, book_id, current_word_index,
  total_words_typed, total_errors, total_time_seconds)
select b.user_id, b.id, 0, 0, 0, 0
from books b
where not exists (
  select 1 from reading_progress p
  where p.book_id = b.id and p.user_id = b.user_id
);
```

## Files

- `proxy.ts` – route protection. Next.js 16 reads this file in the project
  root. It was `middleware.ts` before.
- `lib/supabase/client.ts`, `lib/supabase/server.ts` – Supabase clients.
- `lib/supabase/env.ts` – reads the URL and key, with both key names.
- `lib/types/database.ts` – row types.
- `lib/utils/text.ts` – split a book into words and take the visible window.
- `app/actions/auth.ts` – signup, login, logout.
- `app/actions/profile.ts` – change the username, email and password.
- `app/actions/books.ts` – upload, list, delete, read a book, save progress.
- `app/dashboard/page.tsx` – dashboard.
- `app/profile/page.tsx` – settings page.
- `app/profile/components/AccountForms.tsx` – the account forms.
- `app/components/ThemePicker.tsx` – the theme picker.
- `lib/themes.ts` – the colors of every theme.
- `app/dashboard/components/BookUpload.tsx` – upload form.
- `app/dashboard/components/BookList.tsx` – book list with progress bars.
- `app/reader/[bookId]/page.tsx` – reader page.
- `app/reader/components/TypingEngine.tsx` – the typing area.
- `app/reader/hooks/useTypingStats.ts` – words, errors, WPM, accuracy, pause.
- `app/reader/hooks/useAutoSave.ts` – saves progress while you type.

## Done

1. Project setup with Next.js + Bun.
2. Supabase tables: `profiles`, `books`, `reading_progress` with RLS.
3. Signup, login, logout. Route protection with `proxy.ts`.
4. Book upload (reads `.txt`, counts words) and book delete.
5. Dashboard: books, progress bars, last WPM and accuracy.
6. Reader: shows the book text with the current word in the middle. You type
   inside the paragraph. Correct letters turn green, wrong letters turn red
   and show what you typed. No bar above the text.
7. The cursor sits at the next letter, like in a normal text block.
8. Pause button stops the clock. A key press or a click on the text starts
   again. A click outside the text also pauses the clock.
9. No backspace to a word that is done. Space sends the word.
10. Type checks the whole word. A word counts as an error when it is wrong.
11. Session stats: WPM, raw WPM, accuracy, errors, words typed, time. They
    sit below the text.
12. Autosave every 1.5 s, after each word, on page hide, and on leaving the
    reader. Lifetime totals are added, not overwritten. The dashboard shows
    the new numbers.
13. Big books stay fast: only about 200 words are on screen.
14. The book list says Start until the book has progress, then Continue.
15. Wrong words are saved. When you come back, typed words show green, and a
    wrong word shows red with the letters you typed.
16. Home page: one landing section with the signup and login links.
17. The dashboard loads fresh numbers when it opens, so progress is current
    after you return from a book.
18. The current word has a thin blinking cursor and no background box, like
    MonkeyType.
19. Settings page: change the username, the email and the password, see the
    books in progress and the completed books, and pick a theme.
20. Fourteen themes from common text editors: Catppuccin, Rosé Pine, Nord,
    Gruvbox, Tokyo Night, One Dark, Solarized and GitHub. A theme changes
    every page and stays in the browser. Nothing goes to the database.
21. The dashboard shows the username and has a link to the settings page.
22. WPM, raw WPM and accuracy follow MonkeyType. One word is 5 characters.
    WPM counts the characters of a word typed right, plus its space, divided
    by 5 and scaled to one minute. Raw WPM counts every character typed.
    Accuracy counts key presses, so a wrong key that is fixed still counts.

## Next steps

1. Test with your login: upload a book, type, make a mistake, leave, come
   back, and open Settings. Check that the new numbers show.
2. Optional: keyboard shortcut to jump back one word, with no error counted.
3. Optional: a streak counter per day.

## Notes

- Use `bun run build` to check the whole project.
- The reader keeps a hidden input focused. A click on the text puts focus
  back and starts the clock. A click outside the text pauses the clock.
- The WPM formulas come from MonkeyType (`test-stats.ts` and `numbers.ts`):
  WPM = correct characters ÷ 5 ÷ minutes. Backspace is not a key press, and
  a word with one wrong letter adds nothing to WPM.
