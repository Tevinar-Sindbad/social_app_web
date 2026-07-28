import 'client-only';

import { MessageSquarePlus } from 'lucide-react';
import { appPrimaryRoundIconButtonClassName } from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { appTitleSmallClassName } from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import { ChatList } from './chat-list';
import { useChatListPanel } from './use-chat-list-panel';

type ChatListPanelProps = Readonly<{
  authenticatedChatUserId: string;
  effectiveSelectedChatId: string | null;
  onOpenCreateChatFlow: () => void;
  onSelectChat: (chat: Chat) => void;
}>;

/**
 * Full chat-list rail panel with header, error banner, and scroll container.
 */
export function ChatListPanel(props: ChatListPanelProps) {
  // **********************
  // Setup
  // **********************

  const chatListPanel = useChatListPanel(props.effectiveSelectedChatId);

  // **********************
  // Return
  // **********************

  return (
    <>
      <header className="flex items-center justify-between gap-3 border-b border-foreground/6 bg-primary-background/45 px-4 py-3 backdrop-blur">
        <div>
          <h1 className={appTitleSmallClassName}>Chats</h1>
        </div>

        <button
          type="button"
          onClick={() => props.onOpenCreateChatFlow()}
          aria-label="Start a new chat"
          className={`${appPrimaryRoundIconButtonClassName} h-11 w-11`}
        >
          <MessageSquarePlus aria-hidden="true" size={18} />
        </button>
      </header>

      {chatListPanel.state.errorMessage === null ? null : (
        <div
          role="alert"
          className="border-b border-error/20 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {chatListPanel.state.errorMessage}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col">
        <ChatList
          chatListPanel={chatListPanel}
          currentUserId={props.authenticatedChatUserId}
          effectiveSelectedChatId={props.effectiveSelectedChatId}
          onSelectChat={props.onSelectChat}
        />
      </div>
    </>
  );
}
