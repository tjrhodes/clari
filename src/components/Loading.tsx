/**
 * The placeholder a page shows while its data is on its way: the title
 * band and a few lines, pulsing. It's marked data-page-loading, so the
 * page-change wave waits until it's gone.
 */
export function Loading() {
  return (
    <main data-page-loading aria-busy="true">
      <div className="border-b border-(--line) bg-(--mist)">
        <div className="wrap py-5 md:py-8"><div className="h-9 w-2/3 animate-pulse rounded bg-(--stone)/50 md:h-12" /></div>
      </div>
      <div className="wrap space-y-4 py-6 md:py-8">
        <div className="h-4 w-full animate-pulse rounded bg-(--mist)" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-(--mist)" />
      </div>
    </main>
  );
}
