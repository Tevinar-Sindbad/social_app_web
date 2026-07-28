import 'client-only';

import { useLayoutEffect, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Loader } from '@/core/neutral/ui/loader';
import { appBodySmallClassName } from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { ChatCandidateListItem } from './chat-candidate-list-item';
import type { SelectCandidatesPanelHook } from './use-select-candidates-panel';

const CHAT_CANDIDATE_LIST_LOAD_THRESHOLD_PX = 200;
const ESTIMATED_CHAT_CANDIDATE_ROW_HEIGHT_PX = 72;

/**
 * Displays the create-chat-flow candidate collection with its loading, empty,
 * and infinite-scroll states.
 */
export function ChatCandidateList(
  props: Readonly<{
    readonly selectCandidatesPanel: SelectCandidatesPanelHook;
  }>,
) {
  // **********************
  // Setup
  // **********************

  const chatCandidateListScrollContainerRef = useRef<HTMLDivElement>(null);
  const visibleCandidates = props.selectCandidatesPanel.state.visibleCandidates;
  const isInitialLoading =
    props.selectCandidatesPanel.state.isLoading &&
    visibleCandidates.length === 0;

  // React Compiler already skips TanStack Virtual here.
  // Keep this suppression local until TanStack Virtual becomes compiler-compatible.
  // eslint-disable-next-line react-hooks/incompatible-library
  const candidateRowVirtualizer = useVirtualizer({
    count: visibleCandidates.length,
    getItemKey: (index) => visibleCandidates[index]!.id,
    getScrollElement: () => chatCandidateListScrollContainerRef.current,
    estimateSize: () => ESTIMATED_CHAT_CANDIDATE_ROW_HEIGHT_PX,
    gap: 8,
    overscan: 8,
  });
  const virtualCandidateRows = candidateRowVirtualizer.getVirtualItems();
  const totalVirtualHeight = candidateRowVirtualizer.getTotalSize();

  // Re-check immediately after each slice update so a short candidate rail can
  // keep loading until it actually fills the available viewport.
  useLayoutEffect(() => {
    const scrollContainer = chatCandidateListScrollContainerRef.current;

    if (scrollContainer === null) {
      return;
    }

    if (!props.selectCandidatesPanel.state.hasMore) {
      return;
    }

    if (props.selectCandidatesPanel.state.isLoading) {
      return;
    }

    const remainingDistanceToBottom =
      scrollContainer.scrollHeight -
      scrollContainer.clientHeight -
      scrollContainer.scrollTop;

    if (remainingDistanceToBottom > CHAT_CANDIDATE_LIST_LOAD_THRESHOLD_PX) {
      return;
    }

    props.selectCandidatesPanel.eventHandlers.loadMoreCandidates();
  }, [
    visibleCandidates.length,
    props.selectCandidatesPanel.state.hasMore,
    props.selectCandidatesPanel.state.isLoading,
    props.selectCandidatesPanel.eventHandlers,
  ]);

  // **********************
  // Shared Behavior
  // **********************

  /**
   * Loads the next candidate slice once the create-chat candidate rail gets
   * close enough to its bottom edge.
   */
  function loadMoreCandidatesWhenNearBottom() {
    const scrollContainer = chatCandidateListScrollContainerRef.current;

    // The scroll surface is not mounted yet.
    if (scrollContainer === null) {
      return;
    }

    // The server already reported that no next slice remains.
    if (!props.selectCandidatesPanel.state.hasMore) {
      return;
    }

    // Wait for the current pagination request to settle first.
    if (props.selectCandidatesPanel.state.isLoading) {
      return;
    }

    const remainingDistanceToBottom =
      scrollContainer.scrollHeight -
      scrollContainer.clientHeight -
      scrollContainer.scrollTop;

    // Only load when the remaining distance is actually near the bottom.
    if (remainingDistanceToBottom > CHAT_CANDIDATE_LIST_LOAD_THRESHOLD_PX) {
      return;
    }

    props.selectCandidatesPanel.eventHandlers.loadMoreCandidates();
  }

  /**
   * Renders one virtualized candidate row at its computed vertical offset
   * inside the candidate rail.
   */
  function renderVirtualizedCandidateRow(
    virtualCandidateRow: (typeof virtualCandidateRows)[number],
  ) {
    const candidate = visibleCandidates[virtualCandidateRow.index];

    // The virtualizer can briefly reference one row whose backing candidate
    // disappeared during a list update, so bail out safely.
    if (candidate === undefined) {
      return null;
    }

    return (
      <div
        key={virtualCandidateRow.key}
        className="absolute left-0 top-0 w-full px-3"
        style={{
          transform: `translateY(${virtualCandidateRow.start}px)`,
        }}
      >
        <ChatCandidateListItem
          candidate={candidate}
          isSelected={props.selectCandidatesPanel.state.isCandidateSelected(
            candidate.id,
          )}
          onToggle={props.selectCandidatesPanel.eventHandlers.toggleCandidate}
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
        <span className="sr-only">Loading chat candidates</span>
      </div>
    );
  }

  if (visibleCandidates.length === 0) {
    return (
      <div
        className={`flex flex-1 items-center justify-center px-6 text-center ${appBodySmallClassName}`}
      >
        Nobody available to start a chat with.
      </div>
    );
  }

  return (
    <div
      ref={chatCandidateListScrollContainerRef}
      onScroll={loadMoreCandidatesWhenNearBottom}
      className="app-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto pt-3"
    >
      <div
        className="relative w-full pt-3"
        style={{
          height: `${totalVirtualHeight}px`,
        }}
      >
        {virtualCandidateRows.map(renderVirtualizedCandidateRow)}
      </div>

      <div
        className="flex justify-center py-5"
        role={
          props.selectCandidatesPanel.state.hasMore &&
          props.selectCandidatesPanel.state.isLoading
            ? 'status'
            : undefined
        }
      >
        {props.selectCandidatesPanel.state.hasMore &&
        props.selectCandidatesPanel.state.isLoading ? (
          <>
            <Loader className="text-primary-green" size={18} />
            <span className="sr-only">Loading more chat candidates</span>
          </>
        ) : null}
      </div>
    </div>
  );
}
