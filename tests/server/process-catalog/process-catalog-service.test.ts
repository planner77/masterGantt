import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { openDatabase } from "../../../src/server/db/core";
import { ProjectRepository } from "../../../src/server/repositories/project-repository-core";
import { LogisticsRepository } from "../../../src/server/repositories/logistics-repository-core";
import { ProjectWorkAreaRepository } from "../../../src/server/repositories/project-work-area-repository-core";
import { readProjectWorkAreaRevision } from "../../../src/server/repositories/process-catalog-repository-core";
import { ProcessCatalogService } from "../../../src/server/process-catalog/process-catalog-service-core";

describe("#933 replacement for shared catalog service reads", () => {
  it("delimits direct ownership and rejects oversized WorkArea lists without returning a partial snapshot", () => {
    const { database } = openDatabase({filename:":memory:",migrationsDirectory:join(process.cwd(),"db/migrations")});
    try {
      const now = "2026-12-01T00:00:00.000Z";
      const projects = new ProjectRepository(database), areas = new ProjectWorkAreaRepository(database), logistics = new LogisticsRepository(database);
      const makeProject = (name:string) => projects.insert({
        publicId:randomUUID(), name, description:"", status:"planned", passwordKdf:"scrypt",
        passwordSalt:Buffer.alloc(16),passwordHash:Buffer.alloc(32),scryptN:32768,scryptR:8,scryptP:3,scryptKeyLength:32,
        calendarTimezone:"Asia/Seoul",createdAt:now,updatedAt:now,
      });
      const project = makeProject("A"), other = makeProject("B");
      const makeProcess = (projectId:number) => logistics.insertProcess({projectId,publicId:randomUUID(),code:"P",name:"Process",parentId:null,now});
      const owner = makeProcess(project.id), foreign = makeProcess(other.id);
      const makeArea = (projectId:number, processId:number, count:number) => {
        for (let index=0;index<count;index++) areas.insert({projectId,processId,publicId:randomUUID(),code:"A-"+index,name:"Same name",active:true,sortOrder:index,now});
      };
      database.transaction(() => {
        makeArea(project.id,owner.id,200);
        makeArea(other.id,foreign.id,1);
      })();
      const contexts = new ProcessCatalogService(database);
      const before = contexts.context(project.publicId).data;
      expect(before.projectWorkAreas.map(area=>area.processId)).toEqual(Array(200).fill(owner.publicId));
      expect(before.processCatalogRevision).toBe(readProjectWorkAreaRevision(database));
      expect(contexts.context(other.publicId).data.projectWorkAreas).toMatchObject([{processId:foreign.publicId,code:"A-0"}]);
      areas.insert({projectId:project.id,processId:owner.id,publicId:randomUUID(),code:"OVERFLOW",name:"Overflow",active:false,sortOrder:999,now});
      expect(() => contexts.context(project.publicId)).toThrow(expect.objectContaining({status:422,code:"PROCESS_CATALOG_LIMIT_EXCEEDED"}));
      expect(database.pragma("foreign_key_check")).toEqual([]);
    } finally { database.close(); }
  });
});
