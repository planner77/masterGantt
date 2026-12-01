import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { openDatabase } from "../../../src/server/db/core";
import { LogisticsService } from "../../../src/server/logistics/logistics-service-core";
import { handleGetProjectProcessContext } from "../../../src/server/process-catalog/process-catalog-handlers-core";
import { ProcessCatalogService } from "../../../src/server/process-catalog/process-catalog-service-core";
import { TaskFieldProjectService } from "../../../src/server/projects/task-field-project-service";
import { editSessionCookieName } from "../../../src/server/security/cookie-core";
import { hashSessionToken } from "../../../src/server/security/session-core";

const base = "https://gantt.example.test";
describe("#933 Project-only process context HTTP contract", () => {
  it("returns exact direct ownership with session-derived permissions and no shared payload", async () => {
    const { database } = openDatabase({ filename: ":memory:", migrationsDirectory: join(process.cwd(), "db/migrations") });
    const token = "a".repeat(43);
    try {
      const projectService = new TaskFieldProjectService(database, {
        hashPassword: async () => ({algorithm:"scrypt", salt:Buffer.alloc(16), hash:Buffer.alloc(32), n:32768, r:8, p:3, keyLength:32}),
        generateSessionToken: () => ({rawToken:token, tokenHash:hashSessionToken(token)}),
      });
      const project = (await projectService.create({ name:"Direct", description:"", editPassword:"fixture-password" })).response.data.project;
      const session = projectService.authorize(project.publicId, token);
      if (session.kind !== "authorized") throw new Error("Test session required");
      const logistics = new LogisticsService(database);
      const changed = logistics.createProcess(session.authorization, project.revision, { code:"P", name:"Process" });
      const process = changed.data.logistics.processes[0];
      const created = logistics.mutateWorkArea(session.authorization, changed.data.project.revision, "create", process.id, {name:"Owned"});
      const dependencies = { projectService, service:new ProcessCatalogService(database), environment:"production", applicationBaseUrl:base };
      const route = `${base}/api/projects/${project.publicId}/logistics/process-context`;
      const get = (request:Request, id=project.publicId) => handleGetProjectProcessContext(request,id,dependencies);
      const publicRead = get(new Request(route));
      const editorRead = get(new Request(route, {headers:{Cookie:`${editSessionCookieName("production",new URL(base))}=${token}`}}));
      for (const [response, permission] of [[publicRead,"readonly"],[editorRead,"edit"]] as const) {
        expect(response.status).toBe(200);
        expect(response.headers.get("cache-control")).toBe("private, no-store");
        expect(response.headers.get("etag")).toBe(`"${created.data.project.revision}"`);
        expect(response.headers.has("set-cookie")).toBe(false);
        const {data} = await response.json();
        expect(data).toEqual({
          projectRevision:created.data.project.revision, processCatalogRevision:1, permission,
          projectWorkAreas:[expect.objectContaining({name:"Owned",processId:process.id,occurrenceId:null})],
        });
      }
      expect(get(new Request(route),randomUUID()).status).toBe(404);
      expect(get(new Request(route+"?unknown=true")).status).toBe(400);
      expect(database.pragma("foreign_key_check")).toEqual([]);
    } finally { database.close(); }
  });
});
