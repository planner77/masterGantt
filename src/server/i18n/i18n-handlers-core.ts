import { createHash, randomUUID } from "node:crypto";
import { apiErrorResponse, PublicApiError } from "../http/api-error-core";
import { parseRequiredIfMatch, readBoundedJson } from "../http/request-core";
import { ConfigurationError, isExactAllowedOrigin, parseApplicationBaseUrl } from "../security/origin-core";
import { parseProjectMasterAdminCookie } from "../security/project-master-admin-cookie-core";
import { FixedWindowRateLimiter } from "../security/rate-limit-core";
import type { I18nService } from "./i18n-service-core";

const mutationLimiter = new FixedWindowRateLimiter(120, 60_000, 1024);
const adminReadLimiter = new FixedWindowRateLimiter(300, 60_000, 1024);
export interface I18nHandlerDependencies {
  service: I18nService | (() => I18nService);
  applicationBaseUrl?: string;
  environment?: string;
  allowInsecureHttp?: string;
  requestId?: () => string;
  limiter?: FixedWindowRateLimiter;
  readLimiter?: FixedWindowRateLimiter;
}
export async function handleI18n(request: Request, operation: "runtime" | "admin" | "command", deps: I18nHandlerDependencies): Promise<Response> {
  const requestId = (deps.requestId ?? randomUUID)();
  try {
    const service = typeof deps.service === "function" ? deps.service() : deps.service;
    if (operation === "runtime") {
      const snapshot = service.runtime();
      const etag = `"${createHash("sha256").update(JSON.stringify(snapshot)).digest("hex")}"`;
      const headers = { ETag: etag, "Cache-Control": "public, max-age=0, must-revalidate", "X-Content-Type-Options": "nosniff" };
      if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
      return Response.json({ data: snapshot }, { headers });
    }
    let applicationUrl: URL;
    try { applicationUrl = parseApplicationBaseUrl(deps.applicationBaseUrl, deps.environment, deps.allowInsecureHttp); }
    catch (error) { if (error instanceof ConfigurationError) throw new PublicApiError(500, "CONFIGURATION_ERROR", "The service is not configured correctly."); throw error; }
    if (request.headers.get("sec-fetch-site") === "cross-site" ||
        ((operation === "command" || request.headers.has("origin")) && !isExactAllowedOrigin(request.headers.get("origin"), applicationUrl))) throw new PublicApiError(403, "ORIGIN_NOT_ALLOWED", "The request origin is not allowed.");
    const token = parseProjectMasterAdminCookie(request.headers.get("cookie"), deps.environment, applicationUrl);
    const session = service.requireAdmin(token);
    if (operation === "admin") {
      const decision = (deps.readLimiter ?? adminReadLimiter).consume(createHash("sha256").update(String(session.id)).digest("hex"));
      if (!decision.allowed) throw new PublicApiError(429, "RATE_LIMITED", "Translation read rate limit exceeded.", [], { "Retry-After": String(decision.retryAfterSeconds) });
      const result = service.admin(token);
      return Response.json({ data: result }, { headers: { "Cache-Control": "private, no-store", ETag: `"${result.revision}"` } });
    }
    const decision = (deps.limiter ?? mutationLimiter).consume(createHash("sha256").update(String(session.id)).digest("hex"));
    if (!decision.allowed) throw new PublicApiError(429, "RATE_LIMITED", "Translation command rate limit exceeded.", [], { "Retry-After": String(decision.retryAfterSeconds) });
    const revision = parseRequiredIfMatch(request);
    const result = service.command(token, revision, await readBoundedJson(request, 128 * 1024));
    return Response.json({ data: result }, { headers: { "Cache-Control": "private, no-store", ETag: `"${result.revision}"` } });
  } catch (error) {
    if (operation === "runtime") return Response.json({ error: { code: "I18N_UNAVAILABLE", message: "Translations are temporarily unavailable." } }, { status: 503, headers: { "Cache-Control": "no-store" } });
    const response = apiErrorResponse(error, requestId);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
}
