import { BadRequestException } from "@nestjs/common";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

export function buildMeta(
  page: number,
  limit: number,
  total: number,
): PaginationMeta {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}

export type SortOrder = 'ASC' | 'DESC';

export function parseSort<T extends string>(
  sort: string | undefined,
  allowed: readonly T[],
  fallback: { field: T; order: SortOrder },
): { field: T; order: SortOrder } {
  if (!sort) {
    return fallback;
  }

  const [field, direction] = sort.split(':');

  if (!allowed.includes(field as T)) {
    throw new BadRequestException({
      message: 'Dữ liệu không hợp lệ',
      errors: { sort: [`sort chỉ nhận: ${allowed.join(', ')}`] },
    });
  }

  return { field: field as T, order: direction.toUpperCase() as SortOrder };
}

export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}
