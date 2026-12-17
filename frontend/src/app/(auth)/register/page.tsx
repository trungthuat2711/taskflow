import { AuthHeading } from "@/components/auth/auth-heading";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata = { title: "Đăng ký | TaskFlow" };

export default function RegisterPage() {
  return (
    <>
      <AuthHeading
        titleKey="register.title"
        descriptionKey="register.description"
      />
      <RegisterForm />
    </>
  );
}
