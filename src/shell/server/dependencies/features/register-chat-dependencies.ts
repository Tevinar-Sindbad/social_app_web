import 'server-only';

import type { AxiosInstance } from 'axios';
import { PinoAppLogger } from '@/core/server/logging/pino-app-logger';
import {
  CHAT_REPOSITORY,
  type ChatRepository,
} from '@/features/chat/server/application/repositories/chat-repository';
import { CHAT_STREAM_RELAY } from '@/features/chat/server/application/stream-relays/chat-stream-relay';
import { CreateChatUseCase } from '@/features/chat/server/application/use-cases/chat/create-chat.use-case';
import { GetChatByMembersUseCase } from '@/features/chat/server/application/use-cases/chat/get-chat-by-members.use-case';
import { GetChatListSliceUseCase } from '@/features/chat/server/application/use-cases/chat/get-chat-list-slice.use-case';
import { GetChatCandidateListSliceUseCase } from '@/features/chat/server/application/use-cases/chat-candidate/get-chat-candidate-list-slice.use-case';
import { CreateChatMessageUseCase } from '@/features/chat/server/application/use-cases/chat-message/create-chat-message.use-case';
import { GetChatMessageListSliceUseCase } from '@/features/chat/server/application/use-cases/chat-message/get-chat-message-list-slice.use-case';
import { ChatRepositoryImpl } from '@/features/chat/server/data/repositories/chat-repository-impl';
import {
  CHAT_REMOTE_DATA_SOURCE,
  ChatRemoteDataSourceImpl,
  type ChatRemoteDataSource,
} from '@/features/chat/server/data/sources/chat-remote-data-source';
import { ChatStreamRelayImpl } from '@/features/chat/server/data/stream-relays/chat-stream-relay-impl';
import { ServerHttpSseClient } from '@/shell/server/network/sse/server-http-sse-client';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';
import { AUTHED_SERVER_AXIOS } from '../axios-factories';

/**
 * Registers chat feature server dependencies.
 */
export function registerChatDependencies(serverContainer: DependencyContainer) {
  serverContainer.register(CHAT_REMOTE_DATA_SOURCE, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ChatRemoteDataSourceImpl({
          axiosInstance: container.resolve<AxiosInstance>(AUTHED_SERVER_AXIOS),
          serverSentEventsClient: container.resolve(ServerHttpSseClient),
        }),
    ),
  });

  serverContainer.register(ChatRepositoryImpl, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ChatRepositoryImpl({
          chatRemoteDataSource: container.resolve<ChatRemoteDataSource>(
            CHAT_REMOTE_DATA_SOURCE,
          ),
          appLogger: container.resolve(PinoAppLogger),
        }),
    ),
  });

  serverContainer.register(CHAT_REPOSITORY, {
    useFactory: instanceCachingFactory((container) =>
      container.resolve(ChatRepositoryImpl),
    ),
  });

  serverContainer.register(CHAT_STREAM_RELAY, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ChatStreamRelayImpl({
          chatRemoteDataSource: container.resolve<ChatRemoteDataSource>(
            CHAT_REMOTE_DATA_SOURCE,
          ),
          appLogger: container.resolve(PinoAppLogger),
        }),
    ),
  });

  serverContainer.register(GetChatCandidateListSliceUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetChatCandidateListSliceUseCase(
          container.resolve<ChatRepository>(CHAT_REPOSITORY),
        ),
    ),
  });

  serverContainer.register(GetChatListSliceUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetChatListSliceUseCase(
          container.resolve<ChatRepository>(CHAT_REPOSITORY),
        ),
    ),
  });

  serverContainer.register(GetChatByMembersUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetChatByMembersUseCase(
          container.resolve<ChatRepository>(CHAT_REPOSITORY),
        ),
    ),
  });

  serverContainer.register(GetChatMessageListSliceUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetChatMessageListSliceUseCase(
          container.resolve<ChatRepository>(CHAT_REPOSITORY),
        ),
    ),
  });

  serverContainer.register(CreateChatUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new CreateChatUseCase(
          container.resolve<ChatRepository>(CHAT_REPOSITORY),
        ),
    ),
  });

  serverContainer.register(CreateChatMessageUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new CreateChatMessageUseCase(
          container.resolve<ChatRepository>(CHAT_REPOSITORY),
        ),
    ),
  });
}
