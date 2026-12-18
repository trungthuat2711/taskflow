import { z } from "zod";
import type { Translate } from "@/i18n";

const NAME_MAX = 100;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 72;

function passwordRule(t: Translate) {
  return z
    .string()
    .min(PASSWORD_MIN, {
      error: t("validation.passwordMin", { min: PASSWORD_MIN }),
    })
    .max(PASSWORD_MAX, {
      error: t("validation.passwordMax", { max: PASSWORD_MAX }),
    });
}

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

export function createVerifyEmailSchema(t: Translate) {
  return z.object({
    code: z.string().regex(/^\d{6}$/, { error: t("validation.codeInvalid") }),
  });
}

export function createForgotPasswordSchema(t: Translate) {
  return z.object({
    email: z
      .string()
      .trim()
      .pipe(z.email({ error: t("validation.emailInvalid") })),
  });
}

export function createResetPasswordSchema(t: Translate) {
  return z
    .object({ newPassword: passwordRule(t), confirmPassword: z.string() })
    .refine((data) => data.newPassword === data.confirmPassword, {
      error: t("validation.passwordMismatch"),
      path: ["confirmPassword"],
    });
}

export type LoginInput = z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterInput = z.infer<ReturnType<typeof createRegisterSchema>>;
export type VerifyEmailInput = z.infer<
  ReturnType<typeof createVerifyEmailSchema>
>;
export type ForgotPasswordInput = z.infer<
  ReturnType<typeof createForgotPasswordSchema>
>;
export type ResetPasswordInput = z.infer<
  ReturnType<typeof createResetPasswordSchema>
>;
