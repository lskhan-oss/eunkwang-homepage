import type { PostCategory } from "./categories";

export type PostStatus = "draft" | "published";

export interface Post {
  id: string;
  title: string;
  slug: string;
  category: PostCategory;
  region: string;
  tags: string[];
  excerpt: string;
  content: string;
  thumbnail_url: string | null;
  thumbnail_alt: string;
  video_url: string | null;
  status: PostStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PostInput {
  title: string;
  slug: string;
  category: PostCategory;
  region: string;
  tags: string[];
  excerpt: string;
  content: string;
  thumbnail_url: string | null;
  thumbnail_alt: string;
  video_url: string | null;
  status: PostStatus;
}
