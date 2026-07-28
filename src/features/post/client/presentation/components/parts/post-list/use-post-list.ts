import 'client-only';

import { usePostListCoordinator } from '@/features/post/client/presentation/xstate/machine-coordinators/use-post-list.coordinator';

/**
 * Owns post-list state derived from the shared post-list coordinator.
 */
export function usePostList() {
  const postListCoordinator = usePostListCoordinator();

  return {
    state: {
      posts: postListCoordinator.uiState.posts,
      errorMessage: postListCoordinator.uiState.errorMessage,
      hasMore: postListCoordinator.uiState.hasMore,
      isLoading: postListCoordinator.uiState.isLoading,
    },
    eventHandlers: {
      loadMorePosts: postListCoordinator.eventSenders.loadNextSlice,
    },
  };
}
