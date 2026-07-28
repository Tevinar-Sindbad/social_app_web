export const PostFailureMessages = {
  imageRequired: 'Image cannot be empty.',
  invalidImageFormat: 'Only JPEG, PNG, and WebP images are supported.',
  imageCompressionFailed:
    'Image compression failed. Please choose another image and try again.',
  imageTooLargeAfterCompression:
    'Image is still too large after compression. Please choose a smaller image.',
  titleRequired: 'Title cannot be empty.',
  contentRequired: 'Content cannot be empty.',
  topicSelectionRequired: 'At least one topic must be selected.',
  invalidCursor:
    'The requested post page is invalid. Please refresh and try again.',
  notFound: 'Requested post not found.',
} as const;
