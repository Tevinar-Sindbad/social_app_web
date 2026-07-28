import { NextResponse } from 'next/server';
import { createFailureJsonResponse } from '@/core/server/errors/failures/create-failure-json-response';
import { serializeChatCandidateListSlice } from '@/features/chat/neutral/serializers/chat-candidate/serialize-chat-candidate-list-slice';
import {
  invalidRequestBody,
  readOptionalStringQueryParam,
  readPositiveIntegerQueryParam,
} from '@/app/api/chats/route-helpers';
import { GetChatCandidateListSliceUseCase } from '@/features/chat/server/application/use-cases/chat-candidate/get-chat-candidate-list-slice.use-case';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Returns one cursor-based slice of chat candidates for the authenticated
 * caller.
 *
 * @param request Incoming HTTP request whose query string must contain a
 * positive integer `limit` and may contain an optional `cursor`.
 * @returns HTTP response DTO containing the requested candidate slice.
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
    .resolve(GetChatCandidateListSliceUseCase)
    .execute({
      limit,
      ...(cursor === undefined ? {} : { cursor }),
    });

  if (result.isErr()) {
    return createFailureJsonResponse(result.error);
  }

  return NextResponse.json(serializeChatCandidateListSlice(result.value));
}
