import { cn } from "@/lib/utils"
import type { ScoreCardProps } from "@/types"

export function ScoreCard({ audit }: ScoreCardProps) {
  return (
    <section className="overflow-hidden rounded-3xl border bg-card/88 p-6 shadow-xl shadow-primary/5 backdrop-blur">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">
            ASO Score Card
          </p>
          <h2 className="text-3xl font-semibold tracking-tight">
            {audit.appName}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {audit.summary}
          </p>
        </div>
        <div className="rounded-3xl bg-linear-to-br from-primary to-primary/80 px-7 py-5 text-center text-primary-foreground shadow-2xl shadow-primary/25">
          <div className="text-5xl font-semibold tracking-tight">
            {audit.overallScore}
          </div>
          <div className="text-xs tracking-[0.22em] uppercase opacity-80">
            out of 100
          </div>
        </div>
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {audit.scoreCard.map((dimension) => (
          <div
            key={dimension.id}
            className="rounded-2xl border bg-background/70 p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium">{dimension.label}</p>
                <p className="text-xs text-muted-foreground">
                  Weight {dimension.weight}%
                </p>
              </div>
              <p className="text-lg font-semibold">{dimension.score}/10</p>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted shadow-inner">
              <div
                className={cn(
                  "h-full rounded-full",
                  dimension.score >= 7
                    ? "bg-primary"
                    : dimension.score >= 5
                      ? "bg-secondary"
                      : "bg-destructive"
                )}
                style={{ width: `${dimension.score * 10}%` }}
              />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {dimension.rationale}
            </p>
            {dimension.evidence[0] ? (
              <p className="mt-3 rounded-2xl bg-accent/60 p-3 text-xs text-accent-foreground/80">
                Evidence: {dimension.evidence[0]}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  )
}
