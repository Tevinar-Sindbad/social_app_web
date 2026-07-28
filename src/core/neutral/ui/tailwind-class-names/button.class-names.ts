/**
 * Shared interactive class names for primary, secondary, and text-link actions.
 */

export const appPrimaryActionButtonClassName =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-primary-green font-semibold text-primary-background shadow-[0_18px_44px_rgba(24,24,32,0.3)] transition hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green disabled:cursor-not-allowed disabled:opacity-70';

export const appSecondaryActionButtonClassName =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-foreground/8 text-sm font-medium text-muted-foreground transition hover:border-foreground/16 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green disabled:cursor-not-allowed disabled:opacity-70';

export const appGhostIconButtonClassName =
  'inline-flex cursor-pointer items-center justify-center rounded-full text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green disabled:cursor-not-allowed disabled:opacity-70';

export const appOutlinedIconButtonClassName =
  'inline-flex cursor-pointer items-center justify-center rounded-full border border-foreground/8 text-muted-foreground transition hover:border-foreground/16 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green disabled:cursor-not-allowed disabled:opacity-70';

export const appPrimaryRoundIconButtonClassName =
  'inline-flex cursor-pointer items-center justify-center rounded-full bg-primary-green text-primary-background shadow-[0_18px_44px_rgba(24,24,32,0.3)] transition hover:-translate-y-px hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green disabled:cursor-not-allowed disabled:opacity-70';

export const appPrimaryRetryButtonClassName =
  'inline-flex cursor-pointer items-center justify-center rounded-full bg-primary-green px-5 py-2 text-sm font-semibold text-primary-background transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green';

export const appPrimaryTextLinkClassName =
  'rounded-sm font-bold text-primary-green transition hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green';
