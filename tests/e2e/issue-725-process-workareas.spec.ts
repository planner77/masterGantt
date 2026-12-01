import { readLegacyFixtureCounts } from "./fixtures/legacy-logistics-seed";
import type { Locator, Page } from "@playwright/test";
import { expect, isolatedApplicationOptions, test } from "./fixtures/isolated-application";
import { createTargetProject, targetMasterPassword } from "./fixtures/target-project";
import { openWorkspaceView, runMasterAction } from "./helpers/workspace-navigation";
import type { LogisticsMutationResponse, ProjectLogisticsResponse } from "../../src/contracts/logistics";
import type { ProcessContextResponse } from "../../src/contracts/process-catalog";

// #733 F733-007: #3047.1 captured Next 16 Webpack dev manifest JSON
// parse failure (HTML500) in the real canonical Project GET, after 4 HTTP200.
// Default Turbopack avoids the documented Webpack manifest race; retain
// #733 F733-005 fresh dist per restart and serial, read-only route precompile
// for this suite to address prior Turbopack restart HTML404 (#3043).
// Exact GET405 / PATCH200 / Task GET200 and all original assertions remain.
test.use({ ...isolatedApplicationOptions, isolatedProjectMasterAdminPassword: targetMasterPassword,
  isolatedDevBundler: "turbopack", isolatedRouteWarmup: "process-workareas",
  isolatedFreshDistOnRestart: true,
  viewport: { width: 1440, height: 1000 } });

test.afterEach(async ({ page }, info) => {
  if (info.status === info.expectedStatus || page.isClosed()) return;
  const state = await page.evaluate(() => ({
    active: { tag: document.activeElement?.tagName, text: document.activeElement?.textContent?.slice(0, 160), id: document.activeElement?.id },
    mappingButtons: Array.from(document.querySelectorAll<HTMLButtonElement>('section[aria-labelledby="project-process-mapping-title"] button')).map(button => ({ name: button.textContent, disabled: button.disabled })),
  })).catch(() => null);
  await info.attach("issue-725-failure-focus", { contentType: "application/json", body: Buffer.from(JSON.stringify(state, null, 2)) });
});

async function assertViewport(page: Page, width: number) {
  const resizeFrames = await page.evaluate(async () => {
    const samples = [{ phase: "initial", width: document.documentElement.scrollWidth }];
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    samples.push({ phase: "two-animation-frames", width: document.documentElement.scrollWidth });
    return samples;
  });
  const geometry = await page.evaluate(() => {
    const dialogElement = document.querySelector<HTMLDialogElement>('dialog[open]');
    const dialog = dialogElement?.getBoundingClientRect();
    const viewport = document.documentElement.clientWidth;
    const overflow = Array.from(document.querySelectorAll<HTMLElement>("body *")).map(element => {
      const box = element.getBoundingClientRect();
      let contained = false;
      for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
        const box = parent.getBoundingClientRect();
        if (["auto", "scroll", "hidden", "clip"].includes(getComputedStyle(parent).overflowX) && box.right <= viewport + 1) { contained = true; break; }
      }
      return { contained, visibility: getComputedStyle(element).visibility, tag: element.tagName, id: element.id, className: element.className, left: box.left, right: box.right, width: box.width, scrollWidth: element.scrollWidth, clientWidth: element.clientWidth, overflowX: getComputedStyle(element).overflowX, parent: element.parentElement?.className };
    }).filter(element => !element.contained && (element.width > viewport + 1 || element.right > viewport + 1)).sort((a, b) => b.width - a.width).slice(0, 40);
    const dialogLayout = dialogElement ? Array.from(dialogElement.querySelectorAll<HTMLElement>("form, fieldset, label, select")).map(element => {
      const box = element.getBoundingClientRect();
      return { tag: element.tagName, className: element.className, left: box.left, right: box.right, width: box.width, scrollWidth: element.scrollWidth, clientWidth: element.clientWidth };
    }) : [];
    return { dialogLayout, document: document.documentElement.scrollWidth, body: document.body.scrollWidth, scrollX: window.scrollX, viewport, left: dialog?.left, right: dialog?.right, dialogScrollWidth: dialogElement?.scrollWidth, dialogClientWidth: dialogElement?.clientWidth, overflow };
  });
  await test.info().attach(`issue-725-viewport-${width}px`, { contentType: "application/json", body: Buffer.from(JSON.stringify({ ...geometry, resizeFrames }, null, 2)) });
  expect(geometry.document, `${width}px document overflow`).toBeLessThanOrEqual(geometry.viewport + 1);
  if (geometry.left !== undefined) expect(geometry.left, `${width}px dialog left`).toBeGreaterThanOrEqual(0);
  if (geometry.right !== undefined) expect(geometry.right, `${width}px dialog right`).toBeLessThanOrEqual(width + 1);
  if (geometry.dialogScrollWidth !== undefined) expect(geometry.dialogScrollWidth, `${width}px dialog content overflow`).toBeLessThanOrEqual(geometry.dialogClientWidth! + 1);
}

async function submitEquipmentEdit(page: Page, dialog: Locator) {
  await dialog.getByRole("button", { name: "저장", exact: true }).click();
  const impact = page.getByRole("dialog", { name: "공유 인스턴스 변경 확인", exact: true });
  await expect(impact).toBeVisible();
  await expect(impact).toContainText("기존 연결 작업 0개");
  await impact.getByRole("button", { name: "공유 사용처 확인 후 원본 저장", exact: true }).click();
  return impact;
}

// Real HTTP + disposable SQLite are used throughout. Only delay/failure scenarios
// intercept a request; no successful persistence response is fabricated.
test("#725 Target0 독립 공정·WorkArea 관리와 타 공정 E10 다중 연결·재조회·해제·재시작", async ({ page, browser, isolatedApplication: origin, observeIsolatedApi, restartIsolatedApplication }, info) => {
  test.setTimeout(180_000);
  page.setDefaultTimeout(10_000);
  const f = await createTargetProject(page, origin, observeIsolatedApi);
  const measurements: unknown[] = [];
  const initial = await f.snapshot();
  const frame = page.locator(".project-gantt-frame");
  const instance = await frame.getAttribute("data-project-gantt-instance");
  const gantt = await frame.locator(".wx-gantt").elementHandle();
  const targets = async () => {
    const response = await page.request.get(`${f.api}/logistics/targets`);
    expect(response.status()).toBe(410);expect((await response.json()).error.code).toBe("LOGISTICS_API_RETIRED");
    expect(readLegacyFixtureCounts(origin,f.publicId)).toEqual({targets:0,members:0,bindings:0,selectedMembers:0});
  };
  const logistics = async () => {
    const response = await page.request.get(`${f.api}/logistics`);
    expect(response.status()).toBe(200);
    return (await response.json() as ProjectLogisticsResponse).data.logistics;
  };
  await targets();
  await openWorkspaceView(page, "processes");
  await expect(page.getByRole("tree", { name: "공정·설비 탐색" })).toBeVisible();
  await expect(page.getByText("기존 공용 기준정보 및 연결 (고급)", { exact: true })).toHaveCount(0);
  expect((await page.request.get(`${origin}/api/process-catalog/admin`)).status()).toBe(404);
  expect((await page.request.put(`${f.api}/logistics/process-mappings/${f.processIds[0]}`)).status()).toBe(404);
  expect(f.catalog.data.projectWorkAreas.filter(area => area.processId === f.processIds[0])).toHaveLength(1);
  expect(f.catalog.data.projectWorkAreas.filter(area => area.processId === f.processIds[1])).toHaveLength(0);
  for (const [owner, code] of [[0,"WA-A2"], [1,"WA-B"]] as const) {
    expect((await f.mutate(`/logistics/processes/${f.processIds[owner]}/work-areas`, {
      code,name:"같은 이름 구역 · WorkArea integration verification",
    })).status()).toBe(201);
  }
  const catalog = await f.readWorkAreas();
  expect(catalog.data.projectWorkAreas).toHaveLength(3);
  const areaA = catalog.data.projectWorkAreas.find(area => area.code === "WA-A")!;
  const areaB = catalog.data.projectWorkAreas.find(area => area.code === "WA-B")!;
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await assertViewport(page, width);
    const information = page.locator("details.project-info-popover");
    const informationSummary = information.locator(":scope > summary");
    await informationSummary.focus();
    await page.keyboard.press("Enter");
    await expect(information).toHaveJSProperty("open", true);
    const informationPanel = information.locator(".project-info-panel");
    await expect(informationPanel).toBeVisible();
    const informationBounds = await informationPanel.boundingBox();
    expect(informationBounds!.x, `${width}px project information left`).toBeGreaterThanOrEqual(0);
    expect(informationBounds!.x + informationBounds!.width, `${width}px project information right`).toBeLessThanOrEqual(width + 1);
    measurements.push({ view: "project-information", width, bounds: informationBounds });
    await assertViewport(page, width);
    await page.keyboard.press("Escape");
    await expect(information).toHaveJSProperty("open", false);
    await expect(informationSummary).toBeFocused();
    await expect(informationPanel).not.toBeVisible();
    await assertViewport(page, width);
    const trigger = await runMasterAction(page, areaA.name, "수정");
    const responsive = page.getByRole("dialog", { name: "작업 구역 수정", exact: true });
    await expect(responsive.getByLabel("작업 구역명",{exact:true})).toBeFocused();
    await assertViewport(page, width);
    await info.attach(`issue-725-process-${width}px`, { body: await responsive.screenshot(), contentType: "image/png" });
    await page.keyboard.press("Escape");
    await expect(responsive).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
  await expect(frame).toHaveAttribute("data-project-gantt-instance", instance!);
  expect(await gantt!.evaluate(element => element.isConnected)).toBe(true);
  const created = await (await f.mutate("/logistics/equipment", { processId: f.processIds[0], code: "E10", name: "다공정 AMR Fleet · 광역 통합 반송 장비 Long operational equipment instance", equipmentType: "amr", managementUnit: "fleet", quantity: 10 })).json() as LogisticsMutationResponse;
  const equipmentId = created.data.logistics.equipment.find(row => row.code === "E10")!.id;
  await page.reload();
  await openWorkspaceView(page, "equipment");
  const equipmentName = /다공정 AMR Fleet/;
  const edit = () => runMasterAction(page, equipmentName, "설비 수정");
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    const tree = page.getByRole("tree", { name: "공정·설비 탐색" });
    const bounds = await tree.boundingBox();
    expect(bounds?.width).toBeGreaterThan(0);
    await assertViewport(page, width);
    const trigger = await edit();
    const dialog = page.getByRole("dialog", { name: "설비 수정", exact: true });
    await expect(dialog.getByRole("group", { name: "연결 WorkArea (선택)", exact: true })).toHaveCount(0);
    const name = dialog.getByLabel("설비명 *", { exact: true });
    await expect(name).toBeFocused();
    await assertViewport(page, width);
    await info.attach(`issue-725-equipment-${width}px`, { body: await dialog.screenshot(), contentType: "image/png" });
    await name.fill("보존 초안");
    await page.keyboard.press("Escape");
    await expect(dialog.getByText("저장하지 않은 설비 변경을 폐기할까요?", { exact: true })).toBeVisible();
    await dialog.getByRole("button", { name: "계속 편집", exact: true }).click();
    await expect(name).toHaveValue("보존 초안");
    await dialog.getByRole("button", { name: "취소", exact: true }).click();
    await dialog.getByRole("button", { name: "변경 폐기", exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
  const equipmentPath = `/logistics/equipment/${equipmentId}`;
  const areaLinks = [{ processId: f.processIds[0], workAreaId: areaA.id }, { processId: f.processIds[1], workAreaId: areaB.id }];
  await f.mutate(equipmentPath, { processCatalogRevision: catalog.data.processCatalogRevision, workAreaLinks: areaLinks }, "patch");
  await page.reload();
  await openWorkspaceView(page, "equipment");
  await edit();
  let dialog = page.getByRole("dialog", { name: "설비 수정", exact: true });
  await expect(dialog.getByRole("group", { name: "연결 WorkArea (선택)", exact: true })).toHaveCount(0);
  await dialog.getByLabel("제조사", { exact: true }).fill("원본 제조사");
  await page.setViewportSize({ width: 390, height: 1000 });
  await assertViewport(page, 390);
  await info.attach("issue-725-equipment-multi-390px", { body: await dialog.screenshot(), contentType: "image/png" });
  // Delay the real PATCH to exercise pending/duplicate-submit protection.
  let releaseWrite!: () => void;
  const writeGate = new Promise<void>(resolve => { releaseWrite = resolve; });
  const writePattern = `**/api/projects/${f.publicId}/logistics/equipment/${equipmentId}`;
  let writeCount = 0;
  await page.route(writePattern, async route => {
    writeCount++;
    expect(route.request().postDataJSON()).not.toHaveProperty("workAreaLinks");
    expect(route.request().postDataJSON()).not.toHaveProperty("workAreaIds");
    await writeGate;
    await route.continue();
  });
  const impact = await submitEquipmentEdit(page, dialog);
  await expect.poll(() => writeCount).toBe(1);
  await expect(impact.getByRole("button", { name: "공유 사용처 확인 후 원본 저장", exact: true })).toBeDisabled();
  await expect(impact.getByRole("button", { name: "원본 변경 취소", exact: true })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "저장 중…", exact: true, includeHidden: true })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "취소", exact: true })).toBeDisabled();
  await expect(dialog.getByLabel("제조사", { exact: true })).toBeDisabled();
  releaseWrite();
  await expect(dialog).toHaveCount(0);
  await page.unroute(writePattern);
  expect(writeCount).toBe(1);
  let saved = await logistics();
  expect(saved.equipment).toHaveLength(1);
  expect(saved.equipment[0]).toMatchObject({ id: equipmentId, quantity: 10, workAreaIds: expect.arrayContaining([areaA.id, areaB.id]) });
  expect(saved.equipment[0].workAreaIds).toHaveLength(2);
  expect((await f.snapshot()).data.tasks).toEqual(initial.data.tasks);
  await targets();
  // Read-only GET must observe Next's 405 for this PATCH/DELETE-only dynamic
  // route after the isolated restart. This warms route registration before
  // real UI writes without retrying or faking any equipment PATCH response.
  const equipmentPatchPath = `/api/projects/${f.publicId}/logistics/equipment/${equipmentId}`;
  const taskContextPath = `/api/projects/${f.publicId}/tasks/${f.task.taskId}/process-context`;
  // #730 F730-014: warm both independent dynamic handlers using read-only
  // GET contracts before real post-restart UI PATCH and Task context GET/PUT.
  await restartIsolatedApplication(equipmentPatchPath, taskContextPath);
  const submitVerifiedPostRestartEdit = async (editDialog: Locator) => {
    const responsePromise = page.waitForResponse(response =>
      response.request().method() === "PATCH" &&
      new URL(response.url()).pathname === equipmentPatchPath);
    await submitEquipmentEdit(page, editDialog);
    const response = await responsePromise;
    const contentType = response.headers()["content-type"] ?? "";
    await info.attach("issue-731-post-restart-equipment-patch", {
      contentType: "application/json",
      body: Buffer.from(JSON.stringify({
        route: "/api/projects/[publicId]/logistics/equipment/[equipmentId]",
        method: "PATCH", status: response.status(),
        contentType, requestIdPresent: Boolean(response.headers()["x-request-id"]),
      })),
    });
    expect(response.status(), "재시작 이후 설비 PATCH는 실제 API 핸들러의 HTTP 200이어야 합니다").toBe(200);
    expect(contentType, "설비 PATCH는 Next.js HTML 404가 아닌 정상 JSON 응답이어야 합니다").toContain("application/json");
  };
  await page.reload();
  await openWorkspaceView(page, "equipment");
  await edit();
  dialog = page.getByRole("dialog", { name: "설비 수정", exact: true });
  await expect(dialog.getByLabel("제조사", { exact: true })).toHaveValue("원본 제조사");
  await dialog.getByLabel("모델명", { exact: true }).fill("재시작 후 속성 수정");
  await submitVerifiedPostRestartEdit(dialog);
  await expect(dialog).toHaveCount(0);
  expect((await logistics()).equipment[0].workAreaLinks).toEqual(expect.arrayContaining(areaLinks));
  await f.mutate(equipmentPath, { processCatalogRevision: catalog.data.processCatalogRevision, workAreaLinks: [areaLinks[1]] }, "patch");
  expect((await logistics()).equipment[0].workAreaIds).toEqual([areaB.id]);
  await f.mutate(equipmentPath, { processCatalogRevision: catalog.data.processCatalogRevision, workAreaLinks: [] }, "patch");
  saved = await logistics();
  expect(saved.equipment).toHaveLength(1);
  expect(saved.equipment[0]).toMatchObject({ id: equipmentId, quantity: 10, workAreaIds: [] });
  await targets();
  // #726 owns the editor controls. #725 supplies this persisted direct API contract:
  // null (legacy not introduced) is distinct from an explicit empty collection.
  const taskContextUrl = `${origin}${taskContextPath}`;
  const readTaskContext = async () => {
    const response = await page.request.get(taskContextUrl);
    const contentType = response.headers()["content-type"] ?? "";
    expect(response.status(), `Task context GET 응답 MIME: ${contentType}`).toBe(200);
    expect(contentType).toContain("application/json");
    return (await response.json()).data.context;
  };
  expect((await readTaskContext()).processLinks).toBeNull();
  for (const selected of [[f.processIds[0], f.processIds[1]], [f.processIds[1]], []]) {
    const processLinks = selected.map(processId => ({ processId, scope: "self" }));
    await f.mutate(`/tasks/${f.task.taskId}/process-context`, { processCatalogRevision: catalog.data.processCatalogRevision, processLinks, workAreaLinks: [] }, "put");
    const persisted = (await readTaskContext()).processLinks;
    expect(persisted).toEqual(expect.arrayContaining(processLinks));
    expect(persisted).toHaveLength(processLinks.length);
  }
  expect((await readTaskContext()).processLinks).toEqual([]);
  expect((await f.snapshot()).data.tasks.map(task => task.taskId)).toEqual(initial.data.tasks.map(task => task.taskId));
  // A new browser session has no edit/admin authority; query-only access is retained.
  const readonlyContext = await browser.newContext();
  const readonly = await readonlyContext.newPage();
  try {
    await readonly.goto(`${origin}/projects/${f.publicId}`);
    await openWorkspaceView(readonly, "processes");
    const readonlyProcess = readonly.getByRole("treeitem", { name: "A 공정", exact: true });
    await readonlyProcess.press("Shift+F10");
    const readonlyMenu = readonly.getByRole("menu", { name: "항목 작업", exact: true });
    await expect(readonlyMenu.getByRole("menuitem", { name: "식별 정보", exact: true })).toBeVisible();
    await expect(readonlyMenu.getByRole("menuitem", { name: "작업 구역 추가", exact: true })).toHaveCount(0);
    await readonly.keyboard.press("Escape");
    const readonlyCatalog = await readonly.request.get(`${f.api}/logistics/process-context`);
    expect(readonlyCatalog.status()).toBe(200);
    expect((await readonlyCatalog.json() as ProcessContextResponse).data.permission).toBe("readonly");
    await openWorkspaceView(readonly, "equipment");
    const readonlyEquipment = await runMasterAction(readonly, equipmentName, "식별 정보");
    const readonlyIdentifiers = readonly.getByRole("dialog");
    await expect(readonlyIdentifiers.getByLabel("코드", { exact: true })).toHaveValue("E10");
    await readonly.keyboard.press("Escape");
    await expect(readonlyEquipment).toBeFocused();
    await readonlyEquipment.press("Shift+F10");
    await expect(readonly.getByRole("menuitem", { name: "설비 수정" })).toHaveCount(0);
  } finally { await readonlyContext.close(); }
  await openWorkspaceView(page, "schedule");
  // Restart/reload intentionally replaces the page. In-page navigation remains stable.
  const stableInstance = await frame.getAttribute("data-project-gantt-instance");
  const stableGantt = await frame.locator(".wx-gantt").elementHandle();
  await openWorkspaceView(page, "processes");
  await openWorkspaceView(page, "equipment");
  await openWorkspaceView(page, "schedule");
  await expect(frame).toHaveAttribute("data-project-gantt-instance", stableInstance!);
  expect(await stableGantt!.evaluate(element => element.isConnected)).toBe(true);
  await info.attach("issue-725-geometry", { contentType: "application/json", body: Buffer.from(JSON.stringify(measurements, null, 2)) });
  await info.attach("issue-725-acceptance", { contentType: "application/json", body: Buffer.from(JSON.stringify({ widths: [390, 768, 1024, 1440, 1920], targetCount: 0, equipmentCount: 1, quantity: 10, selectedWorkAreaCounts: [0, 2, 1, 0], workAreaOwners: [areaA.processId, areaB.processId], mutationCount: writeCount, restart: true })) });
});


test("#725 비활성 구역은 신규 연결을 거절하고 다른 소유 공정의 활성 구역은 정확히 저장한다", async ({ page, isolatedApplication: origin, observeIsolatedApi }) => {
  const f = await createTargetProject(page, origin, observeIsolatedApi);
  const initial = f.catalog.data.projectWorkAreas.find(row => row.code === "WA-A")!;
  expect((await f.mutate(`/logistics/work-areas/${initial.id}`, {active:false}, "patch")).status()).toBe(200);
  expect((await f.mutate(`/logistics/processes/${f.processIds[1]}/work-areas`, {
    code:"WA-SIBLING",name:"활성 구역",
  })).status()).toBe(201);
  const {data:context}: ProcessContextResponse = await f.readWorkAreas();
  const sibling = context.projectWorkAreas.find(row => row.code === "WA-SIBLING")!;
  expect(sibling).toMatchObject({ active:true,processId:f.processIds[1] });
  const created = await (await f.mutate("/logistics/equipment", {
    processId: f.processIds[0], code: "E-DUP", name: "공유 WorkArea 설비",
    equipmentType: "amr", managementUnit: "fleet", quantity: 10,
  })).json() as LogisticsMutationResponse;
  const equipmentId = created.data.logistics.equipment.find(row => row.code === "E-DUP")!.id;
  await page.reload();
  await openWorkspaceView(page, "equipment");
  await runMasterAction(page, "공유 WorkArea 설비", "설비 수정");
  const dialog = page.getByRole("dialog", { name: "설비 수정", exact: true });
  await expect(dialog.getByRole("group", { name: "연결 WorkArea (선택)", exact: true })).toHaveCount(0);
  await dialog.getByRole("button", { name: "취소", exact: true }).click();
  const equipmentPath = `/logistics/equipment/${equipmentId}`;
  const current = (await f.snapshot()).data.project;
  const linkA = { processId: f.processIds[0], workAreaId: sibling.id };
  const linkB = { processId: f.processIds[1], workAreaId: sibling.id };
  const duplicate = await page.request.patch(`${f.api}${equipmentPath}`, {
    headers: { Origin: origin, "If-Match": `"${current.revision}"` },
    data: { processCatalogRevision: context.processCatalogRevision, workAreaLinks: [linkA, linkA] },
  });
  expect(duplicate.status()).toBe(400);
  expect((await duplicate.json()).error.code).toBe("PROCESS_CONTEXT_DUPLICATE");
  const inactive = await page.request.patch(`${f.api}${equipmentPath}`, {
    headers:{Origin:origin,"If-Match":`"${current.revision}"`},
    data:{processCatalogRevision:context.processCatalogRevision,workAreaLinks:[{processId:f.processIds[0],workAreaId:initial.id}]},
  });
  expect(inactive.status()).toBe(409);
  expect((await inactive.json()).error.code).toBe("PROCESS_CATALOG_INACTIVE");
  await f.mutate(equipmentPath, { processCatalogRevision: context.processCatalogRevision, workAreaLinks: [linkB] }, "patch");
  const savedResponse = await page.request.get(`${f.api}/logistics`);
  expect(savedResponse.status()).toBe(200);
  const saved = (await savedResponse.json() as ProjectLogisticsResponse).data.logistics;
  expect(saved.equipment).toHaveLength(1);
  expect(saved.equipment[0]).toMatchObject({
    id: equipmentId, quantity: 10, workAreaIds: [sibling.id],
    workAreaLinks: [{ processId: f.processIds[1], workAreaId: sibling.id }],
  });
  expect(saved.equipmentWorkAreas).toEqual([{
    equipmentId, processId: f.processIds[1], occurrenceId: null, workAreaId: sibling.id,
  }]);
});
