import { afterEach, describe, expect, it } from "vitest";
import { issue623BackendFixture } from "../../fixtures/issue-623-backend-fixture";
import { ProcessCatalogService } from "../../../src/server/process-catalog/process-catalog-service-core";
import { ProjectMasterRepository } from "../../../src/server/repositories/project-master-repository-core";
import { loadTaskTargetBindingSnapshot } from "../../../src/server/repositories/task-target-binding-repository-core";

const fixtures: ReturnType<typeof issue623BackendFixture>[] = [];
afterEach(() => fixtures.splice(0).forEach(f => f.db.close()));

describe("#933 replacement for shared-mapping compatibility", () => {
  it("changes the Project Site independently of direct WorkAreas and retained Target bindings", () => {
    const f = issue623BackendFixture(); fixtures.push(f);
    const service = new ProcessCatalogService(f.db), masters = new ProjectMasterRepository(f.db);
    const areasBefore = service.context(f.project.publicId).data.projectWorkAreas;
    const bindingsBefore = loadTaskTargetBindingSnapshot(f.db,f.project.id);
    expect(areasBefore.map(area=>area.id).sort()).toEqual([...f.areas.keys()].map(f.id).sort());
    expect(masters.relationProjectUsage(f.bu.id,f.product.id,f.siteA.id)).toBe(1);

    expect(f.projectService.updateMetadata(f.auth,1,{siteEntityId:f.siteB.publicId}).data.project.siteEntity?.id).toBe(f.siteB.publicId);

    expect(service.context(f.project.publicId).data.projectWorkAreas).toEqual(areasBefore);
    expect(loadTaskTargetBindingSnapshot(f.db,f.project.id)).toEqual(bindingsBefore);
    expect(masters.relationProjectUsage(f.bu.id,f.product.id,f.siteA.id)).toBe(0);
    expect(masters.relationProjectUsage(f.bu.id,f.product.id,f.siteB.id)).toBe(1);
    expect(f.db.pragma("foreign_key_check")).toEqual([]);
  });
});
