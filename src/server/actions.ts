"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  loginAccount,
  logoutAccount,
  registerAccount,
  requestPasswordReset,
  resendVerification,
  resetPassword,
  updateAvatar,
  updateProfile,
  verifyEmailToken,
} from "@/server/accounts";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function registerAction(formData: FormData) {
  const next = readString(formData, "next");
  const result = await registerAccount({
    email: readString(formData, "email"),
    nickname: readString(formData, "nickname"),
    password: readString(formData, "password"),
    next,
  });
  if (result.ok && result.redirectTo) {
    redirect(result.redirectTo);
  }
  return result;
}

export async function loginAction(formData: FormData) {
  const result = await loginAccount({
    email: readString(formData, "email"),
    password: readString(formData, "password"),
    next: readString(formData, "next"),
  });
  if (result.ok && result.redirectTo) {
    redirect(result.redirectTo);
  }
  return result;
}

export async function logoutAction() {
  await logoutAccount();
  redirect("/");
}

export async function verifyEmailAction(formData: FormData) {
  const result = await verifyEmailToken(
    readString(formData, "token"),
    readString(formData, "next"),
  );
  if (result.ok && result.redirectTo) {
    redirect(result.redirectTo);
  }
  return result;
}

export async function resendVerificationAction() {
  return resendVerification();
}

export async function forgotPasswordAction(formData: FormData) {
  return requestPasswordReset(readString(formData, "email"));
}

export async function resetPasswordAction(formData: FormData) {
  const result = await resetPassword({
    token: readString(formData, "token"),
    password: readString(formData, "password"),
  });
  if (result.ok && result.redirectTo) {
    redirect(result.redirectTo);
  }
  return result;
}

export async function updateProfileAction(formData: FormData) {
  const result = await updateProfile({
    nickname: readString(formData, "nickname"),
    bio: readString(formData, "bio"),
    profileVisibility: readString(formData, "profileVisibility"),
    showStats: formData.get("showStats") === "on",
    showBio: formData.get("showBio") === "on",
    showRatingHistory: formData.get("showRatingHistory") === "on",
    showGameHistory: formData.get("showGameHistory") === "on",
  });
  if (result.ok) {
    revalidatePath("/settings");
    revalidatePath("/profile");
  }
  return result;
}

export async function updateAvatarAction(formData: FormData) {
  const file = formData.get("avatar");
  return updateAvatar(file instanceof File ? file : null);
}
