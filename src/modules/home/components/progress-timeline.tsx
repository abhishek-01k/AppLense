import { Loader2 } from "lucide-react"

import type { ProgressTimelineProps } from "@/types"

export function ProgressTimeline({ items, isRunning }: ProgressTimelineProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <section className="rounded-3xl border bg-card/88 p-5 shadow-xl shadow-primary/5 backdrop-blur">
      <div className="flex items-center gap-2 text-sm font-medium text-primary">
        {isRunning ? <Loader2 className="size-4 animate-spin" /> : null}
        Audit progress
      </div>
      <div className="mt-4 space-y-3">
        {items.map((item, index) => (
          <div key={`${item}-${index}`} className="flex gap-3 text-sm">
            <div className="mt-1 size-2.5 rounded-full bg-secondary shadow-[0_0_0_4px_--theme(--color-secondary/20)]" />
            <p className="text-muted-foreground">{item}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
