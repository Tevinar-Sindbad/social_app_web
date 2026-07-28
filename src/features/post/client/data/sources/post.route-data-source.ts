'use client';

import 'client-only';

import type { AxiosInstance } from 'axios';
import { guardRouteDataSourceCall } from '@/core/client/errors/route-data-source-exceptions/route-data-source-exceptions-mapper';
import type { PostListSliceDto } from '@/features/post/neutral/dto/post-list-slice-dto';
import type { PostDto } from '@/features/post/neutral/dto/post-dto';
import type { PostTopic } from '@/features/post/neutral/domain/value-objects/post-topic';
import { apiRoutes } from '@/shell/neutral/routes-contracts/api-routes';

/**
 * Browser data source that talks to the Next.js post route handlers.
 */
export class PostRouteDataSource {
  constructor(private readonly axiosInstance: AxiosInstance) {}

  /**
   * Loads one cursor-based post slice from the post list route.
   */
  getPostListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<PostListSliceDto> {
    return guardRouteDataSourceCall(async () => {
      const response = await this.axiosInstance.get<PostListSliceDto>(
        `${apiRoutes.post.list}?${new URLSearchParams({
          limit: String(params.limit),
          ...(params.cursor === undefined ? {} : { cursor: params.cursor }),
        }).toString()}`,
      );

      return response.data;
    });
  }

  /**
   * Creates one new post through the post creation route.
   */
  createPost(params: {
    image: File;
    title: string;
    content: string;
    topics: Array<PostTopic>;
  }): Promise<PostDto> {
    return guardRouteDataSourceCall(async () => {
      const formData = new FormData();
      formData.set('title', params.title);
      formData.set('content', params.content);
      formData.set('image', params.image);

      for (const topic of params.topics) {
        formData.append('topics', topic);
      }

      const response = await this.axiosInstance.post<PostDto>(
        apiRoutes.post.list,
        formData,
      );

      return response.data;
    });
  }
}
