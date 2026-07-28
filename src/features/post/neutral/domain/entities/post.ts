import type { PostTopic } from '@/features/post/neutral/domain/value-objects/post-topic';

/**
 * Domain entity representing one post.
 */
export class Post {
  constructor(params: {
    id: string;
    posterId: string;
    title: string;
    content: string;
    imageRedirectUrl: string;
    topics: Array<PostTopic>;
    createdAt: Date;
    updatedAt: Date;
    posterName: string;
  }) {
    this.id = params.id;
    this.posterId = params.posterId;
    this.title = params.title;
    this.content = params.content;
    this.imageRedirectUrl = params.imageRedirectUrl;
    this.topics = params.topics;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
    this.posterName = params.posterName;
  }

  /**
   * Unique post identifier.
   */
  readonly id: string;

  /**
   * Identifier of the user who created the post.
   */
  readonly posterId: string;

  /**
   * Post title shown in lists and detail views.
   */
  readonly title: string;

  /**
   * Main text content of the post.
   */
  readonly content: string;

  /**
   * Backend redirect URL of the post cover image.
   */
  readonly imageRedirectUrl: string;

  /**
   * Topics associated with the post.
   */
  readonly topics: Array<PostTopic>;

  /**
   * Creation date of the post.
   */
  readonly createdAt: Date;

  /**
   * Last update date of the post.
   */
  readonly updatedAt: Date;

  /**
   * Poster name resolved for display purposes.
   */
  readonly posterName: string;
}
