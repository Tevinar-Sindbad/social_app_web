import 'server-only';

import type { AxiosInstance } from 'axios';
import { RemoteInvalidResponseException } from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions';
import { guardRemoteDataSourceCall } from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions-mapper';
import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { PostListSliceModel } from '@/features/post/server/data/models/post-list-slice-model';
import { PostModel } from '@/features/post/server/data/models/post-model';

/**
 * Dependency-injection token for `PostRemoteDataSource`.
 */
export const POST_REMOTE_DATA_SOURCE = Symbol('POST_REMOTE_DATA_SOURCE');

/**
 * Remote boundary for direct backend post requests.
 */
export interface PostRemoteDataSource {
  /**
   * Creates a new post remotely and returns the persisted payload.
   */
  createPost(params: {
    title: string;
    content: string;
    image: File;
    topics: Array<string>;
  }): Promise<PostModel>;

  /**
   * Fetches one cursor-based slice of the remote post list.
   */
  getPostListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<PostListSliceModel>;

  /**
   * Fetches one remote post by its stable identifier.
   */
  getPostById(postId: string): Promise<PostModel>;

  /**
   * Resolves the backend redirect location for one remote post image.
   */
  getPostImageRedirectLocation(postId: string): Promise<string>;
}

/**
 * Backend-facing implementation of `PostRemoteDataSource`.
 */
export class PostRemoteDataSourceImpl implements PostRemoteDataSource {
  constructor(private readonly axiosInstance: AxiosInstance) {}

  async createPost(params: {
    title: string;
    content: string;
    image: File;
    topics: Array<string>;
  }): Promise<PostModel> {
    return guardRemoteDataSourceCall(async () => {
      // Once image is part of the request, FormData is the standard
      // choice in axios to send multipart/form-data requests.
      const formData = new FormData();
      formData.set('title', params.title);
      formData.set('content', params.content);
      formData.set('image', params.image);

      for (const topic of params.topics) {
        formData.append('topics', topic);
      }

      const response = await this.axiosInstance.post('/posts', formData);
      const body = JsonReader.asObject(
        response.data,
        'response',
        'createPost response payload',
      );

      return PostModel.fromJson(body);
    });
  }

  async getPostListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<PostListSliceModel> {
    return guardRemoteDataSourceCall(async () => {
      const searchParams = new URLSearchParams({
        limit: String(params.limit),
      });

      if (params.cursor !== undefined) {
        searchParams.set('cursor', params.cursor);
      }

      const response = await this.axiosInstance.get(
        `/posts?${searchParams.toString()}`,
      );
      const body = JsonReader.asObject(
        response.data,
        'response',
        'getPostListSlice response payload',
      );

      return PostListSliceModel.fromJson(body);
    });
  }

  async getPostById(postId: string): Promise<PostModel> {
    return guardRemoteDataSourceCall(async () => {
      const response = await this.axiosInstance.get(`/posts/${postId}`);
      const body = JsonReader.asObject(
        response.data,
        'response',
        'getPostById response payload',
      );

      return PostModel.fromJson(body);
    });
  }

  async getPostImageRedirectLocation(postId: string): Promise<string> {
    return guardRemoteDataSourceCall(async () => {
      // Do not let axios follow the backend redirect itself. Capture the
      // redirect target so the route layer can forward it to the browser.
      // Therefore, avoid downloading image on server side.
      const response = await this.axiosInstance.get(`/posts/${postId}/image`, {
        maxRedirects: 0,
        validateStatus: (status) => status === 307,
      });
      const responseHeaders = response.headers as Record<string, unknown>;
      const location = responseHeaders.location;

      if (typeof location !== 'string' || location.length === 0) {
        throw new RemoteInvalidResponseException({
          message: 'Missing post image redirect location.',
        });
      }

      return location;
    });
  }
}
