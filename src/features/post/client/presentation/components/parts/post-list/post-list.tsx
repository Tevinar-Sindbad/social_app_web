import 'client-only';

import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Loader } from '@/core/neutral/ui/loader';
import { appElevatedPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import { PostCard } from './post-card';
import { usePostList } from './use-post-list';

const POST_LIST_LOAD_THRESHOLD_PX = 240;
const ESTIMATED_POST_CARD_HEIGHT_PX = 280;

/**
 * Displays the post collection with its empty and infinite-scroll states.
 */
export function PostList(
  props: Readonly<{
    readonly scrollContainerRef: RefObject<HTMLDivElement | null>;
  }>,
) {
  // **********************
  // Setup
  // **********************

  const postListPanel = usePostList();
  const postListRootRef = useRef<HTMLElement>(null);
  const posts = postListPanel.state.posts;
  const [postListScrollMargin, setPostListScrollMargin] = useState(0);

  // React Compiler already skips TanStack Virtual here.
  // Keep this suppression local until TanStack Virtual becomes compiler-compatible.
  // eslint-disable-next-line react-hooks/incompatible-library
  const postRowVirtualizer = useVirtualizer({
    count: posts.length,
    getItemKey: (index) => posts[index]!.id,
    getScrollElement: () => props.scrollContainerRef.current,
    estimateSize: () => ESTIMATED_POST_CARD_HEIGHT_PX,
    gap: 16,
    overscan: 6,
    scrollMargin: postListScrollMargin,
  });
  const virtualPostRows = postRowVirtualizer.getVirtualItems();
  const totalVirtualHeight = postRowVirtualizer.getTotalSize();

  useLayoutEffect(() => {
    // Forces one virtualizer-wide layout refresh before measured row heights
    // refine themselves through measureElement.
    postRowVirtualizer.measure();
  }, [postRowVirtualizer, posts.length]);

  /**
   * Keeps the virtualizer scroll margin aligned with the list's real offset
   * inside the shared post-workspace scroller.
   */
  const syncPostListScrollMargin = useEffectEvent(() => {
    const scrollContainer = props.scrollContainerRef.current;
    const postListRoot = postListRootRef.current;

    // The shared post-feed scroller or the list root is not mounted yet.
    if (scrollContainer === null || postListRoot === null) {
      return;
    }

    const nextScrollMargin = Math.max(
      0,
      Math.round(
        postListRoot.getBoundingClientRect().top -
          scrollContainer.getBoundingClientRect().top +
          scrollContainer.scrollTop,
      ),
    );

    setPostListScrollMargin((currentScrollMargin) =>
      currentScrollMargin === nextScrollMargin
        ? currentScrollMargin
        : nextScrollMargin,
    );
  });

  // Recalculate the list offset when either observed element resizes, because
  // the virtualizer positions rows relative to the shared outer scroller.
  useLayoutEffect(() => {
    syncPostListScrollMargin();

    const scrollContainer = props.scrollContainerRef.current;
    const postListRoot = postListRootRef.current;

    if (scrollContainer === null || postListRoot === null) {
      return;
    }

    const resizeObserver = new ResizeObserver(() => {
      syncPostListScrollMargin();
    });

    resizeObserver.observe(scrollContainer);
    resizeObserver.observe(postListRoot);

    const handleWindowResize = () => {
      syncPostListScrollMargin();
    };

    window.addEventListener('resize', handleWindowResize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleWindowResize);
    };
  }, [props.scrollContainerRef]);

  // Re-check immediately after each slice update so a short feed can keep
  // loading until it meaningfully fills the shared scroll surface.
  useLayoutEffect(() => {
    loadMorePostsWhenNearBottom();
  }, [
    posts.length,
    postListPanel.state.hasMore,
    postListPanel.state.isLoading,
    postListPanel.eventHandlers.loadMorePosts,
  ]);

  // `loadMorePostsWhenNearBottom` is reused by effects and by live scroll
  // events, so the shared scroller subscribes once through this effect.
  useLayoutEffect(() => {
    const scrollContainer = props.scrollContainerRef.current;

    if (scrollContainer === null) {
      return;
    }

    const handleScroll = () => {
      loadMorePostsWhenNearBottom();
    };

    scrollContainer.addEventListener('scroll', handleScroll);

    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    };
  }, [props.scrollContainerRef]);

  // **********************
  // Shared Behavior
  // **********************

  /**
   * Loads the next post slice once the shared post-feed scroller gets close
   * enough to its bottom edge.
   */
  const loadMorePostsWhenNearBottom = useEffectEvent(() => {
    const scrollContainer = props.scrollContainerRef.current;

    // The shared post-feed scroller is not mounted yet.
    if (scrollContainer === null) {
      return;
    }

    // The server already reported that no next slice remains.
    if (!postListPanel.state.hasMore) {
      return;
    }

    // Wait for the current pagination request to settle first.
    if (postListPanel.state.isLoading) {
      return;
    }

    const remainingDistanceToBottom =
      scrollContainer.scrollHeight -
      scrollContainer.clientHeight -
      scrollContainer.scrollTop;

    // Only load when the remaining distance is actually near the bottom.
    if (remainingDistanceToBottom > POST_LIST_LOAD_THRESHOLD_PX) {
      return;
    }

    postListPanel.eventHandlers.loadMorePosts();
  });

  // **********************
  // Render Helpers
  // **********************

  /**
   * Renders one virtualized post card row at the vertical offset computed by
   * the virtualizer and adjusted for the shared scroller margin.
   */
  const renderVirtualizedPostRow = (
    virtualPostRow: (typeof virtualPostRows)[number],
  ) => {
    const post = posts[virtualPostRow.index];

    if (post === undefined) {
      return null;
    }

    return (
      <div
        key={virtualPostRow.key}
        // Lets measureElement(node) recover which virtual row this DOM node
        // belongs to.
        data-index={virtualPostRow.index}
        ref={postRowVirtualizer.measureElement}
        className="absolute left-0 top-0 w-full"
        style={{
          // Row offsets come from the shared scroller, so subtract the list's
          // own top offset here.
          transform: `translateY(${virtualPostRow.start - postListScrollMargin}px)`,
        }}
      >
        <PostCard post={post} />
      </div>
    );
  };

  // **********************
  // Return
  // **********************

  if (posts.length === 0) {
    return (
      <section
        className={`${appElevatedPanelClassName} px-6 py-12 text-center`}
      >
        <div className="mx-auto flex max-w-xl flex-col gap-3">
          <p className="text-xl font-semibold tracking-tight text-foreground">
            There are no posts to display. Start a new one!
          </p>
        </div>
      </section>
    );
  }

  return (
    <section ref={postListRootRef} className="flex flex-col">
      {postListPanel.state.errorMessage === null ? null : (
        <div
          role="alert"
          className="mb-6 rounded-[20px] border border-error/20 bg-secondary-background px-5 py-4 text-sm text-error shadow-[0_18px_44px_rgba(24,24,32,0.24)]"
        >
          {postListPanel.state.errorMessage}
        </div>
      )}

      <div
        className="relative w-full"
        style={{
          height: `${totalVirtualHeight}px`,
        }}
      >
        {virtualPostRows.map(renderVirtualizedPostRow)}
      </div>

      <div
        className="flex justify-center py-2"
        role={
          postListPanel.state.hasMore && postListPanel.state.isLoading
            ? 'status'
            : undefined
        }
        aria-live={
          postListPanel.state.hasMore && postListPanel.state.isLoading
            ? 'polite'
            : undefined
        }
      >
        {postListPanel.state.hasMore && postListPanel.state.isLoading ? (
          <>
            <Loader className="text-primary-green" size={32} />
            <span className="sr-only">Loading more posts</span>
          </>
        ) : null}
      </div>
    </section>
  );
}
