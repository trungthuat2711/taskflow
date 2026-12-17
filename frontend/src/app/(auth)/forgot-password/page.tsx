import { Suspense } from "react";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { T } from "@/i18n/t";

export const metadata = { title: "Quên mật khẩu | TaskFlow" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading
        titleKey="forgot.title"
        descriptionKey="forgot.description"
      />
      <Suspense
        fallback={
          <p role="status" className="text-center text-muted">
            <T k="common.loading" />
          </p>
        }
      >
        <ForgotPasswordForm />
      </Suspense>
    </>
  );
}
