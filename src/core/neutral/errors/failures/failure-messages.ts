// Shared cross-feature failure messages for generic technical or transport
// rules that do not belong to a single feature.

export const CommonFailureMessages = {
  invalidLimit: 'Limit must be greater than zero.',
  invalidRequest: 'The submitted data is invalid. Please review and try again.',
  invalidCursor: 'Unable to load more items. Please refresh and try again.',
  conflict: 'This request conflicts with existing data. Please try again.',
} as const;
