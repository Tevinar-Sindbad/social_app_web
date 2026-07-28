import type { PostTopic } from '@/features/post/neutral/domain/value-objects/post-topic';

/**
 * Serializable post payload returned by post route handlers.
 */
export type PostDto = {
  readonly id: string;
  readonly posterId: string;
  readonly posterName: string;
  readonly title: string;
  readonly content: string;
  readonly imageRedirectUrl: string;
  readonly topics: Array<PostTopic>;
  readonly createdAt: string;
  readonly updatedAt: string;
};
