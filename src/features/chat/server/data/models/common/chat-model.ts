import 'server-only';

import { JsonReader } from '@/core/neutral/serialization/json-reader';
import {
  Chat,
  ChatLastMessage,
} from '@/features/chat/neutral/domain/entities/chat';
import { ChatUserSummaryModel } from '@/features/chat/server/data/models/common/chat-user-summary-model';

/**
 * Data-layer representation of one chat payload returned by the backend.
 */
export class ChatModel {
  constructor(params: {
    id: string;
    members: Array<ChatUserSummaryModel>;
    lastMessage: ChatLastMessageModel | null;
  }) {
    this.id = params.id;
    this.members = params.members;
    this.lastMessage = params.lastMessage;
  }

  readonly id: string;
  readonly members: Array<ChatUserSummaryModel>;
  readonly lastMessage: ChatLastMessageModel | null;

  static fromJson(json: Record<string, unknown>): ChatModel {
    const members = JsonReader.readList(json, 'members', 'Chat payload');

    return new ChatModel({
      id: JsonReader.readString(json, 'id', 'Chat payload'),
      members: members.map((member) =>
        ChatUserSummaryModel.fromJson(
          JsonReader.asObject(member, 'members[]', 'Chat payload'),
        ),
      ),
      lastMessage:
        json['lastMessage'] === undefined || json['lastMessage'] === null
          ? null
          : ChatLastMessageModel.fromJson(
              JsonReader.asObject(
                json['lastMessage'],
                'lastMessage',
                'Chat payload',
              ),
            ),
    });
  }

  toEntity(): Chat {
    return new Chat({
      id: this.id,
      members: this.members.map((member) => member.toEntity()),
      lastMessage: this.lastMessage?.toEntity() ?? null,
    });
  }
}

/**
 * Data-layer representation of one chat last-message preview payload.
 */
class ChatLastMessageModel {
  constructor(params: {
    id: string;
    author: ChatUserSummaryModel | null;
    content: string;
    createdAt: Date;
  }) {
    this.id = params.id;
    this.author = params.author;
    this.content = params.content;
    this.createdAt = params.createdAt;
  }
  readonly id: string;
  readonly author: ChatUserSummaryModel | null;
  readonly content: string;
  readonly createdAt: Date;

  static fromJson(json: Record<string, unknown>): ChatLastMessageModel {
    return new ChatLastMessageModel({
      id: JsonReader.readString(json, 'id', 'Chat last message payload'),
      author:
        json['author'] === undefined || json['author'] === null
          ? null
          : ChatUserSummaryModel.fromJson(
              JsonReader.asObject(
                json['author'],
                'author',
                'Chat last message payload',
              ),
            ),
      content: JsonReader.readString(
        json,
        'content',
        'Chat last message payload',
      ),
      createdAt: JsonReader.readDateTime(
        json,
        'createdAt',
        'Chat last message payload',
      ),
    });
  }

  toEntity(): ChatLastMessage {
    return new ChatLastMessage({
      id: this.id,
      author: this.author?.toEntity() ?? null,
      content: this.content,
      createdAt: this.createdAt,
    });
  }
}
