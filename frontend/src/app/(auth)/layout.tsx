import type { ReactNode } from "react";
import Link from "next/link";
import { AuthIllustration } from "@/components/auth/auth-illustration";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { Wordmark } from "@/components/ui/wordmark";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-backdrop relative flex min-h-dvh items-center justify-center px-4 py-16">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-5">
        <LanguageToggle />
      </div>

      <div
        data-shape="pill"
        className="group/auth grid w-full max-w-4xl overflow-hidden rounded-panel border border-line bg-surface md:grid-cols-2"
      >
        <main className="px-6 py-10 sm:px-10">
          <Link href="/" className="mb-8 block text-center text-2xl">
            <Wordmark />
          </Link>
          {children}
        </main>
        <aside
          aria-hidden="true"
          className="relative hidden items-center justify-center overflow-hidden border-l border-line bg-canvas p-8 md:flex"
        >
          <div className="auth-dots absolute inset-0" />
          <div className="relative flex w-full justify-center">
            <AuthIllustration />
          </div>
        </aside>
      </div>
    </div>
  );
}
