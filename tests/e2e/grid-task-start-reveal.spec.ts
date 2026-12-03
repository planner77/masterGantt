import { captureSyntheticUiEvidence } from "./helpers/ui-evidence";
import { openWorkspaceView } from "./helpers/workspace-navigation";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import type { ProjectTaskDto } from "../../src/contracts/projects";
import { dashboardFixture } from "../fixtures/milestone-dashboard";
import { projectPath } from "../fixtures/stateful-project";
import { setup as setupEditorDensity } from "./fixtures/task-editor-density";
import { installStatefulProjectFixture, publicId } from "../fixtures/stateful-project";

async function fixture(page: Page, editable = false, sparse = false) {
  const state = await installStatefulProjectFixture(page);
  state.sessionEditable = editable;
  const base = state.tasks.find(task => task.type === "task")!;
  const tasks: ProjectTaskDto[] = [
    { ...base, taskId: "00000000-0000-4000-8000-000000000101", externalId: "LEAF-1", name: "과거 시작 작업", parentExternalId: null, siblingOrder: 0, start: "2026-01-05", requestedStart: "2026-01-05", end: "2026-01-06", duration: 2 },
    { ...base, taskId: "00000000-0000-4000-8000-000000000102", externalId: "FUTURE", name: "미래 시작 작업", parentExternalId: null, siblingOrder: 1, start: "2027-08-02", requestedStart: "2027-08-02", end: "2027-08-03", duration: 2 },
    { ...base, taskId: "00000000-0000-4000-8000-000000000103", externalId: "LONG", name: "시작 밖 종료 밖 긴 작업", parentExternalId: null, siblingOrder: 2, start: "2026-01-05", requestedStart: "2026-01-05", end: "2027-08-03", duration: 400 },
    { ...base, taskId: "00000000-0000-4000-8000-000000000104", externalId: "PARENT", name: "날짜 있는 부모", type: "summary", parentExternalId: null, siblingOrder: 3, start: "2027-09-06", requestedStart: null, end: "2027-09-07", duration: 2 },
    { ...base, taskId: "00000000-0000-4000-8000-000000000105", externalId: "NESTED", name: "미래 nested 작업", parentExternalId: "PARENT", siblingOrder: 0, start: "2027-09-06", requestedStart: "2027-09-06", end: "2027-09-07", duration: 2 },
    { ...base, taskId: "00000000-0000-4000-8000-000000000106", externalId: "EMPTY", name: "일정 없는 Summary", type: "summary", parentExternalId: null, siblingOrder: 4, start: null, requestedStart: null, end: null, duration: null, progress: null },
    { ...base, taskId: "00000000-0000-4000-8000-000000000107", externalId: "MILESTONE-1", name: "peer 보고 단계", type: "milestone", parentExternalId: null, siblingOrder: 5, start: "2027-09-07", requestedStart: "2027-09-07", end: "2027-09-07", duration: 0 },
  ];
  state.tasks.splice(0, state.tasks.length, ...(sparse ? tasks.slice(0, 3).map(task => ({ ...task, start: tasks[0].start, requestedStart: tasks[0].requestedStart, end: tasks[0].end, duration: 2 })) : tasks));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/projects/${publicId}`);
  const frame = page.locator(".project-gantt-frame");
  await expect(frame).toHaveAttribute("data-project-gantt-api-instance", /svar-api-/);
  return { state, frame };
}
async function observe(page: Page, start: string) {
  return page.locator(".project-gantt-frame").evaluate((node, taskStart) => {
    const publicViewport = Reflect.get(node, "__masterganttPublicViewport") as { left: number; top: number };
    const scale = Reflect.get(node, "__masterganttGridReveal") as { start: Date; cellWidth: number; scaleUnit: string; selected: string[] };
    const chart = node.querySelector<HTMLElement>(".wx-chart")!;
    const taskId = (node as HTMLElement).dataset.issue852ObservedTask;
    const bar = taskId ? node.querySelector<HTMLElement>(`.wx-bar[data-id=":${taskId}"]`) : null;
    const first = scale.start;
    const firstDay = Date.UTC(first.getFullYear(), first.getMonth(), first.getDate());
    const selectedDay = Date.parse(`${taskStart}T00:00:00Z`);
    const startX = (selectedDay - firstDay) / 86_400_000 * scale.cellWidth / (scale.scaleUnit === "week" ? 7 : 1);
    return { public: publicViewport, dom: { left: chart.scrollLeft, top: node.querySelector(".wx-gantt")!.scrollTop },
      actualBarOffset: bar ? bar.getBoundingClientRect().left - chart.getBoundingClientRect().left : null,
      startX, startVisible: startX >= publicViewport.left && startX < publicViewport.left + chart.clientWidth,
      chartWidth: chart.clientWidth, scale: { ...scale, start: first.toISOString() },
      geometry: { chart: { left: chart.getBoundingClientRect().left, right: chart.getBoundingClientRect().right },
        grid: { left: node.querySelector(".wx-table-container")!.getBoundingClientRect().left, right: node.querySelector(".wx-table-container")!.getBoundingClientRect().right },
        viewportWidth: innerWidth, documentOverflow: document.documentElement.scrollWidth - innerWidth },
      events: JSON.parse((node as HTMLElement).dataset.ganttPublicScrollEvents ?? "[]"),
      coordinator: JSON.parse((node as HTMLElement).dataset.ganttViewportCoordinatorHistory ?? "[]"),
      axis: JSON.parse((node as HTMLElement).dataset.ganttAxisTransaction ?? "null"),
      instance: (node as HTMLElement).dataset.projectGanttApiInstance, syncGeneration: (node as HTMLElement).dataset.ganttCanonicalSyncGeneration };
  }, start);
}

async function settle(page: Page) {
  await page.evaluate(() => new Promise<void>(resolve => {
    let remaining = 8;
    const next = () => --remaining ? requestAnimationFrame(next) : resolve();
    requestAnimationFrame(next);
  }));
}

/** Wait for the real viewport receipt; an aligned Grid reveal may grow the
 * axis under the same lease before the Core/native scroll settles. */
async function expectTaskStartSettled(page: Page, start: string) {
  await expect.poll(async () => {
    const sample = await observe(page, start);
    const history = sample.coordinator as Array<{ kind?: string; outcome?: string }>;
    const reveal = history.filter(entry => entry.kind === "TASK_REVEAL").at(-1);
    return {
      outcome: reveal?.outcome ?? null,
      startVisible: sample.startVisible,
      aligned: Math.abs(sample.startX - sample.public.left) <= 1,
      coreNative: Math.abs(sample.public.left - sample.dom.left) <= 1,
    };
  }).toEqual({ outcome: "SETTLED", startVisible: true, aligned: true, coreNative: true });
}

async function saveEvidence(info: TestInfo, name: string, data: object) {
  const paths = ["src/features/gantt/viewport/task-reveal-target.ts", "src/features/gantt/viewport/svar-viewport-port.ts", "src/features/gantt/viewport/viewport-coordinator.ts", "src/features/gantt/project-gantt.tsx", "src/features/projects/project-readonly-view.tsx", "tests/e2e/grid-task-start-reveal.spec.ts"];
  const evidence = { capturedAt: new Date().toISOString(), ...data,
    sourceHashes: Object.fromEntries(await Promise.all(paths.map(async path => [path, createHash("sha256").update(await readFile(path)).digest("hex")]))),
    environment: "Next16.4.2/Core2.7.3; mocked canonical API, native browser pointer" };
  await info.attach(name, { body: JSON.stringify(evidence), contentType: "application/json" });
  if (process.env.CAPTURE_ISSUE_514) {
    const output = `output/playwright/issue-514/${process.env.CAPTURE_ISSUE_514}`;
    await mkdir(output, { recursive: true });
    await writeFile(`${output}/${name}.json`, JSON.stringify(evidence, null, 2));

  }
}

for (const editable of [false, true]) for (const scale of ["day", "week"] as const) for (const fullscreen of [false, true]) {
  test(`#514 matrix ${editable ? "editable" : "readonly"}/${scale}/${fullscreen ? "fullscreen" : "normal"} root+nested`, async ({ page }, info) => {
    const { state, frame } = await fixture(page, editable);
    if (scale === "week") await page.getByRole("button", { name: "주", exact: true }).click();
    if (fullscreen) {
      await page.getByRole("button", { name: "Gantt 전체 화면", exact: true }).click();
      await expect.poll(() => page.evaluate(() => document.fullscreenElement?.classList.contains("project-gantt-frame"))).toBe(true);
    }
    await settle(page);
    const initial = await frame.evaluate(node => ({ instance: (node as HTMLElement).dataset.projectGanttApiInstance,
      scale: (node as HTMLElement).dataset.ganttScaleMode, rows: Array.from(node.querySelectorAll(".wx-table-container .wx-row")).map(row => row.getAttribute("data-id")),
      columns: Array.from(node.querySelectorAll(".wx-header .wx-cell")).map(cell => cell.getBoundingClientRect().width) }));
    const observations: unknown[] = [];
    for (const task of [state.tasks[1], state.tasks[4]]) {
      const row = frame.locator(`.wx-table-container .wx-row[data-id=":${task.taskId}"]`);
      const before = await observe(page, task.start!);
      await row.locator('[data-col-id=":projectDuration"]').click();
      await settle(page);
      await expect.poll(async () => (await observe(page, task.start!)).startVisible).toBe(true).catch(async error => { await saveEvidence(info, "matrix-failure", { state: await observe(page, task.start!) }); throw error; });
      const right = await observe(page, task.start!);
      expect(right.startVisible).toBe(true);
      expect(Math.abs(right.startX - right.public.left)).toBeLessThanOrEqual(1);
      expect(right.public.left).toBeGreaterThan(before.public.left);
      await row.locator('[data-col-id=":projectDuration"]').click();
      await settle(page);
      const alreadyVisible = await observe(page, task.start!);
      expect(alreadyVisible.startVisible).toBe(true);
      // Core may adjust its reveal padding; an already-visible start must remain
      // visible without a large navigation jump, rather than an exact pixel lock.
      expect(Math.abs(alreadyVisible.public.left - right.public.left)).toBeLessThanOrEqual(right.scale.cellWidth);
      const past = state.tasks[0];
      await frame.locator(`.wx-table-container .wx-row[data-id=":${past.taskId}"] [data-col-id=":projectDuration"]`).click();
      await settle(page);
      await expect.poll(async () => (await observe(page, past.start!)).startVisible).toBe(true);
      const left = await observe(page, past.start!);
      expect(left.startVisible).toBe(true);
      expect(left.startX - left.public.left).toBeGreaterThanOrEqual(0);
      expect(left.startX - left.public.left).toBeLessThanOrEqual(left.scale.cellWidth);
      expect(left.public.left).toBeLessThan(right.public.left);
      observations.push({ hierarchy: task.parentExternalId ? "nested" : "root", before, right, alreadyVisible, left });
    }
    const final = await frame.evaluate(node => ({ instance: (node as HTMLElement).dataset.projectGanttApiInstance,
      scale: (node as HTMLElement).dataset.ganttScaleMode, rows: Array.from(node.querySelectorAll(".wx-table-container .wx-row")).map(row => row.getAttribute("data-id")),
      columns: Array.from(node.querySelectorAll(".wx-header .wx-cell")).map(cell => cell.getBoundingClientRect().width) }));
    expect(final).toEqual(initial);
    expect(state.project.revision).toBe(state.initialRevision);
    expect(state.posts).toHaveLength(0);
    expect(state.patchRequests).toHaveLength(0);
    await saveEvidence(info, `matrix-${editable ? "edit" : "ro"}-${scale}-${fullscreen ? "full" : "normal"}`, { observations, initial, final, mutationCount: state.posts.length + state.patchRequests.length });
  });
}

test("#514 pending peer wheel and rapid selections preserve latest actual user intent", async ({ page }, info) => {
  const { state, frame } = await fixture(page);
  await page.route(`**${projectPath}/milestone-dashboard?*`, route => route.fulfill({ json: { data: dashboardFixture(state, new URL(route.request().url()).searchParams) } }));
  const chart = frame.locator(".wx-chart"), task = state.tasks[1];
  await chart.hover(); await page.mouse.wheel(120, 0);
  await expect.poll(async () => (await observe(page, task.start!)).public.left).toBe(120);
  await openWorkspaceView(page, "milestones");
  await expect(page.getByTestId("milestone-dashboard")).toHaveAttribute("data-ready", "true");
  // #733 F733-003 / #569: install() keeps time running until pauseAt().
  // Fix one wall-clock target 60s ahead of the installed virtual baseline,
  // so CI runner latency cannot turn the intended pause into a backward jump.
  const pauseTime = new Date();
  await page.clock.install({ time: new Date(pauseTime.getTime() - 60_000) });
  await page.clock.pauseAt(pauseTime);
  await page.getByRole("tab", { name: "일정", exact: true }).evaluate(node => (node as HTMLElement).click());
  await chart.hover({ force: true }); await page.mouse.wheel(31, 0);
  // The browser can commit a native wheel after the first non-zero observation.
  // Observe the intended +31px DOM scroll before advancing the paused peer RAF.
  await expect.poll(async () => (await observe(page, task.start!)).dom.left).toBe(151);
  const wheel = await observe(page, task.start!);
  await page.clock.runFor(300);
  const afterWheel = await observe(page, task.start!);
  expect(afterWheel.public.left).toBe(wheel.dom.left);
  expect(afterWheel.dom.left).toBe(wheel.dom.left);
  expect(afterWheel.public.left).not.toBe(120);
  expect(afterWheel.dom.left).not.toBe(120);
  for (const selected of [state.tasks[1], state.tasks[0], state.tasks[4]]) {
    await frame.locator(`.wx-table-container .wx-row[data-id=":${selected.taskId}"] [data-col-id=":projectDuration"]`).click({ force: true });
  }
  const pending = await observe(page, state.tasks[4].start!);
  await page.clock.runFor(300);
  const latest = await observe(page, state.tasks[4].start!);
  await page.clock.runFor(300);
  const settled = await observe(page, state.tasks[4].start!);
  expect(settled.startVisible).toBe(true);
  expect(settled.public.left).toBe(latest.public.left);
  expect(settled.dom.left).toBe(latest.dom.left);
  await expect(frame.locator(`.wx-table-container .wx-row[data-id=":${state.tasks[4].taskId}"]`)).toHaveClass(/wx-selected/);
  await page.clock.resume();
  await saveEvidence(info, "pending-input", { wheel, afterWheel, pending, latest, settled });
});

test("#574 V3 zero-result bookmark yields to the latest explicit Task selection", async ({ page }, info) => {
  const state = await setupEditorDensity(page, { longList: true, editable: false, scrollCapacityWitness: true });
  const selected = state.tasks.find(task => task.externalId === "EDITOR-76")!;
  // Keep the real date-capacity witness inside the visible virtual Grid while
  // the restore observation frames are held. The server fixture keeps its ID.
  selected.siblingOrder = 1;
  state.tasks.splice(state.tasks.indexOf(selected), 1);
  state.tasks.splice(1, 0, selected);
  await page.reload();
  const initialRevision = state.project.revision, mutations: string[] = [];
  page.on("request", request => { if (!["GET", "HEAD"].includes(request.method())) mutations.push(request.method()); });
  await page.setViewportSize({ width: 1440, height: 900 });
  const frame = page.locator(".project-gantt-frame");
  await frame.locator(`.wx-table-container .wx-row[data-id=":${state.tasks[0].taskId}"]`).click({ button: "right", position: { x: 12, y: 19 } });
  await page.getByRole("menuitem", { name: "최상위로 열기 (작업공간 탭)", exact: true }).click();
  await frame.getByRole("button", { name: "주", exact: true }).click();
  await settle(page);
  const chart = frame.locator(".wx-chart");
  const instance = await frame.getAttribute("data-project-gantt-api-instance");
  const search = page.getByRole("searchbox", { name: "작업명, 설명, External ID 검색", exact: true });
  await chart.hover(); await page.mouse.wheel(120, 0);
  await expect.poll(async () => (await observe(page, selected.start!)).dom.left).toBe(120);
  await settle(page);
  const bookmark = await observe(page, selected.start!);
  await expect(frame.locator(`.wx-table-container .wx-row[data-id=":${selected.taskId}"]`)).toBeVisible();
  await search.fill("#574 no matching Task");
  await expect(frame.locator(".wx-table-container .wx-row[data-id]")).toHaveCount(0);
  await expect.poll(async () => (await observe(page, selected.start!)).dom.left).toBe(0);
  const empty = await observe(page, selected.start!);
  // Observe a real FILTER_RETURN in flight; locator actionability waiting alone
  // could allow the old bookmark to finish before the newer Task selection.
  await frame.evaluate(node => {
    const raf = window.requestAnimationFrame.bind(window);
    const gate = { held: false, callbacks: [] as Array<() => void> };
    const onReceipt = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail.kind === "FILTER_RETURN" && detail.phase === "APPLYING") gate.held = true;
    };
    window.requestAnimationFrame = callback => raf(time => { if (gate.held) gate.callbacks.push(() => callback(time)); else callback(time); });
    node.addEventListener("mastergantt:viewport-coordinator", onReceipt);
    Reflect.set(window, "__issue574FilterGate", gate);
    Reflect.set(window, "__releaseIssue574FilterGate", () => {
      gate.held = false; window.requestAnimationFrame = raf;
      node.removeEventListener("mastergantt:viewport-coordinator", onReceipt);
      gate.callbacks.splice(0).forEach(callback => callback());
    });
  });
  try {
    await search.fill("");
    await expect.poll(() => page.evaluate(() => Reflect.get(window, "__issue574FilterGate").held)).toBe(true);
    const pending = await observe(page, selected.start!);
    expect(pending.coordinator.some((entry: { kind: string; phase: string }) => entry.kind === "FILTER_RETURN" && entry.phase === "APPLYING")).toBe(true);
    const target = frame.locator(`.wx-table-container .wx-row[data-id=":${selected.taskId}"]`);
    const targetCell = target.locator('[data-col-id=":projectDuration"]');
    expect(await targetCell.evaluate(node => {
      const box = node.getBoundingClientRect();
      return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest(".wx-row")?.getAttribute("data-id");
    })).toBe(`:${selected.taskId}`);
    await targetCell.click({ force: true });
    await frame.evaluate((node, id) => { (node as HTMLElement).dataset.issue852ObservedTask = id; }, selected.taskId);
    await page.evaluate(() => Reflect.get(window, "__releaseIssue574FilterGate")());
    await expectTaskStartSettled(page, selected.start!);
    const latest = await observe(page, selected.start!);
    expect(latest.dom.left).not.toBe(bookmark.dom.left);
    expect(latest.actualBarOffset).not.toBeNull();
    expect(Math.abs(latest.actualBarOffset!)).toBeLessThanOrEqual(1);
    await settle(page); await settle(page);
    const final = await observe(page, selected.start!);
    expect(final.public).toEqual(latest.public); expect(final.dom).toEqual(latest.dom);
    expect(final.coordinator.some((entry: { kind: string; outcome: string }) => entry.kind === "FILTER_RETURN" && entry.outcome === "SUPERSEDED")).toBe(true);
    await expect(target).toHaveClass(/wx-selected/);
    await expect(frame).toHaveAttribute("data-project-gantt-api-instance", instance!);
    expect(state.project.revision).toBe(initialRevision);
    expect(state.patches).toHaveLength(0); expect(mutations).toHaveLength(0);
    await saveEvidence(info, "issue-574-zero-result-latest-selection", { bookmark, empty, pending, latest, final,
      selectedTaskId: selected.taskId, revision: state.project.revision, mutationCount: 0 });
  } finally {
    await saveEvidence(info, "issue-574-filter-gate-final", { observation: await observe(page, selected.start!), gateHeld: await page.evaluate(() => Reflect.get(window, "__issue574FilterGate").held) });
    await page.evaluate(() => Reflect.get(window, "__releaseIssue574FilterGate")());
  }
});

test("#514 pending peer restore expires when the Task filter source changes", async ({ page }, info) => {
  const { state, frame } = await fixture(page);
  await page.route(`**${projectPath}/milestone-dashboard?*`, route => route.fulfill({ json: { data: dashboardFixture(state, new URL(route.request().url()).searchParams) } }));
  const task = state.tasks[1];
  await frame.locator(".wx-chart").hover(); await page.mouse.wheel(120, 0);
  await expect.poll(async () => (await observe(page, task.start!)).public.left).toBe(120);
  await openWorkspaceView(page, "milestones");
  await expect(page.getByTestId("milestone-dashboard")).toHaveAttribute("data-ready", "true");
  // #733 F733-003 / #569: install() keeps time running until pauseAt().
  // Fix one wall-clock target 60s ahead of the installed virtual baseline,
  // so CI runner latency cannot turn the intended pause into a backward jump.
  const pauseTime = new Date();
  await page.clock.install({ time: new Date(pauseTime.getTime() - 60_000) });
  await page.clock.pauseAt(pauseTime);
  await page.getByRole("tab", { name: "일정", exact: true }).evaluate(node => (node as HTMLElement).click());
  await page.getByRole("searchbox", { name: "작업명, 설명, External ID 검색", exact: true }).fill(task.name);
  await frame.locator(`.wx-table-container .wx-row[data-id=":${task.taskId}"] [data-col-id=":projectDuration"]`).click({ force: true });
  await saveEvidence(info, "pending-task-request", { state: await observe(page, task.start!) });
  await page.clock.runFor(300);
  const immediate = await observe(page, task.start!);
  await page.clock.runFor(300);
  const settled = await observe(page, task.start!);
  expect(settled.startVisible).toBe(true);
  expect(settled.public.left).toBe(immediate.public.left);
  expect(settled.dom.left).toBe(immediate.dom.left);
  expect(settled.public.left).not.toBe(120);
  await page.clock.resume();
  await saveEvidence(info, "pending-source-filter", { immediate, settled, filter: task.name });
});

test("#514 reveal retains context-menu, modifier and keyboard selection semantics", async ({ page }, info) => {
  const { state, frame } = await fixture(page, true);
  const past = state.tasks[0], future = state.tasks[1], nested = state.tasks[4];
  const row = (id: string) => frame.locator(`.wx-table-container .wx-row[data-id=":${id}"]`);
  const menu = page.getByRole("menu", { name: "작업 메뉴", exact: true });
  const evidence: unknown[] = [];
  const before = await observe(page, future.start!);
  await row(future.taskId).locator(".wx-text").click({ button: "right" });
  await expect(menu).toBeVisible(); await settle(page);
  const contextBeforeReveal = await observe(page, future.start!);
  expect(contextBeforeReveal.public.left).toBe(before.public.left);
  expect(contextBeforeReveal.dom.left).toBe(before.dom.left);
  await page.keyboard.press("Escape"); await expect(menu).toHaveCount(0);
  await row(future.taskId).locator('[data-col-id=":projectDuration"]').click(); await settle(page);
  await expectTaskStartSettled(page, future.start!);
  const revealed = await observe(page, future.start!); expect(revealed.startVisible).toBe(true);
  await row(past.taskId).locator(".wx-text").click({ button: "right" });
  await expect(menu).toBeVisible(); await settle(page);
  const contextAfterReveal = await observe(page, future.start!);
  expect(contextAfterReveal.public.left).toBe(revealed.public.left);
  expect(contextAfterReveal.dom.left).toBe(revealed.dom.left);
  await page.keyboard.press("Escape"); await expect(menu).toHaveCount(0);
  evidence.push({ before, contextBeforeReveal, revealed, contextAfterReveal });
  for (const [modifier, task] of [["Control", future], ["Meta", nested]] as const) {
    const prior = await observe(page, future.start!);
    await row(task.taskId).locator(".wx-text").click({ modifiers: [modifier] }); await settle(page);
    const after = await observe(page, future.start!);
    expect(after.public.left).toBe(prior.public.left);
    expect(after.dom.left).toBe(prior.dom.left);
    await expect(row(task.taskId).locator("input[data-copy-selection]")).toBeChecked();
    evidence.push({ modifier, prior, after });
  }
  await row(past.taskId).locator(".wx-text").click({ modifiers: ["Shift"] });
  // The previous anchor was nested under another parent: existing Shift
  // semantics intentionally fall back to this single root, rather than range.
  await expect(row(past.taskId).locator("input[data-copy-selection]")).toBeChecked();
  await expect(row(future.taskId).locator("input[data-copy-selection]")).not.toBeChecked();
  await row(future.taskId).locator(".wx-text").click({ modifiers: ["Shift"] });
  const checkbox = row(future.taskId).locator("input[data-copy-selection]");
  await expect(checkbox).toBeChecked();
  const priorKeyboard = await observe(page, future.start!);
  await checkbox.focus(); await page.keyboard.press("Space");
  await expect(checkbox).not.toBeChecked(); await settle(page);
  const afterKeyboard = await observe(page, future.start!);
  expect(afterKeyboard.public.left).toBe(priorKeyboard.public.left);
  expect(afterKeyboard.dom.left).toBe(priorKeyboard.dom.left);
  await page.keyboard.press("Escape"); await expect(checkbox).toBeFocused();
  expect(state.posts).toHaveLength(0); expect(state.patchRequests).toHaveLength(0);
  evidence.push({ priorKeyboard, afterKeyboard });
  await saveEvidence(info, "selection-context-guards", { observations: evidence });
});

test("#514 narrow logical viewport smoke and three-wide page start reveal geometry", async ({ page }, info) => {
  const { state, frame } = await fixture(page);
  // Expose both native panes using supported UI before the narrow-width smoke.
  // The default 480px Grid intentionally sits in a horizontally scrolling
  // work area; it cannot expose the Chart simultaneously at 390px.
  const splitter = frame.locator(".wx-resizer.wx-resizer-display-all").first();
  const split = await splitter.boundingBox();
  expect(split).not.toBeNull();
  await page.mouse.move(split!.x + split!.width / 2, split!.y + 20);
  await page.mouse.down();
  await page.mouse.move(split!.x + split!.width / 2 - 330, split!.y + 20, { steps: 8 });
  await page.mouse.up();
  const observations = [];
  for (const width of [390, 768, 1024, 1440, 1920]) {
    // Chromium cannot resize a fullscreen browser window with setViewportSize.
    // Resize in normal mode, then exercise the same supported fullscreen UI.
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("button", { name: "Gantt 전체 화면", exact: true }).click();
    await expect.poll(() => page.evaluate(() => document.fullscreenElement?.classList.contains("project-gantt-frame"))).toBe(true);
    await settle(page);
    for (const task of [state.tasks[1], state.tasks[0]]) {
      const row = frame.locator(`.wx-table-container .wx-row[data-id=":${task.taskId}"]`);
      // On narrow layouts the period column is horizontally outside the Grid
      // viewport; use the actual visible identity cell rather than a clipped cell.
      {
        const name = row.locator('[data-col-id=":text"]');
        const bounds = await name.boundingBox(), grid = await frame.locator(".wx-table-container").boundingBox();
        expect(bounds).not.toBeNull(); expect(grid).not.toBeNull();
        const left = Math.max(bounds!.x, grid!.x), right = Math.min(bounds!.x + bounds!.width, grid!.x + grid!.width);
        expect(right - left).toBeGreaterThan(0);
        const hit = await page.evaluate(({ x, y }) => ({ node: document.elementFromPoint(x, y)?.outerHTML.slice(0, 350), scrollY, viewportHeight: innerHeight }), { x: (left + right) / 2, y: bounds!.y + bounds!.height / 2 });
        observations.push({ width, targetGeometry: { bounds, grid, hit, nativePoint: { x: (left + right) / 2, y: bounds!.y + bounds!.height / 2 } } });
        await saveEvidence(info, "five-widths", { observations });
        // The clipped label's center can be under the Chart. Keep the visible
        // intersection, but anchor the real pointer to the current cell so
        // actionability rechecks its position after a reveal/header reflow.
        await name.click({ position: {
          x: (left + right) / 2 - bounds!.x, y: bounds!.height / 2,
        } });
      }
      await expect(row).toHaveClass(/wx-selected/);
      await settle(page);
      await expect.poll(async () => (await observe(page, task.start!)).startVisible).toBe(true);
      const result = await observe(page, task.start!);
      observations.push({ width, taskId: task.taskId, result });
      await saveEvidence(info, "five-widths", { observations });
      expect(result.startVisible).toBe(true);
      expect(result.chartWidth).toBeGreaterThan(0);
      expect(result.geometry.chart.left).toBeLessThan(width);
      const actualStart = result.geometry.chart.left + result.startX - result.public.left;
      expect(actualStart).toBeGreaterThanOrEqual(result.geometry.chart.left);
      if (width >= 1024) expect(actualStart).toBeLessThan(Math.min(width, result.geometry.chart.right));
      observations.push({ width, actualStart, pageStartVisible: actualStart < Math.min(width, result.geometry.chart.right),
        scope: width <= 768 ? "Core logical viewport smoke; existing minWidth720 workarea, automatic page intersection not claimed" : "Core and page intersection reveal" });
    }
    // Restore normal window bounds before the next viewport change.
    await page.evaluate(async () => {
      if (document.fullscreenElement) await document.exitFullscreen();
    });
    await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
  }
  await saveEvidence(info, "five-widths", { observations });
});

test("#514 native Grid pointer reveals canonical Task start in both horizontal directions", async ({ page }, info) => {
  const { state, frame } = await fixture(page);
  const observations: unknown[] = [];
  const instance = await frame.getAttribute("data-project-gantt-api-instance");
  try {
    const future = state.tasks[1];
    const beforeFuture = await observe(page, future.start!);
    expect(beforeFuture.startVisible).toBe(false);
    await frame.locator(`.wx-table-container .wx-row[data-id=":${future.taskId}"] [data-col-id=":projectDuration"]`).click();
    await expect(frame.locator(`.wx-table-container .wx-row[data-id=":${future.taskId}"]`)).toHaveClass(/wx-selected/);
    await expectTaskStartSettled(page, future.start!);
    const afterFuture = await observe(page, future.start!);
    observations.push({ direction: "future", target: { taskId: future.taskId, start: future.start }, before: beforeFuture, after: afterFuture });
    expect.soft(afterFuture.startVisible).toBe(true);
    expect.soft(afterFuture.public.left).toBeGreaterThan(beforeFuture.public.left);
    const chart = frame.locator(".wx-chart");
    await chart.hover(); await page.mouse.wheel(6000, 0);
    await expect.poll(async () => (await observe(page, state.tasks[0].start!)).public.left).toBeGreaterThan(0);
    const past = state.tasks[0], beforePast = await observe(page, past.start!);
    expect(beforePast.startVisible).toBe(false);
    await frame.locator(`.wx-table-container .wx-row[data-id=":${past.taskId}"] .wx-text`).click();
    await expect(frame.locator(`.wx-table-container .wx-row[data-id=":${past.taskId}"]`)).toHaveClass(/wx-selected/);
    await expectTaskStartSettled(page, past.start!);
    const afterPast = await observe(page, past.start!);
    observations.push({ direction: "past", target: { taskId: past.taskId, start: past.start }, before: beforePast, after: afterPast });
    expect.soft(afterPast.startVisible).toBe(true);
    expect.soft(afterPast.public.left).toBeLessThan(beforePast.public.left);
    await chart.hover(); await page.mouse.wheel(6000, 0);
    await expect.poll(async () => (await observe(page, state.tasks[2].start!)).public.left).toBeGreaterThan(0);
    const long = state.tasks[2], beforeLong = await observe(page, long.start!);
    expect(beforeLong.startVisible).toBe(false);
    const overlap = await frame.evaluate((node, taskId) => {
      const chart = node.querySelector(".wx-chart")!.getBoundingClientRect();
      const bar = node.querySelector<HTMLElement>(`.wx-bar[data-task-id=":${taskId}"]`);
      if (!bar) return null;
      const b = bar.getBoundingClientRect();
      return { left: b.left, right: b.right, chartLeft: chart.left, chartRight: chart.right, overlaps: b.left < chart.right && b.right > chart.left };
    }, long.taskId);
    await frame.locator(`.wx-table-container .wx-row[data-id=":${long.taskId}"] [data-col-id=":projectDuration"]`).click();
    await expect(frame.locator(`.wx-table-container .wx-row[data-id=":${long.taskId}"]`)).toHaveClass(/wx-selected/);
    await expectTaskStartSettled(page, long.start!);
    const afterLong = await observe(page, long.start!);
    observations.push({ direction: "long-overlap", target: { taskId: long.taskId, start: long.start, end: long.end }, overlap, before: beforeLong, after: afterLong });
    expect.soft(afterLong.startVisible).toBe(true);
    expect.soft(afterLong.public.left).toBeLessThan(beforeLong.public.left);
    await expect(frame).toHaveAttribute("data-project-gantt-api-instance", instance!);
    expect(state.project.revision).toBe(state.initialRevision);
  } finally {
    const sourcePaths = ["src/features/gantt/project-gantt.tsx", "tests/e2e/grid-task-start-reveal.spec.ts"];
    const hashes = Object.fromEntries(await Promise.all(sourcePaths.map(async path => [path, createHash("sha256").update(await readFile(path)).digest("hex")])));
    const evidence = { capturedAt: new Date().toISOString(), environment: "Next16.3.8/Core2.7.3; actual pointer with mocked canonical API fixture", observations, sourceHashes: hashes };
    await info.attach("grid-start-reveal", { body: JSON.stringify(evidence), contentType: "application/json" });
    if (process.env.CAPTURE_ISSUE_514) {
      const output = `output/playwright/issue-514/${process.env.CAPTURE_ISSUE_514}`;
      await mkdir(output, { recursive: true });
      await writeFile(`${output}/observations.json`, JSON.stringify(evidence, null, 2));
      await page.screenshot({ path: `${output}/grid.png`, fullPage: false });
    }
  }
});


test("#514 before editable name pointer observes native selection and inline editor reveal", async ({ page }, info) => {
  const { state, frame } = await fixture(page, true);
  const task = state.tasks[1], before = await observe(page, task.start!);
  expect(before.startVisible).toBe(false);
  await frame.locator(`.wx-table-container .wx-row[data-id=":${task.taskId}"] .wx-text`).click();
  await expect(frame.locator(`.wx-table-container .wx-row[data-id=":${task.taskId}"]`)).toHaveClass(/wx-selected/);
  await expectTaskStartSettled(page, task.start!);
  const after = await observe(page, task.start!);
  const evidence = { capturedAt: new Date().toISOString(), before, after, target: { taskId: task.taskId, start: task.start },
    sourceHashes: Object.fromEntries(await Promise.all(["src/features/gantt/project-gantt.tsx", "tests/e2e/grid-task-start-reveal.spec.ts"].map(async path => [path, createHash("sha256").update(await readFile(path)).digest("hex")]))),
    inlineInputs: await frame.locator('input').count() };
  await info.attach("editable-name-reveal", { body: JSON.stringify(evidence), contentType: "application/json" });
  if (process.env.CAPTURE_ISSUE_514) {
    const output = `output/playwright/issue-514/${process.env.CAPTURE_ISSUE_514}`; await mkdir(output, { recursive: true });
    await writeFile(`${output}/editable-name.json`, JSON.stringify(evidence, null, 2)); await page.screenshot({ path: `${output}/editable-name.png`, fullPage: false });
  }
  expect(after.startVisible).toBe(true);
  expect(after.public.left).toBeGreaterThan(before.public.left);
});


test("#514 before Week fullscreen nested reveal and null Summary selection", async ({ page }, info) => {
  const { state, frame } = await fixture(page);
  await page.getByRole("button", { name: "주", exact: true }).click();
  await expect(frame).toHaveAttribute("data-gantt-scale-mode", "week");
  await page.getByRole("button", { name: "Gantt 전체 화면", exact: true }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.classList.contains("project-gantt-frame"))).toBe(true);
  const nested = state.tasks[4], beforeNested = await observe(page, nested.start!);
  expect(beforeNested.startVisible).toBe(false);
  await frame.locator(`.wx-table-container .wx-row[data-id=":${nested.taskId}"] [data-col-id=":projectDuration"]`).click();
  await expect(frame.locator(`.wx-table-container .wx-row[data-id=":${nested.taskId}"]`)).toHaveClass(/wx-selected/);
  await expectTaskStartSettled(page, nested.start!);
  const afterNested = await observe(page, nested.start!);
  expect.soft(afterNested.startVisible).toBe(true);
  expect.soft(Math.abs(afterNested.startX - afterNested.public.left)).toBeLessThanOrEqual(1);
  expect.soft(Math.abs(afterNested.public.left - afterNested.dom.left)).toBeLessThanOrEqual(1);
  const empty = state.tasks[5], beforeEmpty = await observe(page, state.tasks[0].start!);
  expect(beforeEmpty.public.left).toBeGreaterThan(0);
  await frame.locator(`.wx-table-container .wx-row[data-id=":${empty.taskId}"] [data-col-id=":projectDuration"]`).click();
  await expect(frame.locator(`.wx-table-container .wx-row[data-id=":${empty.taskId}"]`)).toHaveClass(/wx-selected/);
  await frame.evaluate(() => new Promise<void>(resolve => { let remaining = 8; const next = () => --remaining ? requestAnimationFrame(next) : resolve(); requestAnimationFrame(next); }));
  const afterEmpty = await observe(page, state.tasks[0].start!);
  const evidence = { capturedAt: new Date().toISOString(), beforeNested, afterNested, beforeEmpty, afterEmpty, target: { taskId: empty.taskId, canonicalStart: empty.start },
    sourceHashes: Object.fromEntries(await Promise.all(["src/features/gantt/project-gantt.tsx", "tests/e2e/grid-task-start-reveal.spec.ts"].map(async path => [path, createHash("sha256").update(await readFile(path)).digest("hex")]))), };
  await info.attach("week-nested-null-reveal", { body: JSON.stringify(evidence), contentType: "application/json" });
  if (process.env.CAPTURE_ISSUE_514) {
    const output = `output/playwright/issue-514/${process.env.CAPTURE_ISSUE_514}`; await mkdir(output, { recursive: true });
    await writeFile(`${output}/week-nested-null.json`, JSON.stringify(evidence, null, 2)); await page.screenshot({ path: `${output}/week-nested-null.png`, fullPage: false });
  }
  expect(afterEmpty.public.left).toBe(beforeEmpty.public.left);
  expect(afterEmpty.dom.left).toBe(beforeEmpty.dom.left);
});


test("#514 before pending peer restore must not overwrite native Grid Task start reveal", async ({ page }, info) => {
  const { state, frame } = await fixture(page);
  await page.route(`**${projectPath}/milestone-dashboard?*`, route => route.fulfill({ json: { data: dashboardFixture(state, new URL(route.request().url()).searchParams) } }));
  const task = state.tasks[1], chart = frame.locator(".wx-chart");
  await chart.hover(); await page.mouse.wheel(120, 0);
  await expect.poll(async () => (await observe(page, task.start!)).public.left).toBe(120);
  const beforePeer = await observe(page, task.start!);
  await openWorkspaceView(page, "milestones");
  await expect(page.getByTestId("milestone-dashboard")).toHaveAttribute("data-ready", "true");
  // #733 F733-003 / #569: install() keeps time running until pauseAt().
  // Fix one wall-clock target 60s ahead of the installed virtual baseline,
  // so CI runner latency cannot turn the intended pause into a backward jump.
  const pauseTime = new Date();
  await page.clock.install({ time: new Date(pauseTime.getTime() - 60_000) });
  await page.clock.pauseAt(pauseTime);
  await page.getByRole("tab", { name: "일정", exact: true }).evaluate(node => (node as HTMLElement).click());
  await expect(frame).toBeVisible();
  await frame.locator(`.wx-table-container .wx-row[data-id=":${task.taskId}"] [data-col-id=":projectDuration"]`).click({ force: true });
  await expect(frame.locator(`.wx-table-container .wx-row[data-id=":${task.taskId}"]`)).toHaveClass(/wx-selected/);
  await saveEvidence(info, "pending-task-request", { state: await observe(page, task.start!) });
  await page.clock.runFor(300);
  const immediate = await observe(page, task.start!);
  await page.clock.runFor(300);
  const settled = await observe(page, task.start!);
  await page.clock.resume();
  const evidence = { capturedAt: new Date().toISOString(), timerControl: "paused pending peer RAF; native forced pointer event (not DOM click) then run300ms", beforePeer, immediate, settled,
    sourceHashes: Object.fromEntries(await Promise.all(["src/features/gantt/project-gantt.tsx", "src/features/projects/project-readonly-view.tsx", "tests/e2e/grid-task-start-reveal.spec.ts"].map(async path => [path, createHash("sha256").update(await readFile(path)).digest("hex")]))), };
  await info.attach("pending-peer-reveal", { body: JSON.stringify(evidence), contentType: "application/json" });
  if (process.env.CAPTURE_ISSUE_514) {
    const output = `output/playwright/issue-514/${process.env.CAPTURE_ISSUE_514}`; await mkdir(output, { recursive: true });
    await writeFile(`${output}/pending-peer.json`, JSON.stringify(evidence, null, 2)); await page.screenshot({ path: `${output}/pending-peer.png`, fullPage: false });
  }
  expect(immediate.startVisible).toBe(true);
  expect(settled.startVisible).toBe(true);
  expect(settled.public.left).toBe(immediate.public.left);
  expect(settled.dom.left).toBe(immediate.dom.left);
});

for (const scale of ["day", "week"] as const) {
  test(`#852 ${scale} repeats future extent three times with no future Task`, async ({ page }, info) => {
    const { state, frame } = await fixture(page, false, true);
    if (scale === "week") await page.getByRole("button", { name: "주", exact: true }).click();
    await settle(page);
    const chart = frame.locator(".wx-chart"), task = state.tasks[0];
    const initial = await observe(page, task.start!);
    const ranges = [];
    for (let attempt = 0; attempt < 3; attempt++) {
      const before = await chart.evaluate(node => ({ left: node.scrollLeft, width: node.scrollWidth, capacity: node.scrollWidth - node.clientWidth }));
      const end = Number(await frame.getAttribute("data-gantt-timeline-end"));
      await chart.hover();
      await page.mouse.wheel(before.capacity, 0);
      await expect.poll(async () => Number(await frame.getAttribute("data-gantt-timeline-end"))).toBeGreaterThan(end);
      await expect.poll(async () => chart.evaluate(node => node.scrollWidth)).toBeGreaterThan(before.width);
      await expect.poll(async () => {
        const value = JSON.parse((await frame.getAttribute("data-gantt-viewport-coordinator")) ?? "null");
        return value?.kind === "RANGE_EXTENSION" ? value.outcome : null;
      }).toBe("SETTLED");
      const after = await observe(page, task.start!);
      ranges.push({ before, end, after, nextEnd: Number(await frame.getAttribute("data-gantt-timeline-end")) });
      await saveEvidence(info, `issue-852-range-${scale}`, { initial, ranges });
      expect(Math.abs(after.public.left - after.dom.left)).toBeLessThanOrEqual(1);
      expect(after.instance).toBe(initial.instance);
    }
    expect(state.posts).toHaveLength(0); expect(state.patchRequests).toHaveLength(0);
  });

  test(`#852 ${scale} ordinary Grid click aligns a visible right-side start near Chart left`, async ({ page }, info) => {
    const { state, frame } = await fixture(page);
    if (scale === "week") await page.getByRole("button", { name: "주", exact: true }).click();
    await settle(page);
    const task = state.tasks[0];
    const before = await observe(page, task.start!);
    // Keep the selected start in the viewport but well past its left cell.
    const future = state.tasks[1];
    await frame.evaluate((node, id) => { (node as HTMLElement).dataset.issue852ObservedTask = id; }, future.taskId);
    await frame.locator(`.wx-table-container .wx-row[data-id=":${future.taskId}"] [data-col-id=":projectDuration"]`).click();
    await settle(page);
    await expect.poll(async () => {
      const state = await observe(page, future.start!);
      const history = state.coordinator as Array<{ kind?: string; outcome?: string }>;
      return history.filter(entry => entry.kind === "TASK_REVEAL").at(-1)?.outcome;
    }).toBe("SETTLED");
    const futurePosition = await observe(page, future.start!);
    const chart = frame.locator(".wx-chart");
    await chart.hover();
    await page.mouse.wheel(-futurePosition.public.left + Math.max(0, futurePosition.startX - futurePosition.chartWidth / 2), 0);
    await settle(page);
    const visibleRight = await observe(page, future.start!);
    expect(visibleRight.startVisible).toBe(true);
    expect(visibleRight.startX - visibleRight.public.left).toBeGreaterThan(visibleRight.scale.cellWidth);
    await info.attach(`issue-852-before-click-${scale}`, { body: await page.screenshot(), contentType: "image/png" });
    if (process.env.CAPTURE_ISSUE_514) await page.screenshot({ path: `output/playwright/issue-514/${process.env.CAPTURE_ISSUE_514}/issue-852-before-click-${scale}.png` });
    await frame.locator(`.wx-table-container .wx-row[data-id=":${future.taskId}"] [data-col-id=":projectDuration"]`).click();
    await settle(page);
    await expect.poll(async () => Math.abs((await observe(page, future.start!)).startX - (await observe(page, future.start!)).public.left)).toBeLessThanOrEqual(1);
    const after = await observe(page, future.start!);
    await info.attach(`issue-852-aligned-${scale}`, { body: await page.screenshot(), contentType: "image/png" });
    if (process.env.CAPTURE_ISSUE_514) await page.screenshot({ path: `output/playwright/issue-514/${process.env.CAPTURE_ISSUE_514}/issue-852-aligned-${scale}.png` });
    await saveEvidence(info, `issue-852-align-${scale}`, { before, visibleRight, after });
    expect(Math.abs(after.startX - after.public.left)).toBeLessThanOrEqual(1);
    expect(after.actualBarOffset).not.toBeNull();
    expect(Math.abs(after.actualBarOffset!)).toBeLessThanOrEqual(1);
    expect(Math.abs(after.public.left - after.dom.left)).toBeLessThanOrEqual(1);
    expect(after.instance).toBe(before.instance);
    expect(state.posts).toHaveLength(0); expect(state.patchRequests).toHaveLength(0);
  });
}

for (const [scale, override] of [["day", false], ["week", false], ["day", true]] as const) test(`#852 ${scale} continuous native wheel ${override ? "yields to a newer Grid click" : "cancels an in-flight extent and resumes at the edge"}`, async ({ page }, info) => {
  const { state, frame } = await fixture(page, false, true);
  if (scale === "week") await page.getByRole("button", { name: "주", exact: true }).click();
  await settle(page);
  const chart = frame.locator(".wx-chart");
  const initial = await observe(page, state.tasks[0].start!);
  const before = await chart.evaluate(node => ({ width: node.scrollWidth, capacity: node.scrollWidth - node.clientWidth }));
  // Hold the transaction's observation frames after its real resize writes.
  // Native pointer/wheel remain live; releasing invokes every held callback.
  await frame.evaluate(node => {
    const raf = window.requestAnimationFrame.bind(window);
    const gate = { held: false, armed: true, callbacks: [] as Array<() => void> };
    window.requestAnimationFrame = callback => raf(time => { if (gate.held) gate.callbacks.push(() => callback(time)); else callback(time); });
    node.addEventListener("mastergantt:viewport-coordinator", event => {
      const detail = (event as CustomEvent).detail;
      if (gate.armed && detail.kind === "RANGE_EXTENSION" && detail.phase === "APPLYING") { gate.held = true; gate.armed = false; }
    });
    Reflect.set(window, "__issue852WheelGate", gate);
    Reflect.set(window, "__releaseIssue852WheelGate", () => { gate.held = false; window.requestAnimationFrame = raf; gate.callbacks.splice(0).forEach(callback => callback()); });
  });
  try {
    await chart.hover(); await page.mouse.wheel(before.capacity, 0);
    await expect.poll(() => page.evaluate(() => Reflect.get(window, "__issue852WheelGate").held)).toBe(true);
    await page.mouse.wheel(before.capacity * 2, 0);
    await page.mouse.wheel(before.capacity * 2, 0);
    const burstWidth = await chart.evaluate(node => node.scrollWidth);
    if (override) await frame.locator(`.wx-table-container .wx-row[data-id=":${state.tasks[0].taskId}"] [data-col-id=":projectDuration"]`).click();
    await page.evaluate(() => Reflect.get(window, "__releaseIssue852WheelGate")());
    await settle(page);
    await saveEvidence(info, `issue-852-burst-${scale}`, { initial, burstWidth, state: await observe(page, state.tasks[0].start!) });
    if (override) {
      await expect.poll(async () => (await observe(page, state.tasks[0].start!)).startVisible).toBe(true);
      const chosen = await observe(page, state.tasks[0].start!);
      expect(chosen.startX - chosen.public.left).toBeGreaterThanOrEqual(0);
      expect(chosen.startX - chosen.public.left).toBeLessThanOrEqual(chosen.scale.cellWidth);
      await settle(page);
      const final = await observe(page, state.tasks[0].start!);
      expect(final.public.left).toBe(chosen.public.left);
      expect(final.dom.left).toBe(chosen.dom.left);
      await saveEvidence(info, "issue-852-wheel-superseded", { initial, chosen, final });
      expect(state.posts).toHaveLength(0); expect(state.patchRequests).toHaveLength(0);
      return;
    }
    await expect.poll(() => chart.evaluate(node => node.scrollWidth)).toBeGreaterThan(burstWidth);
    const interrupted = await observe(page, state.tasks[0].start!);
    const widths = [];
    for (let index = 0; index < 3; index++) {
      const previous = await chart.evaluate(node => ({ width: node.scrollWidth, capacity: node.scrollWidth - node.clientWidth }));
      await chart.hover(); await page.mouse.wheel(previous.capacity, 0);
      await expect.poll(async () => chart.evaluate(node => node.scrollWidth)).toBeGreaterThan(previous.width);
      await settle(page);
      widths.push(await chart.evaluate(node => node.scrollWidth));
    }
    await saveEvidence(info, `issue-852-wheel-${scale}`, { initial, interrupted, widths, final: await observe(page, state.tasks[0].start!) });
    expect(state.posts).toHaveLength(0); expect(state.patchRequests).toHaveLength(0);
  } finally { await page.evaluate(() => Reflect.get(window, "__releaseIssue852WheelGate")()); }
});

// Actual Chromium and installed Core with a synthetic canonical API fixture.
for (const mode of ["day", "week"] as const) for (const population of ["future", "past", "empty"] as const) {
  test(`#935 오늘 ${mode}/${population}: 오늘이 실제 날짜축 안에 있어야 한다`, async ({ page }, info) => {
    await page.clock.setFixedTime(new Date("2026-12-03T12:00:00Z"));
    const browserErrors: string[] = [];
    page.on("pageerror", error => browserErrors.push(error.stack ?? error.message));
    const fixture = await installStatefulProjectFixture(page);
    fixture.sessionEditable = false;
    const base = fixture.tasks.find(task => task.type === "task")!;
    const date = population === "future" ? "2027-08-02" : "2026-01-05";
    fixture.tasks.splice(0, fixture.tasks.length, ...(population === "empty" ? [] : [{ ...base,
      taskId: "00000000-0000-4000-8000-000000000935", externalId: "TODAY-935",
      parentExternalId: null, name: "합성 날짜축 시험", start: date, requestedStart: date, end: date, duration: 1,
    }]));
    fixture.links.splice(0);
    // The shared fixture's default assignment references its third Task.
    // This experiment intentionally has one or zero Tasks and no assignments.
    await page.route(`**/api/projects/${publicId}/assigned-targets`, route => route.fulfill({ json: { data: {
      projectRevision: fixture.project.revision, catalogRevision: 1, assignments: [], targets: [],
    } } }));
    const writes: string[] = [];
    page.on("request", request => { if (request.url().includes(`/api/projects/${publicId}`) && request.method() !== "GET") writes.push(request.method()); });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/projects/${publicId}`);
    const frame = page.locator(".project-gantt-frame");
    await expect(frame).toHaveAttribute("data-project-gantt-api-instance", /svar-api-/);
    if (mode === "week") await frame.getByRole("button", { name: "주", exact: true }).click();
    await expect.poll(() => frame.evaluate(node => {
      const scale = Reflect.get(node, "__masterganttGridReveal");
      return scale?.scaleUnit;
    })).toBe(mode);
    const sample = () => frame.evaluate(node => {
      const scale = Reflect.get(node, "__masterganttGridReveal") as { start: Date; cellWidth: number; scaleUnit: string };
      const chart = node.querySelector<HTMLElement>(".wx-chart")!;
      const start = Date.UTC(scale.start.getFullYear(), scale.start.getMonth(), scale.start.getDate()) / 86400000;
      const today = Date.parse("2026-12-03T00:00:00Z") / 86400000;
      const x = (today - start) * scale.cellWidth / (scale.scaleUnit === "week" ? 7 : 1);
      const probe = Reflect.get(node, "__masterganttMilestoneTimeline");
      return { start: scale.start.toISOString(), x, clientWidth: chart.clientWidth, scrollWidth: chart.scrollWidth,
        left: chart.scrollLeft, visible: x >= chart.scrollLeft && x < chart.scrollLeft + chart.clientWidth,
        instance: node.getAttribute("data-project-gantt-api-instance"), core: probe?.read() };
    });
    const before = await sample();
    const button = frame.getByRole("button", { name: "오늘", exact: true });
    await button.focus();
    await button.press("Enter");
    const receipt = async () => frame.evaluate(node => {
      const history = JSON.parse((node as HTMLElement).dataset.ganttViewportCoordinatorHistory ?? "[]");
      return history.filter((entry: {kind: string}) => entry.kind === "DATE_REVEAL").at(-1) ?? null;
    });
    await expect.poll(async () => (await receipt())?.outcome).toBe("SETTLED").catch(async error => {
      const observed = { before, after: await sample(), receipt: await receipt(), browserErrors };
      await info.attach("today-failure", { body: JSON.stringify(observed), contentType: "application/json" });
      console.log(JSON.stringify({ mode, population, before: before.x, after: observed.after.x, receipt: observed.receipt, browserErrors }));
      throw error;
    });
    const outcome = await receipt();
    await page.evaluate(async () => { for (let n = 0; n < 3; n++) await new Promise<void>(resolve => requestAnimationFrame(() => resolve())); });
    const after = await sample();
    await info.attach("today-axis-capability", { body: JSON.stringify({ mode, population, before, outcome, after, writes, browserErrors }), contentType: "application/json" });
    expect(writes).toEqual([]);
    expect(after.instance).toBe(before.instance);
    expect(after.visible).toBe(true);
    const band = frame.locator(".wx-chart [data-gantt-today-band]");
    const head = frame.locator(".wx-chart [data-gantt-today-header]");
    await expect(band).toBeVisible();
    await expect(head).toHaveAttribute("aria-label", /2026/);
    expect(await band.evaluate(node => getComputedStyle(node).pointerEvents)).toBe("none");
    const bandBox = (await band.boundingBox())!, headBox = (await head.boundingBox())!;
    const headerOffset = await head.evaluate(node => parseFloat(getComputedStyle(node).getPropertyValue("--gantt-today-offset")) || 0);
    expect(Math.abs(bandBox.x - headBox.x - headerOffset)).toBeLessThanOrEqual(1);
    await head.focus();
    const tooltip = page.getByRole("tooltip").filter({ hasText: /오늘.*2026.*12.*3/ });
    await expect(tooltip).toBeVisible();
    const firstIntent = outcome.intentEpoch;
    await button.press("Space");
    await expect.poll(async () => { const last = await receipt(); return last?.intentEpoch > firstIntent && last.outcome === "SETTLED"; }).toBe(true);
    expect((await receipt()).writes).toBe(outcome.writes);
    expect(browserErrors).toEqual([]);
  });
}

for (const view of ["resource", "equipment"] as const) {
  for (const width of [390, 768, 1024, 1440, 1920]) {
    test(`#935 ${view} 일·주 보기에서 오늘로 이동 ${width}px`, async ({ page }, info) => {
      await page.clock.setFixedTime(new Date("2026-12-03T12:00:00Z"));
      const fixture = await installStatefulProjectFixture(page);
      fixture.sessionEditable = false;
      for (const task of fixture.tasks) {
        task.start = task.end = "2027-08-02";
        if (task.requestedStart) task.requestedStart = task.start;
      }
      await page.route(`**/api/projects/${publicId}/schedule-view-source`, route => route.fulfill({ json: { data: {
        schema: "schedule-view-source/1", projectPublicId: publicId, projectRevision: fixture.project.revision,
        catalogRevision: 1, logisticsTypeCatalogRevision: 1, assignments: [], groups: [],
        resources: [], equipment: [], equipmentTypes: [],
        taskEquipment: fixture.tasks.filter(task => task.type === "task").map(task => ({
          taskId: task.taskId, effectiveEquipmentIds: [],
        })),
      } } }));
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/projects/${publicId}`);
      const frame = page.locator(".project-gantt-frame");
      await expect(frame).toHaveAttribute("data-project-gantt-api-instance", /svar-api-/);
      const select = frame.locator("[data-schedule-view-selector]");
      const hiddenChart = frame.locator(".wx-chart");
      const hiddenLeft = await hiddenChart.evaluate(node => node.scrollLeft);
      const instance = await frame.getAttribute("data-project-gantt-api-instance");
      await select.selectOption(view);
      const panel = frame.locator(`[data-schedule-view="${view}"]`);
      const scroller = panel.locator("[data-schedule-view-scroll]");
      const button = frame.getByRole("button", { name: "오늘", exact: true });
      const observe = () => panel.evaluate(node => {
        const scroller = node.querySelector<HTMLElement>("[data-schedule-view-scroll]")!;
        const grid = scroller.querySelector<HTMLElement>(".project-schedule-view-grid")!;
        const band = scroller.querySelector<HTMLElement>("[data-gantt-today-band]");
        const head = scroller.querySelector<HTMLElement>("[data-gantt-today-header]");
        const bounds = band?.getBoundingClientRect(), heading = head?.getBoundingClientRect();
        const start = Math.max(grid.getBoundingClientRect().right, node.getBoundingClientRect().left);
        const end = Math.min(node.getBoundingClientRect().right, innerWidth);
        const offset = head ? parseFloat(getComputedStyle(head).getPropertyValue("--gantt-today-offset")) : NaN;
        return { visible: !!bounds && bounds.right > start && bounds.left < end,
          aligned: !!bounds && !!heading && Math.abs(bounds.left - heading.left - offset) <= 1,
          top: scroller.scrollTop, passive: !!band && getComputedStyle(band).pointerEvents === "none" };
      });
      for (const mode of ["일", "주"]) {
        await frame.getByRole("button", { name: mode, exact: true }).click();
        await expect(scroller).toHaveAttribute("data-ready", "true");
        await button.press(mode === "일" ? "Space" : "Enter");
        await expect.poll(observe).toMatchObject({ visible: true, aligned: true, top: 0, passive: true });
        await expect(frame).toHaveAttribute("data-project-gantt-api-instance", instance!);
      }
      expect(await hiddenChart.evaluate(node => node.scrollLeft)).toBe(hiddenLeft);
      expect(await button.evaluate(node => Math.round(node.getBoundingClientRect().height))).toBe(34);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await captureSyntheticUiEvidence(page, info, {
        issue: 935, acceptanceCriteria: ["AC01", "AC02", "AC03"], state: `${view}-${width}-week`,
        fixture: "gantt-today-future", locale: "ko",
        fixtureData: { tasks: fixture.tasks, today: "2026-12-03", view },
        flow: { id: `${view}-${width}-week`, steps: ["조회 화면에서 일·주를 선택", "키보드로 오늘 버튼 실행", "실제 날짜·위치·버튼 높이 확인"], outcome: "PASS" },
        elements: [
          { name: "toolbar", locator: frame.locator(".project-gantt-scale-toolbar") },
          { name: "viewSelector", locator: select },
          { name: "todayButton", locator: button },
          { name: "schedule", locator: panel },
        ],
      });
    });
  }
}

test("#935 자정을 넘으면 표시만 다음 날로 바뀐다", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 8, 16, 23, 59, 40) });
  await installStatefulProjectFixture(page);
  await page.goto(`/projects/${publicId}`);
  const frame = page.locator(".project-gantt-frame");
  const button = frame.getByRole("button", { name: "오늘", exact: true });
  await expect(button).toHaveAttribute("title", /2026.*9.*16/);
  const chart = frame.locator(".wx-chart");
  const before = await chart.evaluate(node => node.scrollLeft);
  const instance = await frame.getAttribute("data-project-gantt-api-instance");
  await page.clock.fastForward(30_000);
  await expect(button).toHaveAttribute("title", /2026.*9.*17/);
  expect(await chart.evaluate(node => node.scrollLeft)).toBe(before);
  await expect(frame).toHaveAttribute("data-project-gantt-api-instance", instance!);
});

test("#935 미래 기간을 열어도 접힌 행·선택·세로 위치를 보존한다", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-03T12:00:00Z"));
  const fixture = await installStatefulProjectFixture(page);
  fixture.sessionEditable = false;
  for (const task of fixture.tasks) {
    task.start = task.end = "2027-08-02";
    if (task.requestedStart) task.requestedStart = task.start;
  }
  const sampleTask = fixture.tasks[2];
  fixture.tasks.push(...Array.from({ length: 55 }, (_, index) => ({
    ...sampleTask,
    name: `합성 작업 ${index + 1}`,
    taskId: `00000000-0000-4000-8000-${String(93500 + index).padStart(12, "0")}`,
    externalId: `TODAY-${index + 1}`,
    siblingOrder: index + 3,
  })));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/projects/${publicId}`);
  const frame = page.locator(".project-gantt-frame");
  await expect(frame).toHaveAttribute("data-project-gantt-api-instance", /svar-api-/);
  const summary = frame.locator(`.wx-table-container .wx-row[data-id=":${fixture.tasks[0].taskId}"]`);
  const child = frame.locator(`.wx-table-container .wx-row[data-id=":${fixture.tasks[1].taskId}"]`);
  await expect(child).toHaveCount(1);
  await summary.locator('[data-action="open-task"]').click();
  await expect(child).toHaveCount(0);
  const selected = frame.locator(`.wx-table-container .wx-row[data-id=":${sampleTask.taskId}"]`);
  await selected.getByRole("checkbox").check();
  await expect(frame.getByText("선택 1개", { exact: true })).toBeVisible();
  const snapshot = () => frame.evaluate(node => {
    const state = Reflect.get(node, "__masterganttMilestoneTimeline").read();
    return { instance: state.instance, top: state.top, selected: state.selected, appSelection: state.appSelection,
      rows: state.rows.map((row: { id: string }) => row.id), links: state.links, gridWidth: state.gridWidth };
  });
  const vertical = frame.locator(".wx-gantt");
  await vertical.evaluate(node => { node.scrollTop = 240; });
  await expect.poll(async () => (await snapshot()).top).toBe(240);
  const before = await snapshot();
  expect(before.selected).toContain(sampleTask.taskId);
  expect(before.rows).not.toContain(fixture.tasks[1].taskId);
  await frame.getByRole("button", { name: "오늘", exact: true }).click();
  await expect.poll(() => frame.evaluate(node => {
    const history = JSON.parse((node as HTMLElement).dataset.ganttViewportCoordinatorHistory ?? "[]");
    return history.filter((item: { kind: string }) => item.kind === "DATE_REVEAL").at(-1)?.outcome;
  })).toBe("SETTLED");
  expect(await snapshot()).toEqual(before);
  expect(await vertical.evaluate(node => node.scrollTop)).toBe(240);
});

test.describe("#935 좁은 터치 화면", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 900 } });

  test("세 언어의 버튼 높이와 오늘 날짜 설명을 보존한다", async ({ page }, info) => {
    await page.clock.setFixedTime(new Date("2026-09-18T12:00:00Z"));
    const fixture = await installStatefulProjectFixture(page);
    await page.goto(`/projects/${publicId}`);
    const frame = page.locator(".project-gantt-frame");
    await expect(frame).toHaveAttribute("data-project-gantt-api-instance", /svar-api-/);
    const instance = await frame.getAttribute("data-project-gantt-api-instance");
    const language = page.locator(".header-locale-selector select");
    for (const [locale, label] of [["en", "Today"], ["vi", "Hôm nay"], ["ko", "오늘"]] as const) {
      await language.selectOption(locale);
      const button = frame.getByRole("button", { name: label, exact: true });
      await expect(button).toBeVisible();
      await expect(button).toHaveAccessibleDescription(/2026/);
      expect(Math.round((await button.boundingBox())!.height)).toBe(44);
      await expect(frame).toHaveAttribute("data-project-gantt-api-instance", instance!);
    }
    await frame.getByRole("button", { name: "오늘", exact: true }).tap();
    await expect.poll(() => frame.evaluate(node => {
      const chart = node.querySelector(".wx-chart");
      const band = chart?.querySelector("[data-gantt-today-band]");
      const box = band?.getBoundingClientRect();
      return !!box && box.left < innerWidth && box.right > 0;
    })).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await captureSyntheticUiEvidence(page, info, {
      issue: 935, acceptanceCriteria: ["AC01", "AC02", "AC05"], state: "wbs-390-ko-touch",
      fixture: "gantt-today-touch", fixtureData: { tasks: fixture.tasks, today: "2026-09-18" }, locale: "ko",
      flow: { id: "wbs-390-ko-touch", steps: ["세 언어의 날짜 설명과 44px 높이 확인", "터치하여 오늘 표시 위치 확인"], outcome: "PASS" },
      elements: [
        { name: "toolbar", locator: frame.locator(".project-gantt-scale-toolbar") },
        { name: "todayButton", locator: frame.getByRole("button", { name: "오늘", exact: true }) },
      ],
    });
  });
});
