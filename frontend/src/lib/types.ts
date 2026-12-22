export interface Category {
  id: number;
  name: string;
}

export interface Tag {
  id: number;
  name: string;
}

export interface Paginated<T> {
  items: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface CurrentUser {
  id: number;
  email: string;
  name: string;
  avatarUrl: string | null;
  isEmailVerified: boolean;
  role: { id: number; name: string };
  permissions: string[];
  createdAt: string;
}