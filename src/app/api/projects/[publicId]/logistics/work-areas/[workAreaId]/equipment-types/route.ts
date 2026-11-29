import { withApiRequestLogging } from "@/server/http/request-context-core";
import { readApplicationConfiguration } from "@/server/security/origin-core";
import { getLogisticsService } from "@/server/logistics/logistics-service";
import { handleMutateWorkAreaEquipmentType } from "@/server/logistics/logistics-handlers-core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ publicId: string; workAreaId: string }> };

async function mutate(request: Request, context: Context, action: "create" | "delete") {
  const { publicId, workAreaId } = await context.params;
  return withApiRequestLogging(request, {
    route: "/api/projects/[publicId]/logistics/work-areas/[workAreaId]/equipment-types",
    trustProxy: process.env.TRUST_PROXY,
  }, requestId => {
    const { logistics, project } = getLogisticsService();
    return handleMutateWorkAreaEquipmentType(request, publicId, workAreaId, action, {
      logisticsService: logistics, projectService: project, ...readApplicationConfiguration(process.env), requestId: () => requestId,
    });
  });
}

export function POST(request: Request, context: Context) {
  return mutate(request, context, "create");
}

export function DELETE(request: Request, context: Context) {
  return mutate(request, context, "delete");
}
