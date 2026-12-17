import { Suspense } from "react";
import { AuthHeading } from "@/components/auth/auth-heading";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { T } from "@/i18n/t";

export const metadata = { title: "Xác thực email | TaskFlow" };

export default function VerifyEmailPage() {
  return (
    <>
      <AuthHeading titleKey="verify.title" />
      <Suspense
        fallback={
          <p role="status" className="text-center text-muted">
            <T k="common.loading" />
          </p>
        }
      >
        <VerifyEmailForm />
      </Suspense>
    </>
  );
}
