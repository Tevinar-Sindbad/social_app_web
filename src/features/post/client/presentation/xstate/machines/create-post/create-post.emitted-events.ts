import 'client-only';

import type { Post } from '@/features/post/neutral/domain/entities/post';

export type CreatePostPostCreated = Readonly<{
  type: 'createPost.postCreated';
  post: Post;
}>;

export type CreatePostEmittedEvent = CreatePostPostCreated;
