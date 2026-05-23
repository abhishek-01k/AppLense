import { getAuditModelDisplayConfig } from "@/server/config/env"

export function GET() {
  const model = getAuditModelDisplayConfig()

  return Response.json({
    providerId: model.providerId,
    modelId: model.modelId,
  })
}
