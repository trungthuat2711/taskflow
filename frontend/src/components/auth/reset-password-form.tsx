"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/password-field";
import { useRevalidateOnLocaleChange } from "@/hooks/use-revalidate-on-locale-change";
import { useT } from "@/i18n/hooks";
import { ApiError } from "@/lib/api-client";
import { applyServerErrors } from "@/lib/form-errors";
import { useResetPassword } from "@/lib/mutations/account";
import {
  createResetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/schemas/auth";

const TOKEN_PATTERN = /^[a-f0-9]{64}$/;
const FIELDS: Path<ResetPasswordInput>[] = ["newPassword", "confirmPassword"];

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useT();
  const reset = useResetPassword();
  const schema = useMemo(() => createResetPasswordSchema(t), [t]);

  const [link] = useState(() => ({
    token: searchParams.get("token") ?? "",
    email: searchParams.get("email") ?? "",
  }));

  useEffect(() => {
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    getFieldState,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(schema),
    defaultValues: { newPassword: "", confirmPassword: "" },
    mode: "onTouched",
  });

  useRevalidateOnLocaleChange({ getFieldState, trigger }, FIELDS);

  const isValidLink =
    TOKEN_PATTERN.test(link.token) && z.email().safeParse(link.email).success;

  async function onSubmit(values: ResetPasswordInput) {
    try {
      await reset.mutateAsync({
        email: link.email,
        token: link.token,
        newPassword: values.newPassword,
      });
      router.replace("/login?reset=1");
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.serverError", {
          type: "unknown",
          message: t("auth.unknownError"),
        });
        return;
      }
      if (error.status === 400 && !error.errors) {
        setError("root.serverError", { type: "token", message: error.message });
        return;
      }
      applyServerErrors(error, setError, FIELDS);
    }
  }

  if (!isValidLink) {
    return (
      <Alert variant="error">
        {t("reset.invalidLink")}{" "}
        <Link href="/forgot-password" className="underline underline-offset-4">
          {t("reset.requestNewLink")}
        </Link>
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <PasswordField
        id="newPassword"
        label={t("reset.newPassword")}
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register("newPassword")}
      />
      <PasswordField
        id="confirmPassword"
        label={t("auth.confirmPassword")}
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      {errors.root?.serverError && (
        <Alert variant="error">
          {errors.root.serverError.message}{" "}
          <Link
            href="/forgot-password"
            className="underline underline-offset-4"
          >
            {t("reset.requestNewLink")}
          </Link>
        </Alert>
      )}
      <Button type="submit" fullWidth disabled={isSubmitting}>
        {isSubmitting ? t("reset.submitting") : t("reset.submit")}
      </Button>
    </form>
  );
}
