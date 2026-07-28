import 'client-only';

import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { SendHorizonal } from 'lucide-react';
import { formatToDay, isSameDay } from '@/core/neutral/ui/format-date';
import {
  appGhostIconButtonClassName,
  appPrimaryRoundIconButtonClassName,
} from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { Loader } from '@/core/neutral/ui/loader';
import {
  appBodySmallClassName,
  appLabelMediumClassName,
  appLabelSmallClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { ChatMessageBubble } from '@/features/chat/client/presentation/components/parts/chat-messages/chat-message-bubble';
import { ChatUserIcon } from '@/features/chat/client/presentation/components/parts/shared/chat-user-icon';
import type { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';

const OLDER_MESSAGES_LOAD_THRESHOLD_PX = 200;
const ESTIMATED_CHAT_MESSAGE_ROW_HEIGHT_PX = 96;

/**
 * Shared chat-message-list surface used for both the real chat view and the
 * waiting-for-first-message view.
 */
export function ChatMessageList(
  props: Readonly<{
    title: string;
    currentProfileId: string;
    memberCount: number;
    messages: Array<ChatMessage>;
    errorMessage: string | null;
    isLoading: boolean;
    isSending: boolean;
    hasMore: boolean;
    draftMessage: string;
    messageTextareaPlaceholder?: string;
    isMessageTextareaDisabled?: boolean;
    onBack: () => void;
    onDraftMessageChange: (value: string) => void;
    onLoadOlderMessages?: () => void;
    onSendMessage: () => void;
  }>,
) {
  // **********************
  // Setup
  // **********************

  // Real scrolling DOM surface used by the virtualizer and scroll correction
  // helpers.
  const chatMessageListScrollContainerRef = useRef<HTMLDivElement>(null);

  // Prevents re-running the initial "jump to latest message" once the resolved
  // chat has already been positioned.
  const hasInitializedResolvedChatScrollRef = useRef(false);

  // Remembers the previous last-message id and message count so a true
  // append-at-the-bottom can be distinguished from initial load, prepend
  // pagination, or non-tail updates.
  const resolvedChatTailSnapshotRef = useRef<null | {
    messageCount: number;
    lastMessageId: string;
  }>(null);

  // Mutable memory slot used only by this component to preserve scroll
  // position while older messages are loading.
  const pendingOlderMessagesRestoreRef = useRef<null | {
    // previousMessageCount: how many messages were rendered before the prepend
    previousMessageCount: number;
    // previousScrollHeight: total scrollable height before the prepend
    previousScrollHeight: number;
    // previousScrollTop: current viewport offset before the prepend
    previousScrollTop: number;
  }>(null);

  // Stores exact row heights collected during the initial non-virtualized boot
  // so the first virtualized render can position the already loaded slice
  // without falling back to guessed row sizes.
  const measuredChatMessageRowHeightByIdRef = useRef(new Map<string, number>());

  const messageTextareaRef = useRef<HTMLTextAreaElement>(null);
  const [chatMessageListRenderMode, setChatMessageListRenderMode] = useState<
    'booting' | 'virtualized'
  >('booting');

  const lastMessageId = props.messages.at(-1)?.id ?? null;
  const isMessageTextareaDisabled = props.isMessageTextareaDisabled ?? false;
  const canSend =
    !isMessageTextareaDisabled && props.draftMessage.trim().length > 0;

  // Virtualizes the message rows so the chat can stay performant even when the
  // history grows large.
  // React Compiler already skips TanStack Virtual here.
  // Keep this suppression local until TanStack Virtual becomes compiler-compatible.
  // eslint-disable-next-line react-hooks/incompatible-library
  const messageRowVirtualizer = useVirtualizer({
    count: props.messages.length,
    getItemKey: (index) => props.messages[index]!.id,
    getScrollElement: () => chatMessageListScrollContainerRef.current,
    estimateSize: (index) => {
      const messageId = props.messages[index]!.id;
      return (
        measuredChatMessageRowHeightByIdRef.current.get(messageId) ??
        ESTIMATED_CHAT_MESSAGE_ROW_HEIGHT_PX
      );
    },
    overscan: 8, // Render a few extra virtual rows just outside the visible viewport.
  });
  const virtualMessageRows = messageRowVirtualizer.getVirtualItems();
  const totalVirtualHeight = messageRowVirtualizer.getTotalSize();

  // After older messages are prepended, restore the previous visual anchor so
  // the user keeps seeing the same content instead of being jumped upward.
  useLayoutEffect(() => {
    const scrollContainer = chatMessageListScrollContainerRef.current;
    const pendingOlderMessagesRestore = pendingOlderMessagesRestoreRef.current;

    if (scrollContainer === null) {
      return;
    }

    if (pendingOlderMessagesRestore === null) {
      return;
    }

    // Wait for the prepend request to settle before using final scroll metrics.
    if (props.isLoading) {
      return;
    }

    // Only adjust the viewport when the list actually grew with older messages.
    if (
      props.messages.length > pendingOlderMessagesRestore.previousMessageCount
    ) {
      scrollContainer.scrollTop =
        pendingOlderMessagesRestore.previousScrollTop +
        (scrollContainer.scrollHeight -
          pendingOlderMessagesRestore.previousScrollHeight);
    }

    pendingOlderMessagesRestoreRef.current = null;
    hasInitializedResolvedChatScrollRef.current = true;
  }, [props.isLoading, props.messages.length]);

  // The first resolved slice renders as real DOM first so exact row heights can
  // be measured before the virtualized surface takes over.
  useLayoutEffect(() => {
    const scrollContainer = chatMessageListScrollContainerRef.current;

    if (chatMessageListRenderMode !== 'booting') {
      return;
    }

    if (props.messages.length === 0) {
      return;
    }

    if (scrollContainer === null) {
      return;
    }

    // Move the boot-phase real DOM list as far down as possible before the
    // virtualized surface replaces it.
    scrollContainer.scrollTop = scrollContainer.scrollHeight;
    setChatMessageListRenderMode('virtualized');
  }, [chatMessageListRenderMode, props.messages.length]);

  // Once the steady-state virtualized surface is mounted, refresh its layout
  // model and perform the final bottom alignment on that new surface.
  useLayoutEffect(() => {
    if (chatMessageListRenderMode !== 'virtualized') {
      return;
    }

    // Forces one virtualizer-wide layout refresh after the steady-state
    // virtualized surface is mounted; visible rows then refine themselves via
    // measureElement.
    messageRowVirtualizer.measure();

    // The boot DOM list was already scrolled to bottom, but switching to the
    // virtualized surface replaces that content tree, so the final rendered
    // chat still needs its own bottom-alignment pass here.
    scrollToLatestVirtualMessage();
    hasInitializedResolvedChatScrollRef.current = true;
  }, [chatMessageListRenderMode, messageRowVirtualizer]);

  // Keep the viewport pinned to the newest message” only for true appended-message updates after the resolved
  // chat has already completed its initial positioning.
  useLayoutEffect(() => {
    if (lastMessageId === null || props.messages.length === 0) {
      // Without a last message there is no tail snapshot to remember.
      resolvedChatTailSnapshotRef.current = null;
      return;
    }

    const nextTailSnapshot = {
      messageCount: props.messages.length,
      lastMessageId,
    };
    const previousTailSnapshot = resolvedChatTailSnapshotRef.current;
    resolvedChatTailSnapshotRef.current = nextTailSnapshot;

    if (!hasInitializedResolvedChatScrollRef.current) {
      // Do not auto-follow until the resolved chat has been initially positioned.
      return;
    }

    if (pendingOlderMessagesRestoreRef.current !== null) {
      // Prepend restoration has priority over append-follow behavior.
      return;
    }

    if (previousTailSnapshot === null) {
      // There is no previous tail yet to compare against on the first snapshot.
      return;
    }

    if (props.messages.length <= previousTailSnapshot.messageCount) {
      // Ignore cases where the list did not actually grow.
      return;
    }

    if (lastMessageId === previousTailSnapshot.lastMessageId) {
      // Ignore updates that did not produce a new tail message.
      return;
    }

    scrollToLatestVirtualMessage();
  }, [props.messages.length, lastMessageId]);

  // Re-check top pagination after message or loading state changes so a newly
  // mounted or still-short history can keep fetching older slices immediately.
  useLayoutEffect(() => {
    loadOlderMessagesWhenNearTop();
  }, [
    chatMessageListRenderMode,
    props.hasMore,
    props.isLoading,
    props.messages.length,
    props.onLoadOlderMessages,
  ]);

  // Keep the composer textarea auto-sized to its current draft content.
  useLayoutEffect(() => {
    const textarea = messageTextareaRef.current;

    if (textarea === null) {
      return;
    }

    // Resets the textarea before measuring its natural content height.
    // The textarea is still stuck at its previous explicit height,
    // so scrollHeight can be biased by that old size.
    textarea.style.height = '0px';

    const computedStyle = window.getComputedStyle(textarea);
    const lineHeight = Number.parseFloat(computedStyle.lineHeight) || 24;
    const maxHeight = lineHeight * 5;
    const nextHeight = Math.min(textarea.scrollHeight, maxHeight);

    textarea.style.height = `${nextHeight}px`;
    textarea.style.overflowY =
      textarea.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }, [props.draftMessage]);

  // `loadOlderMessagesWhenNearTop` is an effect event, so it cannot be used as
  // a JSX `onScroll` prop; install one native listener owned by this effect
  // instead.
  useLayoutEffect(() => {
    const scrollContainer = chatMessageListScrollContainerRef.current;

    if (scrollContainer === null) {
      return;
    }

    const handleScroll = () => {
      loadOlderMessagesWhenNearTop();
    };

    scrollContainer.addEventListener('scroll', handleScroll);

    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // **********************
  // Shared Behavior
  // **********************

  /**
   * Aligns the viewport to the newest rendered message and immediately runs
   * one follow-up correction on the next frame once measured row heights have
   * settled.
   */
  const scrollToLatestVirtualMessage = useEffectEvent(() => {
    if (props.messages.length === 0) {
      return;
    }

    const lastMessageIndex = props.messages.length - 1;

    // This first call runs in useLayoutEffect, so it can affect
    // the very first paint after the message update.
    messageRowVirtualizer.scrollToIndex(lastMessageIndex, { align: 'end' });
    requestAnimationFrame(() => {
      // Mounted rows can refine their measured height after the first scroll,
      // so run a second alignment pass on the next frame to stay pinned to
      // the newest message.
      messageRowVirtualizer.scrollToIndex(lastMessageIndex, { align: 'end' });
    });
  });

  /**
   * Loads the next older slice when the viewport is close enough to the top of
   * the scroll container. The current visible content is snapshotted first so
   * the prepend can later restore the same viewport anchor.
   */
  const loadOlderMessagesWhenNearTop = useEffectEvent(() => {
    const scrollContainer = chatMessageListScrollContainerRef.current;

    // The first resolved slice is still booting from the real DOM and should
    // reach the latest message before top-pagination becomes active.
    if (chatMessageListRenderMode !== 'virtualized') {
      return;
    }

    // The waiting-for-first-message surface reuses this component but does not
    // expose older-message pagination.
    if (props.onLoadOlderMessages === undefined) {
      return;
    }

    // There is no mounted scroll surface to inspect yet.
    if (scrollContainer === null) {
      return;
    }

    // A prepend is already in flight, so do not queue a second one.
    if (pendingOlderMessagesRestoreRef.current !== null) {
      return;
    }

    // This chat has already reached the oldest available slice, so a top
    // scroll should not trigger another pagination request.
    if (!props.hasMore) {
      return;
    }

    // Wait until the current pagination request has completed first.
    if (props.isLoading) {
      return;
    }

    // Only load when the viewport is actually near the top edge.
    if (scrollContainer.scrollTop > OLDER_MESSAGES_LOAD_THRESHOLD_PX) {
      return;
    }

    pendingOlderMessagesRestoreRef.current = {
      previousMessageCount: props.messages.length,
      previousScrollHeight: scrollContainer.scrollHeight,
      previousScrollTop: scrollContainer.scrollTop,
    };
    props.onLoadOlderMessages();
  });

  // **********************
  // Render Helpers
  // **********************

  const shouldShowDaySeparator = (index: number): boolean => {
    // The first rendered message always starts a new day section.
    if (index === 0) {
      return true;
    }

    const previousMessage = props.messages[index - 1]!;
    const currentMessage = props.messages[index]!;

    return !isSameDay(previousMessage.createdAt, currentMessage.createdAt);
  };

  const renderChatMessageListHeader = () => {
    return (
      <header className="flex items-center gap-3 border-b border-foreground/6 bg-primary-background/60 px-4 py-3 backdrop-blur">
        <button
          type="button"
          onClick={props.onBack}
          aria-label="Back to chat list"
          className={`${appGhostIconButtonClassName} h-9 w-9 hover:bg-secondary-background lg:hidden`}
        >
          <span aria-hidden="true" className="text-lg leading-none">
            &#8249;
          </span>
        </button>
        <ChatUserIcon size="lg" />
        <div className="min-w-0">
          <p className={`truncate ${appLabelMediumClassName}`}>{props.title}</p>
        </div>
      </header>
    );
  };

  const renderChatMessageListErrorBanner = () => {
    if (props.errorMessage === null) {
      return null;
    }

    return (
      <div
        role="alert"
        className="border-b border-error/20 bg-error/10 px-4 py-3 text-sm text-error"
      >
        {props.errorMessage}
      </div>
    );
  };

  const renderChatMessageListLoadingState = () => {
    return (
      <div role="status" className="flex flex-1 items-center justify-center">
        <Loader className="text-primary-green" size={28} />
        <span className="sr-only">Loading messages</span>
      </div>
    );
  };

  const renderChatMessageListEmptyState = () => {
    return (
      <div className="flex flex-1 items-center justify-center px-6">
        <div
          className={`rounded-2xl border border-foreground/6 bg-secondary-background/85 px-5 py-3 text-center shadow-[0_18px_44px_rgba(24,24,32,0.18)] ${appBodySmallClassName}`}
        >
          No messages yet. Send the first one.
        </div>
      </div>
    );
  };

  const renderVirtualizedChatMessageRow = (
    virtualMessageRow: (typeof virtualMessageRows)[number],
  ) => {
    const chatMessage = props.messages[virtualMessageRow.index];

    if (chatMessage === undefined) {
      return null;
    }

    return (
      <div
        key={virtualMessageRow.key}
        // Lets measureElement(node) recover which virtual row this DOM node
        // belongs to.
        data-index={virtualMessageRow.index}
        ref={messageRowVirtualizer.measureElement}
        className="absolute left-0 top-0 w-full"
        style={{
          transform: `translateY(${virtualMessageRow.start}px)`,
        }}
      >
        {renderChatMessageRowContent(chatMessage, virtualMessageRow.index)}
      </div>
    );
  };

  const renderBootChatMessageRows = () => {
    return props.messages.map((chatMessage, index) => (
      <div
        key={chatMessage.id}
        ref={(node) => {
          if (node === null) {
            return;
          }

          // Capture the real DOM height of each boot-phase row before switching to
          // virtualization, so the first virtualized offsets can reuse exact sizes.
          measuredChatMessageRowHeightByIdRef.current.set(
            chatMessage.id,
            node.getBoundingClientRect().height,
          );
        }}
      >
        {renderChatMessageRowContent(chatMessage, index)}
      </div>
    ));
  };

  const renderChatMessageRowContent = (
    chatMessage: ChatMessage,
    index: number,
  ) => {
    return (
      <div className="flex flex-col gap-3 pb-1.5">
        {shouldShowDaySeparator(index) ? (
          <div className="flex justify-center py-2">
            <span
              className={`rounded-md border border-foreground/6 bg-secondary-background/90 px-3 py-1 font-semibold tracking-[0.08em] shadow-[0_18px_44px_rgba(24,24,32,0.18)] ${appLabelSmallClassName}`}
            >
              {formatToDay(chatMessage.createdAt)}
            </span>
          </div>
        ) : null}

        <ChatMessageBubble
          chatMessage={chatMessage}
          isOwnMessage={chatMessage.author?.id === props.currentProfileId}
          shouldShowAuthorName={
            chatMessage.author?.id !== props.currentProfileId &&
            props.memberCount > 2
          }
        />
      </div>
    );
  };

  const renderVirtualizedChatMessageRows = () => {
    return (
      <>
        <div
          className="flex justify-center py-2"
          role={props.hasMore && props.isLoading ? 'status' : undefined}
        >
          {props.hasMore && props.isLoading ? (
            <>
              <Loader className="text-primary-green" size={18} />
              <span className="sr-only">Loading older messages</span>
            </>
          ) : null}
        </div>

        <div
          className="relative w-full"
          style={{
            height: `${totalVirtualHeight}px`,
          }}
        >
          {virtualMessageRows.map(renderVirtualizedChatMessageRow)}
        </div>
      </>
    );
  };

  const renderChatMessageListContent = () => {
    if (props.isLoading && props.messages.length === 0) {
      return renderChatMessageListLoadingState();
    }

    if (props.messages.length === 0) {
      return renderChatMessageListEmptyState();
    }

    if (chatMessageListRenderMode === 'booting') {
      return renderBootChatMessageRows();
    }

    return renderVirtualizedChatMessageRows();
  };

  const renderChatMessageListBody = () => {
    return (
      <div className="flex min-h-0 flex-1 flex-col app-color-primary-background">
        {renderChatMessageListErrorBanner()}

        <div
          ref={chatMessageListScrollContainerRef}
          className="app-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-4"
        >
          {renderChatMessageListContent()}
        </div>
      </div>
    );
  };

  const renderChatMessageListFooter = () => {
    return (
      <footer className="border-t border-foreground/6 bg-primary-background/60 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3 rounded-[22px] border border-foreground/6 bg-secondary-background px-4 py-3 shadow-[0_18px_44px_rgba(24,24,32,0.24)] transition focus-within:border-primary-green">
          <textarea
            ref={messageTextareaRef}
            rows={1}
            aria-label="Message"
            value={props.draftMessage}
            disabled={isMessageTextareaDisabled}
            onChange={(event) => props.onDraftMessageChange(event.target.value)}
            placeholder={props.messageTextareaPlaceholder ?? 'Type a message'}
            className="app-scrollbar max-h-32 min-h-0 flex-1 resize-none overflow-y-auto bg-transparent text-[0.98rem] leading-6 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:text-dark-foreground"
          />

          <button
            type="button"
            disabled={!canSend}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => props.onSendMessage()}
            aria-busy={props.isSending}
            aria-label={props.isSending ? 'Sending message' : 'Send message'}
            className={`${appPrimaryRoundIconButtonClassName} h-10 w-10 shrink-0 ${
              canSend
                ? ''
                : 'bg-primary-green/35 shadow-none hover:translate-y-0 hover:opacity-100'
            }`}
          >
            {props.isSending ? (
              <Loader size={18} />
            ) : (
              <SendHorizonal aria-hidden="true" size={18} />
            )}
          </button>
        </div>
      </footer>
    );
  };

  // **********************
  // Return
  // **********************

  return (
    <section className="flex h-full min-h-0 flex-1 flex-col bg-primary-background">
      {renderChatMessageListHeader()}
      {renderChatMessageListBody()}
      {renderChatMessageListFooter()}
    </section>
  );
}
