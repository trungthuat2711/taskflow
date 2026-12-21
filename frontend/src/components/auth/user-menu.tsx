"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonStyles } from "@/components/ui/button";
import { useT } from "@/i18n/hooks";
import {
  AVATAR_ACCEPT,
  uploadErrorKey,
  validateAvatarFile,
  type AvatarErrorKey,
} from "@/lib/avatar";
import { useDeleteAvatar, useUploadAvatar } from "@/lib/mutations/avatar";
import { useLogout } from "@/lib/mutations/auth";
import { meQueryOptions } from "@/lib/queries/auth";

export function UserMenu() {
  const t = useT();
  const { data: me, isPending } = useQuery(meQueryOptions());
  const logout = useLogout();
  const uploadAvatar = useUploadAvatar();
  const deleteAvatar = useDeleteAvatar();
  const [open, setOpen] = useState(false);
  const [avatarError, setAvatarError] = useState<AvatarErrorKey | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    const isOutside = (target: EventTarget | null) =>
      !containerRef.current?.contains(target as Node);

    const onPointerDown = (event: PointerEvent) => {
      if (isOutside(event.target)) setOpen(false);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (isOutside(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-8 w-28 animate-pulse rounded-control bg-line"
      />
    );
  }

  if (!me) {
    return (
      <Link
        href="/login"
        className={buttonStyles({ variant: "secondary", size: "sm" })}
      >
        {t("userMenu.login")}
      </Link>
    );
  }
  const avatarBusy = uploadAvatar.isPending || deleteAvatar.isPending;

  const onPickAvatar = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const invalid = validateAvatarFile(file);
    if (invalid) {
      setAvatarError(invalid);
      return;
    }

    setAvatarError(null);
    uploadAvatar.mutate(file, {
      onError: (error) => setAvatarError(uploadErrorKey(error)),
    });
  };

  const onRemoveAvatar = () => {
    setAvatarError(null);
    deleteAvatar.mutate(undefined, {
      onError: () => setAvatarError("avatar.removeFailed"),
    });
  };
  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t("userMenu.account", { name: me.name })}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-control p-1 pr-2 hover:bg-ink/5"
      >
        <Avatar name={me.name} src={me.avatarUrl} />
        <span className="hidden max-w-40 truncate text-sm font-medium sm:inline">
          {me.name}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className="size-3 text-muted"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M2 4.5 6 8.5l4-4" />
        </svg>
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute right-0 top-full z-20 mt-2 w-72 space-y-4 rounded-card border border-line bg-surface p-4 shadow-lg"
        >
          <div className="flex items-center gap-3">
            <Avatar name={me.name} src={me.avatarUrl} size="md" />
            <div className="min-w-0">
              <p className="truncate font-medium">{me.name}</p>
              <p className="truncate text-muted">{me.email}</p>
            </div>
          </div>
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={AVATAR_ACCEPT}
              className="hidden"
              onChange={onPickAvatar}
            />
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              disabled={avatarBusy}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadAvatar.isPending
                ? t("userMenu.uploadingAvatar")
                : t("userMenu.changeAvatar")}
            </Button>
            {me.avatarUrl && (
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                disabled={avatarBusy}
                onClick={onRemoveAvatar}
              >
                {deleteAvatar.isPending
                  ? t("userMenu.removingAvatar")
                  : t("userMenu.removeAvatar")}
              </Button>
            )}
            {avatarError && (
              <p role="alert" className="text-sm text-danger">
                {t(avatarError)}
              </p>
            )}
          </div>

          <div className="space-y-1.5 border-t border-line pt-4">
            <p className="text-muted">{t("theme.label")}</p>
            <ThemeToggle />
          </div>

          <div className="space-y-1.5">
            <p className="text-muted">{t("language.label")}</p>
            <LanguageToggle />
          </div>

          <div className="space-y-2 border-t border-line pt-4">
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              {logout.isPending
                ? t("userMenu.loggingOut")
                : t("userMenu.logout")}
            </Button>
            {logout.isError && (
              <p role="alert" className="text-sm text-danger">
                {t("userMenu.logoutFailed")}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
