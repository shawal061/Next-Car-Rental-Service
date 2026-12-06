export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14" aria-busy="true">
      <p className="sr-only" role="status">
        Loading cars
      </p>
      <div className="h-12 w-56 animate-pulse rounded-lg bg-concrete motion-reduce:animate-none" />
      <div className="mt-8 h-36 animate-pulse rounded-xl bg-concrete motion-reduce:animate-none" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="h-96 animate-pulse rounded-xl bg-concrete motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  );
}
