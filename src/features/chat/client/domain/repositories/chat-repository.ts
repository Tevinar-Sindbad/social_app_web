import 'client-only';

import type { Result } from 'neverthrow';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { ChatListChange } from '@/features/chat/client/domain/events/chat-list-change';
import type { ChatMessageListChange } from '@/features/chat/client/domain/events/chat-message-list-change';
import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import type { ChatCandidateListSlice } from '@/features/chat/neutral/domain/read-models/chat-candidate-list-slice';
import type { ChatListSlice } from '@/features/chat/neutral/domain/read-models/chat-list-slice';
import type { ChatMessageListSlice } from '@/features/chat/neutral/domain/read-models/chat-message-list-slice';

/**
 * Dependency-injection token for the client chat repository.
 */
export const CHAT_REPOSITORY = Symbol('CHAT_REPOSITORY');

/**
 * Coordinates browser-side chat route calls and realtime subscriptions.
 */
export interface ChatRepository {
  /**
   * Fetches one cursor-based slice of chat candidates.
   */
  getChatCandidateListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<Result<ChatCandidateListSlice, Failure>>;

  /**
   * Creates one new chat with its first message.
   */
  createChat(params: {
    memberIds: Array<string>;
    firstMessageContent: string;
  }): Promise<Result<ChatWriteResult, Failure>>;

  /**
   * Fetches one cursor-based slice of chats ordered by recent activity.
   */
  getChatListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<Result<ChatListSlice, Failure>>;

  /**
   * Looks up one existing chat by its exact member set.
   */
  getChatByMembers(params: {
    memberIds: Array<string>;
  }): Promise<Result<Chat | null, Failure>>;

  /**
   * Fetches one cursor-based slice of messages inside the target chat.
   */
  getChatMessageListSlice(params: {
    chatId: string;
    limit: number;
    cursor?: string;
  }): Promise<Result<ChatMessageListSlice, Failure>>;

  /**
   * Creates one new message inside the target chat.
   */
  createChatMessage(params: {
    chatId: string;
    content: string;
  }): Promise<Result<ChatWriteResult, Failure>>;

  /**
   * Subscribes to live chat-list changes until aborted.
   */
  subscribeToChatList(params: {
    signal: AbortSignal;
  }): AsyncIterable<Result<ChatListChange, Failure>>;

  /**
   * Subscribes to live chat-message changes for one chat until aborted.
   */
  subscribeToChatMessageList(params: {
    chatId: string;
    signal: AbortSignal;
  }): AsyncIterable<Result<ChatMessageListChange, Failure>>;
}
