export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading communities</p>
      <div className="h-10 w-48 animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none" />
      <div className="mt-4 h-16 max-w-2xl animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none" />
      <div className="mt-8 h-12 animate-pulse rounded-lg bg-surface motion-reduce:animate-none" />
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-64 animate-pulse rounded-lg border border-border bg-surface motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  );
}
