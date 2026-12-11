'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm, type Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PasswordField } from '@/components/ui/password-field';
import { ApiError } from '@/lib/api-client';
import { applyServerErrors } from '@/lib/form-errors';
import { useResetPassword } from '@/lib/mutations/account';
import { resetPasswordSchema, type ResetPasswordInput } from '@/lib/schemas/auth';

const TOKEN_PATTERN = /^[a-f0-9]{64}$/;
const FIELDS: Path<ResetPasswordInput>[] = ['newPassword', 'confirmPassword'];

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reset = useResetPassword();

  const [link] = useState(() => ({
    token: searchParams.get('token') ?? '',
    email: searchParams.get('email') ?? '',
  }));

  useEffect(() => {
    window.history.replaceState(null, '', window.location.pathname);
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
    mode: 'onTouched',
  });

  const isValidLink = TOKEN_PATTERN.test(link.token) && z.email().safeParse(link.email).success;

  async function onSubmit(values: ResetPasswordInput) {
    try {
      await reset.mutateAsync({
        email: link.email,
        token: link.token,
        newPassword: values.newPassword,
      });
      router.replace('/login?reset=1');
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError('root.serverError', { type: 'unknown', message: 'Đã xảy ra lỗi không xác định.' });
        return;
      }
      if (error.status === 400 && !error.errors) {
        setError('root.serverError', { type: 'token', message: error.message });
        return;
      }
      applyServerErrors(error, setError, FIELDS);
    }
  }

  if (!isValidLink) {
    return (
      <p role="alert">
        Liên kết đặt lại mật khẩu không hợp lệ hoặc đã được mở trước đó.{' '}
        <Link href="/forgot-password" className="underline">
          Yêu cầu liên kết mới
        </Link>
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <PasswordField id="newPassword" label="Mật khẩu mới" autoComplete="new-password" error={errors.newPassword?.message} {...register('newPassword')} />
      <PasswordField id="confirmPassword" label="Xác nhận mật khẩu" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
      {errors.root?.serverError && (
        <p role="alert" className="text-sm text-red-600">
          {errors.root.serverError.message}{' '}
          <Link href="/forgot-password" className="underline">
            Yêu cầu liên kết mới
          </Link>
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isSubmitting ? 'Đang lưu...' : 'Đặt lại mật khẩu'}
      </button>
    </form>
  );
}