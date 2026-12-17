import { Suspense } from "react";
import { AuthHeading } from "@/components/auth/auth-heading";
import { LoginForm } from "@/components/auth/login-form";
import { T } from "@/i18n/t";

export const metadata = { title: "Đăng nhập | TaskFlow" };

export default function LoginPage() {
  return (
    <>
      <AuthHeading titleKey="login.title" descriptionKey="login.description" />
      <Suspense
        fallback={
          <p role="status" className="text-center text-muted">
            <T k="common.loading" />
          </p>
        }
      >
        <LoginForm />
      </Suspense>
    </>
  );
}
