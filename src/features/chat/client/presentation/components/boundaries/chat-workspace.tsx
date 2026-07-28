'use client';

import { SelectCandidatesPanel } from '@/features/chat/client/presentation/components/parts/chat-candidates/select-candidates-panel';
import { ChatListPanel } from '@/features/chat/client/presentation/components/parts/chats/chat-list-panel';
import { ChatMessagesPanel } from '@/features/chat/client/presentation/components/parts/chat-messages/chat-messages-panel';
import { appElevatedPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import type { ChatUserSummaryDto } from '@/features/chat/neutral/dto/common/chat-user-summary-dto';
import { useChatWorkspace } from './use-chat-workspace';

/**
 * Persistent chat workspace rendered across the `/chats` subtree.
 */
export function ChatWorkspace(props: {
  readonly authenticatedChatUserSummaryDto: ChatUserSummaryDto;
}) {
  const { state, eventHandlers } = useChatWorkspace();

  return (
    <div className="mx-auto h-full w-full max-w-400">
      <div
        className={`${appElevatedPanelClassName} flex h-full w-full overflow-hidden`}
      >
        <aside
          className={`min-h-0 w-full flex-col border-r border-foreground/6 bg-secondary-background/92 lg:max-w-105 ${
            state.isSelectedChatOpen ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {state.isCreateChatFlowOpen ? (
            <SelectCandidatesPanel
              authenticatedChatUserId={props.authenticatedChatUserSummaryDto.id}
              isStartPendingChatLoading={state.isPendingChatLoading}
              onCloseCreateChatFlow={eventHandlers.closeCreateChatFlow}
              onStartPendingChat={eventHandlers.startPendingChat}
            />
          ) : (
            <ChatListPanel
              authenticatedChatUserId={props.authenticatedChatUserSummaryDto.id}
              effectiveSelectedChatId={state.effectiveSelectedChatId}
              onOpenCreateChatFlow={eventHandlers.openCreateChatFlow}
              onSelectChat={eventHandlers.selectChat}
            />
          )}
        </aside>
        <ChatMessagesPanel
          authenticatedChatUserSummaryDto={
            props.authenticatedChatUserSummaryDto
          }
          isSelectedChatOpen={state.isSelectedChatOpen}
          effectiveSelectedChatId={state.effectiveSelectedChatId}
          isPendingChatOpen={state.isPendingChatOpen}
          seededSelectedChatMessageList={state.selectedChatMessageListSeed}
          pendingChatMembers={state.pendingChatMembers}
          firstChatMessageDraft={state.firstChatMessageDraft}
          pendingChatErrorMessage={state.pendingChatErrorMessage}
          isPendingChatLoading={state.isPendingChatLoading}
          isWaitingForFirstMessage={state.isWaitingForFirstMessage}
          closeSelectedChat={eventHandlers.closeSelectedChat}
          closeCreateChatFlow={eventHandlers.closeCreateChatFlow}
          onFirstChatMessageDraftChange={eventHandlers.setFirstChatMessageDraft}
          onSendFirstMessage={eventHandlers.sendFirstMessage}
        />
      </div>
    </div>
  );
}
