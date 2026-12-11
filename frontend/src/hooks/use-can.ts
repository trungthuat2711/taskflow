'use client';
import { useQuery } from '@tanstack/react-query';
import { meQueryOptions } from '@/lib/queries/auth';
import type { Permission } from '@/lib/permissions';

export function useCan(permission: Permission): boolean {
  const { data: me } = useQuery(meQueryOptions());
  return me?.permissions.includes(permission) ?? false;
}