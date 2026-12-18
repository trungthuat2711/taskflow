"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { useCooldown } from "@/hooks/use-cooldown";
import { useRevalidateOnLocaleChange } from "@/hooks/use-revalidate-on-locale-change";
import { useT } from "@/i18n/hooks";
import { ApiError } from "@/lib/api-client";
import { applyServerErrors } from "@/lib/form-errors";
import { useResendVerification, useVerifyEmail } from "@/lib/mutations/account";
import {
  createVerifyEmailSchema,
  type VerifyEmailInput,
} from "@/lib/schemas/auth";

const RESEND_COOLDOWN_SECONDS = 60;
const FIELDS: Path<VerifyEmailInput>[] = ["code"];

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useT();

  const parsed = z.email().safeParse(searchParams.get("email"));
  const email = parsed.success ? parsed.data : null;

  const verify = useVerifyEmail();
  const resend = useResendVerification();
  const { remaining, start } = useCooldown(RESEND_COOLDOWN_SECONDS, true);
  const schema = useMemo(() => createVerifyEmailSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setError,
    getFieldState,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailInput>({
    resolver: zodResolver(schema),
    defaultValues: { code: "" },
  });

  useRevalidateOnLocaleChange({ getFieldState, trigger }, FIELDS);

  async function onSubmit(values: VerifyEmailInput) {
    if (!email) return;
    try {
      await verify.mutateAsync({ email, code: values.code });
      router.replace("/login?verified=1");
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.serverError", {
          type: "unknown",
          message: t("auth.unknownError"),
        });
        return;
      }
      if (error.status === 400 && !error.errors) {
        setError("code", { type: "server", message: error.message });
        return;
      }
      applyServerErrors(error, setError, FIELDS);
    }
  }

  async function onResend() {
    if (!email || remaining > 0) return;
    start();
    try {
      await resend.mutateAsync(email);
    } catch {
      return;
    }
  }

  if (!email) {
    return (
      <Alert variant="error">
        {t("verify.invalidLink")}{" "}
        <Link href="/register" className="underline underline-offset-4">
          {t("verify.backToRegister")}
        </Link>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <p>
        {t("verify.sentPrefix")} <strong>{email}</strong>.{" "}
        {t("verify.sentSuffix")}
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="code"
          label={t("verify.codeLabel")}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          error={errors.code?.message}
          {...register("code")}
        />
        {errors.root?.serverError && (
          <Alert variant="error">{errors.root.serverError.message}</Alert>
        )}
        <Button type="submit" fullWidth disabled={isSubmitting}>
          {isSubmitting ? t("verify.submitting") : t("verify.submit")}
        </Button>
      </form>
      <div className="space-y-2">
        <button
          type="button"
          onClick={onResend}
          disabled={remaining > 0 || resend.isPending}
          className="text-sm text-muted underline underline-offset-4 hover:text-ink disabled:no-underline disabled:opacity-60"
        >
          {remaining > 0
            ? t("verify.resendIn", { seconds: remaining })
            : t("verify.resend")}
        </button>
        {resend.isSuccess && <Alert>{t("verify.resent")}</Alert>}
        {resend.isError && (
          <Alert variant="error">{resend.error.message}</Alert>
        )}
      </div>
    </div>
  );
}
