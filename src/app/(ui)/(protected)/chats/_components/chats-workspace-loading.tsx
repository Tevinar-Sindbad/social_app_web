import { appElevatedPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';

/**
 * Chat-route loading fallback shown while the persistent `/chats` workspace
 * shell is being prepared on the server.
 */
export default function ChatsWorkspaceLoading() {
  return (
    <div className="mx-auto h-full w-full max-w-400">
      <section
        className={`${appElevatedPanelClassName} flex h-full w-full overflow-hidden`}
      >
        <div className="flex min-h-0 w-full flex-col border-r border-foreground/6 bg-secondary-background/92 lg:max-w-105">
          <header className="flex items-center justify-between gap-3 border-b border-foreground/6 bg-primary-background/45 px-4 py-3 backdrop-blur">
            <div className="h-7 w-24 animate-pulse rounded-full bg-foreground/10" />
            <div className="h-11 w-11 animate-pulse rounded-full bg-primary-green/25" />
          </header>

          <div className="flex min-h-0 flex-1 flex-col gap-2 px-3 py-3">
            {Array.from({ length: 7 }, (_, index) => (
              <ChatListLoadingRow key={index} />
            ))}
          </div>
        </div>

        <div className="hidden min-h-0 flex-1 flex-col bg-primary-background lg:flex">
          <div className="flex min-h-0 flex-1 items-center justify-center px-6 py-4">
            <div
              className={`${appElevatedPanelClassName} max-w-md bg-secondary-background/92 px-8 py-8`}
            >
              <div className="h-6 w-36 animate-pulse rounded-full bg-foreground/10" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ChatListLoadingRow() {
  return (
    <div className="flex items-center gap-3 rounded-[22px] border border-foreground/6 bg-primary-background/18 px-4 py-4">
      <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-foreground/10" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="h-4 w-28 animate-pulse rounded-full bg-foreground/10" />
        <div className="h-3 w-40 max-w-full animate-pulse rounded-full bg-foreground/8" />
      </div>
    </div>
  );
}
