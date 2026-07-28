import 'client-only';

import { appElevatedPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import { appBodyMediumClassName } from '@/core/neutral/ui/tailwind-class-names/typography.class-names';

/**
 * Empty fallback shown when no chat is selected and no pending chat is open.
 */
export function ChatMessagesPanelPlaceholder() {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center bg-primary-background px-6 text-center">
      <div
        className={`${appElevatedPanelClassName} max-w-md bg-secondary-background/92 px-8 py-8`}
      >
        <h2 className={appBodyMediumClassName}>No chat selected</h2>
      </div>
    </div>
  );
}
