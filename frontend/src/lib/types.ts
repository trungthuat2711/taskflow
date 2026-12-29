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

export interface Workspace {
  id: number;
  name: string;
  ownerId: number;
  createdAt: string;
}

export interface Board {
  id: number;
  name: string;
  workspaceId: number;
  createdAt: string;
}

export interface BoardList {
  id: number;
  name: string;
  boardId: number;
  createdAt: string;
}

export interface Card {
  id: number;
  title: string;
  description: string | null;
  position: number;
  imageUrl: string | null;
  listId: number;
  createdAt: string;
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
