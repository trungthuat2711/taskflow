import { z } from "zod";

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { error: "Vui lòng nhập họ tên" })
      .max(100, { error: "Họ tên tối đa 100 ký tự" }),
    email: z
      .string()
      .trim()
      .pipe(z.email({ error: "Email không hợp lệ" })),
    password: z
      .string()
      .trim()
      .min(8, { error: "Mật khẩu tối thiểu 8 ký tự" })
      .max(72, { error: "Mật khẩu tối đa 72 ký tự" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email({ error: "Email không hợp lệ" })),
  password: z.string().min(1, { error: "Vui lòng nhập mật khẩu" }),
});

const passwordRule = z
  .string()
  .min(8, { error: 'Mật khẩu tối thiểu 8 ký tự' })
  .max(72, { error: 'Mật khẩu tối đa 72 ký tự' });

export const verifyEmailSchema = z.object({
  code: z.string().regex(/^\d{6}$/, { error: 'Mã gồm đúng 6 chữ số' }),
});
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().pipe(z.email({ error: 'Email không hợp lệ' })),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({ newPassword: passwordRule, confirmPassword: z.string() })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
