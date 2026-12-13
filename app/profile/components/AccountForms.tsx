"use client";

import { useState } from "react";
import {
  updateEmail,
  updatePassword,
  updateUsername,
  type ProfileResult,
} from "@/app/actions/profile";

const inputClass =
  "mt-1 block w-full rounded-md border border-line bg-surface px-3 py-2 text-fg shadow-sm placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40";

const buttonClass =
  "mt-3 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-fg hover:opacity-90 disabled:opacity-50";

function Status({ result }: { result: ProfileResult | null }) {
  if (!result) {
    return null;
  }

  if (result.error) {
    return <p className="mt-2 text-sm text-wrong">{result.error}</p>;
  }

  if (result.message) {
    return <p className="mt-2 text-sm text-correct">{result.message}</p>;
  }

  return null;
}

type Props = {
  username: string;
  email: string;
};

export default function AccountForms({ username, email }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [nameResult, setNameResult] = useState<ProfileResult | null>(null);
  const [emailResult, setEmailResult] = useState<ProfileResult | null>(null);
  const [passwordResult, setPasswordResult] =
    useState<ProfileResult | null>(null);

  async function handleUsername(formData: FormData) {
    setBusy("username");
    setNameResult(null);
    setNameResult(await updateUsername(formData));
    setBusy(null);
  }

  async function handleEmail(formData: FormData) {
    setBusy("email");
    setEmailResult(null);
    setEmailResult(await updateEmail(formData));
    setBusy(null);
  }

  async function handlePassword(formData: FormData) {
    setBusy("password");
    setPasswordResult(null);
    setPasswordResult(await updatePassword(formData));
    setBusy(null);
  }

  return (
    <div className="mt-4 space-y-8">
      <form action={handleUsername} className="space-y-2">
        <label
          htmlFor="username"
          className="block text-sm font-medium text-fg"
        >
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          defaultValue={username}
          placeholder="reader42"
          minLength={3}
          maxLength={20}
          autoComplete="username"
          className={inputClass}
        />
        <p className="text-xs text-muted">
          3 to 20 characters. It shows on your dashboard.
        </p>
        <button type="submit" disabled={busy !== null} className={buttonClass}>
          {busy === "username" ? "Saving..." : "Save username"}
        </button>
        <Status result={nameResult} />
      </form>

      <form action={handleEmail} className="space-y-2">
        <label htmlFor="email" className="block text-sm font-medium text-fg">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          defaultValue={email}
          autoComplete="email"
          className={inputClass}
        />
        <p className="text-xs text-muted">
          We send a link to the new address. Open it to confirm the change.
        </p>
        <button type="submit" disabled={busy !== null} className={buttonClass}>
          {busy === "email" ? "Saving..." : "Change email"}
        </button>
        <Status result={emailResult} />
      </form>

      <form action={handlePassword} className="space-y-2">
        <label
          htmlFor="password"
          className="block text-sm font-medium text-fg"
        >
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          minLength={6}
          autoComplete="new-password"
          className={inputClass}
        />
        <label
          htmlFor="confirm"
          className="block text-sm font-medium text-fg"
        >
          Repeat the new password
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          minLength={6}
          autoComplete="new-password"
          className={inputClass}
        />
        <p className="text-xs text-muted">Use at least 6 characters.</p>
        <button type="submit" disabled={busy !== null} className={buttonClass}>
          {busy === "password" ? "Saving..." : "Save password"}
        </button>
        <Status result={passwordResult} />
      </form>
    </div>
  );
}
