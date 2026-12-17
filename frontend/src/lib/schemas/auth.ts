import { z } from "zod";
import type { Translate } from "@/i18n";

const NAME_MAX = 100;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 72;

export function createRegisterSchema(t: Translate) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, { error: t("validation.nameRequired") })
        .max(NAME_MAX, { error: t("validation.nameMax", { max: NAME_MAX }) }),
      email: z
        .string()
        .trim()
        .pipe(z.email({ error: t("validation.emailInvalid") })),
      password: z
        .string()
        .trim()
        .min(PASSWORD_MIN, {
          error: t("validation.passwordMin", { min: PASSWORD_MIN }),
        })
        .max(PASSWORD_MAX, {
          error: t("validation.passwordMax", { max: PASSWORD_MAX }),
        }),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      error: t("validation.passwordMismatch"),
      path: ["confirmPassword"],
    });
}

export function createLoginSchema(t: Translate) {
  return z.object({
    email: z
      .string()
      .trim()
      .pipe(z.email({ error: t("validation.emailInvalid") })),
    password: z.string().min(1, { error: t("validation.passwordRequired") }),
  });
}

export type LoginInput = z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterInput = z.infer<ReturnType<typeof createRegisterSchema>>;

const passwordRule = z
  .string()
  .min(8, { error: "Mật khẩu tối thiểu 8 ký tự" })
  .max(72, { error: "Mật khẩu tối đa 72 ký tự" });

export const verifyEmailSchema = z.object({
  code: z.string().regex(/^\d{6}$/, { error: "Mã gồm đúng 6 chữ số" }),
});
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email({ error: "Email không hợp lệ" })),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({ newPassword: passwordRule, confirmPassword: z.string() })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
