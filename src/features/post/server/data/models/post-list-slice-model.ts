import 'server-only';

import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { PostListSlice } from '@/features/post/neutral/domain/read-models/post-list-slice';
import { PostModel } from './post-model';

/**
 * Data-layer representation of one cursor-based post list slice.
 */
export class PostListSliceModel {
  constructor(params: { items: Array<PostModel>; nextCursor: string | null }) {
    this.items = params.items;
    this.nextCursor = params.nextCursor;
  }

  readonly items: Array<PostModel>;
  readonly nextCursor: string | null;

  /**
   * Builds a post list slice model from a backend JSON payload.
   */
  static fromJson(json: Record<string, unknown>): PostListSliceModel {
    const items = JsonReader.readList(json, 'items', 'Post list slice payload');

    return new PostListSliceModel({
      items: items.map((item) =>
        PostModel.fromJson(
          JsonReader.asObject(item, 'items[]', 'Post list slice payload'),
        ),
      ),
      nextCursor: JsonReader.readNullableString(
        json,
        'nextCursor',
        'Post list slice payload',
      ),
    });
  }

  /**
   * Converts the model into the domain post-list slice.
   */
  toReadModel(): PostListSlice {
    return new PostListSlice({
      posts: this.items.map((item) => item.toEntity()),
      nextCursor: this.nextCursor,
    });
  }
}
