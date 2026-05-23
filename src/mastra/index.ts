import { Mastra } from "@mastra/core/mastra"

import { appLenseAgent } from "./agents/app-lense-agent"
import { asoAuditAgent } from "./agents/aso-audit-agent"
import { asoAuditWorkflow } from "./workflows/aso-audit-workflow"

export const mastra = new Mastra({
  agents: {
    appLenseAgent,
    asoAuditAgent,
  },
  workflows: {
    asoAuditWorkflow,
  },
})
