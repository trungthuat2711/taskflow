import { Suspense } from 'react';
import { AuthHeading } from '@/components/auth/auth-heading';
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';

export const metadata = { title: 'Quên mật khẩu | TaskFlow' };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading
        title="Quên mật khẩu"
        description="Nhập email, chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu."
      />
      <Suspense fallback={<p role="status" className="text-center text-muted">Đang tải...</p>}>
        <ForgotPasswordForm />
      </Suspense>
    </>
  );
}