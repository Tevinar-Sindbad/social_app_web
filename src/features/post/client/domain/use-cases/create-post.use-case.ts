import 'client-only';

import imageCompression from 'browser-image-compression';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { UseCase } from '@/core/neutral/use-case-interfaces';
import { err, type Result } from 'neverthrow';
import { ValidationFailure } from '@/core/neutral/errors/failures/generic-failures';
import type { PostRepository } from '@/features/post/client/domain/repositories/post-repository';
import type { Post } from '@/features/post/neutral/domain/entities/post';
import { PostFailureMessages } from '@/features/post/neutral/domain/failures/failure-messages';
import { supportedPostImageMimeTypes } from '@/features/post/neutral/domain/post-image';
import {
  fromValue,
  type PostTopic,
} from '@/features/post/neutral/domain/value-objects/post-topic';

export interface CreatePostParams {
  readonly image: File | null;
  readonly title: string;
  readonly content: string;
  readonly topics: Array<string>;
}

/**
 * Validates and creates one new post from the browser.
 */
export class CreatePostUseCase implements UseCase<Post, CreatePostParams> {
  constructor(private readonly postRepository: PostRepository) {}

  /**
   * Validates the browser input before delegating to the client repository.
   */
  async execute(params: CreatePostParams): Promise<Result<Post, Failure>> {
    const title = params.title.trim();
    const content = params.content.trim();
    const topics = readPostTopics(params.topics);

    if (params.image === null || params.image.size <= 0) {
      return err(new ValidationFailure(PostFailureMessages.imageRequired));
    }

    const image = params.image;

    if (!supportedPostImageMimeTypes.includes(image.type)) {
      return err(new ValidationFailure(PostFailureMessages.invalidImageFormat));
    }

    if (title.length === 0) {
      return err(new ValidationFailure(PostFailureMessages.titleRequired));
    }

    if (content.length === 0) {
      return err(new ValidationFailure(PostFailureMessages.contentRequired));
    }

    if (typeof topics === 'string') {
      return err(new ValidationFailure(topics));
    }

    const compressedImage = await compressPostImage(image);

    if (compressedImage instanceof ValidationFailure) {
      return err(compressedImage);
    }

    return this.postRepository.createPost({
      image: compressedImage,
      title,
      content,
      topics,
    });
  }
}

async function compressPostImage(
  image: File,
): Promise<File | ValidationFailure> {
  try {
    const compressedImage = await imageCompression(image, {
      maxSizeMB: 0.9,
      maxWidthOrHeight: 1600,
      initialQuality: 0.85,
    });

    if (compressedImage.size > 1_000_000) {
      return new ValidationFailure(
        PostFailureMessages.imageTooLargeAfterCompression,
      );
    }

    return compressedImage;
  } catch {
    return new ValidationFailure(PostFailureMessages.imageCompressionFailed);
  }
}

function readPostTopics(values: Array<string>): Array<PostTopic> | string {
  if (values.length === 0) {
    return PostFailureMessages.topicSelectionRequired;
  }

  const topics: Array<PostTopic> = [];

  for (const value of values) {
    try {
      topics.push(fromValue(value));
    } catch {
      return PostFailureMessages.topicSelectionRequired;
    }
  }

  return topics;
}
