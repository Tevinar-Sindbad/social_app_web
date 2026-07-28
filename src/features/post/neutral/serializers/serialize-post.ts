import type { Post } from '@/features/post/neutral/domain/entities/post';
import type { PostDto } from '@/features/post/neutral/dto/post-dto';

/**
 * Converts one domain `Post` entity into a JSON-serializable DTO.
 */
export function serializePost(post: Post): PostDto {
  return {
    id: post.id,
    posterId: post.posterId,
    posterName: post.posterName,
    title: post.title,
    content: post.content,
    imageRedirectUrl: post.imageRedirectUrl,
    topics: post.topics,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  };
}
