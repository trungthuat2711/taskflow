'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormField } from '@/components/ui/form-field';
import { ApiError } from '@/lib/api-client';
import { applyServerErrors } from '@/lib/form-errors';
import { useForgotPassword } from '@/lib/mutations/account';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/lib/schemas/auth';

export function ForgotPasswordForm() {
  const forgot = useForgotPassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: ForgotPasswordInput) {
    try {
      await forgot.mutateAsync(values.email);
    } catch (error) {
      if (error instanceof ApiError) {
        applyServerErrors(error, setError, ['email']);
      } else {
        setError('root.serverError', { type: 'unknown', message: 'Đã xảy ra lỗi không xác định.' });
      }
    }
  }

  if (forgot.isSuccess) {
    return (
      <div role="status" className="space-y-3">
        <p>
          Nếu địa chỉ email này đã đăng ký, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu. Vui lòng kiểm tra
          hộp thư (kể cả thư rác).
        </p>
        <Link href="/login" className="underline">
          Quay lại đăng nhập
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormField id="email" label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      {errors.root?.serverError && (
        <p role="alert" className="text-sm text-red-600">
          {errors.root.serverError.message}
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isSubmitting ? 'Đang gửi...' : 'Gửi hướng dẫn'}
      </button>
    </form>
  );
}