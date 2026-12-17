import { Suspense } from "react";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { T } from "@/i18n/t";

export const metadata = { title: "Đổi mật khẩu | TaskFlow" };

export default function ResetPasswordPage() {
  return (
    <>
      <AuthHeading titleKey="reset.title" descriptionKey="reset.description" />
      <Suspense
        fallback={
          <p role="status" className="text-center text-muted">
            <T k="common.loading" />
          </p>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </>
  );
}
