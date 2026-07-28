export const supportedPostImageMimeTypes: ReadonlyArray<string> = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

export const supportedPostImageAccept = supportedPostImageMimeTypes.join(',');
