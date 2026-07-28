/**
 * Shared structural class names for full-screen shells and elevated surfaces.
 */

export const appScreenShellClassName =
  'min-h-screen bg-primary-background px-4 py-6 text-foreground sm:px-6 lg:px-8';

export const appElevatedPanelClassName =
  'rounded-[28px] border border-foreground/6 bg-secondary-background shadow-[0_28px_72px_rgba(24,24,32,0.42)]';

export const appCenteredMessagePanelClassName = `${appElevatedPanelClassName} flex w-full max-w-md flex-col items-center gap-5 px-7 py-8 text-center`;

export const appCardSurfaceClassName =
  'rounded-[20px] border border-foreground/6 bg-secondary-background shadow-[0_18px_44px_rgba(24,24,32,0.3)]';

export const appFormPanelClassName = `${appElevatedPanelClassName} flex w-full max-w-md flex-col gap-5 px-7 py-8 text-foreground`;

export const appSegmentedControlSurfaceClassName =
  'inline-flex items-center gap-1 rounded-full border border-foreground/6 bg-secondary-background/88 p-1 shadow-[0_18px_44px_rgba(24,24,32,0.2)] backdrop-blur';
