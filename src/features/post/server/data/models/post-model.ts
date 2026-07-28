import 'server-only';

import { RemoteInvalidResponseException } from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions';
import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { Post } from '@/features/post/neutral/domain/entities/post';
import {
  fromValue,
  type PostTopic,
} from '@/features/post/neutral/domain/value-objects/post-topic';

/**
 * Data-layer representation of one post payload returned by the backend.
 */
export class PostModel {
  constructor(params: {
    id: string;
    posterId: string;
    posterName: string;
    title: string;
    content: string;
    imageRedirectUrl: string;
    topics: Array<PostTopic>;
    createdAt: Date;
    updatedAt: Date;
  }) {
    this.id = params.id;
    this.posterId = params.posterId;
    this.posterName = params.posterName;
    this.title = params.title;
    this.content = params.content;
    this.imageRedirectUrl = params.imageRedirectUrl;
    this.topics = params.topics;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
  }

  readonly id: string;
  readonly posterId: string;
  readonly posterName: string;
  readonly title: string;
  readonly content: string;
  readonly imageRedirectUrl: string;
  readonly topics: Array<PostTopic>;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  /**
   * Builds a `PostModel` from a backend JSON payload.
   */
  static fromJson(json: Record<string, unknown>): PostModel {
    const poster = JsonReader.readObject(json, 'poster', 'Post payload');

    return new PostModel({
      id: JsonReader.readString(json, 'id', 'Post payload'),
      posterId: JsonReader.readString(poster, 'id', 'Post poster payload'),
      posterName: JsonReader.readString(poster, 'name', 'Post poster payload'),
      title: JsonReader.readString(json, 'title', 'Post payload'),
      content: JsonReader.readString(json, 'content', 'Post payload'),
      imageRedirectUrl: JsonReader.readString(
        json,
        'imageRedirectUrl',
        'Post payload',
      ),
      topics: PostModel.readTopics(json),
      createdAt: JsonReader.readDateTime(json, 'createdAt', 'Post payload'),
      updatedAt: JsonReader.readDateTime(json, 'updatedAt', 'Post payload'),
    });
  }

  /**
   * Converts the data model into the domain `Post` entity.
   */
  toEntity(): Post {
    return new Post({
      id: this.id,
      posterId: this.posterId,
      posterName: this.posterName,
      title: this.title,
      content: this.content,
      imageRedirectUrl: this.imageRedirectUrl,
      topics: this.topics,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    });
  }

  private static readTopics(json: Record<string, unknown>): Array<PostTopic> {
    return JsonReader.readStringList(json, 'topics', 'Post payload').map(
      (topic) => {
        try {
          return fromValue(topic);
        } catch {
          throw new RemoteInvalidResponseException({
            message: 'Post payload has invalid "topics" field',
          });
        }
      },
    );
  }
}
