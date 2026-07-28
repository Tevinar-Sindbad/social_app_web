import { appElevatedPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';

/**
 * Loading fallback shown while the protected post detail page is being prepared.
 */
export default function PostViewerLoading() {
  return (
    <div className="app-scrollbar-secondary flex min-h-0 flex-1 flex-col overflow-y-auto pr-5">
      <article className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <section className={`${appElevatedPanelClassName} overflow-hidden`}>
          <div className="flex flex-col gap-5 px-6 py-7 sm:px-8 sm:py-8">
            <div className="flex flex-wrap gap-2">
              <div className="h-7.5 w-24 animate-pulse rounded-full border border-foreground/8 bg-primary-background" />
              <div className="h-7.5 w-28 animate-pulse rounded-full border border-foreground/8 bg-primary-background" />
              <div className="h-7.5 w-20 animate-pulse rounded-full border border-foreground/8 bg-primary-background" />
            </div>

            <div className="flex flex-col gap-3">
              <div className="h-10 w-4/5 max-w-3xl animate-pulse rounded-2xl bg-primary-background sm:h-12" />
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <div className="h-4 w-28 animate-pulse rounded-full bg-primary-background" />
                <div className="h-4 w-40 animate-pulse rounded-full bg-primary-background" />
              </div>
            </div>

            <div className="h-72 animate-pulse rounded-[18px] border border-foreground/6 bg-primary-background sm:h-96" />

            <div className="flex flex-col gap-3">
              <div className="h-4 w-full animate-pulse rounded-full bg-primary-background" />
              <div className="h-4 w-full animate-pulse rounded-full bg-primary-background" />
              <div className="h-4 w-11/12 animate-pulse rounded-full bg-primary-background" />
              <div className="h-4 w-4/5 animate-pulse rounded-full bg-primary-background" />
              <div className="h-4 w-5/6 animate-pulse rounded-full bg-primary-background" />
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
