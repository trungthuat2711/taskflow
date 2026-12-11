export const SYSTEM_ROLES = { USER: 'user', ADMIN: 'admin' } as const;

export const PERMISSIONS = {
  PRODUCT_CREATE: 'product:create',
  PRODUCT_UPDATE: 'product:update',
  PRODUCT_DELETE: 'product:delete',
  CATEGORY_MANAGE: 'category:manage',
  TAG_MANAGE: 'tag:manage',
  USER_ASSIGN_ROLE: 'user:assign-role',
  ROLE_MANAGE: 'role:manage',
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
export const ALL_PERMISSION_CODES: string[] = Object.values(PERMISSIONS);

export const PERMISSIONS_CACHE_TTL_MS = 5 * 60 * 1000;
export const permissionsCacheKey = (roleId: number) => `rbac:role:${roleId}:perms`;