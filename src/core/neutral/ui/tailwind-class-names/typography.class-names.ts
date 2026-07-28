/**
 * Shared typography class names.
 *
 * display: biggest marketing or hero text
 * headline: strong section/page headings
 * title: panel/card/dialog titles
 * body: paragraphs, helper text, empty-state text
 * label: field labels, tags, eyebrow text, timestamps, small metadata
 *
 * If needed add suffixes "minus" or "plus" to each of these categories to
 * have more subtle categorization.
 */

export const appHeadlineLargeClassName =
  'text-[clamp(2rem,3vw,2.5rem)] font-bold leading-none tracking-[-0.04em] text-foreground';

export const appHeadlineMediumClassName =
  'text-2xl font-semibold tracking-tight text-foreground';

export const appTitleMediumClassName =
  'text-[clamp(1.5rem,2vw,2rem)] font-bold leading-none tracking-[-0.04em] text-foreground';

export const appTitleSmallClassName =
  'text-[clamp(1rem,1vw,1.5rem)] font-bold leading-none tracking-[-0.04em] text-foreground';

export const appBodyMediumClassName =
  'text-[0.95rem] leading-7 text-muted-foreground';

export const appBodySmallClassName = 'text-sm text-muted-foreground';

export const appLabelMediumClassName = 'text-base font-medium text-foreground';

export const appLabelSmallClassName = 'text-xs text-muted-foreground';
