'use client';

import { useRef } from 'react';
import { PlusCircle } from 'lucide-react';
import { appPrimaryActionButtonClassName } from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { CreatePostDialog } from '@/features/post/client/presentation/components/parts/create-post/create-post-dialog';
import { PostList } from '@/features/post/client/presentation/components/parts/post-list/post-list';
import { usePostsWorkspace } from './use-posts-workspace';

/**
 * Client boundary for the protected post workspace.
 */
export function PostsWorkspace() {
  const postWorkspaceScrollContainerRef = useRef<HTMLDivElement>(null);
  const postsWorkspace = usePostsWorkspace({
    onPostCreated: () => {
      postWorkspaceScrollContainerRef.current?.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    },
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={postWorkspaceScrollContainerRef}
        className="app-scrollbar-secondary flex min-h-0 flex-1 flex-col overflow-y-auto pr-5"
      >
        <div className="pb-6">
          <button
            type="button"
            onClick={postsWorkspace.eventHandlers.openCreatePostDialog}
            className={`${appPrimaryActionButtonClassName} min-h-13.75 px-5 `}
          >
            <PlusCircle size={16} />
            New post
          </button>
        </div>

        <PostList scrollContainerRef={postWorkspaceScrollContainerRef} />
      </div>

      {postsWorkspace.state.isCreatePostDialogOpen ? (
        <CreatePostDialog
          onClose={postsWorkspace.eventHandlers.closeCreatePostDialog}
        />
      ) : null}
    </div>
  );
}
