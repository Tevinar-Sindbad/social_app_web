import { createFailureJsonResponse } from '@/core/server/errors/failures/create-failure-json-response';
import { mapChatExceptionToFailure } from '@/features/chat/server/application/failures/chat-failures-mapper';
import {
  CHAT_STREAM_RELAY,
  type ChatStreamRelay,
} from '@/features/chat/server/application/stream-relays/chat-stream-relay';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Opens the realtime message stream for one chat and the authenticated caller.
 *
 * @param request Incoming HTTP request. Its AbortSignal is forwarded to
 * the relayed backend SSE request.
 * @param props Dynamic route props container.
 * @param props.params Awaited dynamic route params that must provide the
 * target `chatId`.
 * @returns Streaming SSE response relayed from the backend chat-message
 * events endpoint.
 */
export async function GET(
  request: Request,
  props: {
    params: Promise<{
      chatId: string;
    }>;
  },
): Promise<Response> {
  const { chatId } = await props.params;

  try {
    return await serverContainer
      .resolve<ChatStreamRelay>(CHAT_STREAM_RELAY)
      .relayChatMessageListStream({
        request,
        chatId,
      });
  } catch (error) {
    return createFailureJsonResponse(mapChatExceptionToFailure(error));
  }
}
