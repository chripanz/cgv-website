// Tipi condivisi dell'applicazione CGV

export type ContentStatus = "published" | "pending" | "draft";
export type NewsCategory = "iniziativa" | "scuola" | "avviso";
export type ContentType = "page" | "section" | "block";

export interface Admin {
  id: string;
  username: string;
  password_hash: string;
  role: string;
  is_active: boolean;
  is_superadmin?: boolean | number;
  must_change_password?: boolean | number;
  created_at: string;
  updated_at: string;
}

export interface Session {
  id: string;
  admin_id: string;
  token_hash: string;
  expires_at: string;
  created_at: string;
  ip?: string;
  user_agent?: string;
}

export interface Content {
  id: string;
  type: ContentType;
  slug: string;
  title: string;
  body: string | null;
  status: ContentStatus;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface Person {
  id: string;
  role: string;
  name: string;
  photo_url?: string | null;
  order_index: number;
  is_active: boolean | number;
  created_at: string;
  updated_at: string;
}

export interface PersonRole { role_key: string; label: string; order_index: number }

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  category: NewsCategory;
  content: string;
  status: ContentStatus;
  is_pinned?: number | boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Media {
  id: string;
  title?: string | null;
  description?: string | null;
  kind?: "verbale" | "file" | "immagine";
  variable_name?: string | null;
  filename: string;
  r2_key: string;
  mime_type: string;
  size: number;
  uploaded_by_admin_id: string | null;
  uploaded_at: string;
}

export interface AdminLog {
  id: string;
  admin_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  details: string | null;
  ip: string | null;
  created_at: string;
}

export interface Setting {
  key: string;
  value: string | null;
  updated_at: string;
}

export interface PublicSnapshot {
  news?: NewsArticle[];
  contents?: Content[];
  settings?: Setting[];
  people?: Person[];
  people_roles?: PersonRole[];
  media?: Media[];
}

export interface LoginAttempt {
  ip: string;
  attempts: number;
  locked_until: string | null;
  updated_at: string;
}

export interface CacheVersion {
  id: number;
  version: number;
  updated_at: string;
}

export interface BackupLog {
  id: string;
  type: "d1" | "r2";
  status: "success" | "failed";
  details: string | null;
  created_at: string;
}
