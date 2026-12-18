"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { useRevalidateOnLocaleChange } from "@/hooks/use-revalidate-on-locale-change";
import { useT } from "@/i18n/hooks";
import { ApiError } from "@/lib/api-client";
import { applyServerErrors } from "@/lib/form-errors";
import { useForgotPassword } from "@/lib/mutations/account";
import {
  createForgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/schemas/auth";

const FIELDS: Path<ForgotPasswordInput>[] = ["email"];

export function ForgotPasswordForm() {
  const t = useT();
  const forgot = useForgotPassword();
  const schema = useMemo(() => createForgotPasswordSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setError,
    getFieldState,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  useRevalidateOnLocaleChange({ getFieldState, trigger }, FIELDS);

  async function onSubmit(values: ForgotPasswordInput) {
    try {
      await forgot.mutateAsync(values.email);
    } catch (error) {
      if (error instanceof ApiError) {
        applyServerErrors(error, setError, FIELDS);
      } else {
        setError("root.serverError", {
          type: "unknown",
          message: t("auth.unknownError"),
        });
      }
    }
  }

  if (forgot.isSuccess) {
    return (
      <div role="status" className="space-y-4">
        <p>{t("forgot.success")}</p>
        <Link
          href="/login"
          className="inline-block text-ink underline underline-offset-4"
        >
          {t("forgot.backToLogin")}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormField
        id="email"
        label={t("auth.email")}
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      {errors.root?.serverError && (
        <Alert variant="error">{errors.root.serverError.message}</Alert>
      )}
      <Button type="submit" fullWidth disabled={isSubmitting}>
        {isSubmitting ? t("forgot.submitting") : t("forgot.submit")}
      </Button>
    </form>
  );
}
