import 'server-only';

import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';
import { ChatUserSummaryModel } from '@/features/chat/server/data/models/common/chat-user-summary-model';

/**
 * Data-layer representation of one chat-message payload returned by the
 * backend.
 */
export class ChatMessageModel {
  constructor(params: {
    id: string;
    chatId: string;
    author: ChatUserSummaryModel | null;
    content: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    this.id = params.id;
    this.chatId = params.chatId;
    this.author = params.author;
    this.content = params.content;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
  }

  readonly id: string;
  readonly chatId: string;
  readonly author: ChatUserSummaryModel | null;
  readonly content: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  static fromJson(json: Record<string, unknown>): ChatMessageModel {
    return new ChatMessageModel({
      id: JsonReader.readString(json, 'id', 'Chat message payload'),
      chatId: JsonReader.readString(json, 'chatId', 'Chat message payload'),
      author: readChatUserSummaryModel({
        json,
        key: 'author',
        context: 'Chat message payload',
      }),
      content: JsonReader.readString(json, 'content', 'Chat message payload'),
      createdAt: JsonReader.readDateTime(
        json,
        'createdAt',
        'Chat message payload',
      ),
      updatedAt: JsonReader.readDateTime(
        json,
        'updatedAt',
        'Chat message payload',
      ),
    });
  }

  toEntity(): ChatMessage {
    return new ChatMessage({
      id: this.id,
      chatId: this.chatId,
      author: this.author?.toEntity() ?? null,
      content: this.content,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    });
  }
}

function readChatUserSummaryModel(params: {
  json: Record<string, unknown>;
  key: string;
  context: string;
}): ChatUserSummaryModel | null {
  const value = params.json[params.key];

  if (value === undefined || value === null) {
    return null;
  }

  return ChatUserSummaryModel.fromJson(
    JsonReader.asObject(value, params.key, params.context),
  );
}
