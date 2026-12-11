"use client";

import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { ApiError, apiFetch } from "@/lib/api-client";
import { applyServerErrors } from "@/lib/form-errors";
import { registerSchema, type RegisterInput } from "@/lib/schemas/auth";
import { GoogleButton } from "./google-button";
import { OrDivider } from "./or-divider";

const FIELDS: Path<RegisterInput>[] = [
  "name",
  "email",
  "password",
  "confirmPassword",
];

export function RegisterForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
    mode: "onTouched",
  });

  async function onSubmit(values: RegisterInput) {
    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: {
          name: values.name,
          email: values.email,
          password: values.password,
        },
      });
      router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.serverError", {
          type: "unknown",
          message: "Đã xảy ra lỗi không xác định.",
        });
        return;
      }
      if (error.status === 409) {
        setError("email", { type: "server", message: error.message });
        return;
      }
      applyServerErrors(error, setError, FIELDS);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormField
        id="name"
        label="Họ tên"
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordField
        id="password"
        label="Mật khẩu"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <PasswordField
        id="confirmPassword"
        label="Xác nhận mật khẩu"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      {errors.root?.serverError && (
        <Alert variant="error">{errors.root.serverError.message}</Alert>
      )}
      <Button type="submit" fullWidth disabled={isSubmitting}>
        {isSubmitting ? "Đang đăng ký..." : "Đăng ký"}
      </Button>
      <OrDivider />
      <GoogleButton />
      <p className="pt-2 text-center text-sm text-muted">
        Đã có tài khoản?{" "}
        <Link href="/login" className="text-ink underline underline-offset-4">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}