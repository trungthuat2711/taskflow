"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormField } from "@/components/ui/form-field";
import { useCooldown } from "@/hooks/use-cooldown";
import { ApiError } from "@/lib/api-client";
import { applyServerErrors } from "@/lib/form-errors";
import { useResendVerification, useVerifyEmail } from "@/lib/mutations/account";
import { verifyEmailSchema, type VerifyEmailInput } from "@/lib/schemas/auth";

const RESEND_COOLDOWN_SECONDS = 60;

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const parsed = z.email().safeParse(searchParams.get("email"));
  const email = parsed.success ? parsed.data : null;

  const verify = useVerifyEmail();
  const resend = useResendVerification();
  const { remaining, start } = useCooldown(RESEND_COOLDOWN_SECONDS, true);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailInput>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { code: "" },
  });

  async function onSubmit(values: VerifyEmailInput) {
    if (!email) return;
    try {
      await verify.mutateAsync({ email, code: values.code });
      router.replace("/login?verified=1");
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.serverError", {
          type: "unknown",
          message: "Đã xảy ra lỗi không xác định.",
        });
        return;
      }
      if (error.status === 400 && !error.errors) {
        setError("code", { type: "server", message: error.message });
        return;
      }
      applyServerErrors(error, setError, ["code"]);
    }
  }

  async function onResend() {
    if (!email || remaining > 0) return;
    start();
    try {
      await resend.mutateAsync(email);
    } catch {
    }
  }

  if (!email) {
    return (
      <p role="alert">
        Liên kết không hợp lệ.{" "}
        <Link href="/register" className="underline">
          Quay lại đăng ký
        </Link>
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p>
        Chúng tôi đã gửi mã gồm 6 chữ số tới <strong>{email}</strong>. Mã có
        hiệu lực trong 15 phút.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="code"
          label="Mã xác nhận"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          error={errors.code?.message}
          {...register("code")}
        />
        {errors.root?.serverError && (
          <p role="alert" className="text-sm text-red-600">
            {errors.root.serverError.message}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {isSubmitting ? "Đang xác thực..." : "Xác thực"}
        </button>
      </form>
      <div className="space-y-1">
        <button
          type="button"
          onClick={onResend}
          disabled={remaining > 0 || resend.isPending}
          className="underline disabled:opacity-50"
        >
          {remaining > 0 ? `Gửi lại mã sau ${remaining} giây` : "Gửi lại mã"}
        </button>
        {resend.isSuccess && (
          <p role="status">Nếu email chưa được xác thực, mã mới đã được gửi.</p>
        )}
        {resend.isError && (
          <p role="alert" className="text-sm text-red-600">
            {resend.error.message}
          </p>
        )}
      </div>
    </div>
  );
}
