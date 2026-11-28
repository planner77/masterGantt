import { withApiRequestLogging } from "@/server/http/request-context-core";
import { readApplicationConfiguration } from "@/server/security/origin-core";
import { getI18nService } from "@/server/i18n/i18n-service";
import { handleI18n } from "@/server/i18n/i18n-handlers-core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const ROUTE = "/api/i18n/runtime";

export async function GET(request: Request): Promise<Response> {
  return withApiRequestLogging(request, { route: ROUTE, trustProxy: process.env.TRUST_PROXY }, (requestId) =>
    handleI18n(request, "runtime", { service: getI18nService, ...readApplicationConfiguration(process.env), requestId: () => requestId }),
  );
}
