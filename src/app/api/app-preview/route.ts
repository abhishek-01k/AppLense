import { NextResponse } from "next/server"
import { z } from "zod"

import { getAppPreview } from "@/server/aso/audit-service"

const requestSchema = z.object({
  appUrl: z.string().url(),
})

export async function POST(request: Request) {
  try {
    const body = requestSchema.parse(await request.json())
    const preview = await getAppPreview(body.appUrl)

    return NextResponse.json({ preview })
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Unable to fetch that App Store listing.",
      },
      { status: 400 }
    )
  }
}
