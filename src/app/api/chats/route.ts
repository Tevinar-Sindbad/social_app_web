import { NextResponse } from 'next/server';
import { FormatException } from '@/core/neutral/errors/serialization-exceptions/format-exception';
import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { createFailureJsonResponse } from '@/core/server/errors/failures/create-failure-json-response';
import { CreateChatUseCase } from '@/features/chat/server/application/use-cases/chat/create-chat.use-case';
import { GetChatListSliceUseCase } from '@/features/chat/server/application/use-cases/chat/get-chat-list-slice.use-case';
import { serializeChatListSlice } from '@/features/chat/neutral/serializers/chat/serialize-chat-list-slice';
import { serializeChatWriteResultDto } from '@/features/chat/neutral/serializers/chat/serialize-chat-write-result-dto';
import {
  invalidRequestBody,
  readOptionalStringQueryParam,
  readPositiveIntegerQueryParam,
} from '@/app/api/chats/route-helpers';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Returns one cursor-based slice of chats for the authenticated caller.
 *
 * @param request Incoming HTTP request whose query string must contain a
 * positive integer `limit` and may contain an optional `cursor`.
 * @returns HTTP response DTO containing the requested chat-list slice.
 */
export async function GET(request: Request): Promise<Response> {
  const limit = readPositiveIntegerQueryParam(request, 'limit');

  if (limit === null) {
    return NextResponse.json(invalidRequestBody(), {
      status: 400,
    });
  }

  const cursor = readOptionalStringQueryParam(request, 'cursor');
  const result = await serverContainer
    .resolve(GetChatListSliceUseCase)
    .execute({
      limit,
      ...(cursor === undefined ? {} : { cursor }),
    });

  if (result.isErr()) {
    return createFailureJsonResponse(result.error);
  }

  return NextResponse.json(serializeChatListSlice(result.value));
}

/**
 * Creates a chat for the authenticated caller.
 *
 * @param request Incoming HTTP request whose JSON body must contain a
 * string-array `members` field and a non-empty string
 * `firstMessageContent` field.
 * @returns HTTP response DTO containing the created chat and first message.
 */
export async function POST(request: Request): Promise<Response> {
  let body: {
    memberIds: Array<string>;
    firstMessageContent: string;
  } | null = null;

  try {
    const payload = (await request.json()) as unknown;
    const json = JsonReader.asObject(payload, 'body', 'Create chat payload');

    body = {
      memberIds: JsonReader.readStringList(
        json,
        'members',
        'Create chat payload',
      ),
      firstMessageContent: JsonReader.readString(
        json,
        'firstMessageContent',
        'Create chat payload',
      ),
    };
  } catch (error) {
    if (!(error instanceof FormatException || error instanceof SyntaxError)) {
      throw error;
    }
  }

  if (body === null) {
    return NextResponse.json(invalidRequestBody(), {
      status: 400,
    });
  }

  const result = await serverContainer.resolve(CreateChatUseCase).execute(body);

  if (result.isErr()) {
    return createFailureJsonResponse(result.error);
  }

  return NextResponse.json(serializeChatWriteResultDto(result.value), {
    status: 201,
  });
}
