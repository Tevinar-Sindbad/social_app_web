import type { PostDto } from '@/features/post/neutral/dto/post-dto';

/**
 * Serializable cursor-based post slice returned by post route handlers.
 */
export type PostListSliceDto = {
  readonly posts: Array<PostDto>;
  readonly nextCursor: string | null;
};
