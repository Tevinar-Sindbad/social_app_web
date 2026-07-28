import 'client-only';

import Image from 'next/image';
import { ImagePlus, X } from 'lucide-react';
import {
  appOutlinedIconButtonClassName,
  appPrimaryActionButtonClassName,
  appSecondaryActionButtonClassName,
} from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { Loader } from '@/core/neutral/ui/loader';
import { appElevatedPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import {
  appLabelMediumClassName,
  appLabelSmallClassName,
  appTitleMediumClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { createPostFormFields } from '@/features/post/client/presentation/components/parts/create-post/create-post-form-fields';
import { supportedPostImageAccept } from '@/features/post/neutral/domain/post-image';
import {
  PostTopic,
  postTopicLabels,
} from '@/features/post/neutral/domain/value-objects/post-topic';
import { useCreatePostDialog } from './use-create-post-dialog';

/**
 * Modal dialog that creates one post through the create-post machine.
 */
export function CreatePostDialog(props: Readonly<{ onClose: () => void }>) {
  const {
    dialogRef,
    errorMessage,
    handleClose,
    handleDialogCancel,
    handleDialogClick,
    handleImageChange,
    handleSubmit,
    imagePreviewUrl,
    isLoading,
  } = useCreatePostDialog({
    onClose: props.onClose,
  });

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="create-post-dialog-title"
      aria-modal="true"
      className="fixed app-scrollbar-secondary inset-0 z-50 m-0 flex h-screen max-h-none w-screen max-w-none items-start justify-center overflow-y-auto border-0 bg-transparent p-0 px-4 py-5 text-inherit outline-none backdrop:bg-primary-background/80 backdrop:backdrop-blur-sm"
      onCancel={handleDialogCancel}
      onClick={handleDialogClick}
    >
      <div
        className={`${appElevatedPanelClassName} w-full max-w-2xl px-6 py-7 text-foreground sm:px-8`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2
              id="create-post-dialog-title"
              className={appTitleMediumClassName}
            >
              New post
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close create post dialog"
            className={`${appOutlinedIconButtonClassName} p-2`}
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
          <label className="flex cursor-pointer flex-col gap-3">
            <span className={appLabelMediumClassName}>Image</span>
            <input
              required
              type="file"
              name={createPostFormFields.image}
              accept={supportedPostImageAccept}
              onChange={handleImageChange}
              className="peer sr-only"
            />

            {imagePreviewUrl === null ? (
              <span className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-[20px] border border-dashed border-secondary-background bg-primary-background/45 px-6 text-center text-muted-foreground transition hover:border-primary-green hover:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-primary-green">
                <ImagePlus size={34} />
                <span className="font-medium text-foreground">Pick image</span>
              </span>
            ) : (
              <span className="relative block h-44 overflow-hidden rounded-[20px] peer-focus-visible:ring-2 peer-focus-visible:ring-primary-green">
                <Image
                  fill
                  unoptimized
                  src={imagePreviewUrl}
                  alt="Post cover preview"
                  className="object-cover"
                />
              </span>
            )}
          </label>

          <div className="flex flex-col gap-3">
            <span className={appLabelMediumClassName}>Topics</span>
            <div className="flex flex-wrap gap-2">
              {Object.values(PostTopic).map((topic) => (
                <label key={topic} className="cursor-pointer">
                  <input
                    type="checkbox"
                    name={createPostFormFields.topics}
                    value={topic}
                    className="peer sr-only"
                  />
                  <span
                    className={`inline-flex items-center justify-center rounded-full border border-foreground/8 bg-primary-background px-4 py-2 font-semibold tracking-[0.08em] transition hover:border-foreground/16 hover:text-foreground peer-checked:border-primary-green-muted peer-checked:bg-primary-green-muted peer-checked:text-foreground peer-focus-visible:border-primary-green ${appLabelSmallClassName}`}
                  >
                    {postTopicLabels[topic]}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-2">
            <span className={appLabelMediumClassName}>Title</span>
            <input
              required
              name={createPostFormFields.title}
              type="text"
              placeholder="Post title"
              disabled={isLoading}
              className="min-h-13.75 rounded-[10px] border-[3px] border-secondary-background bg-primary-background px-5 text-foreground outline-none transition placeholder:text-dark-foreground focus:border-primary-green disabled:cursor-not-allowed disabled:opacity-70"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={appLabelMediumClassName}>Content</span>
            <textarea
              required
              name={createPostFormFields.content}
              placeholder="Write your post content"
              disabled={isLoading}
              rows={8}
              className="min-h-56 rounded-[18px] border-[3px] border-secondary-background bg-primary-background px-5 py-3 text-foreground outline-none transition placeholder:text-dark-foreground focus:border-primary-green disabled:cursor-not-allowed disabled:opacity-70"
            />
          </label>

          <div role="alert" className="min-h-5 text-sm text-error">
            {errorMessage}
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isLoading}
              onClick={handleClose}
              className={`${appSecondaryActionButtonClassName} min-h-13.75 px-5`}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className={`${appPrimaryActionButtonClassName} min-h-13.75 px-6`}
            >
              {isLoading ? (
                <>
                  <Loader className="text-primary-background" size={16} />
                  Publishing...
                </>
              ) : (
                'Publish post'
              )}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
