import { writeFile } from "node:fs/promises";
import { readLegacyFixtureCounts } from "./fixtures/legacy-logistics-seed";
import { expect, isolatedApplicationOptions, test } from "./fixtures/isolated-application";
import { createTargetProject, targetMasterPassword } from "./fixtures/target-project";
import { openWorkspaceView, runMasterAction } from "./helpers/workspace-navigation";
import type { ProjectLogisticsResponse } from "../../src/contracts/logistics";

test.use({ ...isolatedApplicationOptions, isolatedProjectMasterAdminPassword: targetMasterPassword });

test("#726 Target0 master 설비·시스템 생성, 유형 실패 복구, Fleet·WorkArea와 초안 보존", async ({ page, isolatedApplication: origin, observeIsolatedApi }) => {
  test.setTimeout(150_000);
  const f = await createTargetProject(page, origin, observeIsolatedApi);
  const logistics = async () => {
    const response = await page.request.get(`${f.api}/logistics`);
    expect(response.ok()).toBe(true);
    return (await response.json() as ProjectLogisticsResponse).data.logistics;
  };
  const baseline = await f.snapshot();
  let failTypes = true;
  await page.route("**/api/logistics-catalog/types", async route => {
    if (failTypes) await route.fulfill({ status: 503, json: { error: { code: "TEST_UNAVAILABLE" } } });
    else await route.continue();
  });
  await page.reload();
  await openWorkspaceView(page, "equipment");
  await runMasterAction(page, "공정 미지정 설비", "설비 추가");
  let dialog = page.getByRole("dialog", { name: "설비 추가", exact: true });
  await dialog.getByRole("textbox", { name: "설비 코드", exact: false }).fill("AMRA");
  await dialog.getByRole("textbox", { name: "설비명", exact: false }).fill("A 운반로봇");
  await expect(dialog).toContainText("설비 유형 조회에 실패해 저장할 수 없습니다");
  await expect(dialog.getByRole("button", { name: "유형 조회 실패", exact: true })).toBeDisabled();
  failTypes = false;
  await dialog.getByRole("button", { name: "유형 목록 다시 시도", exact: true }).click();
  await expect(dialog.getByRole("combobox", { name: "설비 유형", exact: false })).toBeEnabled();
  await dialog.getByRole("combobox", { name: "설비 유형", exact: false }).selectOption("amr");
  await dialog.getByRole("combobox", { name: "관리 단위", exact: true }).selectOption("fleet");
  await dialog.getByRole("spinbutton", { name: /수량/ }).fill("10");
  await dialog.getByRole("checkbox", { name: /A 작업구역/ }).check();
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    const geometry = await dialog.evaluate(element => ({ document: document.documentElement.scrollWidth, viewport: window.innerWidth, left: element.getBoundingClientRect().left, right: element.getBoundingClientRect().right }));
    expect(geometry.document).toBeLessThanOrEqual(geometry.viewport + 1);
    expect(geometry.left).toBeGreaterThanOrEqual(0);
    expect(geometry.right).toBeLessThanOrEqual(width + 1);
  }
  await dialog.getByRole("button", { name: "저장", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  let saved = await logistics();
  expect(saved.equipment).toHaveLength(1);
  expect(saved.equipment[0]).toMatchObject({ code: "AMRA", managementUnit: "fleet", quantity: 10, workAreaIds: [f.catalog.data.workAreas[0].id] });

  await openWorkspaceView(page, "systems");
  for (const [code, type, scope] of [["ACS-A", "acs", "processes"], ["MCS", "mcs", "project"]]) {
    await page.getByRole("button", { name: "+ 시스템 추가", exact: true }).click();
    dialog = page.getByRole("dialog", { name: "시스템 추가", exact: true });
    await dialog.getByRole("textbox", { name: "시스템 코드", exact: false }).fill(code);
    await dialog.getByRole("textbox", { name: "시스템명", exact: false }).fill(`${code} 원본`);
    await dialog.getByRole("combobox", { name: "시스템 유형", exact: false }).selectOption(type);
    await expect(dialog.getByRole("combobox", { name: /계층/ })).toHaveCount(0);
    await dialog.getByRole("combobox", { name: /적용 범위/ }).selectOption(scope);
    if (scope === "processes") {
      await expect(dialog.getByRole("button", { name: "저장", exact: true })).toBeDisabled();
      await dialog.getByRole("checkbox", { name: /A 공정/ }).check();
    }
    // Escape keeps the draft and returns focus to its originating field.
    const codeInput = dialog.getByRole("textbox", { name: "시스템 코드", exact: false });
    await codeInput.focus();
    await codeInput.press("Escape");
    await expect(dialog).toContainText("저장하지 않은 시스템 변경을 폐기할까요?");
    await expect(dialog.getByRole("button", { name: "계속 편집", exact: true })).toBeFocused();
    await dialog.getByRole("button", { name: "계속 편집", exact: true }).click();
    await expect(codeInput).toBeFocused();
    await codeInput.press("Escape");
    await expect(dialog.getByRole("button", { name: "계속 편집", exact: true })).toBeFocused();
    await dialog.getByRole("button", { name: "계속 편집", exact: true }).press("Escape");
    await expect(codeInput).toBeFocused();
    await expect(codeInput).toHaveValue(code);
    await expect(dialog.getByRole("textbox", { name: "시스템명", exact: false })).toHaveValue(`${code} 원본`);
    await expect(dialog.getByRole("combobox", { name: "시스템 유형", exact: false })).toHaveValue(type);
    await expect(dialog.getByRole("combobox", { name: /계층/ })).toHaveCount(0);
    await expect(dialog.getByRole("combobox", { name: /적용 범위/ })).toHaveValue(scope);
    if (scope === "processes") await expect(dialog.getByRole("checkbox", { name: /A 공정/ })).toBeChecked();
    await dialog.getByRole("button", { name: "저장", exact: true }).click();
    await expect(dialog).toHaveCount(0);
  }
  saved = await logistics();
  expect(saved.equipment).toHaveLength(1);
  expect(saved.systems).toHaveLength(2);
  expect(saved.systems.find(system => system.code === "ACS-A")).toMatchObject({ scope: "processes", processIds: [f.processIds[0]] });
  expect(saved.systems.find(system => system.code === "MCS")).toMatchObject({ scope: "project" });
  expect((await f.snapshot()).data.tasks).toEqual(baseline.data.tasks);
  const targets = await page.request.get(`${f.api}/logistics/targets`);
  expect(targets.status()).toBe(410);expect((await targets.json()).error.code).toBe("LOGISTICS_API_RETIRED");
  expect(readLegacyFixtureCounts(origin,f.publicId)).toEqual({targets:0,members:0,bindings:0,selectedMembers:0});
  await page.reload();
  await openWorkspaceView(page, "equipment");
  await expect(page.getByText("작업 구역 목록을 확인하는 중이거나 사용할 수 없습니다.", { exact: true })).toHaveCount(0);
  const tree = page.getByRole("tree", { name: "공정·설비 탐색" });
  await page.getByRole("button", { name: "모두 펼치기", exact: true }).click();
  await expect(tree.getByRole("treeitem", { name: /^A 작업구역/ })).toBeVisible();
  const equipmentRows = tree.getByRole("treeitem", { name: "A 운반로봇", exact: true });
  await expect(equipmentRows).toHaveCount(2);
  const path = page.getByRole("navigation", { name: "선택 경로" });
  for (const [level, parent] of [[5, "A 작업구역"], [4, "공정 미지정 설비"]] as const) {
    const row = equipmentRows.and(page.locator(`[aria-level="${level}"]`));
    await expect(row).toBeVisible();
    await row.click();
    await expect(path.getByRole("button", { name: parent })).toBeVisible();
    await expect(page.getByRole("heading", { name: "A 운반로봇", exact: true })).toBeVisible();
  }
  await openWorkspaceView(page, "systems");
  const systemCell = page.locator("#panel-systems").getByRole("cell")
    .filter({ has: page.getByText("MCS 원본", { exact: true }) });
  await expect(systemCell).toHaveCount(1);
  await expect(systemCell).toBeVisible();
  await expect(systemCell.getByText("MCS 원본", { exact: true })).toBeVisible();
});


test("#917 공정 없이 설비 생성·재조회와 미지정 필터", async ({ page, isolatedApplication: origin, observeIsolatedApi }, testInfo) => {
  test.setTimeout(150_000);
  const f = await createTargetProject(page, origin, observeIsolatedApi, { noProcesses: true });
  await f.mutate(`/tasks/${f.task.taskId}`, {}, "delete");
  await f.mutate(`/tasks/${f.parentTask.taskId}`, {}, "delete");
  const baseline = (await f.snapshot()).data;
  expect(baseline.tasks).toHaveLength(0);
  expect(baseline.logistics?.processes).toHaveLength(0);
  const contextResponse = await page.request.get(`${f.api}/logistics/process-context`);
  expect(contextResponse.status()).toBe(200);
  const context = (await contextResponse.json()).data;
  expect(context.projectWorkAreas).toEqual([]);
  await page.reload();
  expect(readLegacyFixtureCounts(origin, f.publicId)).toEqual({ targets: 0, members: 0, bindings: 0, selectedMembers: 0 });
  await openWorkspaceView(page, "equipment");
  let failContext = true;
  await page.route("**/logistics/process-context", async route => {
    if (failContext) await route.fulfill({ status: 503, json: { error: { code: "TEST_UNAVAILABLE" } } });
    else await route.continue();
  });
  await runMasterAction(page, "공정 미지정 설비", "설비 추가");
  const dialog = page.getByRole("dialog", { name: "설비 추가", exact: true });
  await expect(dialog.getByRole("alert")).toContainText("WorkArea 목록을 확인할 수 없어 저장할 수 없습니다");
  await expect(dialog.getByRole("button", { name: "저장", exact: true })).toBeDisabled();
  failContext = false;
  await dialog.getByRole("button", { name: "WorkArea 목록 다시 조회" }).click();
  await expect(dialog.getByText("등록된 WorkArea가 없습니다. 미연결 상태로 저장할 수 있습니다.")).toBeVisible();
  await page.unroute("**/logistics/process-context");
  const process = dialog.getByRole("combobox", { name: "주 관리 공정 (선택)" });
  await expect(process).toHaveValue("");
  await expect(process.locator("option").first()).toHaveText("공정 미지정");
  await dialog.getByRole("textbox", { name: "설비 코드", exact: false }).fill("NO-PROCESS");
  await dialog.getByRole("textbox", { name: "설비명", exact: false }).fill("미지정 설비 LongEquipmentNameWithoutWhitespaceLongEquipmentNameWithoutWhitespace");
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    const geometry = await dialog.evaluate(element => ({ document: document.documentElement.scrollWidth, viewport: window.innerWidth, left: element.getBoundingClientRect().left, right: element.getBoundingClientRect().right }));
    expect(geometry.document).toBeLessThanOrEqual(geometry.viewport + 1);
    expect(geometry.left).toBeGreaterThanOrEqual(0);
    expect(geometry.right).toBeLessThanOrEqual(width + 1);
  }
  await dialog.getByRole("button", { name: "저장", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  const saved = (await f.snapshot()).data.logistics!;
  expect(saved.processes).toHaveLength(0);
  expect(saved.equipment).toHaveLength(1);
  expect(saved.equipment[0]).toMatchObject({ code: "NO-PROCESS", processId: null, managementUnit: "unit", quantity: 1 });
  const unitId = saved.equipment[0].id;
  await page.reload(); await openWorkspaceView(page, "equipment");
  const filter = page.getByRole("combobox", { name: "공정 필터" });
  await filter.selectOption("unassigned");
  const unitName = "미지정 설비 LongEquipmentNameWithoutWhitespaceLongEquipmentNameWithoutWhitespace";
  const row = page.getByRole("treeitem", { name: unitName, exact: true });
  await page.getByRole("button", { name: "모두 펼치기", exact: true }).click();
  await expect(row).toBeVisible();
  await filter.selectOption("all"); await expect(row).toBeVisible();
  const selector = page.locator(".header-locale-selector select");
  for (const [locale, label] of [["en", "Equipment without a primary process"], ["vi", "Thiết bị chưa gán công đoạn chính"], ["ko", "공정 미지정 설비"]]) {
    await selector.selectOption(locale);
    await expect(page.getByRole("treeitem", { name: label, exact: true })).toBeVisible();
    for (const width of [390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      const facts = await row.evaluate(item => {
        const bounds = item.getBoundingClientRect();
        return { document: document.documentElement.scrollWidth, height: bounds.height, width: bounds.width, left: bounds.left, right: bounds.right };
      });
      expect(facts.document).toBeLessThanOrEqual(width + 1);
      expect(facts.height).toBeGreaterThanOrEqual(34);
      expect(facts.left).toBeGreaterThanOrEqual(0);
      expect(facts.right).toBeLessThanOrEqual(width + 1);
      await writeFile(testInfo.outputPath(`geometry-${locale}-${width}.json`), JSON.stringify(facts));
      await page.screenshot({ path: testInfo.outputPath(`equipment-${locale}-${width}.png`) });
      await row.focus();
      await row.press("Shift+F10");
      const actions = page.getByRole("menuitem");
      await expect(actions).toHaveCount(4);
      const trigger = actions.first();
      await expect(trigger).toBeFocused();
      await trigger.press("Enter");
      const editor = page.getByRole("dialog");
      await expect(editor).toBeVisible();
      const dialogFacts = await editor.evaluate(element => {
        const bounds = element.getBoundingClientRect();
        const fields = Array.from(element.querySelectorAll("input, select, textarea, button")).filter(item => item.checkVisibility());
        return { left: bounds.left, right: bounds.right, viewport: innerWidth, fields: fields.map(item => { const r = item.getBoundingClientRect(); return { left: r.left, right: r.right }; }) };
      });
      expect(dialogFacts.left).toBeGreaterThanOrEqual(0);
      expect(dialogFacts.right).toBeLessThanOrEqual(width + 1);
      expect(dialogFacts.fields.every(field => field.left >= dialogFacts.left - 1 && field.right <= dialogFacts.right + 1)).toBe(true);
      await page.keyboard.press("Tab");
      expect(await editor.evaluate(element => element.contains(document.activeElement))).toBe(true);
      await writeFile(testInfo.outputPath(`dialog-${locale}-${width}.json`), JSON.stringify(dialogFacts));
      await editor.evaluate(element => { element.scrollTop = 0; });
      const primaryProcess = editor.locator("select").first();
      await primaryProcess.scrollIntoViewIfNeeded();
      await expect(primaryProcess).toBeInViewport();
      await page.screenshot({ path: testInfo.outputPath(`dialog-${locale}-${width}.png`) });
      await page.keyboard.press("Escape");
      await expect(editor).toHaveCount(0);
      await expect(row).toBeFocused();
    }
  }
  // A second real UI POST must work with no processes, including fleet quantity.
  await runMasterAction(page, "공정 미지정 설비", "설비 추가");
  const fleetDialog = page.getByRole("dialog", { name: "설비 추가", exact: true });
  await expect(fleetDialog.getByRole("combobox", { name: "주 관리 공정 (선택)" })).toHaveValue("");
  await fleetDialog.getByRole("textbox", { name: "설비 코드", exact: false }).fill("NO-PROCESS-FLEET");
  await fleetDialog.getByRole("textbox", { name: "설비명", exact: false }).fill("공정 없는 Fleet");
  await fleetDialog.getByRole("combobox", { name: "관리 단위", exact: true }).selectOption("fleet");
  await fleetDialog.getByRole("spinbutton", { name: /수량/ }).fill("7");
  const fleetPost = page.waitForResponse(response => response.request().method() === "POST" && new URL(response.url()).pathname === `/api/projects/${f.publicId}/logistics/equipment`);
  await fleetDialog.getByRole("button", { name: "저장", exact: true }).click();
  const fleetResponse = await fleetPost;
  expect(fleetResponse.status()).toBe(201);
  const fleetData = (await fleetResponse.json() as { data: { logistics: { equipment: Array<{ id: string; code: string; processId: string | null; managementUnit: string; quantity: number }> } } }).data.logistics;
  const fleet = fleetData.equipment.find(item => item.code === "NO-PROCESS-FLEET")!;
  expect(fleet).toMatchObject({ processId: null, managementUnit: "fleet", quantity: 7 });
  expect(fleet.id).toBeTruthy(); expect(fleet.id).not.toBe(unitId);
  await expect(fleetDialog).toHaveCount(0);
  await page.reload(); await openWorkspaceView(page, "equipment");
  await page.getByRole("button", { name: "모두 펼치기", exact: true }).click();
  await expect(page.getByRole("treeitem", { name: "공정 없는 Fleet", exact: true })).toBeVisible();
  const reloaded = (await f.snapshot()).data;
  expect(reloaded.logistics!.processes).toHaveLength(0);
  expect(reloaded.logistics!.equipment).toHaveLength(2);
  expect(reloaded.logistics!.equipment.find(item => item.id === unitId)).toMatchObject({ code: "NO-PROCESS", processId: null, managementUnit: "unit", quantity: 1 });
  expect(reloaded.logistics!.equipment.find(item => item.id === fleet.id)).toMatchObject({ code: "NO-PROCESS-FLEET", processId: null, managementUnit: "fleet", quantity: 7 });
  expect(reloaded.tasks).toEqual(baseline.tasks);
  expect(readLegacyFixtureCounts(origin, f.publicId)).toEqual({ targets: 0, members: 0, bindings: 0, selectedMembers: 0 });

  // Search intersects both process filters, including canonical code and name.
  const search = page.getByRole("searchbox", { name: "이름, 코드 또는 ID 검색" });
  const currentFilter = page.getByRole("combobox", { name: "공정 필터" });
  const fleetRow = page.getByRole("treeitem", { name: /^공정 없는 Fleet/ });
  for (const selection of ["all", "unassigned"]) {
    await currentFilter.selectOption(selection);
    for (const query of ["공정 없는 Fleet", "NO-PROCESS-FLEET"]) {
      await search.fill(query); await expect(fleetRow).toBeVisible();
      await expect(row).toHaveCount(0);
    }
  }
  await search.fill("");
  await f.mutate(`/logistics/equipment/${fleet.id}`, { active: false }, "patch");
  await page.reload(); await openWorkspaceView(page, "equipment");
  await expect(fleetRow).toHaveCount(0);
  await page.getByRole("checkbox", { name: "비활성 항목 포함" }).check();
  await expect(fleetRow).toContainText("비활성");
  await page.reload(); await openWorkspaceView(page, "equipment");
  const includeInactive = page.getByRole("checkbox", { name: "비활성 항목 포함" });
  if (!await includeInactive.isChecked()) await includeInactive.check();
  await expect(fleetRow).toContainText("비활성");
  await includeInactive.uncheck(); await expect(fleetRow).toHaveCount(0);
  await f.mutate(`/logistics/equipment/${fleet.id}`, { active: true }, "patch");
  await page.reload();

  // Both read surfaces consume the same unassigned canonical equipment.
  await openWorkspaceView(page, "equipment");
  await page.getByRole("tablist", { name: "프로젝트 작업공간" }).getByRole("tab", { name: "대시보드", exact: true }).click();
  await page.getByRole("tablist", { name: "대시보드 보기" }).getByRole("tab", { name: "설비", exact: true }).click();
  const dashboard = page.getByTestId("wbs-view-dashboard").filter({ visible: true });
  await expect(dashboard).toHaveAttribute("data-ready", "true");
  await expect(dashboard.getByTestId("equipment-summary").getByLabel("등록 구성 참고")).toContainText("8대");
  const sourceDetails = dashboard.locator("details").filter({ has: page.locator("summary").filter({ hasText: /^설비 원본 정보$/ }) });
  await sourceDetails.locator(":scope > summary").click();
  const fleetDetails = sourceDetails.locator("details").filter({ has: page.locator("summary").filter({ hasText: "공정 없는 Fleet" }) });
  await fleetDetails.locator(":scope > summary").click();
  await expect(fleetDetails).toContainText("공정 미지정");
  await expect(fleetDetails).toContainText("7대");
  await openWorkspaceView(page, "schedule");
  await page.getByLabel("View", { exact: true }).selectOption("equipment");
  const equipmentView = page.locator('[data-schedule-view="equipment"]');
  await expect(equipmentView).toBeVisible();
  const idle = equipmentView.locator(`[data-view-group-kind="equipment"][data-view-entity-id="${fleet.id}"]`);
  await expect(idle).toContainText("공정 없는 Fleet");
  await expect(idle).toContainText("하위 작업 없음");
  await expect(equipmentView.locator('[data-view-group-kind="equipmentType"]')).not.toHaveCount(0);
  await expect(equipmentView.locator('[data-view-group-kind="model"]')).toContainText("모델 미지정");
  expect((await f.snapshot()).data.tasks).toHaveLength(0);
  await openWorkspaceView(page, "equipment");
  const created = await (await f.mutate("/logistics/processes", { name: "새 공정" })).json() as { data: { logistics: { processes: Array<{ id: string; name: string }> } } };
  const processId = created.data.logistics.processes.find(item => item.name === "새 공정")!.id;
  await page.reload(); await openWorkspaceView(page, "equipment");
  const editRow = row;
  await runMasterAction(page, unitName, "설비 수정 및 구역 연결 편집");
  const edit = page.getByRole("dialog", { name: "설비 수정" });
  const editProcess = edit.getByRole("combobox", { name: "주 관리 공정 (선택)" });
  await editProcess.selectOption(processId);
  await editProcess.press("Escape");
  await expect(edit.getByRole("button", { name: "계속 편집" })).toBeFocused();
  await edit.getByRole("button", { name: "계속 편집" }).click();
  await expect(editProcess).toHaveValue(processId);
  await edit.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByRole("dialog", { name: "공유 인스턴스 변경 확인" }).getByRole("button", { name: "공유 사용처 확인 후 원본 저장" }).click();
  await expect(edit).toHaveCount(0);
  expect((await f.snapshot()).data.logistics!.equipment.find(item => item.id === unitId)!.processId).toBe(processId);
  await page.getByRole("combobox", { name: "공정 필터" }).selectOption("unassigned");
  await expect(editRow).toHaveCount(0);
  await page.getByRole("combobox", { name: "공정 필터" }).selectOption(processId);
  await page.getByRole("button", { name: "모두 펼치기", exact: true }).click();
  await expect(editRow).toBeVisible();
  await runMasterAction(page, unitName, "설비 수정 및 구역 연결 편집");
  await edit.getByRole("combobox", { name: "주 관리 공정 (선택)" }).selectOption("");
  await edit.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByRole("dialog", { name: "공유 인스턴스 변경 확인" }).getByRole("button", { name: "공유 사용처 확인 후 원본 저장" }).click();
  await expect(edit).toHaveCount(0);
  expect((await f.snapshot()).data.logistics!.equipment.find(item => item.id === unitId)!.processId).toBeNull();
});
