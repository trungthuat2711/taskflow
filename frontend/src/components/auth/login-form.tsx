"use client";

import { useMemo } from "react";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import type { MessageKey } from "@/i18n";
import { useT } from "@/i18n/hooks";
import { useRevalidateOnLocaleChange } from "@/hooks/use-revalidate-on-locale-change";
import { ApiError } from "@/lib/api-client";
import { applyServerErrors } from "@/lib/form-errors";
import { googleErrorMessage } from "@/lib/google-error";
import { useLogin } from "@/lib/mutations/auth";
import { safeNextPath } from "@/lib/safe-redirect";
import { createLoginSchema, type LoginInput } from "@/lib/schemas/auth";
import { GoogleButton } from "./google-button";
import { OrDivider } from "./or-divider";

const FIELDS: Path<LoginInput>[] = ["email", "password"];

const NOTICE_KEYS = {
  verified: "login.noticeVerified",
  reset: "login.noticeReset",
} as const satisfies Record<string, MessageKey>;

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const searchParams = useSearchParams();
  const t = useT();

  const schema = useMemo(() => createLoginSchema(t), [t]);

  const noticeKey =
    searchParams.get("verified") === "1"
      ? NOTICE_KEYS.verified
      : searchParams.get("reset") === "1"
        ? NOTICE_KEYS.reset
        : null;

  const googleError = googleErrorMessage(searchParams.get("error"), t);

  const {
    register,
    handleSubmit,
    setError,
    getFieldState,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  useRevalidateOnLocaleChange({ getFieldState, trigger }, FIELDS);

  async function onSubmit(values: LoginInput) {
    try {
      await login.mutateAsync(values);
      router.push(safeNextPath(searchParams.get("next")));
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.serverError", {
          type: "unknown",
          message: t("auth.unknownError"),
        });
        return;
      }
      if (error.status === 401 || error.status === 403) {
        setError("root.serverError", {
          type: String(error.status),
          message: error.message,
        });
        return;
      }
      applyServerErrors(error, setError, FIELDS);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {noticeKey && <Alert>{t(noticeKey)}</Alert>}
      {googleError && <Alert variant="error">{googleError}</Alert>}
      <FormField
        id="email"
        label={t("auth.email")}
        type="email"
        autoComplete="username"
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordField
        id="password"
        label={t("auth.password")}
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <div className="text-right">
        <Link
          href="/forgot-password"
          className="text-sm text-muted underline underline-offset-4 hover:text-ink"
        >
          {t("login.forgot")}
        </Link>
      </div>
      {errors.root?.serverError && (
        <Alert variant="error">{errors.root.serverError.message}</Alert>
      )}
      <Button type="submit" fullWidth disabled={isSubmitting}>
        {isSubmitting ? t("login.submitting") : t("login.submit")}
      </Button>
      <OrDivider />
      <GoogleButton />
      <p className="pt-2 text-center text-sm text-muted">
        {t("login.noAccount")}{" "}
        <Link
          href="/register"
          className="text-ink underline underline-offset-4"
        >
          {t("login.createAccount")}
        </Link>
      </p>
    </form>
  );
}
