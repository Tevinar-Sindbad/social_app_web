import 'client-only';

import { SendHorizonal } from 'lucide-react';
import { Loader } from '@/core/neutral/ui/loader';

/**
 * Right-pane-only loading skeleton shown while a selected chat message list is
 * resolving on the client.
 */
export function ChatMessageListLoadingPlaceHolder() {
  return (
    <section className="flex h-full min-h-0 flex-1 flex-col bg-primary-background">
      <header className="flex items-center gap-3 border-b border-foreground/6 bg-primary-background/60 px-4 py-3 backdrop-blur">
        <div className="h-9 w-9 animate-pulse rounded-full bg-foreground/8 lg:hidden" />
        <div className="h-12 w-12 animate-pulse rounded-full bg-secondary-background" />
        <div className="h-5 w-36 animate-pulse rounded-full bg-foreground/10" />
      </header>
      <div
        role="status"
        className="flex min-h-0 flex-1 flex-col items-center justify-center"
      >
        <Loader />
        <span className="sr-only">Loading chat messages</span>
      </div>
      <footer className="border-t border-foreground/6 bg-primary-background/60 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3 rounded-[22px] border border-foreground/6 bg-secondary-background px-4 py-3 shadow-[0_18px_44px_rgba(24,24,32,0.24)]">
          <div className="h-6 w-30 animate-pulse rounded-full bg-foreground/8" />
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-green/35 text-primary-background">
            <SendHorizonal size={18} />
          </div>
        </div>
      </footer>
    </section>
  );
}
