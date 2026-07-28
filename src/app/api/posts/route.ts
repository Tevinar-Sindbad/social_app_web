import { NextResponse } from 'next/server';
import { CommonFailureMessages } from '@/core/neutral/errors/failures/failure-messages';
import { createFailureJsonResponse } from '@/core/server/errors/failures/create-failure-json-response';
import {
  fromValue,
  type PostTopic,
} from '@/features/post/neutral/domain/value-objects/post-topic';
import { serializePostListSlice } from '@/features/post/neutral/serializers/serialize-post-list-slice';
import { serializePost } from '@/features/post/neutral/serializers/serialize-post';
import { PostFailureMessages } from '@/features/post/neutral/domain/failures/failure-messages';
import { CreatePostUseCase } from '@/features/post/server/application/use-cases/create-post.usecase';
import { GetPostListSliceUseCase } from '@/features/post/server/application/use-cases/get-post-list-slice.usecase';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Returns one cursor-based slice of posts for the protected home feed.
 *
 * @param request Incoming HTTP request whose query string must contain a
 * positive integer `limit` and may contain an optional `cursor`.
 * @returns HTTP response DTO containing the requested post-list slice.
 */
export async function GET(request: Request): Promise<Response> {
  const limit = readPositiveIntegerQueryParam(request, 'limit');

  if (limit === null) {
    return NextResponse.json(
      {
        message: CommonFailureMessages.invalidLimit,
      },
      { status: 400 },
    );
  }

  const cursor = readOptionalStringQueryParam(request, 'cursor');
  const result = await serverContainer
    .resolve(GetPostListSliceUseCase)
    .execute({
      limit,
      ...(cursor === undefined ? {} : { cursor }),
    });

  if (result.isErr()) {
    return createFailureJsonResponse(result.error);
  }

  return NextResponse.json(serializePostListSlice(result.value));
}

/**
 * Creates one new post from a multipart form payload.
 *
 * @param request Incoming HTTP request whose multipart body must contain a
 * file `image`, string `title`, string `content`, and one or more `topics`
 * fields.
 * @returns HTTP response DTO containing the created post.
 */
export async function POST(request: Request): Promise<Response> {
  const formData = await request.formData();
  const image = formData.get('image');
  const title = formData.get('title');
  const content = formData.get('content');
  const rawTopics = formData.getAll('topics');

  if (!(image instanceof File)) {
    return NextResponse.json(
      {
        message: PostFailureMessages.imageRequired,
      },
      { status: 400 },
    );
  }

  const topics = readPostTopics(rawTopics);

  if (typeof topics === 'string') {
    return NextResponse.json(
      {
        message: topics,
      },
      { status: 400 },
    );
  }

  const result = await serverContainer.resolve(CreatePostUseCase).execute({
    title: typeof title === 'string' ? title : '',
    content: typeof content === 'string' ? content : '',
    image,
    topics,
  });

  if (result.isErr()) {
    return createFailureJsonResponse(result.error);
  }

  return NextResponse.json(serializePost(result.value), {
    status: 201,
  });
}

function readPositiveIntegerQueryParam(
  request: Request,
  key: string,
): number | null {
  const rawValue = new URL(request.url).searchParams.get(key);

  if (rawValue === null) {
    return null;
  }

  const value = Number(rawValue);

  return Number.isInteger(value) && value > 0 ? value : null;
}

function readOptionalStringQueryParam(
  request: Request,
  key: string,
): string | undefined {
  const value = new URL(request.url).searchParams.get(key);

  return value === null || value.length === 0 ? undefined : value;
}

function readPostTopics(
  values: Array<FormDataEntryValue>,
): Array<PostTopic> | string {
  if (values.length === 0) {
    return PostFailureMessages.topicSelectionRequired;
  }

  const topics: Array<PostTopic> = [];

  for (const value of values) {
    if (typeof value !== 'string') {
      return CommonFailureMessages.invalidRequest;
    }

    try {
      topics.push(fromValue(value));
    } catch {
      return CommonFailureMessages.invalidRequest;
    }
  }

  return topics;
}
