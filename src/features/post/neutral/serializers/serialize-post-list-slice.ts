import type { PostListSlice } from '@/features/post/neutral/domain/read-models/post-list-slice';
import type { PostListSliceDto } from '@/features/post/neutral/dto/post-list-slice-dto';
import { serializePost } from '@/features/post/neutral/serializers/serialize-post';

/**
 * Converts one domain `PostListSlice` into a JSON-serializable DTO.
 */
export function serializePostListSlice(slice: PostListSlice): PostListSliceDto {
  return {
    posts: slice.posts.map((post) => serializePost(post)),
    nextCursor: slice.nextCursor,
  };
}
