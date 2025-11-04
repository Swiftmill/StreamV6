export default function SkeletonCard() {
  return (
    <div className="w-40 shrink-0 animate-pulse overflow-hidden rounded-2xl bg-surface/80">
      <div className="h-56 bg-neutral-800" />
      <div className="space-y-2 p-3">
        <div className="h-3 w-3/4 rounded bg-neutral-800" />
        <div className="h-3 w-1/2 rounded bg-neutral-800" />
      </div>
    </div>
  );
}
