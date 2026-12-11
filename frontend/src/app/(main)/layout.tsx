import type { ReactNode } from 'react';
import Link from 'next/link';
import { UserMenu } from '@/components/auth/user-menu';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({
  children,
}: MainLayoutProps) {
  return (
    <div>
      <header>
        <Link href="/products">My Store</Link>
        <UserMenu />
      </header>
      <main>{children}</main>
    </div>
  );
}