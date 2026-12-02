/**
 * The placeholder a page shows while its data is on its way. It's marked
 * data-page-loading, so the page-change wave waits until it's gone.
 */
export function Loading() {
  return (
    <main data-page-loading className="wrap space-y-4 py-8" aria-busy="true">
      <div className="h-10 w-2/3 animate-pulse rounded bg-(--mist)" />
      <div className="h-4 w-full animate-pulse rounded bg-(--mist)" />
      <div className="h-4 w-5/6 animate-pulse rounded bg-(--mist)" />
    </main>
  );
}
