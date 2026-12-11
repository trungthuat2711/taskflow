"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { meQueryOptions } from "@/lib/queries/auth";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: me, isPending, isError, refetch } = useQuery(meQueryOptions());

  useEffect(() => {
    if (me === null) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [me, pathname, router]);

  if (isError) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-danger">
          Không kiểm tra được phiên đăng nhập. Vui lòng thử lại.
        </p>
        <Button variant="secondary" size="sm" onClick={() => refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  if (isPending || !me) {
    return (
      <p role="status" className="p-6 text-muted">
        Đang kiểm tra phiên đăng nhập...
      </p>
    );
  }

  return <>{children}</>;
}