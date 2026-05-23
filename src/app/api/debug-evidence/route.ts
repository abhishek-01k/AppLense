import { z } from "zod"

import { parseAppStoreUrl } from "@/lib/aso"
import {
  discoverCompetitors,
  fetchAppMetadata,
  fetchPageSupplement,
} from "@/server/aso/apple-client"

const requestSchema = z.object({
  appUrl: z.string().url(),
})

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const appUrl = searchParams.get("appUrl")

  const { appUrl: validatedUrl } = requestSchema.parse({ appUrl })

  const parsedUrl = parseAppStoreUrl(validatedUrl)
  const metadata = await fetchAppMetadata(parsedUrl)
  const [pageSupplement, competitors] = await Promise.all([
    fetchPageSupplement(metadata),
    discoverCompetitors(metadata),
  ])

  return Response.json({
    parsedUrl,
    metadata,
    pageSupplement,
    competitors,
  })
}
