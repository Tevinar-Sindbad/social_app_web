import 'client-only';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCreatePostCoordinator } from '@/features/post/client/presentation/xstate/machine-coordinators/use-create-post.coordinator';

/**
 * Owns cross-part post workspace orchestration.
 */
export function usePostsWorkspace(
  params: Readonly<{
    onPostCreated: () => void;
  }>,
) {
  const router = useRouter();
  const [isCreatePostDialogOpen, setIsCreatePostDialogOpen] = useState(false);

  useCreatePostCoordinator({
    onPostCreated: () => {
      setIsCreatePostDialogOpen(false);
      params.onPostCreated();
      // Re-sync the server-seeded home feed so navigating away and back does
      // not restore a stale first slice that misses the newly created post.
      router.refresh();
    },
  });

  return {
    state: {
      isCreatePostDialogOpen,
    },
    eventHandlers: {
      openCreatePostDialog: () => {
        setIsCreatePostDialogOpen(true);
      },
      closeCreatePostDialog: () => {
        setIsCreatePostDialogOpen(false);
      },
    },
  };
}
