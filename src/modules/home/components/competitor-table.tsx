import type { CompetitorTableProps } from "@/types"

export function CompetitorTable({ competitors }: CompetitorTableProps) {
  if (competitors.length === 0) {
    return (
      <section className="rounded-3xl border bg-card/88 p-6 shadow-xl shadow-primary/5 backdrop-blur">
        <h2 className="text-2xl font-semibold tracking-tight">
          Competitor Comparison
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          No strong public competitors were discovered from Apple search.
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-3xl border bg-card/88 p-6 shadow-xl shadow-primary/5 backdrop-blur">
      <h2 className="text-2xl font-semibold tracking-tight">
        Competitor Comparison
      </h2>
      <div className="mt-5 overflow-x-auto rounded-2xl border bg-background/70">
        <div className="grid min-w-[720px] grid-cols-5 bg-primary px-4 py-3 text-xs font-medium tracking-[0.14em] text-primary-foreground uppercase">
          <span>App</span>
          <span>Category</span>
          <span>Rating</span>
          <span>Screens</span>
          <span>Gap</span>
        </div>
        {competitors.map((competitor) => (
          <div
            key={competitor.name}
            className="grid min-w-[720px] grid-cols-5 gap-3 border-t px-4 py-4 text-sm transition hover:bg-accent/50"
          >
            <span className="font-medium">{competitor.name}</span>
            <span className="text-muted-foreground">{competitor.category}</span>
            <span className="text-muted-foreground">
              {competitor.ratingAverage
                ? `${competitor.ratingAverage.toFixed(1)} (${competitor.ratingCount ?? 0})`
                : "N/A"}
            </span>
            <span className="text-muted-foreground">
              {competitor.screenshotCount}
            </span>
            <span className="text-muted-foreground">{competitor.gap}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
