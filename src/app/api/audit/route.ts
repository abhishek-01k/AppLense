import { z } from "zod"

import { createAuditStream } from "@/server/aso/audit-service"

const requestSchema = z.object({
  appUrl: z.string().url(),
})

export async function POST(request: Request) {
  const body = requestSchema.parse(await request.json())

  return createAuditStream(body.appUrl)
}
