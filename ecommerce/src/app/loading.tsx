export default function RootLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas">
      <div className="flex flex-col items-center gap-5">
        <span className="font-display text-3xl font-semibold tracking-[0.16em] text-ink">
          AVORA<span className="text-gold">.</span>
        </span>
        <span className="h-px w-36 overflow-hidden bg-line">
          <span className="block h-full w-1/2 animate-marquee bg-gold" />
        </span>
        <span className="text-[11px] uppercase tracking-[0.3em] text-muted">
          Loading
        </span>
      </div>
    </div>
  );
}
