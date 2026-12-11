"use client";
import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { listenAuth } from "@/lib/auth-channel";
import { meQueryOptions } from "@/lib/queries/auth";
import type { CurrentUser } from "@/lib/types";

export function AuthSync() {
  const { data: me } = useQuery(meQueryOptions());
  const lastId = useRef<CurrentUser["id"] | null>(null);

  useEffect(() => listenAuth(() => window.location.reload()), []);

  useEffect(() => {
    if (me === undefined) return;
    const id = me === null ? null : me.id;
    const prev = lastId.current;
    if (prev !== null && id !== null && prev !== id) window.location.reload();
    lastId.current = id;
  }, [me]);

  return null;
}
