import { NextResponse } from 'next/server';
import { createFailureJsonResponse } from '@/core/server/errors/failures/create-failure-json-response';
import { CreateChatMessageUseCase } from '@/features/chat/server/application/use-cases/chat-message/create-chat-message.use-case';
import { GetChatMessageListSliceUseCase } from '@/features/chat/server/application/use-cases/chat-message/get-chat-message-list-slice.use-case';
import { serializeChatMessageListSlice } from '@/features/chat/neutral/serializers/chat-message/serialize-chat-message-list-slice';
import { serializeChatWriteResultDto } from '@/features/chat/neutral/serializers/chat/serialize-chat-write-result-dto';
import {
  invalidRequestBody,
  readOptionalStringQueryParam,
  readPositiveIntegerQueryParam,
} from '@/app/api/chats/route-helpers';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Returns one cursor-based slice of messages for one chat and the
 * authenticated caller.
 *
 * @param request Incoming HTTP request whose query string must contain a
 * positive integer `limit` and may contain an optional `cursor`.
 * @param props Dynamic route props container.
 * @param props.params Awaited dynamic route params that must provide the
 * target `chatId`.
 * @returns HTTP response DTO containing the requested chat-message slice.
 */
export async function GET(
  request: Request,
  props: {
    params: Promise<{
      chatId: string;
    }>;
  },
): Promise<Response> {
  const limit = readPositiveIntegerQueryParam(request, 'limit');

  if (limit === null) {
    return NextResponse.json(invalidRequestBody(), {
      status: 400,
    });
  }

  const { chatId } = await props.params;
  const cursor = readOptionalStringQueryParam(request, 'cursor');
  const result = await serverContainer
    .resolve(GetChatMessageListSliceUseCase)
    .execute({
      chatId,
      limit,
      ...(cursor === undefined ? {} : { cursor }),
    });

  if (result.isErr()) {
    return createFailureJsonResponse(result.error);
  }

  return NextResponse.json(serializeChatMessageListSlice(result.value));
}

/**
 * Creates one new message inside the target chat for the authenticated caller.
 *
 * @param request Incoming HTTP request whose JSON body must contain a
 * non-empty string `content` field.
 * @param props Dynamic route props container.
 * @param props.params Awaited dynamic route params that must provide the
 * target `chatId`.
 * @returns HTTP response DTO containing the updated chat and created message.
 */
export async function POST(
  request: Request,
  props: {
    params: Promise<{
      chatId: string;
    }>;
  },
): Promise<Response> {
  const body = await readCreateChatMessageBody(request);

  if (body === null) {
    return NextResponse.json(invalidRequestBody(), {
      status: 400,
    });
  }

  const { chatId } = await props.params;
  const result = await serverContainer
    .resolve(CreateChatMessageUseCase)
    .execute({
      chatId,
      content: body.content,
    });

  if (result.isErr()) {
    return createFailureJsonResponse(result.error);
  }

  return NextResponse.json(serializeChatWriteResultDto(result.value), {
    status: 201,
  });
}

async function readCreateChatMessageBody(request: Request): Promise<{
  content: string;
} | null> {
  let payload: unknown;

  try {
    payload = (await request.json()) as unknown;
  } catch {
    return null;
  }

  if (typeof payload !== 'object' || payload === null) {
    return null;
  }

  if (!('content' in payload) || typeof payload.content !== 'string') {
    return null;
  }

  return {
    content: payload.content,
  };
}
