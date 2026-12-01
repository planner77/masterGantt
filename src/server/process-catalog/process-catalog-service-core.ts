import { ProjectWorkAreaRepository } from "../repositories/project-work-area-repository-core";
import { ProcessContextRepository, ProcessContextError } from "../repositories/process-context-repository-core";
import type Database from "better-sqlite3";
import { ProjectRepository, EditSessionRepository } from "../repositories/project-repository-core";
import { LogisticsService } from "../logistics/logistics-service-core";
import { isCanonicalUuidV4 } from "../projects/project-contract";
import type { AuthorizedEditSession } from "../projects/project-service-core";
import type { ProcessContextResponse } from "../../contracts/process-catalog";

export class ProcessCatalogError extends Error {
  constructor(public readonly status: number, public readonly code: string, message = code) {
    super(message);
    this.name = "ProcessCatalogError";
  }
}
/** A catalog snapshot has no HTTP/session presentation permission. */
type ProcessContextServiceResponse = {
  data: Omit<ProcessContextResponse["data"], "permission">;
};

function fail(status: number, code: string): never {
  throw new ProcessCatalogError(status, code);
}
const inputObject = (input: unknown, keys: readonly string[]): Record<string, unknown> => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return fail(400, "INVALID_REQUEST");
  }
  const value = input as Record<string, unknown>;
  if (Object.keys(value).some((key) => !keys.includes(key))) {
    return fail(400, "INVALID_REQUEST");
  }
  return value;
};
const uuid = (value: unknown): string => typeof value === "string" && isCanonicalUuidV4(value) ? value : fail(400, "INVALID_REQUEST");
export class ProcessCatalogService {
  private readonly projects: ProjectRepository;
  private readonly sessions: EditSessionRepository;
  private readonly clock: () => Date;

  constructor(private readonly database: Database.Database, options: { clock?: () => Date } = {}) {
    this.projects = new ProjectRepository(database);
    this.sessions = new EditSessionRepository(database);
    this.clock = options.clock ?? (() => new Date());
  }
  private write<T>(operation: () => T): T {
    try {
      return this.database.transaction(operation).immediate();
    }
    catch (error) {
      if (error instanceof ProcessCatalogError || error instanceof ProcessContextError) {
        throw error;
      }
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
      if (code.startsWith("SQLITE_CONSTRAINT_UNIQUE") || code.startsWith("SQLITE_CONSTRAINT_PRIMARYKEY")) {
        fail(409, "PROCESS_CATALOG_CONFLICT");
      }
      if (code.startsWith("SQLITE_CONSTRAINT_FOREIGNKEY")) {
        fail(409, "PROCESS_CATALOG_IN_USE");
      }
      throw error;
    }
  }
  context(projectPublicId: string): ProcessContextServiceResponse {
    return this.database.transaction(() => {
      const project = this.projects.findByPublicId(uuid(projectPublicId));
      if (!project) return fail(404, "PROJECT_NOT_FOUND");
      return {
        data: {
          projectRevision: project.revision,
          processCatalogRevision: new ProcessContextRepository(this.database).revision(),
          projectWorkAreas: new ProjectWorkAreaRepository(this.database).list(project.id),
        },
      };
    })();
  }
  taskContext(projectPublicId: string, taskPublicId: string) {
    return this.database.transaction(() => {
      const project=this.projects.findByPublicId(uuid(projectPublicId));
      if(!project) return fail(404,"PROJECT_NOT_FOUND");
      const contexts=new ProcessContextRepository(this.database);
      const context=contexts.taskContexts(project.id).find(task=>task.taskId===uuid(taskPublicId));
      if(!context) return fail(404,"TASK_NOT_FOUND");
      return {data:{projectRevision:project.revision,processCatalogRevision:contexts.revision(),context}};
    })();
  }
  replaceTaskContext(authorization:AuthorizedEditSession,expected:number,taskPublicId:string,input:unknown) {
    return this.write(() => {
      const project=this.projects.findCredentialById(authorization.projectId),session=this.sessions.findById(authorization.sessionId);
      if(!project||!session||project.publicId!==authorization.projectPublicId||session.projectId!==project.id||project.authVersion!==authorization.projectAuthVersion||session.authVersion!==project.authVersion||!session.tokenHash.equals(authorization.tokenHash)||session.revokedAt!==null||!Number.isFinite(Date.parse(session.expiresAt))||Date.parse(session.expiresAt)<=this.clock().getTime()) return fail(401,"EDIT_SESSION_REQUIRED");
      if(project.revision!==expected) fail(412,"REVISION_MISMATCH");
      const parsed=inputObject(input,["processCatalogRevision","processLinks","workAreaLinks"]);
      const contexts=new ProcessContextRepository(this.database);
      contexts.requireRevision(parsed.processCatalogRevision);
      const task=this.database.prepare("SELECT id FROM tasks WHERE project_id=? AND public_id=?").get(project.id,uuid(taskPublicId)) as {id:number}|undefined;
      if(!task) return fail(404,"TASK_NOT_FOUND");
      const validated=contexts.validateTaskContext(project.id,task.id,{processLinks:parsed.processLinks,workAreaLinks:parsed.workAreaLinks},true);
      const previous=contexts.taskContexts(project.id).find(value=>value.taskId===taskPublicId);
      contexts.replaceTask(project.id,task.id,validated);
      const next=contexts.taskContexts(project.id).find(value=>value.taskId===taskPublicId);
      const changed=JSON.stringify(previous)!==JSON.stringify(next);
      if(changed&&!this.projects.advanceRevision(project.id,expected,this.clock().toISOString())) fail(412,"REVISION_MISMATCH");
      const logistics=new LogisticsService(this.database,{clock:this.clock});
      return {data:{project:logistics.getProjectDto(project.id),logistics:logistics.getLogisticsDto(project.id),context:next!,processCatalogRevision:contexts.revision(),permission:"edit" as const,operation:{kind:"taskProcessContext" as const,taskId:taskPublicId,changed}}};
    });
  }

}
