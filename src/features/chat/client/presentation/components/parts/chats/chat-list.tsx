import 'client-only';

import { useLayoutEffect, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Loader } from '@/core/neutral/ui/loader';
import { appBodySmallClassName } from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import { ChatListItem } from './chat-list-item';
import type { ChatListPanelHook } from './use-chat-list-panel';

const CHAT_LIST_LOAD_THRESHOLD_PX = 200;
const ESTIMATED_CHAT_LIST_ROW_HEIGHT_PX = 80;

/**
 * Displays the chat collection with its loading, empty, and infinite-scroll
 * states.
 */
export function ChatList(
  props: Readonly<{
    readonly chatListPanel: ChatListPanelHook;
    readonly currentUserId: string;
    readonly effectiveSelectedChatId: string | null;
    readonly onSelectChat: (chat: Chat) => void;
  }>,
) {
  // **********************
  // Setup
  // **********************

  const chatListScrollContainerRef = useRef<HTMLDivElement>(null);
  const chats = props.chatListPanel.state.chats;
  const isInitialLoading =
    props.chatListPanel.state.isLoading && chats.length === 0;

  // React Compiler already skips TanStack Virtual here.
  // Keep this suppression local until TanStack Virtual becomes compiler-compatible.
  // eslint-disable-next-line react-hooks/incompatible-library
  const chatRowVirtualizer = useVirtualizer({
    count: chats.length,
    getItemKey: (index) => chats[index]!.id,
    getScrollElement: () => chatListScrollContainerRef.current,
    estimateSize: () => ESTIMATED_CHAT_LIST_ROW_HEIGHT_PX,
    overscan: 8,
  });
  const virtualChatRows = chatRowVirtualizer.getVirtualItems();
  const totalVirtualHeight = chatRowVirtualizer.getTotalSize();

  // Re-check immediately after each slice update so a rail that is still too
  // short to overflow can keep loading until the viewport is meaningfully
  // filled.
  useLayoutEffect(() => {
    const scrollContainer = chatListScrollContainerRef.current;

    if (scrollContainer === null) {
      return;
    }

    if (!props.chatListPanel.state.hasMore) {
      return;
    }

    if (props.chatListPanel.state.isLoading) {
      return;
    }

    const remainingDistanceToBottom =
      scrollContainer.scrollHeight -
      scrollContainer.clientHeight -
      scrollContainer.scrollTop;

    if (remainingDistanceToBottom > CHAT_LIST_LOAD_THRESHOLD_PX) {
      return;
    }

    props.chatListPanel.eventHandlers.loadMoreChats();
  }, [
    chats.length,
    props.chatListPanel.state.hasMore,
    props.chatListPanel.state.isLoading,
    props.chatListPanel.eventHandlers,
  ]);

  // **********************
  // Shared Behavior
  // **********************

  /**
   * Loads the next chat slice once the chat rail viewport gets close enough to
   * its bottom edge.
   */
  function loadMoreChatsWhenNearBottom() {
    const scrollContainer = chatListScrollContainerRef.current;

    // The scroll surface is not mounted yet.
    if (scrollContainer === null) {
      return;
    }

    // The server already reported that no next slice remains.
    if (!props.chatListPanel.state.hasMore) {
      return;
    }

    // Wait for the current pagination request to settle first.
    if (props.chatListPanel.state.isLoading) {
      return;
    }

    const remainingDistanceToBottom =
      scrollContainer.scrollHeight -
      scrollContainer.clientHeight -
      scrollContainer.scrollTop;

    // Only load when the remaining distance is actually near the bottom.
    if (remainingDistanceToBottom > CHAT_LIST_LOAD_THRESHOLD_PX) {
      return;
    }

    props.chatListPanel.eventHandlers.loadMoreChats();
  }

  function renderVirtualizedChatRow(
    virtualChatRow: (typeof virtualChatRows)[number],
  ) {
    const chat = chats[virtualChatRow.index];

    if (chat === undefined) {
      return null;
    }

    return (
      <div
        key={virtualChatRow.key}
        className="absolute left-0 top-0 w-full"
        style={{
          transform: `translateY(${virtualChatRow.start}px)`,
        }}
      >
        <ChatListItem
          chat={chat}
          currentUserId={props.currentUserId}
          isActive={props.effectiveSelectedChatId === chat.id}
          onSelectChat={props.onSelectChat}
        />
      </div>
    );
  }

  // **********************
  // Return
  // **********************

  if (isInitialLoading) {
    return (
      <div role="status" className="flex flex-1 items-center justify-center">
        <Loader className="text-primary-green" size={28} />
        <span className="sr-only">Loading chats</span>
      </div>
    );
  }

  if (chats.length === 0) {
    return (
      <div
        className={`flex flex-1 items-center justify-center px-6 text-center ${appBodySmallClassName}`}
      >
        No chats yet. Start the first one.
      </div>
    );
  }

  return (
    <div
      ref={chatListScrollContainerRef}
      onScroll={loadMoreChatsWhenNearBottom}
      className="app-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto"
    >
      <div
        className="relative w-full"
        style={{
          height: `${totalVirtualHeight}px`,
        }}
      >
        {virtualChatRows.map(renderVirtualizedChatRow)}
      </div>
      <div
        className="flex justify-center py-4"
        role={
          props.chatListPanel.state.hasMore &&
          props.chatListPanel.state.isLoading
            ? 'status'
            : undefined
        }
      >
        {props.chatListPanel.state.hasMore &&
        props.chatListPanel.state.isLoading ? (
          <>
            <Loader className="text-primary-green" size={18} />
            <span className="sr-only">Loading more chats</span>
          </>
        ) : null}
      </div>
    </div>
  );
}
