import 'server-only';

/**
 * Dependency-injection token for `ChatStreamRelay`.
 */
export const CHAT_STREAM_RELAY = Symbol('CHAT_STREAM_RELAY');

/**
 * Server application boundary for relaying chat realtime streams from the
 * backend to browser-facing SSE route handlers.
 */
export interface ChatStreamRelay {
  /**
   * Opens the chat-list realtime stream for the authenticated caller.
   */
  relayChatListStream(params: { request: Request }): Promise<Response>;

  /**
   * Opens the chat-message realtime stream for one target chat.
   */
  relayChatMessageListStream(params: {
    request: Request;
    chatId: string;
  }): Promise<Response>;
}
