import { mkdir, writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { dashboardFixture } from "../fixtures/milestone-dashboard";
import { installStatefulProjectFixture, publicId, projectPath, rememberGanttRoot, expectSameGanttRoot } from "../fixtures/stateful-project";
import { captureSyntheticUiEvidence } from "./helpers/ui-evidence";
import { openWorkspaceView } from "./helpers/workspace-navigation";

for (const width of [390, 768, 1024, 1440, 1920]) {
  test(`#717 이름 우선과 전체 ID 접근 ${width}px`, async ({ page, context }, info) => {
    await page.setViewportSize({ width, height: 1000 });
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const f = await installStatefulProjectFixture(page);
    const milestone = f.tasks.find(task => task.type === "milestone")!;
    milestone.name = "고객 인수 승인 · 긴 이름의 동일 Milestone";
    milestone.externalId = "MILESTONE-PLANT-VERY-LONG-EXTERNAL-IDENTIFIER-001";
    f.tasks.push({ ...milestone, taskId: "00000000-0000-4000-9000-000000000717", externalId: "MILESTONE-PLANT-VERY-LONG-EXTERNAL-IDENTIFIER-002", siblingOrder: 3 });
    f.logistics = { processes: [1, 2].map(n => ({ id: `process-canonical-${n}`, name: "동일 공정 · 작업 준비", code: `PROCESS-LONG-EXTERNAL-IDENTIFIER-${n}`, sortOrder: n, parentProcessId: null, active: true, createdAt: "2026-10-01T00:00:00Z", updatedAt: "2026-10-01T00:00:00Z" })), equipment: [], systems: [], };
    await page.route(`**${projectPath}/milestone-dashboard?*`, route => route.fulfill({ json: { data: dashboardFixture(f, new URL(route.request().url()).searchParams) } }));
    await page.goto(`/projects/${publicId}`);
    const gantt = await rememberGanttRoot(page);
    await openWorkspaceView(page, "milestones");
    const panel = page.getByTestId("milestone-dashboard");
    await expect(panel).toHaveAttribute("data-ready", "true");
    const row = panel.locator(`tr[data-milestone-task-id="${milestone.taskId}"]`);
    await expect(row.getByRole("button", { name: milestone.name, exact: true })).toBeVisible();
    await expect(row.getByText("식별 정보", { exact: true })).toHaveCount(0);
    const cause = row.getByRole("button", { name: /전체 원인 확인/ });
    await cause.press("Enter");
    const details = panel.getByRole("region", { name: /전체 Milestone 원인/ }).locator("details").first();
    await expect(details).not.toHaveAttribute("open", "");
    await expect(details.getByRole("button", { name: "작업 ID 복사", exact: true })).toBeHidden();
    // UX-13: neither the visible name nor the closed row leaks technical identity.
    expect(await row.innerText()).not.toContain(milestone.taskId);
    expect(await row.innerText()).not.toContain(milestone.externalId);
    await details.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(details).toHaveAttribute("open", "");
    await expect(details.getByLabel("작업 ID", { exact: true })).toHaveValue(milestone.taskId);
    await details.getByRole("button", { name: "작업 ID 복사", exact: true }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(milestone.taskId);
    await expect(details.getByRole("status")).toContainText("복사 완료");
    if (width === 1440) {
      await page.evaluate(() => { Object.defineProperty(navigator.clipboard, "writeText", { configurable: true, value: async () => { throw new Error("clipboard denied fixture"); } }); });
      await details.getByRole("button", { name: "작업 ID 복사", exact: true }).click();
      await expect(details.getByRole("status")).toContainText("직접 복사");
      const raw = details.getByLabel("작업 ID", { exact: true });
      await raw.focus();
      expect(await raw.evaluate(element => { const input = element as HTMLTextAreaElement; return input.value.slice(input.selectionStart, input.selectionEnd); })).toBe(milestone.taskId);
      await page.evaluate(() => { Reflect.deleteProperty(navigator.clipboard, "writeText"); });
    }
    await page.keyboard.press("Escape");
    await expect(cause).toBeFocused();
    await panel.getByLabel("Milestone 검색", { exact: true }).fill(milestone.externalId);
    await expect(panel.locator("tbody tr[data-milestone-task-id]")).toHaveCount(1);
    await panel.getByLabel("Milestone 검색", { exact: true }).fill("00000000-0000-4000-9000-000000000717");
    await expect(panel.locator('tr[data-milestone-task-id="00000000-0000-4000-9000-000000000717"]')).toBeVisible();
    await panel.getByLabel("Milestone 검색", { exact: true }).fill("");
    await expect(panel.locator("tbody tr[data-milestone-task-id]")).toHaveCount(2);
    await row.getByRole("button", { name: `${milestone.name} 관리`, exact: true }).click();
    const dialog = page.getByRole("dialog", { name: `${milestone.name} 관리`, exact: true });
    await expect(dialog).toBeVisible();
    const dialogGeometry = await dialog.evaluate(el => { const r = el.getBoundingClientRect(); return { x: r.x, right: r.right, width: r.width }; });
    expect(dialogGeometry.x).toBeGreaterThanOrEqual(0);
    expect(dialogGeometry.right).toBeLessThanOrEqual(width + 1);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(row.getByRole("button", { name: `${milestone.name} 관리`, exact: true })).toBeFocused();
    const directory = test.info().outputPath("issue-717/after");
    await mkdir(directory, { recursive: true });
    await panel.getByRole("region", { name: "Milestone 전체 상태 표 가로 스크롤", exact: true }).evaluate(el => { el.scrollLeft = 0; });
    await page.screenshot({ path: `${directory}/milestone-${width}.png`, fullPage: false });
    await openWorkspaceView(page, "processes");
    const processes = page.getByRole("tree", { name: "공정·설비 탐색" });
    await expect(processes.getByRole("treeitem", { name: "프로젝트 전체", exact: true })).toBeVisible();
    await page.screenshot({ path: `${directory}/process-default-${width}.png`, fullPage: false });
    await page.getByLabel("이름, 코드 또는 ID 검색", { exact: true }).fill("PROCESS-LONG-EXTERNAL-IDENTIFIER-2");
    const processRow = processes.getByRole("treeitem").last();
    expect(await processRow.innerText()).not.toContain("process-canonical-2");
    expect(await processRow.innerText()).not.toContain("PROCESS-LONG-EXTERNAL-IDENTIFIER-2");
    await processRow.focus();
    await processRow.press("Shift+F10");
    await page.getByRole("menuitem", { name: "식별 정보", exact: true }).click();
    const processDetails = page.getByRole("dialog");
    await expect(processDetails.getByLabel("ID", { exact: true })).toHaveValue("process-canonical-2");
    await expect(processDetails.getByLabel("코드", { exact: true })).toHaveValue("PROCESS-LONG-EXTERNAL-IDENTIFIER-2");
    await processDetails.getByRole("button", { name: "코드 복사", exact: true }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("PROCESS-LONG-EXTERNAL-IDENTIFIER-2");
    await page.keyboard.press("Escape");
    await expect(processRow).toBeFocused();
    const geometry = await processRow.evaluate(el => ({
      identityWidth: el.getBoundingClientRect().width, documentWidth: document.documentElement.scrollWidth, viewport: innerWidth,
    }));
    expect(geometry.identityWidth).toBeGreaterThan(150);
    expect(geometry.documentWidth).toBeLessThanOrEqual(width + 1);
    await page.screenshot({ path: `${directory}/process-${width}.png`, fullPage: false });
    await writeFile(`${directory}/geometry-${width}.json`, JSON.stringify({ width, geometry, dialogGeometry, source: "Issue #717 working tree; mocked HTTP canonical fixture", revision: f.project.revision }, null, 2));
    await info.attach(`identity-geometry-${width}`, { body: JSON.stringify({ geometry, dialogGeometry }), contentType: "application/json" });
    await expectSameGanttRoot(page, gantt);
    expect(f.patchRequests).toHaveLength(0);
    expect(f.posts).toHaveLength(0);
    expect(f.project.revision).toBe(f.initialRevision);
  });
}


test.describe("#717 터치", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 1000 } });
  test("이름으로 탐색하고 ID 원문을 펼친다", async ({ page }, info) => {
    const f = await installStatefulProjectFixture(page);
    await page.route(`**${projectPath}/milestone-dashboard?*`, route => route.fulfill({ json: { data: dashboardFixture(f, new URL(route.request().url()).searchParams) } }));
    await page.goto(`/projects/${publicId}`);
    await page.getByRole("tablist", { name: "프로젝트 작업공간" }).getByRole("tab", { name: "대시보드", exact: true }).tap();
    await page.getByRole("tablist", { name: "대시보드 보기" }).getByRole("tab", { name: "Milestone", exact: true }).tap();
    const row = page.locator(`tr[data-milestone-task-id="${f.tasks[3].taskId}"]`);
    await row.getByRole("button", { name: /전체 원인 확인/ }).tap();
    const details = page.getByRole("region", { name: /전체 Milestone 원인/ }).locator("details").first();
    await details.locator("summary").tap();
    await expect(details.getByLabel("작업 ID", { exact: true })).toBeVisible();
    const field = details.getByLabel("작업 ID", { exact: true });
    await expect(field).toHaveValue(f.tasks[3].taskId);
    await captureSyntheticUiEvidence(page, info, {
      issue: 928, acceptanceCriteria: ["AC02", "AC03"], state: "milestone-touch",
      fixture: "milestone-name-first", fixtureData: { tasks: f.tasks.slice(0, 4).map(task => ({ type: task.type, name: task.name, id: task.taskId })) }, locale: "ko",
      flow: { id: "touch-identifier", steps: ["open the existing cause action", "tap the identifier disclosure", "read the canonical ID"], outcome: "PASS" },
      elements: [{ name: "milestone-identity", locator: field }],
    });
    expect(f.patchRequests).toHaveLength(0);
  });
});

test("#927 이름 누락은 기술 ID로 대체하지 않고 요청 시 원문을 제공한다", async ({ page }) => {
  const fixture = await installStatefulProjectFixture(page);
  const milestone = fixture.tasks.find(task => task.type === "milestone")!;
  milestone.name = "   ";
  milestone.externalId = "SYNTHETIC-MISSING-NAME-927";
  await page.route(`**${projectPath}/milestone-dashboard?*`, route => route.fulfill({ json: { data: dashboardFixture(fixture, new URL(route.request().url()).searchParams) } }));
  await page.goto(`/projects/${publicId}`);
  await openWorkspaceView(page, "milestones");
  const row = page.locator(`tr[data-milestone-task-id="${milestone.taskId}"]`);
  await expect(row.getByRole("button", { name: "이름 확인 필요", exact: true })).toBeVisible();
  expect(await row.innerText()).not.toContain(milestone.taskId);
  expect(await row.innerText()).not.toContain(milestone.externalId);
  await row.getByRole("button", { name: /전체 원인 확인/ }).press("Enter");
  const details = page.getByRole("region", { name: /전체 Milestone 원인/ }).locator("details").first();
  await details.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(details.getByLabel("작업 ID", { exact: true })).toHaveValue(milestone.taskId);
  await expect(details.getByLabel("외부 ID", { exact: true })).toHaveValue(milestone.externalId);
  expect(fixture.patchRequests).toHaveLength(0);
});
