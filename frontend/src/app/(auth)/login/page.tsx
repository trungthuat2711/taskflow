import { Suspense } from 'react';
import { AuthHeading } from '@/components/auth/auth-heading';
import { LoginForm } from '@/components/auth/login-form';

export const metadata = { title: 'Đăng nhập | TaskFlow' };

export default function LoginPage() {
  return (
    <>
      <AuthHeading
        title="Chào mừng trở lại"
        description="Đăng nhập để vào bảng công việc của bạn."
      />
      <Suspense fallback={<p role="status" className="text-center text-muted">Đang tải...</p>}>
        <LoginForm />
      </Suspense>
    </>
  );
}