import { Suspense } from 'react';
import Link from 'next/link';
import { AuthGuard } from '@/components/auth/auth-guard';
import { UserMenu } from '@/components/auth/user-menu';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Wordmark } from '@/components/ui/wordmark';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-6">
        <Link href="/dashboard" className="text-base">
          <Wordmark />
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>
      <Suspense fallback={<p role="status" className="p-6 text-muted">Đang tải...</p>}>
        <AuthGuard>{children}</AuthGuard>
      </Suspense>
    </>
  );
}