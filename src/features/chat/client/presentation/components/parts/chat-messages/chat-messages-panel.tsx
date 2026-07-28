import 'client-only';

import type { ReactNode } from 'react';
import type { SeededChatMessageList } from '@/features/chat/client/presentation/components/boundaries/use-chat-workspace';
import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';
import type { ChatUserSummaryDto } from '@/features/chat/neutral/dto/common/chat-user-summary-dto';
import { serializeChatMessageListSlice } from '@/features/chat/neutral/serializers/chat-message/serialize-chat-message-list-slice';
import { ChatMessageListProvider } from '@/features/chat/client/presentation/xstate/machines-react-contexts/chat-message-list.react-context';
import { ChatMessageList } from './chat-message-list';
import { ChatMessageListLoadingPlaceHolder } from './placeholders/chat-message-list-loading-placeholder';
import { ChatMessagesPanelPlaceholder } from './placeholders/chat-messages-panel-placeholder';
import {
  useActivatedChatMessageList,
  useChatMessagesPanel,
} from './use-chat-messages-panel';

type ChatMessagesPanelProps = Readonly<{
  authenticatedChatUserSummaryDto: ChatUserSummaryDto;
  isSelectedChatOpen: boolean;
  effectiveSelectedChatId: string | null;
  isPendingChatOpen: boolean;
  seededSelectedChatMessageList: SeededChatMessageList | null;
  pendingChatMembers: Array<ChatUserSummary>;
  firstChatMessageDraft: string;
  pendingChatErrorMessage: string | null;
  isPendingChatLoading: boolean;
  isWaitingForFirstMessage: boolean;
  closeSelectedChat: () => void;
  closeCreateChatFlow: () => void;
  onFirstChatMessageDraftChange: (value: string) => void;
  onSendFirstMessage: () => void;
}>;

/**
 * Right-side chat panel that resolves between the selected chat, pending chat,
 * and empty workspace states.
 */
export function ChatMessagesPanel(props: ChatMessagesPanelProps) {
  // **********************
  // Setup
  // **********************

  const chatMessagesPanel = useChatMessagesPanel({
    currentUserDto: props.authenticatedChatUserSummaryDto,
    effectiveSelectedChatId: props.effectiveSelectedChatId,
    isPendingChatOpen: props.isPendingChatOpen,
    seededSelectedChatMessageList: props.seededSelectedChatMessageList,
    pendingChatMembers: props.pendingChatMembers,
  });

  // **********************
  // Render Helpers
  // **********************

  function renderContent(): ReactNode {
    // Resolved selected-chat flow: a stable chat id is already known, either
    // from the route or from the temporary seeded handoff after chat creation.
    if (props.effectiveSelectedChatId !== null) {
      return (
        <ActivatedChatMessageList
          chatId={props.effectiveSelectedChatId}
          currentUserId={props.authenticatedChatUserSummaryDto.id}
          title={chatMessagesPanel.state.effectiveSelectedChatTitle}
          memberCount={
            chatMessagesPanel.state.effectiveSelectedChatMembers.length
          }
          seededChatMessageList={chatMessagesPanel.state.seededChatMessageList}
          onBack={props.closeSelectedChat}
        />
      );
    }

    // Pending create-chat flow: no existing chat was found, so the UI waits
    // for the first message before creating one new chat.
    if (props.isPendingChatOpen && props.isWaitingForFirstMessage) {
      return (
        <ChatMessageList
          title={chatMessagesPanel.state.effectiveSelectedChatTitle}
          currentProfileId={props.authenticatedChatUserSummaryDto.id}
          memberCount={props.pendingChatMembers.length}
          messages={[]}
          errorMessage={props.pendingChatErrorMessage}
          isLoading={props.isPendingChatLoading}
          isSending={props.isPendingChatLoading}
          hasMore={false}
          draftMessage={props.firstChatMessageDraft}
          messageTextareaPlaceholder={
            props.isWaitingForFirstMessage
              ? 'Type the first message'
              : 'Preparing chat...'
          }
          isMessageTextareaDisabled={
            props.isPendingChatLoading || !props.isWaitingForFirstMessage
          }
          onBack={props.closeCreateChatFlow}
          onDraftMessageChange={props.onFirstChatMessageDraftChange}
          onSendMessage={props.onSendFirstMessage}
        />
      );
    }

    // Transitional create-chat flow: the app is still resolving whether the
    // selected members already map to one existing chat.
    if (props.isPendingChatOpen) {
      return <ChatMessageListLoadingPlaceHolder />;
    }

    // Idle workspace flow: no selected chat and no active create-chat flow.
    return <ChatMessagesPanelPlaceholder />;
  }

  // **********************
  // Return
  // **********************

  return (
    <section
      className={`min-h-0 flex-1 flex-col ${
        props.isSelectedChatOpen ? 'flex' : 'hidden lg:flex'
      }`}
    >
      {renderContent()}
    </section>
  );
}

// **********************
// Subcomponents
// **********************

function ActivatedChatMessageList(props: {
  readonly chatId: string;
  readonly currentUserId: string;
  readonly title: string;
  readonly memberCount: number;
  readonly seededChatMessageList: SeededChatMessageList | null;
  readonly onBack: () => void;
}) {
  return (
    <ChatMessageListProvider
      key={props.chatId}
      chatId={props.chatId}
      initialChatMessageListSlice={
        props.seededChatMessageList === null
          ? null
          : serializeChatMessageListSlice(
              props.seededChatMessageList.initialSlice,
            )
      }
    >
      <ActivatedChatMessageListContent
        currentUserId={props.currentUserId}
        title={props.title}
        memberCount={props.memberCount}
        onBack={props.onBack}
      />
    </ChatMessageListProvider>
  );
}

function ActivatedChatMessageListContent(props: {
  readonly currentUserId: string;
  readonly title: string;
  readonly memberCount: number;
  readonly onBack: () => void;
}) {
  const activatedChatMessageList = useActivatedChatMessageList();

  if (
    activatedChatMessageList.state.isLoading &&
    activatedChatMessageList.state.messages.length === 0
  ) {
    return <ChatMessageListLoadingPlaceHolder />;
  }

  return (
    <ChatMessageList
      title={props.title}
      currentProfileId={props.currentUserId}
      memberCount={props.memberCount}
      messages={activatedChatMessageList.state.messages}
      errorMessage={activatedChatMessageList.state.errorMessage}
      isLoading={activatedChatMessageList.state.isLoading}
      isSending={activatedChatMessageList.state.isSending}
      hasMore={activatedChatMessageList.state.hasMore}
      draftMessage={activatedChatMessageList.state.draftMessage}
      onBack={props.onBack}
      onDraftMessageChange={
        activatedChatMessageList.eventHandlers.setDraftMessage
      }
      onLoadOlderMessages={
        activatedChatMessageList.eventHandlers.loadOlderMessages
      }
      onSendMessage={activatedChatMessageList.eventHandlers.sendMessage}
    />
  );
}
