import { Suspense } from 'react';
import { AuthHeading } from '@/components/auth/auth-heading';
import { ResetPasswordForm } from '@/components/auth/reset-password-form';

export const metadata = { title: 'Đổi mật khẩu | TaskFlow' };

export default function ResetPasswordPage() {
  return (
    <>
      <AuthHeading
        title="Đổi mật khẩu"
        description="Nhập mật khẩu mới cho tài khoản của bạn."
      />
      <Suspense fallback={<p role="status" className="text-center text-muted">Đang tải...</p>}>
        <ResetPasswordForm />
      </Suspense>
    </>
  );
}