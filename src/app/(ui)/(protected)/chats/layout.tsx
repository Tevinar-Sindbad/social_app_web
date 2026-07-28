import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { UnauthorizedFailure } from '@/core/neutral/errors/failures/generic-failures';
import { ChatWorkspace } from '@/features/chat/client/presentation/components/boundaries/chat-workspace';
import { GetChatListSliceUseCase } from '@/features/chat/server/application/use-cases/chat/get-chat-list-slice.use-case';
import { CHAT_SLICE_LIMIT } from '@/features/chat/neutral/domain/chat-slice-limits';
import { serializeChatListSlice } from '@/features/chat/neutral/serializers/chat/serialize-chat-list-slice';
import { ChatMachinesProvider } from '@/features/chat/client/presentation/xstate/machines-react-contexts/chat-shared-machines.react-context';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';
import { ResolveAuthenticatedAppUserProfileUseCase } from '@/shell/server/session/usecases/resolve-authenticated-app-user-profile.use-case';
import ChatsWorkspaceLoading from './_components/chats-workspace-loading';

/**
 * Keeps chat client controllers mounted across `/chats` subtree navigation.
 */
export default function ChatsLayout() {
  return (
    <Suspense fallback={<ChatsWorkspaceLoading />}>
      <ChatsWorkspaceServer />
    </Suspense>
  );
}

/**
 * Route-owned server bootstrapping for the persistent chat workspace.
 *
 * This stays in `app/**` because it is route composition, not feature server
 * application logic.
 */
async function ChatsWorkspaceServer() {
  const authenticatedAppUserProfile = await serverContainer
    .resolve(ResolveAuthenticatedAppUserProfileUseCase)
    .execute();

  if (authenticatedAppUserProfile.isErr()) {
    if (authenticatedAppUserProfile.error instanceof UnauthorizedFailure) {
      redirect(uiRoutes.auth.signIn);
    }

    redirect(uiRoutes.home);
  }

  if (
    authenticatedAppUserProfile.value.kind ===
    'authenticatedAppUserProfileMissing'
  ) {
    redirect(uiRoutes.profile.onboarding);
  }

  const chatListResult = await serverContainer
    .resolve(GetChatListSliceUseCase)
    .execute({
      limit: CHAT_SLICE_LIMIT,
    });

  if (chatListResult.isErr()) {
    if (chatListResult.error instanceof UnauthorizedFailure) {
      redirect(uiRoutes.auth.signIn);
    }

    throw new Error(chatListResult.error.message);
  }

  return (
    <ChatMachinesProvider
      initialChatListSlice={serializeChatListSlice(chatListResult.value)}
    >
      <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
        <ChatWorkspace
          authenticatedChatUserSummaryDto={{
            id: authenticatedAppUserProfile.value.user.id,
            name: authenticatedAppUserProfile.value.user.name,
          }}
        />
      </div>
    </ChatMachinesProvider>
  );
}
