import { Suspense } from 'react';
import { AuthHeading } from '@/components/auth/auth-heading';
import { VerifyEmailForm } from '@/components/auth/verify-email-form';

export const metadata = { title: 'Xác thực email | TaskFlow' };

export default function VerifyEmailPage() {
  return (
    <>
      <AuthHeading title="Xác thực email" />
      <Suspense fallback={<p role="status" className="text-center text-muted">Đang tải...</p>}>
        <VerifyEmailForm />
      </Suspense>
    </>
  );
}