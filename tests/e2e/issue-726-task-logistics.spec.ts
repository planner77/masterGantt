import { writeFile } from "node:fs/promises";
import { readLegacyFixtureCounts, seedLegacyLogistics } from "./fixtures/legacy-logistics-seed";
import type { Locator, Page } from "@playwright/test";
import { expect, isolatedApplicationOptions, test } from "./fixtures/isolated-application";
import { createTargetProject, targetMasterPassword } from "./fixtures/target-project";
import { chooseTaskInformation } from "./helpers/task-context-menu";
import { openWorkspaceView } from "./helpers/workspace-navigation";
import type { ProjectLogisticsDto } from "../../src/contracts/logistics";
import { readBrowserTaskLogisticsLinks } from "./helpers/browser-task-logistics-links";
import type { TaskProcessContextResponse } from "../../src/contracts/process-context";
import { isWbsViewReadQuery } from "./helpers/read-only-requests";
import { captureSyntheticUiEvidence } from "./helpers/ui-evidence";

// Successful reads/writes use real HTTP and disposable SQLite. Intercepts below
// only delay real requests or return explicit errors; they never invent a save.
test.use({ ...isolatedApplicationOptions, isolatedProjectMasterAdminPassword: targetMasterPassword, viewport: { width: 1440, height: 1000 } });

async function openEditor(page: Page, name: string) {
  await openWorkspaceView(page, "schedule");
  const row = page.locator(".project-gantt-widget .wx-row", { hasText: name }).first();
  await row.getByText(name, { exact: true }).click({ button: "right" });
  await chooseTaskInformation(page);
  const editor = page.getByRole("dialog", { name: "작업 정보", exact: true });
  await editor.getByRole("tab", { name: /물류 연결/ }).click();
  return editor;
}

async function seedOriginals(f: Awaited<ReturnType<typeof createTargetProject>>) {
  for (const [index, code, quantity] of [[0, "AMR-A", 10], [1, "AMR-B", 5]] as const) {
    await f.mutate("/logistics/equipment", {
      processId: f.processIds[index], code,
      name: `공유 이름 AMR ${code} · 장거리 통합 물류 반송 설비 Long operational equipment`,
      equipmentType: "amr", managementUnit: "fleet", quantity,
    });
  }
  for (const [index, code] of [[0, "ACS-A"], [1, "ACS-B"]] as const) {
    await f.mutate("/logistics/systems", { code, name: `ACS ${code}`, systemType: "acs", scope: "processes", processIds: [f.processIds[index]] });
  }
  await f.mutate("/logistics/systems", { code: "MCS", name: "공유 MCS 원본", systemType: "mcs", scope: "project" });
  return (await f.snapshot()).data.logistics!;
}

function expectOriginals(current: ProjectLogisticsDto, initial: ProjectLogisticsDto) {
  expect(current.equipment.map(row => row.id).sort()).toEqual(initial.equipment.map(row => row.id).sort());
  expect(current.systems.map(row => row.id).sort()).toEqual(initial.systems.map(row => row.id).sort());
  expect(current.equipment.reduce((sum, row) => sum + row.quantity, 0)).toBe(15);
  expect(current.systems.filter(row => row.systemType === "mcs")).toHaveLength(1);
}

async function assertEditorGeometry(page: Page, editor: Locator, width: number) {
  const geometry = await editor.evaluate(dialog => {
    const bounds = dialog.getBoundingClientRect();
    return { left: bounds.left, right: bounds.right, viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth, dialog: dialog.scrollWidth, client: dialog.clientWidth };
  });
  await test.info().attach(`issue-726-task-${width}px`, { body: Buffer.from(JSON.stringify(geometry)), contentType: "application/json" });
  expect(geometry.document, `${width}px document overflow`).toBeLessThanOrEqual(geometry.viewport + 1);
  expect(geometry.left).toBeGreaterThanOrEqual(0);
  expect(geometry.right).toBeLessThanOrEqual(width + 1);
  expect(geometry.dialog, `${width}px dialog content overflow`).toBeLessThanOrEqual(geometry.client + 1);
  await test.info().attach(`issue-726-task-${width}px.png`, { body: await editor.screenshot(), contentType: "image/png" });
  await expect(page.getByRole("dialog", { name: "작업 정보", exact: true })).toHaveCount(1);
}

test("#726 Target0에서 기존 Task에 원본 설비·System 직접 연결, 중복 제출 방지, reload·Summary 상속", async ({ page, isolatedApplication, observeIsolatedApi }) => {
  test.setTimeout(180_000);
  const f = await createTargetProject(page, isolatedApplication, observeIsolatedApi);
  const readLinks = (taskId: string) => readBrowserTaskLogisticsLinks(page, `/api/projects/${f.publicId}/tasks/${taskId}/logistics-links`, observeIsolatedApi);
  const originals = await seedOriginals(f);
  const initialTasks = (await f.snapshot()).data.tasks;
  await page.reload();
  let editor = await openEditor(page, f.task.name);
  const equipment = editor.getByRole("group", { name: /관련 설비/ });
  const systems = editor.getByRole("group", { name: /관련 물류 시스템/ });
  // #717 main integration: the full canonical code/ID is available on demand, not the default label.
  const equipmentIdentity = equipment.locator("details").first();
  await expect(equipment.getByRole("checkbox", { name: /AMR-A/ })).toBeEnabled();
  await equipmentIdentity.locator("summary").click();
  await expect(equipmentIdentity.getByRole("textbox", { name: "설비 코드", exact: true })).toHaveValue("AMR-A");
  await expect(equipmentIdentity.getByRole("textbox", { name: "설비 ID", exact: true })).toHaveValue(originals.equipment.find(item => item.code === "AMR-A")!.id);
  await equipmentIdentity.locator("summary").click();
  await equipment.getByRole("checkbox", { name: /AMR-A/ }).check();
  await equipment.getByRole("checkbox", { name: /AMR-B/ }).check();
  await systems.getByRole("checkbox", { name: /ACS-A/ }).check();
  await systems.getByRole("checkbox", { name: /공유 MCS 원본/ }).check();
  const pattern = `**/api/projects/${f.publicId}/tasks/${f.task.taskId}/logistics-links`;
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let writes = 0;
  await page.route(pattern, async route => {
    if (route.request().method() !== "PUT") return route.continue();
    writes++;
    await gate;
    await route.continue();
  });
  await editor.getByRole("button", { name: "물류 연결 저장", exact: true }).click();
  await expect.poll(() => writes).toBe(1);
  await expect(editor.getByRole("button", { name: /물류 연결 저장 중/ })).toBeDisabled();
  await expect(equipment.getByRole("checkbox", { name: /AMR-A/ })).toBeDisabled();
  release();
  await expect(editor.getByRole("button", { name: "물류 연결 저장", exact: true })).toBeEnabled();
  await page.unroute(pattern);
  expect(writes).toBe(1);
  const links = await readLinks(f.task.taskId);
  expect(links.directEquipmentLinks.map((row: { equipmentId: string }) => row.equipmentId).sort()).toEqual(originals.equipment.map(row => row.id).sort());
  expect(links.directSystemLinks.map((row: { systemId: string }) => row.systemId).sort()).toEqual(originals.systems.filter(row => row.code !== "ACS-B").map(row => row.id).sort());
  await editor.getByRole("button", { name: "작업 편집기 닫기", exact: true }).click();
  await page.reload();
  editor = await openEditor(page, f.task.name);
  await expect(editor.getByRole("group", { name: /관련 설비/ }).getByRole("checkbox", { name: /AMR-A/ })).toBeChecked();
  await expect(editor.getByRole("group", { name: /관련 물류 시스템/ }).getByRole("checkbox", { name: /공유 MCS 원본/ })).toBeChecked();
  await editor.getByRole("button", { name: "작업 편집기 닫기", exact: true }).click();
  editor = await openEditor(page, f.parentTask.name);
  const summarySystems = editor.getByRole("group", { name: /관련 물류 시스템/ });
  await summarySystems.getByRole("checkbox", { name: /ACS-B/ }).check();
  await summarySystems.getByRole("checkbox", { name: "ACS ACS-B 시스템 하위 작업 포함", exact: true }).check();
  await editor.getByRole("button", { name: "물류 연결 저장", exact: true }).click();
  await expect.poll(async () => (await readLinks(f.task.taskId)).inheritedSystemLinks.length).toBe(1);
  const child = await readLinks(f.task.taskId);
  expect(child.inheritedSystemLinks[0].systemId).toBe(originals.systems.find(row => row.code === "ACS-B")!.id);
  expect(child.inheritedSystemLinks[0].sourceTaskId).toBe(f.parentTask.taskId);
  const snapshot = await f.snapshot();
  expectOriginals(snapshot.data.logistics!, originals);
  expect(snapshot.data.tasks).toEqual(initialTasks);
  const targets = await page.request.get(`${f.api}/logistics/targets`);
  expect(targets.status()).toBe(410);expect((await targets.json()).error.code).toBe("LOGISTICS_API_RETIRED");
  expect(readLegacyFixtureCounts(isolatedApplication,f.publicId)).toEqual({targets:0,members:0,bindings:0,selectedMembers:0});
  // These are actual server rejections over HTTP, separate from the injected
  // errors used to exercise UI draft handling in the next scenario.
  const beforeRejectedWrites = await f.snapshot();
  const beforeChildLinks = await readLinks(f.task.taskId);
  const headers = { Origin: isolatedApplication, "If-Match": `"${beforeRejectedWrites.data.project.revision}"` };
  const linkUrl = `${f.api}/tasks/${f.task.taskId}/logistics-links`;
  const replacement = { equipmentLinks: [], systemLinks: [] };
  const evidence: Array<{ boundary: string; status: number; code?: string }> = [];
  const unchanged = async () => {
    expect(await f.snapshot()).toEqual(beforeRejectedWrites);
    expect(await readLinks(f.task.taskId)).toEqual(beforeChildLinks);
  };
  const wrongOrigin = await page.request.put(linkUrl, { headers: { ...headers, Origin: "https://untrusted.invalid" }, data: replacement });
  expect(wrongOrigin.status()).toBe(403);
  evidence.push({ boundary: "wrong-origin", status: wrongOrigin.status() });
  await unchanged();
  const stale = await page.request.put(linkUrl, { headers: { ...headers, "If-Match": `"${beforeRejectedWrites.data.project.revision - 1}"` }, data: replacement });
  expect(stale.status()).toBe(412);
  evidence.push({ boundary: "stale-revision", status: stale.status() });
  await unchanged();
  const unauthenticated = await page.context().browser()!.newContext();
  try {
    const readonly = await unauthenticated.request.put(linkUrl, { headers, data: replacement });
    expect(readonly.status()).toBe(401);
    evidence.push({ boundary: "missing-edit-session", status: readonly.status() });
    await unchanged();
  } finally {
    await unauthenticated.close();
  }
  const linkedEquipment = originals.equipment.find(row => row.code === "AMR-A")!;
  const workAreaLinks = [{ processId: f.processIds[0], workAreaId: f.catalog.data.projectWorkAreas.find(row => row.code === "WA-A")!.id }];
  const placement = await page.request.patch(`${f.api}/logistics/equipment/${linkedEquipment.id}`, { headers, data: {
    processCatalogRevision: f.catalog.data.processCatalogRevision, workAreaLinks,
  } });
  expect(placement.status()).toBe(200);
  const afterPlacement = await f.snapshot();
  expect(afterPlacement.data.project.revision).toBe(beforeRejectedWrites.data.project.revision + 1);
  expect(afterPlacement.data.tasks).toEqual(beforeRejectedWrites.data.tasks);
  expect(await readLinks(f.task.taskId)).toEqual({
    ...beforeChildLinks, projectRevision: afterPlacement.data.project.revision,
  });
  expectOriginals(afterPlacement.data.logistics!, beforeRejectedWrites.data.logistics!);
  expect(afterPlacement.data.logistics!.equipment.find(row => row.id === linkedEquipment.id)).toMatchObject({
    id: linkedEquipment.id, processId: linkedEquipment.processId, quantity: linkedEquipment.quantity, workAreaLinks,
  });
  evidence.push({ boundary: "linked-equipment-workarea-change", status: placement.status() });
  await test.info().attach("issue-726-real-http-write-boundaries", { contentType: "application/json", body: Buffer.from(JSON.stringify(evidence, null, 2)) });
});

test("#726 직접 연결 5폭·긴 이름·키보드·초안 폐기와 HTTP 403/409/412 후 보존", async ({ page, isolatedApplication, observeIsolatedApi }) => {
  test.setTimeout(180_000);
  const f = await createTargetProject(page, isolatedApplication, observeIsolatedApi);
  const readLinks = (taskId: string) => readBrowserTaskLogisticsLinks(page, `/api/projects/${f.publicId}/tasks/${taskId}/logistics-links`, observeIsolatedApi);
  const originals = await seedOriginals(f);
  await page.reload();
  let editor = await openEditor(page, f.task.name);
  const equipment = () => editor.getByRole("group", { name: /관련 설비/ });
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect(equipment().getByRole("checkbox", { name: /AMR-A/ })).toBeEnabled();
    await assertEditorGeometry(page, editor, width);
    const checkbox = equipment().getByRole("checkbox", { name: /AMR-A/ });
    await checkbox.focus();
    await page.keyboard.press("Space");
    await expect(checkbox).toBeChecked();
    await page.keyboard.press("Escape");
    await expect(editor.getByText("저장하지 않은 변경사항을 버리고 닫을까요?", { exact: true })).toBeVisible();
    await expect(editor.getByRole("button", { name: "계속 편집", exact: true })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(checkbox).toBeChecked();
    await editor.getByRole("button", { name: "최신 정보 다시 불러오기", exact: true }).click();
    await editor.getByRole("button", { name: "변경사항 버리고 다시 불러오기", exact: true }).click();
    await expect(equipment().getByRole("checkbox", { name: /AMR-A/ })).not.toBeChecked();
  }
  const revision = (await f.snapshot()).data.project.revision;
  const pattern = `**/api/projects/${f.publicId}/tasks/${f.task.taskId}/logistics-links`;
  for (const status of [403, 409, 412]) {
    await equipment().getByRole("checkbox", { name: /AMR-A/ }).check();
    await page.route(pattern, async route => route.request().method() === "PUT"
      ? route.fulfill({ status, contentType: "application/json", body: JSON.stringify({ message: `검증 오류 ${status}` }) })
      : route.continue());
    await editor.getByRole("button", { name: "물류 연결 저장", exact: true }).click();
    await expect(editor.getByRole("alert").filter({ hasText: status === 412 ? /Revision/ : status === 403 ? "물류 연결 편집 권한이 없습니다." : `검증 오류 ${status}` })).toBeVisible();
    await expect(equipment().getByRole("checkbox", { name: /AMR-A/ })).toBeChecked();
    expect((await readLinks(f.task.taskId)).directEquipmentLinks).toEqual([]);
    expect((await f.snapshot()).data.project.revision).toBe(revision);
    await page.unroute(pattern);
    await editor.getByRole("button", { name: "최신 정보 다시 불러오기", exact: true }).click();
    await editor.getByRole("button", { name: "변경사항 버리고 다시 불러오기", exact: true }).click();
    await expect(equipment().getByRole("checkbox", { name: /AMR-A/ })).not.toBeChecked();
  }
  await equipment().getByRole("checkbox", { name: /AMR-A/ }).check();
  await page.route(pattern, route => route.request().method() === "PUT"
    ? route.fulfill({ status: 401, json: { error: { code: "EDIT_SESSION_REQUIRED" } } })
    : route.continue());
  await editor.getByRole("button", { name: "물류 연결 저장", exact: true }).click();
  await expect(editor.getByRole("alert").filter({ hasText: /편집 권한이 만료/ })).toBeVisible();
  await expect(equipment().getByRole("checkbox", { name: /AMR-A/ })).toBeChecked();
  await expect(equipment().getByRole("checkbox", { name: /AMR-A/ })).toBeDisabled();
  expect((await readLinks(f.task.taskId)).directEquipmentLinks).toEqual([]);
  await page.unroute(pattern);
  await editor.getByRole("button", { name: "작업 편집기 닫기", exact: true }).click();
  await editor.getByRole("button", { name: "변경사항 버리고 닫기", exact: true }).click();
  expectOriginals((await f.snapshot()).data.logistics!, originals);
  // A genuinely separate browser context exercises the server's readonly view.
  const readonlyContext = await page.context().browser()!.newContext();
  try {
    const readonly = await readonlyContext.newPage();
    await readonly.goto(`${isolatedApplication}/projects/${f.publicId}`);
    editor = await openEditor(readonly, f.task.name);
    await expect(editor.getByRole("group", { name: /관련 설비/ }).getByRole("checkbox", { name: /AMR-A/ })).toBeDisabled();
    await expect(editor.getByRole("button", { name: "물류 연결 저장", exact: true })).toHaveCount(0);
  } finally {
    await readonlyContext.close();
  }
});

test("#726 Task 공정 0..N·WorkArea self/subtree 원본 연결, 초안·오류 보존과 상위 출처 구별", async ({ page, isolatedApplication, observeIsolatedApi }) => {
  test.setTimeout(180_000);
  const f = await createTargetProject(page, isolatedApplication, observeIsolatedApi);
  const originals = await seedOriginals(f);
  const initialTasks = (await f.snapshot()).data.tasks;
  const areaA = f.catalog.data.projectWorkAreas.find(row => row.code === "WA-A")!;
  const contextUrl = `${f.api}/tasks/${f.task.taskId}/process-context`;
  // Like the existing #667 post-Editor canonical checks, verify persisted
  // context over the same-origin browser transport, not a pooled APIRequestContext
  // socket. This is real HTTP/SQLite; no retry or mocked successful response.
  const readContext = async (taskId = f.task.taskId) => {
    const path = `/api/projects/${f.publicId}/tasks/${taskId}/process-context`;
    const response = await observeIsolatedApi(path, "GET", async () => {
      const read = await page.evaluate(async url => {
        const result = await fetch(url, { credentials: "same-origin", cache: "no-store" });
        const raw = await result.text();
        let body: unknown = null, validJson = true;
        try { body = JSON.parse(raw); } catch { validJson = false; }
        return { status: result.status, requestId: result.headers.get("x-request-id"), body, validJson };
      }, path);
      return { status: () => read.status, headers: () => ({ "x-request-id": read.requestId ?? "" }),
        body: read.body, validJson: read.validJson };
    });
    expect(response.status(), "공정 문맥 원본 조회 HTTP status").toBe(200);
    expect(response.validJson, "공정 문맥 원본 JSON").toBe(true);
    const body = response.body as TaskProcessContextResponse;
    expect(body).toHaveProperty("data.context");
    return body.data.context;
  };
  expect((await readContext()).processLinks).toBeNull();
  await f.mutate("/logistics/processes", { name: "미매핑 활성 공정" });
  await page.reload();
  await page.route(contextUrl, route => route.abort("failed"));
  let editor = await openEditor(page, f.task.name);
  let context = editor.getByRole("region", { name: "직접 공정·작업 구역", exact: true });
  await expect(context.getByRole("alert")).toContainText("선택 0개로 처리하지 않습니다");
  await expect(context.getByRole("button", { name: "공정 0개로 명시 설정", exact: true })).toHaveCount(0);
  await page.unroute(contextUrl);
  await context.getByRole("button", { name: "공정 문맥 다시 시도", exact: true }).click();
  await expect(context).toContainText("직접 공정 미설정 (기존 데이터)");
  await context.getByRole("button", { name: "공정 0개로 명시 설정", exact: true }).click();
  const save = () => context.getByRole("button", { name: "직접 공정·작업 구역 저장", exact: true });
  await save().click();
  await expect.poll(async () => (await readContext()).processLinks).toEqual([]);
  await expect(save()).toBeDisabled();
  await expect(context).toContainText("직접 공정 0개 · 직접 작업 구역 0개");
  const unmapped = context.getByRole("checkbox", { name: /^미매핑 활성 공정 / });
  await expect(unmapped).toBeEnabled();
  await unmapped.check();
  await expect(unmapped).toBeChecked();
  await unmapped.uncheck();
  const processA = () => context.getByRole("checkbox", { name: /^A 공정 / });
  const processB = () => context.getByRole("checkbox", { name: /^B 공정 / });
  // #762: legacy aliases remain canonical WorkAreas but now advertise their
  // shared read-only provenance. Assert that distinct accessible name,
  // including its stable code, instead of matching the obsolete label.
  const legacyArea = () => context.getByRole("checkbox", { name: /^A 작업구역 · 기존 공유 구역 WA-A$/ });
  // Capture a genuine old canonical GET, then start a new reload generation.
  // Its late response must not clear a selection made against the newer read.
  let releaseOld!: () => void;
  let oldCaptured!: () => void;
  let oldFinished!: () => void;
  const oldGate = new Promise<void>(resolve => { releaseOld = resolve; });
  const captured = new Promise<void>(resolve => { oldCaptured = resolve; });
  const finished = new Promise<void>(resolve => { oldFinished = resolve; });
  let contextReads = 0;
  await page.route(contextUrl, async route => {
    if (route.request().method() !== "GET" || ++contextReads !== 1) return route.continue();
    const response = await route.fetch();
    expect(response.status()).toBe(200);
    oldCaptured();
    await oldGate;
    // Aborting the old consumer is an allowed implementation. Regardless of
    // transport cancellation, assert the visible newer draft after completion.
    await route.fulfill({ response }).catch(() => undefined);
    oldFinished();
  });
  await editor.getByRole("button", { name: "최신 정보 다시 불러오기", exact: true }).click();
  await captured;
  await editor.getByRole("button", { name: "최신 정보 다시 불러오기", exact: true }).click();
  await expect(processA()).toBeEnabled();
  await processA().check();
  await expect(processA()).toBeChecked();
  await expect(save()).toBeEnabled();
  releaseOld();
  await finished;
  await expect(processA()).toBeChecked();
  await expect(save()).toBeEnabled();
  expect((await readContext()).processLinks).toEqual([]);
  await page.unroute(contextUrl);
  await processA().uncheck();
  await expect(save()).toBeDisabled();
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await processA().focus();
    await page.keyboard.press("Space");
    await expect(processA()).toBeChecked();
    await expect(legacyArea()).toBeEnabled();
    await assertEditorGeometry(page, editor, width);
    await page.keyboard.press("Escape");
    await expect(editor.getByRole("button", { name: "계속 편집", exact: true })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(processA()).toBeChecked();
    await processA().uncheck();
    await expect(save()).toBeDisabled();
  }
  const revision = (await f.snapshot()).data.project.revision;
  for (const status of [403, 409, 412]) {
    await processA().check();
    await page.route(contextUrl, route => route.request().method() === "PUT"
      ? route.fulfill({ status, contentType: "application/json", body: JSON.stringify({ error: { code: "TEST_REJECTED", message: "검증 오류" } }) })
      : route.continue());
    await save().click();
    await expect(context.getByRole("alert")).toContainText("초안");
    await expect(processA()).toBeChecked();
    expect((await readContext()).processLinks).toEqual([]);
    expect((await f.snapshot()).data.project.revision).toBe(revision);
    if (status === 412) await expect(save()).toBeDisabled();
    await page.unroute(contextUrl);
    await editor.getByRole("button", { name: "최신 정보 다시 불러오기", exact: true }).click();
    await editor.getByRole("button", { name: "변경사항 버리고 다시 불러오기", exact: true }).click();
    await expect(processA()).not.toBeChecked();
  }
  await processA().check();
  await processB().check();
  await expect(context).toContainText("등록된 작업 구역이 없습니다.");
  await legacyArea().check();
  // Removing its owning process must not silently erase the area draft.
  await processA().click();
  await expect(context.getByRole("alert")).toBeVisible();
  await expect(processA()).toBeChecked();
  await expect(legacyArea()).toBeChecked();
  await save().click();
  await expect.poll(async () => (await readContext()).processLinks?.length).toBe(2);
  const childContext = await readContext();
  // The API's legacy-null context is valid before explicit editing, not after
  // this successful save. Fail on null rather than coerce it to an empty set.
  const savedProcessLinks = childContext.processLinks;
  if (savedProcessLinks === null) throw new Error("저장된 직접 공정 관계가 legacy null로 되돌아왔습니다.");
  // Direct process links are a set; UUID order is not fixture creation (A/B) order.
  const byProcessId = (a: { processId: string }, b: { processId: string }) => a.processId.localeCompare(b.processId);
  expect([...savedProcessLinks].sort(byProcessId)).toEqual(f.processIds.map(processId => ({ processId, scope: "self" })).sort(byProcessId));
  expect(childContext.workAreaLinks).toEqual([{ processId: f.processIds[0], workAreaId: areaA.id, scope: "self" }]);
  await editor.getByRole("button", { name: "작업 편집기 닫기", exact: true }).click();
  editor = await openEditor(page, f.parentTask.name);
  context = editor.getByRole("region", { name: "직접 공정·작업 구역", exact: true });
  await context.getByRole("checkbox", { name: /^A 공정 / }).check();
  await legacyArea().check();
  const areaScope = context.getByRole("checkbox", { name: "A 공정 A 작업구역 작업 구역 하위 작업 포함", exact: true });
  await expect(areaScope).toBeDisabled();
  await context.getByRole("checkbox", { name: "A 공정 공정 하위 작업 포함", exact: true }).check();
  await areaScope.check();
  await context.getByRole("button", { name: "직접 공정·작업 구역 저장", exact: true }).click();
  await expect.poll(async () => (await readContext(f.parentTask.taskId)).workAreaLinks).toEqual([{ processId: f.processIds[0], workAreaId: areaA.id, scope: "subtree" }]);
  await expect(context.getByRole("button", { name: "직접 공정·작업 구역 저장", exact: true })).toBeDisabled();
  await editor.getByRole("button", { name: "작업 편집기 닫기", exact: true }).click();
  await page.reload();
  editor = await openEditor(page, f.task.name);
  context = editor.getByRole("region", { name: "직접 공정·작업 구역", exact: true });
  await expect(context).toContainText("상위 작업의 subtree 설정 (참고·읽기 전용)");
  await expect(context).toContainText(f.parentTask.name);
  await expect(context.getByRole("checkbox", { name: /^A 공정 / })).toBeChecked();
  // Explicit zero removes only direct context; the ancestor stays independent.
  await legacyArea().uncheck();
  await context.getByRole("checkbox", { name: /^A 공정 / }).uncheck();
  await context.getByRole("checkbox", { name: /^B 공정 / }).uncheck();
  await context.getByRole("button", { name: "직접 공정·작업 구역 저장", exact: true }).click();
  await expect.poll(async () => (await readContext()).processLinks).toEqual([]);
  expect((await readContext()).workAreaLinks).toEqual([]);
  await expect(context).toContainText("상위 작업의 subtree 설정 (참고·읽기 전용)");
  expect((await readContext(f.parentTask.taskId)).processLinks).toEqual([{ processId: f.processIds[0], scope: "subtree" }]);
  const final = await f.snapshot();
  expectOriginals(final.data.logistics!, originals);
  expect(final.data.tasks).toEqual(initialTasks);
  expect((await page.request.get(`${f.api}/logistics/targets`)).status()).toBe(410);
  expect(readLegacyFixtureCounts(isolatedApplication,f.publicId)).toEqual({targets:0,members:0,bindings:0,selectedMembers:0});
  await context.getByRole("checkbox", { name: /^A 공정 / }).check();
  await page.route(contextUrl, route => route.request().method() === "PUT"
    ? route.fulfill({ status: 401, json: { error: { code: "EDIT_SESSION_REQUIRED" } } })
    : route.continue());
  await context.getByRole("button", { name: "직접 공정·작업 구역 저장", exact: true }).click();
  await expect(context.getByRole("alert")).toContainText("초안");
  await expect(context.getByRole("checkbox", { name: /^A 공정 / })).toBeChecked();
  await expect(context.getByRole("checkbox", { name: /^A 공정 / })).toBeDisabled();
  expect((await readContext()).processLinks).toEqual([]);
  await page.unroute(contextUrl);
});

test("#792 Summary legacy source-only scope preview/confirm, real HTTP SQLite, 5 widths, readonly and provenance", async ({page, isolatedApplication, observeIsolatedApi}) => {
  test.setTimeout(180_000);
  const f=await createTargetProject(page,isolatedApplication,observeIsolatedApi);
  const sources=await seedOriginals(f);
  const system=sources.systems.find(item=>item.code==="MCS")!;
  const archived=await seedLegacyLogistics(page,isolatedApplication,f.publicId,"/logistics/targets",{
    code:"LEGACY-792",name:"기존 작업 출처",scope:"project_common",
    members:[{kind:"system",entityId:system.id}],
  });
  const targetId=(archived as {data:{target:{id:string}|null}}).data.target?.id;
  if(!targetId)throw new Error("격리 원본 Target UUID가 없습니다.");
  await seedLegacyLogistics(page,isolatedApplication,f.publicId,
    `/tasks/${f.parentTask.taskId}/target-bindings`,{bindings:[{
      targetId,selection:"whole",scope:"self",memberIds:[],
    }]},"put");
  const before=readLegacyFixtureCounts(isolatedApplication,f.publicId);
  expect(before.targets).toBe(1);
  expect(before.members).toBe(1);
  expect(before.bindings).toBe(1);
  await page.reload();
  const editor=await openEditor(page,f.parentTask.name);
  const readonlySource=editor.getByRole("region",{name:"기존 연결 출처"});
  await expect(readonlySource).toContainText("전체 구성");
  await expect(readonlySource.getByRole("button",{name:"기존 관계 적용 범위 수정"})).toBeEnabled();
  const api=`${isolatedApplication}/api/projects/${f.publicId}/tasks/${f.parentTask.taskId}/legacy-binding-sources`;
  const baselineResponse=await page.request.get(api);
  expect(baselineResponse.status()).toBe(200);
  const initial=(await baselineResponse.json()).data;
  expect(initial.sourceBindings[0].scope).toBe("self");
  const originalId=initial.sourceBindings[0].sourceId;
  await readonlySource.getByRole("button",{name:"기존 관계 적용 범위 수정"}).click();
  const scoped=editor.getByRole("region",{name:"기존 관계 범위 안전 편집"});
  await expect(scoped.getByLabel("원본 관계")).toBeVisible();
  await scoped.getByLabel("적용 범위").selectOption("subtree");
  for(const width of [390,768,1024,1440,1920]) {
    await page.setViewportSize({width,height:1000});
    await assertEditorGeometry(page,editor,width);
    await expect(scoped.getByRole("button",{name:"영향 미리보기"})).toBeVisible();
  }
  await scoped.getByRole("button",{name:"영향 미리보기"}).click();
  await expect(scoped.getByRole("status")).toContainText("영향 작업");
  const preMutation=await page.request.get(api);
  expect((await preMutation.json()).data.projectRevision).toBe(initial.projectRevision);
  expect(readLegacyFixtureCounts(isolatedApplication,f.publicId)).toEqual(before);
  // P1 review #4366175663: delay the real PATCH without mocking a success.
  // Until the write AND subsequent canonical reload complete, Task Editor
  // navigation, basic inputs and all other logistics writers must remain locked.
  let releasePatch: (() => void) | undefined;
  let patchStarted: (() => void) | undefined;
  let patchHandled: (() => void) | undefined;
  const patchGate = new Promise<void>(resolve => { releasePatch = resolve; });
  const patchSeen = new Promise<void>(resolve => { patchStarted = resolve; });
  const patchFinished = new Promise<void>(resolve => { patchHandled = resolve; });
  const patchPattern = `**/api/projects/${f.publicId}/tasks/${f.parentTask.taskId}/legacy-binding-sources`;
  await page.route(patchPattern, async route => {
    if (route.request().method() !== "PATCH") { await route.continue(); return; }
    patchStarted?.();
    await patchGate;
    try { await route.continue(); }
    finally { patchHandled?.(); }
  });
  await scoped.getByRole("button",{name:"영향을 확인하고 적용"}).click();
  try {
    await patchSeen;
    await expect(editor).toHaveAttribute("aria-busy", "true");
    await expect(editor.getByRole("button",{name:"작업 편집기 닫기"})).toBeDisabled();
    await expect(editor.getByRole("tab",{name:/^작업 정보/})).toBeDisabled();
    await expect(editor.getByRole("tab",{name:/^리소스/})).toBeDisabled();
    await expect(editor.locator('input[name="task-name"]')).toBeDisabled();
    await expect(editor.getByRole("group",{name:/관련 설비/}).getByRole("checkbox",{name:/AMR-A/})).toBeDisabled();
    await expect(editor.getByRole("button",{name:"물류 연결 저장",exact:true})).toBeDisabled();
    const beforeApply = (await (await page.request.get(api)).json()).data;
    expect(beforeApply.projectRevision).toBe(initial.projectRevision);
    await page.keyboard.press("Escape");
    await expect(editor).toBeVisible();
  } finally {
    releasePatch?.();
    // Removing interception before the active handler resumes can handle the
    // same request twice. Finish the real request before removing its route.
    await patchFinished;
    await page.unroute(patchPattern);
  }
  await expect.poll(async()=> {
    const body=await (await page.request.get(api)).json();
    return body?.data?.sourceBindings?.[0]?.scope;
  }).toBe("subtree");
  // The parent pending guard must be released only after the source update and
  // canonical refresh have settled; normal Task edits become available again.
  await expect(editor.getByRole("button",{name:"작업 편집기 닫기"})).toBeEnabled();
  await expect(editor.getByRole("tab",{name:/^리소스/})).toBeEnabled();
  await expect(editor).not.toHaveAttribute("aria-busy", "true");
  // The incremented Revision starts a new source editing session. Neither the
  // previous selection nor its confirmation token may survive the reload.
  await expect(scoped).toHaveCount(0);
  await readonlySource.getByRole("button",{name:"기존 관계 적용 범위 수정"}).click();
  await expect(scoped.getByLabel("적용 범위")).toHaveValue("subtree");
  await expect(scoped.getByRole("status")).toHaveCount(0);
  await expect(scoped.getByRole("button",{name:"영향을 확인하고 적용"})).toHaveCount(0);
  await expect(scoped.getByRole("button",{name:"영향 미리보기"})).toBeDisabled();
  await scoped.getByRole("button",{name:"취소",exact:true}).click();
  const verified=(await (await page.request.get(api)).json()).data;
  expect(verified.projectRevision).toBe(initial.projectRevision+1);
  expect(verified.sourceBindings[0].sourceId).toBe(originalId);
  expect(verified.sourceBindings[0].selection).toBe("whole");
  expect(readLegacyFixtureCounts(isolatedApplication,f.publicId)).toEqual(before);
  const child=await readBrowserTaskLogisticsLinks(page,
    `/api/projects/${f.publicId}/tasks/${f.task.taskId}/logistics-links`,observeIsolatedApi);
  if (!Array.isArray(child.compatibilityLinks)) throw new Error("하위 작업의 기존 관계 출처가 누락되었습니다.");
  expect(child.compatibilityLinks.some(item=>item.sourceId===originalId&&item.inherited===true)).toBe(true);
  const readonlyContext=await page.context().browser()!.newContext();
  try {
    const readonly=await readonlyContext.newPage();
    await readonly.goto(`${isolatedApplication}/projects/${f.publicId}`);
    const readonlyEditor=await openEditor(readonly,f.parentTask.name);
    await expect(readonlyEditor.getByRole("button",{name:"기존 관계 적용 범위 수정"})).toBeDisabled();
  } finally { await readonlyContext.close(); }
});

test("#921 real Issue mixed Catalog types and equipment, canonical Task defaults, locale/geometry and dynamic roundtrip", async ({page,isolatedApplication,observeIsolatedApi},info) => {
  test.setTimeout(240_000);
  const f=await createTargetProject(page,isolatedApplication,observeIsolatedApi);
  for (const [code,type] of [["E1","agv"],["E2","amr"],["E3","agv"],["E4","agv"],["E5","stocker"]])
    await f.mutate("/logistics/equipment",{code,name:`Equipment ${code}`,processId:code==="E4"?f.processIds[0]:null,equipmentType:type,managementUnit:code==="E2"?"fleet":"unit",quantity:code==="E2"?9:1});
  const originals=(await f.snapshot()).data.logistics!.equipment;
  const e=(code:string)=>originals.find(item=>item.code===code)!;
  await f.mutate(`/tasks/${f.task.taskId}/logistics-links`,{equipmentLinks:[{equipmentId:e("E1").id,scope:"self"},{equipmentId:e("E2").id,scope:"self"}],systemLinks:[]},"put");
  await f.mutate(`/tasks/${f.parentTask.taskId}/logistics-links`,{equipmentLinks:[{equipmentId:e("E1").id,scope:"subtree"},{equipmentId:e("E3").id,scope:"subtree"}],systemLinks:[]},"put");
  const legacy=await f.seedLegacy("/logistics/targets",{code:"LEGACY-921",name:"Synthetic legacy",scope:"process",projectProcessId:f.processIds[0],members:[{kind:"equipment",entityId:e("E4").id}]});
  const targetId=(legacy as {data:{target:{id:string}}}).data.target.id;
  await f.seedLegacy(`/tasks/${f.parentTask.taskId}/target-bindings`,{bindings:[{targetId,selection:"whole",scope:"subtree",memberIds:[]} ]},"put");
  const canonical=(await (await page.request.get(`${f.api}/tasks/${f.task.taskId}/logistics-links`)).json()).data.links;
  expect(canonical.effectiveEquipmentIds.sort()).toEqual([e("E1").id,e("E2").id,e("E3").id,e("E4").id].sort());
  await page.reload();
  const taskEditor=await openEditor(page,f.task.name);
  await taskEditor.getByRole("tab",{name:"작업 정보",exact:true}).click();
  await taskEditor.getByRole("button",{name:"Issue 등록",exact:true}).click();
  const dialog=page.locator('[role="dialog"]').filter({has:page.locator("#project-issue-title")});
  await expect(dialog.getByTestId("issue-equipment-count")).toContainText("명시 설비 4개");
  const selector=dialog.locator('fieldset[aria-describedby="issue-equipment-help"]');
  await expect(selector).toHaveAccessibleName("관련 설비/설비군");
  const density923 = () => selector.evaluate(element => {
    const rows = [...element.querySelectorAll("label:has(input[type=checkbox])")].filter(row=>row.checkVisibility()).map(row=>{
      const r=row.getBoundingClientRect(),clip=(row.closest("[class*=equipmentChoices]")??element).getBoundingClientRect();
      return {height:r.height,fullyVisible:r.top>=clip.top&&r.bottom<=clip.bottom,name:row.textContent};
    });
    return {height:element.getBoundingClientRect().height,paintedRows:rows.filter(row=>row.fullyVisible).length,rows};
  });
  const initialDensity = await density923();
  await writeFile(info.outputPath("equipment923-initial-density.json"), JSON.stringify(initialDensity));
  expect(initialDensity.height).toBeLessThan(231); // Same-fixture baseline: 231px, original two disclosures.
  await info.attach("equipment923-initial-density", { body: Buffer.from(JSON.stringify(await density923())), contentType: "application/json" });
  await selector.screenshot({ path: info.outputPath("equipment923-initial.png") });

  await selector.locator("summary").filter({hasText:"설비 유형 및 개별 설비 선택"}).click();
  await expect(selector.getByRole("checkbox",{name:/ · agv(?: ·|$)/})).not.toBeChecked();
  await selector.getByRole("checkbox",{name:/ · agv(?: ·|$)/}).check();
  await selector.getByRole("checkbox",{name:/ · conveyor(?: ·|$)/}).check(); // selected type currently has zero equipment
  for (const disclosure of await selector.getByRole("button", {name:/설비 펼침\/접힘/}).all()) await disclosure.click();
  const expandedDensity = await density923();
  await writeFile(info.outputPath("equipment923-expanded-density.json"), JSON.stringify(expandedDensity));
  expect(expandedDensity.paintedRows / expandedDensity.height).toBeGreaterThan(10 / 785.5);
  expect(expandedDensity.height).toBeLessThan(786); // Same-fixture baseline fully expanded: 786px.
  for (const row of expandedDensity.rows) expect(row.height).toBeGreaterThanOrEqual(34);
  await info.attach("equipment923-expanded-density", { body: Buffer.from(JSON.stringify(await density923())), contentType: "application/json" });
  await selector.screenshot({ path: info.outputPath("equipment923-expanded.png") });
  await selector.getByRole("checkbox",{name:/Equipment E2 · E2/}).uncheck();
  await selector.getByRole("checkbox",{name:/Equipment E5 · E5/}).check();
  await dialog.locator("#project-issue-title").fill("Issue #921 synthetic mixed draft");
  await selector.locator("summary").filter({hasText:"설비 유형 및 개별 설비 선택"}).click();
  const titleHandle=await dialog.locator("#project-issue-title").elementHandle();
  const locales=page.getByRole("combobox",{name:/^(표시 언어|Display language|Ngôn ngữ hiển thị)$/}).first();
  const evidenceFixture = {
    equipment: originals.map(({ id, code, equipmentType, managementUnit, quantity, processId }) =>
      ({ id, code, equipmentType, managementUnit, quantity, processId })),
    initialEquipmentIds: canonical.effectiveEquipmentIds,
    explicitEquipmentIds: [e("E1").id, e("E3").id, e("E4").id, e("E5").id],
    equipmentTypeCodes: ["agv", "conveyor"],
  };
  for(const locale of ["ko","en","vi"] as const) {
    await locales.selectOption(locale);
    for(const width of [390,768,1024,1440,1920]) {
      await page.setViewportSize({width,height:1000});
      const geometry=await dialog.evaluate(element=>{
        const box=element.getBoundingClientRect(),body=element.querySelector<HTMLElement>('[data-editor-body="issue"]')!;
        return {width:box.width,left:box.left,right:box.right,root:parseFloat(getComputedStyle(document.documentElement).fontSize),overflow:body.scrollWidth-body.clientWidth,doc:document.documentElement.scrollWidth-innerWidth};
      });
      expect(geometry.width).toBeCloseTo(Math.min(69*geometry.root,width-(width<=42*geometry.root?geometry.root:2*geometry.root)),0);
      expect(geometry.left).toBeGreaterThanOrEqual(0);expect(geometry.right).toBeLessThanOrEqual(width+1);
      expect(geometry.overflow).toBeLessThanOrEqual(1);expect(geometry.doc).toBeLessThanOrEqual(1);
      expect(await titleHandle!.evaluate(element=>element===document.getElementById("project-issue-title"))).toBe(true);
      await expect(dialog.locator("#project-issue-title")).toHaveValue("Issue #921 synthetic mixed draft");
      await info.attach(`issue921-${locale}-${width}`,{body:JSON.stringify(geometry),contentType:"application/json"});
      await selector.locator("legend").scrollIntoViewIfNeeded();
      await captureSyntheticUiEvidence(page, info, {
        issue: 921, acceptanceCriteria: ["AC01", "AC02", "AC03", "AC04"],
        state: `issue-mixed-${locale}-${width}`, fixture: "issue921-real-task-logistics",
        fixtureData: evidenceFixture, locale,
        flow: { id: "task-effective-to-mixed-draft", outcome: "PASS", steps: [
          "real HTTP/SQLite direct + inherited + legacy effective IDs deduplicated to four",
          "Task handoff opens Issue with four explicit IDs and no automatic type",
          "select AGV and empty conveyor type, remove E2 fleet, add E5",
          "locale and viewport changes retain the same title node and manual draft",
        ] },
        checks: [
          { ac: "AC01", designRef: "DESIGN.md#issue-921--issue-폭과-설비-선택", measurement: "dialog.width",
            expected: Math.min(69*geometry.root,width-(width<=42*geometry.root?geometry.root:2*geometry.root)),
            actual: geometry.width, tolerance: 1, outcome: "PASS" },
          { ac: "AC01", designRef: "DESIGN.md#issue-921--issue-폭과-설비-선택", measurement: "body.horizontalOverflow",
            expected: 0, actual: geometry.overflow, tolerance: 1, outcome: "PASS" },
        ],
        elements: [{name:"issueDialog",locator:dialog}, {name:"equipmentSelector",locator:selector}],
        exclusions: [
          {scope:"Owner-UAT",reason:"자동 Chromium 관찰이며 Owner의 실제 조작·수용은 별도"},
          {scope:"native-125-percent",reason:"CSS viewport 상당 조건만 검사; OS·브라우저 native 확대는 미검증"},
        ],
      });
    }
  }
  await locales.selectOption("ko");await page.setViewportSize({width:1152,height:800}); // 1440px at125% equivalent CSS viewport
  await expect(dialog.locator("#project-issue-title")).toHaveValue("Issue #921 synthetic mixed draft");
  await info.attach("issue921-125-percent-equivalent",{body:await dialog.screenshot(),contentType:"image/png"});
  // Changing/removing related Task must not rewrite equipment draft.
  await dialog.getByRole("button",{name:"연결 해제",exact:true}).click();
  await expect(dialog.getByTestId("issue-equipment-count")).toContainText("선택 유형 2개 · 명시 설비 4개 · 현재 대상 4개");
  await dialog.locator("#project-issue-password").fill("SyntheticIssue921!");
  await dialog.locator("#project-issue-password-confirmation").fill("SyntheticIssue921!");
  const posted=page.waitForResponse(response=>response.url()===`${f.api}/issues`&&response.request().method()==="POST");
  await dialog.getByRole("button",{name:"등록",exact:true}).click();
  const response=await posted;expect(response.status()).toBe(201);
  const saved=(await response.json()).data.issue;
  expect(saved.equipmentScope).toBe("selected");
  expect(saved.equipmentIds.sort()).toEqual([e("E1").id,e("E3").id,e("E4").id,e("E5").id].sort());
  expect(saved.equipmentTypeCodes).toEqual(["agv","conveyor"]);
  await expect(page.getByRole("dialog",{name:"작업 정보",exact:true})).toBeVisible();
  await page.getByRole("dialog",{name:"작업 정보",exact:true}).getByRole("button",{name:"작업 편집기 닫기",exact:true}).click();
  await f.mutate("/logistics/equipment",{code:"FUTURE",name:"Future conveyor",equipmentType:"conveyor",managementUnit:"unit",quantity:1});
  await page.reload();
  await page.getByRole("tab",{name:"Issue",exact:true}).click();
  await page.getByRole("button",{name:saved.title,exact:true}).click();
  await expect(dialog.getByTestId("issue-equipment-count")).toContainText("현재 대상 5개");
  await dialog.getByRole("button",{name:"전체 설비",exact:true}).click();
  await expect(dialog.getByTestId("issue-equipment-count")).toContainText("현재 대상 6개");
  await dialog.getByRole("button",{name:"현재 전체를 개별 선택으로 전환",exact:true}).click();
  await expect(dialog.getByText("전환 시점의 개별 설비를 선택했습니다. 이후 추가 설비는 자동 포함하지 않습니다.",{exact:true})).toBeVisible();
  await expect(dialog.getByTestId("issue-equipment-count")).toContainText("명시 설비 6개");
  await dialog.getByRole("button",{name:"미지정/초기화",exact:true}).click();
  await dialog.locator("#project-issue-password").fill("SyntheticIssue921!");
  const patched=page.waitForResponse(response=>response.url()===`${f.api}/issues/${saved.issueId}`&&response.request().method()==="PATCH");
  await dialog.getByRole("button",{name:"수정 저장",exact:true}).click();
  expect((await patched).status()).toBe(200);
  const final=(await f.snapshot()).data.logistics!.equipment;
  expect(final.filter(item=>item.code!=="FUTURE")).toEqual(originals);
  // Same real fixture, actual coarse media via touch-capable Chromium, no API writes.
  const coarseContext=await page.context().browser()!.newContext({baseURL:isolatedApplication,locale:"ko-KR",hasTouch:true,storageState:await page.context().storageState()});
  try {
    const coarse=await coarseContext.newPage();
    await coarse.goto(`/projects/${f.publicId}`);
    expect(await coarse.evaluate(()=>matchMedia("(pointer: coarse)").matches)).toBe(true);
    await coarse.getByRole("tab",{name:"Issue",exact:true}).click();
    await coarse.getByRole("button",{name:saved.title,exact:true}).click();
    const cdialog=coarse.locator('[role="dialog"]').filter({has:coarse.locator("#project-issue-title")});
    const cselector=cdialog.locator('fieldset[aria-describedby="issue-equipment-help"]');
    await cselector.locator("summary").click();
    for(const button of await cselector.getByRole("button",{name:/설비 펼침\/접힘/}).all())await button.click();
    const ctype=cselector.getByRole("checkbox",{name:/ · agv(?: ·|$)/});
    const cchild=cselector.getByRole("checkbox",{name:/Equipment E1 · E1/});
    await ctype.focus();await coarse.keyboard.press("Space");
    await expect(cchild).not.toBeChecked(); // Dynamic type inclusion is distinct from explicit UUID.
    await cchild.focus();await coarse.keyboard.press("Space");
    await expect(cchild).toBeChecked();
    let writes=0;
    coarse.on("request",request=>{if(["POST","PUT","PATCH","DELETE"].includes(request.method())&&!isWbsViewReadQuery(request))writes++;});
    const cLocales=coarse.getByRole("combobox",{name:/^(표시 언어|Display language|Ngôn ngữ hiển thị)$/}).first();
    for(const locale of ["ko","en","vi"] as const){
      await cLocales.selectOption(locale);
      for(const width of [390,768,1024,1440,1920]){
        await coarse.setViewportSize({width,height:720});
        await expect(ctype).toBeChecked();await expect(cchild).toBeChecked();
        const metrics=await cselector.evaluate(element=>({rows:[...element.querySelectorAll("[class*=equipmentChoices] label")].filter(row=>row.checkVisibility()).map(row=>row.getBoundingClientRect().height),overflow:element.scrollWidth-element.clientWidth}));
        for(const height of metrics.rows)expect(height).toBeGreaterThanOrEqual(44);
        expect(metrics.overflow).toBeLessThanOrEqual(1);
        await captureSyntheticUiEvidence(coarse,info,{issue:923,acceptanceCriteria:["AC04","AC07"],state:`equipment-coarse-${locale}-${width}`,fixture:"issue921-real-task-logistics",fixtureData:evidenceFixture,locale,
          flow:{id:"coarse-mixed-rule-draft",steps:["native checkbox Space independently selects type and UUID","locale and viewport preserve selection","actual coarse targets >=44px"],outcome:"PASS"},
          checks:[{ac:"AC07",designRef:"DESIGN.md",measurement:"minimumCheckboxRow",expected:44,actual:Math.min(...metrics.rows),outcome:"PASS"}],elements:[{name:"equipmentSelector",locator:cselector}],exclusions:[{scope:"physical-touch/AT",reason:"touch-capable Chromium emulation; physical device and AT not tested"}]});
      }
    }
    await cLocales.selectOption("ko");
    await cselector.locator("#issue-equipment-search").fill("Equipment E2");
    await coarse.keyboard.press("Enter");
    await expect(cselector.getByTestId("issue-equipment-count")).toContainText("선택 유형 1개 · 명시 설비 1개");
    await cselector.locator("#issue-equipment-search").fill("");
    await expect(ctype).toBeChecked();await expect(cchild).toBeChecked();
    expect((await cchild.boundingBox())!.x).toBeGreaterThan((await ctype.boundingBox())!.x);
    await ctype.uncheck();await expect(cchild).toBeChecked();
    await cdialog.getByRole("button",{name:"취소",exact:true}).click();
    expect(writes).toBe(0);
  } finally {await coarseContext.close();}

});
