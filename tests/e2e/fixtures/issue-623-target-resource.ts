import { ISSUE_623_TARGET_RESOURCE as oracle } from "../../fixtures/issue-623-target-resource";
import type { Page } from "@playwright/test";
import { expect } from "./isolated-application";
import type { ObserveIsolatedApi } from "./isolated-application-diagnostics";
import { createTargetProject } from "./target-project";
import { issue621ResourcePassword } from "./issue-621-target-project";
import type { LogisticsTargetDto, LogisticsTargetMutationResponse } from "../../../src/contracts/logistics-targets";
import type { ProjectMasterAdminResponse } from "../../../src/contracts/project-master";
import type { ResourceDashboardDto, ResourceDashboardDetailsDto } from "../../../src/contracts/resource-dashboard";

/** Cumulative real HTTP fixture; logical F0 codes map to canonical server UUIDs. */
export async function seedIssue623(page: Page, origin: string, observeApi: ObserveIsolatedApi, wide = false) {
  const f = await createTargetProject(page, origin, observeApi);
  // F0 explicitly uses five weekdays; do not inherit the default KR holiday rule.
  await f.mutate("/work-calendar", { countryRules: [], customDates: [] }, "put");
  let masters = (await (await page.request.get(`${origin}/api/project-master/admin/items`)).json()) as ProjectMasterAdminResponse;
  const masterWrite = async (path: string, data: object) => {
    const response = await page.request.post(`${origin}/api/project-master/admin/${path}`, { headers: { Origin: origin, "If-Match": `"${masters.data.revision}"` }, data });
    expect(response.ok(), await response.text()).toBe(true); masters = await response.json();
  };
  const businessUnitId = masters.data.items.find(item => item.category === "BUSINESS_UNIT")!.id;
  const productId = masters.data.items.find(item => item.category === "PRODUCT")!.id;
  const siteA = masters.data.items.find(item => item.category === "SITE_ENTITY")!.id;
  await masterWrite("items", { category: "SITE_ENTITY", code: "SITE-B", name: "제2 사업장" });
  const siteB = masters.data.items.find(item => item.code === "SITE-B")!.id;
  await masterWrite("relations", { businessUnitId, productId, siteEntityId: siteB });
  const targets: LogisticsTargetDto[] = [];
  for (const [index, code] of (wide ? ["A", "B", "C", "D", "E"] : ["A", "B"]).entries()) {
    const sharedMcs = targets[0]?.members.find(member => member.code === "MCS-1");
    const response = await f.seedLegacy("/logistics/targets", { code: `TARGET-${code}`, name: `기존 물류 연결 ${code} · 긴 물류 설비 통합 제어 이름`, scope: "process", projectProcessId: f.processIds[index % 2], ...(index === 0 ? { workAreaId: f.catalog.data.projectWorkAreas[0].id } : {}), members: [
      { kind: "equipment", create: { code: `AMR-${code}`, name: `AMR ${code}`, equipmentType: "amr", managementUnit: "fleet", quantity: index === 0 ? 10 : 5 } },
      { kind: "system", create: { code: `ACS-${code}`, name: `ACS ${code}`, systemType: "acs", scope: "project" } },
      sharedMcs ? { kind: "system", entityId: sharedMcs.entityId } : { kind: "system", create: { code: "MCS-1", name: "공유 MCS", systemType: "mcs", scope: "project" } },
    ] });
    targets.push((response as LogisticsTargetMutationResponse).data.target!);
  }
  await f.mutate(`/tasks/${f.task.taskId}`, { name: "SHARED · 통합 시운전", start: oracle.from, duration: 5 }, "patch");
  const bind = (targetId: string, scope: "self" | "subtree" = "self") => ({ targetId, scope, selection: "whole", memberIds: [] });
  await f.seedLegacy(`/tasks/${f.parentTask.taskId}/target-bindings`, { bindings: [bind(targets[0].id, "subtree")] }, "put");
  await f.seedLegacy(`/tasks/${f.task.taskId}/target-bindings`, { bindings: targets.map(target => bind(target.id)) }, "put");
  const added = await (await f.mutate("/tasks", { name: "ACS_ONLY", type: "task", start: oracle.from, duration: 5, progress: 0 })).json();
  const acsTask = added.data.tasks.find((task: { name: string }) => task.name === "ACS_ONLY");
  await f.seedLegacy(`/tasks/${acsTask.taskId}/target-bindings`, { bindings: [{ targetId: targets[0].id, scope: "self", selection: "subset", memberIds: [targets[0].members.find(member => member.code === "ACS-A")!.id] }] }, "put");
  expect((await page.request.post(`${origin}/api/resource-catalog/admin-sessions`, { headers: { Origin: origin }, data: { password: issue621ResourcePassword } })).status()).toBe(201);
  let resources = (await (await page.request.get(`${origin}/api/resources`)).json()).data;
  const resourceWrite = async (path: string, data: object, method = "post") => {
    const response = await page.request.fetch(`${origin}${path}`, { method, headers: { Origin: origin, "If-Match": `"${resources.revision}"` }, data });
    expect(response.ok(), await response.text()).toBe(true); resources = (await response.json()).data;
  };
  await resourceWrite("/api/resources", { code: "R1", name: "R1 · 긴 공동 담당 리소스 이름", roles: ["DEVELOPER"], developerGrade: "ADVANCED" });
  const person = resources.resources.find((resource: { code: string }) => resource.code === "R1");
  for (const code of ["G1", "G2"]) {
    await resourceWrite("/api/resource-groups", { code, name: `${code} · 겹치는 공동 그룹 긴 이름` });
    const group = resources.groups.find((row: { code: string }) => row.code === code);
    await resourceWrite(`/api/resource-groups/${group.id}/members`, { resourceIds: [person.id] }, "put");
  }
  const firstGroup = resources.groups.find((group: { code: string }) => group.code === "G1");
  await f.mutate(`/tasks/${f.task.taskId}/assignments`, { catalogRevision: resources.revision, targets: [{ kind: "resource", id: person.id, allocation: { start: null, end: null, percent: 100 } }] }, "put");
  const archiveHeaders = { "X-MasterGantt-Resource-Version": "1" };
  const query = { from: oracle.from, to: oracle.to, asOfDate: oracle.asOfDate, mdPerMm: String(oracle.mdPerMm), taskIds: f.task.taskId, projectionOrder: "group,resource,target" };
  const report = async (extra: Record<string, string> = {}) => {
    const response = await page.request.get(`${f.api}/resource-dashboard?${new URLSearchParams({ ...query, ...extra })}`, { headers: archiveHeaders });
    expect(response.status(), await response.text()).toBe(200); return (await response.json()).data as ResourceDashboardDto;
  };
  const details = async (data: ResourceDashboardDto, extra: Record<string, string> = {}) => {
    const response = await page.request.get(`${f.api}/resource-dashboard/details?${new URLSearchParams({ ...query, snapshotId: data.snapshotId, dimension: "all", view: "assignments", ...extra })}`, { headers: archiveHeaders });
    expect(response.status(), await response.text()).toBe(200); return (await response.json()).data as ResourceDashboardDetailsDto;
  };
  await page.reload();
  return { ...f, targets, person, firstGroup, acsTask, report, details, siteA, siteB };
}
