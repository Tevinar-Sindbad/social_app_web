import 'client-only';

import { ArrowLeft } from 'lucide-react';
import {
  appGhostIconButtonClassName,
  appPrimaryActionButtonClassName,
} from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import {
  appBodySmallClassName,
  appTitleSmallClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';
import { ChatCandidateList } from './chat-candidate-list';
import { useSelectCandidatesPanel } from './use-select-candidates-panel';

type SelectCandidatesPanelProps = Readonly<{
  authenticatedChatUserId: string;
  isStartPendingChatLoading: boolean;
  onCloseCreateChatFlow: () => void;
  onStartPendingChat: (chatMembers: Array<ChatUserSummary>) => void;
}>;

/**
 * Left-rail panel for selecting recipients during the create-chat flow.
 */
export function SelectCandidatesPanel(props: SelectCandidatesPanelProps) {
  // **********************
  // Setup
  // **********************

  const selectCandidatesPanel = useSelectCandidatesPanel({
    currentUserId: props.authenticatedChatUserId,
    isStartPendingChatLoading: props.isStartPendingChatLoading,
    onStartPendingChat: props.onStartPendingChat,
  });

  // **********************
  // Return
  // **********************

  return (
    <>
      <header className="flex items-center gap-3 bg-primary-background/45 px-4 py-3">
        <button
          type="button"
          onClick={() => props.onCloseCreateChatFlow()}
          aria-label="Back to chats"
          className={`${appGhostIconButtonClassName} h-10 w-10 hover:bg-primary-background/45`}
        >
          <ArrowLeft aria-hidden="true" size={18} />
        </button>

        <div>
          <h2 className={appTitleSmallClassName}>New chat</h2>
          <p className={`${appBodySmallClassName} truncate`}>
            {selectCandidatesPanel.state.selectedCandidateLabel}
          </p>
        </div>
      </header>

      {selectCandidatesPanel.state.errorMessage === null ? null : (
        <div
          role="alert"
          className="border-b border-error/20 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {selectCandidatesPanel.state.errorMessage}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col">
        <ChatCandidateList selectCandidatesPanel={selectCandidatesPanel} />
      </div>

      <footer className="border-t border-foreground/6 bg-primary-background/45 px-4 py-3 backdrop-blur">
        <button
          type="button"
          disabled={!selectCandidatesPanel.state.canStartPendingChat}
          onClick={() => selectCandidatesPanel.eventHandlers.startPendingChat()}
          className={`${appPrimaryActionButtonClassName} w-full rounded-full px-4 py-3 text-sm ${
            !selectCandidatesPanel.state.canStartPendingChat
              ? 'bg-primary-green/35 text-primary-background hover:translate-y-0'
              : ''
          }`}
        >
          Message
        </button>
      </footer>
    </>
  );
}
