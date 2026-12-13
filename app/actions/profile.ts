"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type ProfileResult = {
  error: string | null;
  message: string | null;
};

function fail(error: string): ProfileResult {
  return { error, message: null };
}

function ok(message: string): ProfileResult {
  return { error: null, message };
}

/** Save the display name. It lives in the user metadata, so no table change. */
export async function updateUsername(
  formData: FormData,
): Promise<ProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return fail("Not authenticated.");
  }

  const username = String(formData.get("username") ?? "").trim();

  if (username.length < 3 || username.length > 20) {
    return fail("Use 3 to 20 characters.");
  }

  if (!/^[A-Za-z0-9_. -]+$/.test(username)) {
    return fail("Use letters, numbers, spaces, dots, dashes or underscores.");
  }

  const { error } = await supabase.auth.updateUser({ data: { username } });

  if (error) {
    return fail(error.message);
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return ok("Username saved.");
}

/** Change the email. Supabase sends a link to the new address to confirm it. */
export async function updateEmail(formData: FormData): Promise<ProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return fail("Not authenticated.");
  }

  const email = String(formData.get("email") ?? "").trim();

  if (!email.includes("@") || email.length < 5) {
    return fail("Enter a valid email address.");
  }

  if (email === user.email) {
    return fail("That is already your email.");
  }

  const { error } = await supabase.auth.updateUser({ email });

  if (error) {
    return fail(error.message);
  }

  return ok("Check your inbox. Open the link we sent to the new address.");
}

export async function updatePassword(
  formData: FormData,
): Promise<ProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return fail("Not authenticated.");
  }

  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < 6) {
    return fail("Use at least 6 characters.");
  }

  if (password !== confirm) {
    return fail("The two passwords do not match.");
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return fail(error.message);
  }

  return ok("Password saved.");
}
