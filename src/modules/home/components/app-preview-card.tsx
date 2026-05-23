import Image from "next/image"
import { CheckCircle2, ExternalLink } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { AppPreviewCardProps } from "@/types"

export function AppPreviewCard({
  preview,
  isAuditing,
  onConfirm,
}: AppPreviewCardProps) {
  return (
    <section className="rounded-3xl border bg-background/80 p-5 shadow-lg shadow-primary/10">
      <div className="flex gap-4">
        {preview.iconUrl ? (
          <Image
            src={preview.iconUrl}
            alt={`${preview.name} icon`}
            width={72}
            height={72}
            className="size-18 rounded-2xl border shadow-md"
          />
        ) : (
          <div className="size-18 rounded-2xl border bg-muted shadow-inner" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-primary">
            Is this the app you meant?
          </p>
          <h2 className="truncate text-xl font-semibold">{preview.name}</h2>
          <p className="truncate text-sm text-muted-foreground">
            {preview.developer}
          </p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">
              {preview.category}
            </span>
            <span className="rounded-full bg-secondary/35 px-2.5 py-1 font-medium text-secondary-foreground">
              {preview.country.toUpperCase()}
            </span>
            <span className="rounded-full bg-accent px-2.5 py-1 font-medium text-accent-foreground">
              {preview.ratingAverage
                ? `${preview.ratingAverage.toFixed(1)} stars`
                : "Rating unavailable"}
            </span>
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button
          onClick={() => onConfirm(preview.appStoreUrl)}
          disabled={isAuditing}
          className="rounded-xl"
        >
          <CheckCircle2 />
          Yes, run audit
        </Button>
        <Button asChild variant="outline" className="rounded-xl">
          <a href={preview.appStoreUrl} target="_blank" rel="noreferrer">
            Open listing
            <ExternalLink />
          </a>
        </Button>
      </div>
    </section>
  )
}
