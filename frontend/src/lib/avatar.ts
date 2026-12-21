import { ApiError } from "@/lib/api-client";

export type AvatarErrorKey =
  | "avatar.invalidType"
  | "avatar.tooLarge"
  | "avatar.invalidFile"
  | "avatar.uploadFailed"
  | "avatar.removeFailed";

export const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp";
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

const ALLOWED_TYPES = new Set(AVATAR_ACCEPT.split(","));

export function validateAvatarFile(file: File): AvatarErrorKey | null {
  if (!ALLOWED_TYPES.has(file.type)) {
    return "avatar.invalidType";
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return "avatar.tooLarge";
  }
  return null;
}

export function uploadErrorKey(error: unknown): AvatarErrorKey {
  if (error instanceof ApiError) {
    if (error.status === 413) {
      return "avatar.tooLarge";
    }
    if (error.status === 400) {
      return "avatar.invalidFile";
    }
  }
  return "avatar.uploadFailed";
}
