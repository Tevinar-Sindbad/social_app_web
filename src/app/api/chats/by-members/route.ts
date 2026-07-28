import { NextResponse } from 'next/server';
import { createFailureJsonResponse } from '@/core/server/errors/failures/create-failure-json-response';
import { serializeChat } from '@/features/chat/neutral/serializers/chat/serialize-chat';
import {
  invalidRequestBody,
  readMemberIdsQueryParam,
} from '@/app/api/chats/route-helpers';
import { GetChatByMembersUseCase } from '@/features/chat/server/application/use-cases/chat/get-chat-by-members.use-case';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Returns the existing chat matching one exact member-id set for the
 * authenticated caller.
 *
 * @param request Incoming HTTP request whose query string must contain a
 * non-empty comma-separated `members` parameter.
 * @returns HTTP response DTO containing the matched chat or `null` when none
 * exists.
 */
export async function GET(request: Request): Promise<Response> {
  const memberIds = readMemberIdsQueryParam(request);

  if (memberIds.length === 0) {
    return NextResponse.json(invalidRequestBody(), {
      status: 400,
    });
  }

  const result = await serverContainer
    .resolve(GetChatByMembersUseCase)
    .execute({
      memberIds,
    });

  if (result.isErr()) {
    return createFailureJsonResponse(result.error);
  }

  return NextResponse.json(
    result.value === null ? null : serializeChat(result.value),
  );
}
