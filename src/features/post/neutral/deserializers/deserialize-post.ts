import { Post } from '@/features/post/neutral/domain/entities/post';
import type { PostDto } from '@/features/post/neutral/dto/post-dto';

/**
 * Converts one post DTO into the neutral `Post` entity used by client and
 * server business code.
 */
export function deserializePost(dto: PostDto): Post {
  return new Post({
    id: dto.id,
    posterId: dto.posterId,
    posterName: dto.posterName,
    title: dto.title,
    content: dto.content,
    imageRedirectUrl: dto.imageRedirectUrl,
    topics: dto.topics,
    createdAt: new Date(dto.createdAt),
    updatedAt: new Date(dto.updatedAt),
  });
}
