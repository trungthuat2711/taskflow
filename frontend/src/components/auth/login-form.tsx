"use client";

import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { ApiError } from "@/lib/api-client";
import { applyServerErrors } from "@/lib/form-errors";
import { googleErrorMessage } from "@/lib/google-error";
import { useLogin } from "@/lib/mutations/auth";
import { safeNextPath } from "@/lib/safe-redirect";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";
import { GoogleButton } from "./google-button";
import { OrDivider } from "./or-divider";

const FIELDS: Path<LoginInput>[] = ["email", "password"];

const NOTICES = {
  verified: "Email đã được xác thực. Bạn có thể đăng nhập.",
  reset: "Mật khẩu đã được đặt lại. Vui lòng đăng nhập bằng mật khẩu mới.",
} as const;

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const searchParams = useSearchParams();

  const notice =
    searchParams.get("verified") === "1"
      ? NOTICES.verified
      : searchParams.get("reset") === "1"
        ? NOTICES.reset
        : null;

  const googleError = googleErrorMessage(searchParams.get("error"));

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  async function onSubmit(values: LoginInput) {
    try {
      await login.mutateAsync(values);
      router.push(safeNextPath(searchParams.get("next")));
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.serverError", {
          type: "unknown",
          message: "Đã xảy ra lỗi không xác định.",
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
      {notice && <Alert>{notice}</Alert>}
      {googleError && <Alert variant="error">{googleError}</Alert>}
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="username"
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordField
        id="password"
        label="Mật khẩu"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <div className="text-right">
        <Link
          href="/forgot-password"
          className="text-sm text-muted underline underline-offset-4 hover:text-ink"
        >
          Quên mật khẩu?
        </Link>
      </div>
      {errors.root?.serverError && (
        <Alert variant="error">{errors.root.serverError.message}</Alert>
      )}
      <Button type="submit" fullWidth disabled={isSubmitting}>
        {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
      </Button>
      <OrDivider />
      <GoogleButton />
      <p className="pt-2 text-center text-sm text-muted">
        Chưa có tài khoản?{" "}
        <Link
          href="/register"
          className="text-ink underline underline-offset-4"
        >
          Tạo tài khoản
        </Link>
      </p>
    </form>
  );
}
