import { ProcessContextError } from "../repositories/process-context-repository-core";
import { randomUUID } from "node:crypto";
import type { ProcessContextResponse } from "../../contracts/process-catalog";

import { apiErrorResponse, PublicApiError } from "../http/api-error-core";
import { parseRequiredIfMatch, readBoundedJson } from "../http/request-core";
import { isCanonicalUuidV4 } from "../projects/project-contract";
import { EditSessionInvalidError, RevisionMismatchError, type AuthorizationResult } from "../projects/project-service-core";
import { parseEditSessionCookie } from "../security/cookie-core";
import { ConfigurationError, isExactAllowedOrigin, parseApplicationBaseUrl } from "../security/origin-core";
import { ProcessCatalogError, type ProcessCatalogService } from "./process-catalog-service-core";

const NO_STORE = { "Cache-Control": "private, no-store" };

export interface ProcessCatalogHandlerDependencies {
  service: ProcessCatalogService | (() => ProcessCatalogService);
  projectService?: { authorize(publicId: string, rawToken: string | undefined): AuthorizationResult } | (() => { authorize(publicId: string, rawToken: string | undefined): AuthorizationResult });
  applicationBaseUrl?: string;
  allowInsecureHttp?: string;
  environment?: string;
  requestId?: () => string;
}

function resolve<T>(value: T | (() => T)): T {
  return typeof value === "function" ? (value as () => T)() : value;
}

function invalid(): never {
  throw new PublicApiError(400, "INVALID_REQUEST", "The process context request is invalid.");
}

function applicationUrl(d: ProcessCatalogHandlerDependencies): URL {
  try { return parseApplicationBaseUrl(d.applicationBaseUrl, d.environment, d.allowInsecureHttp); }
  catch (error) {
    if (error instanceof ConfigurationError) throw new PublicApiError(500, "CONFIGURATION_ERROR", "The service is not configured correctly.");
    throw error;
  }
}

function requireOrigin(request: Request, url: URL): void {
  if (!isExactAllowedOrigin(request.headers.get("origin"), url)) throw new PublicApiError(403, "ORIGIN_NOT_ALLOWED", "The request origin is not allowed.");
}

function json(body: unknown, revision: number, status = 200): Response {
  return Response.json(body, { status, headers: { ...NO_STORE, ETag: `"${revision}"` } });
}

function fail(error: unknown, d: ProcessCatalogHandlerDependencies): Response {
  let mapped = error;
  if (error instanceof ProcessCatalogError || error instanceof ProcessContextError) mapped = new PublicApiError(error.status, error.code, error.message);
  else if (error instanceof EditSessionInvalidError) mapped = new PublicApiError(401, "EDIT_SESSION_REQUIRED", "A valid edit session is required.");
  else if (error instanceof RevisionMismatchError) mapped = new PublicApiError(412, "REVISION_MISMATCH", "Project changed. Reload and retry.");
  const response = apiErrorResponse(mapped, (d.requestId ?? randomUUID)());
  response.headers.set("Cache-Control", NO_STORE["Cache-Control"]);
  return response;
}

function query(request: Request, keys: string[]): URLSearchParams {
  const params = new URL(request.url).searchParams;
  for (const key of params.keys()) if (!keys.includes(key) || params.getAll(key).length !== 1) invalid();
  return params;
}

function projectAuthorization(request: Request, publicId: string, d: ProcessCatalogHandlerDependencies, url: URL): AuthorizationResult {
  if (!isCanonicalUuidV4(publicId)) throw new PublicApiError(404, "PROJECT_NOT_FOUND", "Project not found.");
  if (!d.projectService) throw new Error("Project authorization dependency is required.");
  const cookie = parseEditSessionCookie(request.headers.get("cookie"), d.environment, url);
  const authorization = resolve(d.projectService).authorize(publicId, cookie.state === "present" ? cookie.rawToken : undefined);
  if (authorization.kind === "projectNotFound") throw new PublicApiError(404, "PROJECT_NOT_FOUND", "Project not found.");
  return authorization;
}

export function handleGetProjectProcessContext(request: Request, publicId: string, d: ProcessCatalogHandlerDependencies): Response {
  try {
    const url = applicationUrl(d);
    const authorization = projectAuthorization(request, publicId, d, url);
    query(request, []);
    const result = resolve(d.service).context(publicId);
    const response: ProcessContextResponse = {
      data: { ...result.data, permission: authorization.kind === "authorized" ? "edit" : "readonly" },
    };
    return json(response, result.data.projectRevision);
  } catch (error) { return fail(error, d); }
}

export function handleGetTaskProcessContext(request:Request,publicId:string,taskId:string,d:ProcessCatalogHandlerDependencies):Response {
 try {
  const url=applicationUrl(d);query(request,[]);
  const authorization=projectAuthorization(request,publicId,d,url);
  const result=resolve(d.service).taskContext(publicId,taskId);
  return json({data:{...result.data,permission:authorization.kind==="authorized"?"edit":"readonly"}},result.data.projectRevision);
 } catch(error){return fail(error,d);}
}
export async function handleReplaceTaskProcessContext(request:Request,publicId:string,taskId:string,d:ProcessCatalogHandlerDependencies):Promise<Response> {
 try {
  const url=applicationUrl(d);requireOrigin(request,url);query(request,[]);
  const authorization=projectAuthorization(request,publicId,d,url);
  if(authorization.kind!=="authorized") throw new PublicApiError(401,"EDIT_SESSION_REQUIRED","A valid edit session is required.");
  if(!isCanonicalUuidV4(taskId)) invalid();
  const revision=parseRequiredIfMatch(request),body=await readBoundedJson(request);
  const result=resolve(d.service).replaceTaskContext(authorization.authorization,revision,taskId,body);
  return json(result,result.data.project.revision);
 } catch(error){return fail(error,d);}
}
