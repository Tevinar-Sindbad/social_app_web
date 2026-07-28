import 'server-only';

import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import { ChatMessageModel } from '@/features/chat/server/data/models/common/chat-message-model';
import { ChatModel } from '@/features/chat/server/data/models/common/chat-model';

/**
 * Data-layer representation of one chat write response payload.
 */
export class ChatWriteResultModel {
  constructor(params: { chat: ChatModel; chatMessage: ChatMessageModel }) {
    this.chat = params.chat;
    this.chatMessage = params.chatMessage;
  }

  readonly chat: ChatModel;
  readonly chatMessage: ChatMessageModel;

  static fromJson(json: Record<string, unknown>): ChatWriteResultModel {
    return new ChatWriteResultModel({
      chat: ChatModel.fromJson(
        JsonReader.readObject(json, 'chat', 'Chat write payload'),
      ),
      chatMessage: ChatMessageModel.fromJson(
        JsonReader.readObject(json, 'chatMessage', 'Chat write payload'),
      ),
    });
  }

  toResult(): ChatWriteResult {
    return new ChatWriteResult({
      chat: this.chat.toEntity(),
      chatMessage: this.chatMessage.toEntity(),
    });
  }
}
