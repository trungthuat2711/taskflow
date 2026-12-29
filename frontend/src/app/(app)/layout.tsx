import { Suspense } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/auth/auth-guard";
import { UserMenu } from "@/components/auth/user-menu";
import { AppToaster } from "@/components/ui/toaster";
import { Wordmark } from "@/components/ui/wordmark";
import { T } from "@/i18n/t";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-6">
        <Link href="/dashboard" className="text-base">
          <Wordmark />
        </Link>
        <UserMenu />
      </header>
      <Suspense
        fallback={
          <p role="status" className="p-6 text-muted">
            <T k="common.loading" />
          </p>
        }
      >
        <AuthGuard>{children}</AuthGuard>
      </Suspense>
      <AppToaster />
    </>
  );
}
