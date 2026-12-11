export const PERMISSIONS = {
  ROLE_MANAGE: 'role:manage',
} as const;
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];