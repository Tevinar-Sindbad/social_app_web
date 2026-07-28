import 'client-only';

import type { ChangeEvent, MouseEvent, RefObject, SyntheticEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { createPostFormFields } from '@/features/post/client/presentation/components/parts/create-post/create-post-form-fields';
import { useCreatePostCoordinator } from '@/features/post/client/presentation/xstate/machine-coordinators/use-create-post.coordinator';

/**
 * Owns local dialog state plus submit/close orchestration around the
 * create-post machine.
 */
export function useCreatePostDialog(params: { onClose: () => void }): {
  dialogRef: RefObject<HTMLDialogElement | null>;
  imagePreviewUrl: string | null;
  errorMessage: string | null;
  isLoading: boolean;
  handleClose: () => void;
  handleDialogCancel: (event: SyntheticEvent<HTMLDialogElement, Event>) => void;
  handleDialogClick: (event: MouseEvent<HTMLDialogElement>) => void;
  handleImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (
    event: SyntheticEvent<HTMLFormElement, SubmitEvent>,
  ) => Promise<void>;
} {
  const createPostCoordinator = useCreatePostCoordinator();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const handleClose = () => {
    dialogRef.current?.close();
    params.onClose();
  };

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog === null || dialog.open) {
      return;
    }

    dialog.showModal();

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl !== null) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  return {
    dialogRef,
    imagePreviewUrl,
    errorMessage: createPostCoordinator.uiState.errorMessage,
    isLoading: createPostCoordinator.uiState.isLoading,
    handleClose,
    handleDialogCancel: (event) => {
      event.preventDefault();
      handleClose();
    },
    handleDialogClick: (event) => {
      if (event.target === event.currentTarget) {
        handleClose();
      }
    },
    handleImageChange: (event) => {
      const file = event.currentTarget.files?.[0] ?? null;

      setImagePreviewUrl(() =>
        file === null ? null : URL.createObjectURL(file),
      );
    },
    handleSubmit: async (event) => {
      event.preventDefault();

      if (createPostCoordinator.uiState.isLoading) {
        return;
      }

      const formData = new FormData(event.currentTarget);
      const imageValue = formData.get(createPostFormFields.image);
      const titleValue = formData.get(createPostFormFields.title);
      const contentValue = formData.get(createPostFormFields.content);
      const topicValues = formData
        .getAll(createPostFormFields.topics)
        .filter((value): value is string => typeof value === 'string');

      createPostCoordinator.eventSenders.submitCreatePost({
        image: imageValue instanceof File ? imageValue : null,
        title: typeof titleValue === 'string' ? titleValue : '',
        content: typeof contentValue === 'string' ? contentValue : '',
        topics: topicValues,
      });
    },
  };
}
