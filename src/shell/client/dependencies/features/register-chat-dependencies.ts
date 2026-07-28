import 'client-only';

import type { AxiosInstance } from 'axios';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import {
  BrowserHttpSseClient,
  SERVER_SENT_EVENTS_CLIENT,
} from '@/core/client/network/sse/browser-http-sse-client';
import { ChatRepositoryImpl } from '@/features/chat/client/data/repositories/chat-repository-impl';
import { ChatRouteDataSource } from '@/features/chat/client/data/sources/chat-route-data-source';
import {
  CHAT_REPOSITORY as CHAT_CLIENT_REPOSITORY,
  type ChatRepository as ClientChatRepository,
} from '@/features/chat/client/domain/repositories/chat-repository';
import { CreateChatUseCase } from '@/features/chat/client/domain/use-cases/chat/create-chat.use-case';
import { GetChatByMembersUseCase } from '@/features/chat/client/domain/use-cases/chat/get-chat-by-members.use-case';
import { GetChatListSliceUseCase } from '@/features/chat/client/domain/use-cases/chat/get-chat-list-slice.use-case';
import { SubscribeToChatListUseCase } from '@/features/chat/client/domain/use-cases/chat/subscribe-to-chat-list.use-case';
import { GetChatCandidateListSliceUseCase } from '@/features/chat/client/domain/use-cases/chat-candidate/get-chat-candidate-list-slice.use-case';
import { CreateChatMessageUseCase } from '@/features/chat/client/domain/use-cases/chat-message/create-chat-message.use-case';
import { GetChatMessageListSliceUseCase } from '@/features/chat/client/domain/use-cases/chat-message/get-chat-message-list-slice.use-case';
import { SubscribeToChatMessageListUseCase } from '@/features/chat/client/domain/use-cases/chat-message/subscribe-to-chat-message-list.use-case';
import {
  CREATE_CHAT_CANDIDATE_LIST_MACHINE,
  type CreateChatCandidateListMachine,
  createChatCandidateListMachine,
} from '@/features/chat/client/presentation/xstate/machines/chat-candidate-list/chat-candidate-list.machine';
import {
  CREATE_CHAT_LIST_MACHINE,
  type CreateChatListMachine,
  createChatListMachine,
} from '@/features/chat/client/presentation/xstate/machines/chat-list/chat-list.machine';
import {
  CREATE_CHAT_MESSAGE_LIST_MACHINE,
  type CreateChatMessageListMachine,
  createChatMessageListMachine,
} from '@/features/chat/client/presentation/xstate/machines/chat-message-list/chat-message-list.machine';
import {
  CREATE_CHAT_SESSION_MACHINE,
  type CreateChatSessionMachine,
  createChatSessionMachine,
} from '@/features/chat/client/presentation/xstate/machines/chat-session/chat-session.machine';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';
import { ROUTE_HANDLER_AXIOS } from '@/shell/client/dependencies/axios-factories';

/**
 * Registers chat feature client dependencies.
 */
export function registerChatDependencies(clientContainer: DependencyContainer) {
  clientContainer.register(CHAT_CLIENT_REPOSITORY, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ChatRepositoryImpl({
          chatRouteDataSource: new ChatRouteDataSource(
            container.resolve<BrowserHttpSseClient>(SERVER_SENT_EVENTS_CLIENT),
            container.resolve<AxiosInstance>(ROUTE_HANDLER_AXIOS),
          ),
          clientAppLogger: container.resolve(ClientAppLogger),
        }),
    ),
  });

  clientContainer.register(GetChatCandidateListSliceUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetChatCandidateListSliceUseCase(
          container.resolve<ClientChatRepository>(CHAT_CLIENT_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(CreateChatUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new CreateChatUseCase(
          container.resolve<ClientChatRepository>(CHAT_CLIENT_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(GetChatListSliceUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetChatListSliceUseCase(
          container.resolve<ClientChatRepository>(CHAT_CLIENT_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(SubscribeToChatListUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new SubscribeToChatListUseCase(
          container.resolve<ClientChatRepository>(CHAT_CLIENT_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(GetChatByMembersUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetChatByMembersUseCase(
          container.resolve<ClientChatRepository>(CHAT_CLIENT_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(GetChatMessageListSliceUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetChatMessageListSliceUseCase(
          container.resolve<ClientChatRepository>(CHAT_CLIENT_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(CreateChatMessageUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new CreateChatMessageUseCase(
          container.resolve<ClientChatRepository>(CHAT_CLIENT_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(SubscribeToChatMessageListUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new SubscribeToChatMessageListUseCase(
          container.resolve<ClientChatRepository>(CHAT_CLIENT_REPOSITORY),
        ),
    ),
  });

  clientContainer.register<CreateChatCandidateListMachine>(
    CREATE_CHAT_CANDIDATE_LIST_MACHINE,
    {
      useFactory: instanceCachingFactory(
        (container) => () =>
          createChatCandidateListMachine({
            getChatCandidateListSliceUseCase: container.resolve(
              GetChatCandidateListSliceUseCase,
            ),
            clientAppLogger: container.resolve(ClientAppLogger),
          }),
      ),
    },
  );

  clientContainer.register<CreateChatListMachine>(CREATE_CHAT_LIST_MACHINE, {
    useFactory: instanceCachingFactory(
      (container) => () =>
        createChatListMachine({
          getChatListSliceUseCase: container.resolve(GetChatListSliceUseCase),
          subscribeToChatListUseCase: container.resolve(
            SubscribeToChatListUseCase,
          ),
          clientAppLogger: container.resolve(ClientAppLogger),
        }),
    ),
  });

  clientContainer.register<CreateChatMessageListMachine>(
    CREATE_CHAT_MESSAGE_LIST_MACHINE,
    {
      useFactory: instanceCachingFactory(
        (container) => () =>
          createChatMessageListMachine({
            getChatMessageListSliceUseCase: container.resolve(
              GetChatMessageListSliceUseCase,
            ),
            subscribeToChatMessageListUseCase: container.resolve(
              SubscribeToChatMessageListUseCase,
            ),
            createChatMessageUseCase: container.resolve(
              CreateChatMessageUseCase,
            ),
            clientAppLogger: container.resolve(ClientAppLogger),
          }),
      ),
    },
  );

  clientContainer.register<CreateChatSessionMachine>(
    CREATE_CHAT_SESSION_MACHINE,
    {
      useFactory: instanceCachingFactory(
        (container) => () =>
          createChatSessionMachine({
            getChatByMembersUseCase: container.resolve(GetChatByMembersUseCase),
            createChatUseCase: container.resolve(CreateChatUseCase),
            clientAppLogger: container.resolve(ClientAppLogger),
          }),
      ),
    },
  );
}
