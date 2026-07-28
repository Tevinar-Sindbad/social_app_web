import { PostListSlice } from '@/features/post/neutral/domain/read-models/post-list-slice';
import type { PostListSliceDto } from '@/features/post/neutral/dto/post-list-slice-dto';
import { deserializePost } from '@/features/post/neutral/deserializers/deserialize-post';

/**
 * Converts one serializable post-list DTO into the neutral `PostListSlice`
 * read model.
 */
export function deserializePostListSlice(dto: PostListSliceDto): PostListSlice {
  return new PostListSlice({
    posts: dto.posts.map((post) => deserializePost(post)),
    nextCursor: dto.nextCursor,
  });
}
