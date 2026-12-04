export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="mx-auto max-w-[1320px] space-y-6 px-6 py-16"
    >
      <div className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-brand-500 motion-safe:animate-pulse" />
      <div className="h-10 w-2/3 rounded-lg bg-paper motion-safe:animate-pulse" />
      <div className="h-72 rounded-xl bg-paper motion-safe:animate-pulse" />
    </div>
  );
}
