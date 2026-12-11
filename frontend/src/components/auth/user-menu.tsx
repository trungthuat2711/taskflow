'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Button, buttonStyles } from '@/components/ui/button';
import { useLogout } from '@/lib/mutations/auth';
import { meQueryOptions } from '@/lib/queries/auth';

export function UserMenu() {
  const { data: me, isPending } = useQuery(meQueryOptions());
  const logout = useLogout();

  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-8 w-28 animate-pulse rounded-control bg-line"
      />
    );
  }

  if (!me) {
    return (
      <Link
        href="/login"
        className={buttonStyles({ variant: 'secondary', size: 'sm' })}
      >
        Đăng nhập
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-muted sm:inline">{me.name}</span>
      <Button
        variant="secondary"
        size="sm"
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
      >
        {logout.isPending ? 'Đang đăng xuất...' : 'Đăng xuất'}
      </Button>
      {logout.isError && (
        <span role="alert" className="text-sm text-danger">
          Chưa đăng xuất được, vui lòng thử lại.
        </span>
      )}
    </div>
  );
}