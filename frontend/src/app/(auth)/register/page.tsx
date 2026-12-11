import { AuthHeading } from '@/components/auth/auth-heading';
import { RegisterForm } from '@/components/auth/register-form';

export const metadata = { title: 'Đăng ký | TaskFlow' };

export default function RegisterPage() {
  return (
    <>
      <AuthHeading
        title="Tạo tài khoản"
        description="Nhập thông tin bên dưới để bắt đầu dùng TaskFlow."
      />
      <RegisterForm />
    </>
  );
}