export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="animate-pulse space-y-3">
            <div className="aspect-square rounded-2xl bg-ink-800" />
            <div className="h-3 w-3/4 rounded bg-ink-800" />
            <div className="h-3 w-1/2 rounded bg-ink-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
