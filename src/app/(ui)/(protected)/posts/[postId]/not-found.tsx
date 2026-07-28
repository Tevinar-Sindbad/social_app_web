import { appElevatedPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import {
  appBodyMediumClassName,
  appLabelSmallClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';

/**
 * Route-specific not-found state for one protected post detail page.
 */
export default function PostNotFoundPage() {
  return (
    <div className="app-scrollbar-secondary flex min-h-0 flex-1 flex-col overflow-y-auto pr-5">
      <div
        className={`${appElevatedPanelClassName} mx-auto flex w-full max-w-3xl flex-col gap-5 px-8 py-10`}
      >
        <p
          className={`${appLabelSmallClassName} font-semibold uppercase tracking-[0.28em]`}
        >
          Post viewer
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Post not found
        </h1>
        <p className={appBodyMediumClassName}>
          The requested post does not exist or is no longer available.
        </p>
      </div>
    </div>
  );
}
