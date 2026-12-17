export default function Loading() {
  return (
    <div className="min-h-screen bg-cream" role="status" aria-live="polite">
      <span className="sr-only">Loading GreenBasket…</span>

      <header className="border-b border-line/60 bg-cream/80">
        <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-cream-deep" />
            <div className="h-5 w-32 animate-pulse rounded-full bg-cream-deep" />
          </div>
          <div className="hidden items-center gap-3 sm:flex">
            <div className="h-9 w-20 animate-pulse rounded-full bg-cream-deep/75" />
            <div className="h-9 w-20 animate-pulse rounded-full bg-cream-deep/75" />
            <div className="h-9 w-24 animate-pulse rounded-full bg-cream-deep/75" />
          </div>
          <div className="h-10 w-10 animate-pulse rounded-full bg-cream-deep sm:hidden" />
        </div>
      </header>

      <main aria-hidden className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="grid animate-pulse gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <div className="h-7 w-44 rounded-full bg-cream-deep/80" />
            <div className="mt-5 h-12 w-full max-w-xl rounded-2xl bg-cream-deep" />
            <div className="mt-3 h-12 w-4/5 max-w-md rounded-2xl bg-cream-deep" />
            <div className="mt-5 space-y-2.5">
              <div className="h-4 w-full max-w-lg rounded-full bg-cream-deep/70" />
              <div className="h-4 w-11/12 max-w-md rounded-full bg-cream-deep/70" />
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <div className="h-12 w-40 rounded-full bg-cream-deep" />
              <div className="h-12 w-36 rounded-full bg-cream-deep/70" />
            </div>
            <div className="mt-8 flex gap-6">
              <div className="h-12 w-24 rounded-2xl bg-cream-deep/70" />
              <div className="h-12 w-24 rounded-2xl bg-cream-deep/70" />
              <div className="h-12 w-24 rounded-2xl bg-cream-deep/70" />
            </div>
          </div>
          <div className="h-72 rounded-[2rem] border border-line/70 bg-white p-5 shadow-soft sm:h-80">
            <div className="h-full rounded-[1.5rem] bg-cream-deep/60" />
          </div>
        </div>

        <div className="mt-14">
          <div className="h-8 w-56 animate-pulse rounded-xl bg-cream-deep" />
          <div className="mt-5 grid animate-pulse gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-[1.6rem] border border-line/70 bg-white p-3 shadow-soft"
              >
                <div className="aspect-[4/3] rounded-[1.2rem] bg-cream-deep/60" />
                <div className="mt-3 h-4 w-4/5 rounded-full bg-cream-deep" />
                <div className="mt-2 h-3 w-1/2 rounded-full bg-cream-deep/70" />
                <div className="mt-4 flex items-center justify-between">
                  <div className="h-5 w-16 rounded-full bg-cream-deep" />
                  <div className="h-9 w-9 rounded-xl bg-cream-deep/80" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
