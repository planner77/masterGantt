import { captureSyntheticUiEvidence } from "./helpers/ui-evidence";
import { openWbsViewControls } from "./helpers/wbs-controls";
import { readLegacyFixtureCounts } from "./fixtures/legacy-logistics-seed";
import { expect, isolatedApplicationOptions, test } from "./fixtures/isolated-application";
import { observedReadOnlyGet } from "./fixtures/isolated-application-diagnostics";
import { chooseTaskInformation } from "./helpers/task-context-menu";
import { expandMasterTree, openWorkspaceView, runMasterAction } from "./helpers/workspace-navigation";
import type { CreateProjectResponse, ProjectSnapshotResponse } from "../../src/contracts/projects";
import type { Locator, Page } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { translate } from "../../src/lib/i18n";
import type { ProcessContextResponse } from "../../src/contracts/process-catalog";

test.use({...isolatedApplicationOptions,isolatedDevBundler:"turbopack",viewport:{width:1440,height:1000}});

test("#762 분류·catalog·Target 없이 공정과 0..N 구역 CRUD·소비자·권한·5폭",async({page,browser,isolatedApplication:origin,restartIsolatedApplication,observeIsolatedApi},info)=>{
  test.setTimeout(180_000);
  page.setDefaultTimeout(10_000);
  const headers={Origin:origin};
  const created=await page.request.post(`${origin}/api/projects`,{headers,data:{name:"공정 직접 관리",description:"",ownerName:"E2E",editPassword:"EditPwd1234!"}});
  expect(created.status()).toBe(201);
  const project=(await created.json() as CreateProjectResponse).data.project;
  const route=`/api/projects/${project.publicId}`;
  const api=`${origin}${route}`;
  // All business GETs go through the existing transport observer. It records the
  // first ECONNRESET/socket hang up and allows exactly one GET retry (never writes,
  // timeouts, HTTP errors, or invalid responses). Close sockets instead of reusing
  // an idle pooled connection across Next dev compilation/restart.
  const read= (path:string)=>observedReadOnlyGet(observeIsolatedApi,path,()=>
    page.request.get(`${origin}${path}`,{headers:{Connection:"close"}}));
  const snapshot=async()=>{const response=await read(route);expect(response.status()).toBe(200);return (await response.json() as ProjectSnapshotResponse).data;};
  const legacyRequests:string[]=[];
  page.on("request",request=>{if(/\/api\/process-catalog\/admin|\/process-mappings\//.test(request.url()))legacyRequests.push(request.method());});
  await page.goto(`${origin}/projects/${project.publicId}`);
  await expect(page.getByText("편집 중",{exact:true})).toBeVisible();
  const instance=await page.locator(".project-gantt-frame").getAttribute("data-project-gantt-instance");
  await openWorkspaceView(page,"processes");
  await expect(page.getByText("기존 공용 기준정보 및 연결 (고급)",{exact:true})).toHaveCount(0);
  await expect(page.getByRole("button",{name:"현장 공정 다시 불러오기",exact:true})).toHaveCount(0);
  await runMasterAction(page, "프로젝트 전체", "공정 추가");
  let dialog=page.getByRole("dialog",{name:"공정 추가",exact:true});
  const firstProcessName = "입고 및 장거리 반송 통합 공정 · Receiving operational boundary";
  const secondProcessName = "검사 공정 · 구역 미사용";
  await dialog.getByLabel("공정명 (한국어) *",{exact:true}).fill(firstProcessName);
  await dialog.getByRole("button",{name:"저장",exact:true}).click();
  await expect(dialog).toHaveCount(0);
  const process=(await snapshot()).logistics!.processes[0];
  expect(process.code).not.toBe("");
  await runMasterAction(page, "프로젝트 전체", "공정 추가");
  dialog=page.getByRole("dialog",{name:"공정 추가",exact:true});
  await dialog.getByLabel("공정명 (한국어) *",{exact:true}).fill(secondProcessName);
  await dialog.getByRole("button",{name:"저장",exact:true}).click();await expect(dialog).toHaveCount(0);
  const second=(await snapshot()).logistics!.processes.find(p=>p.id!==process.id)!;
  const tree = page.getByRole("tree", { name: "공정·설비 탐색" });
  const secondRow = tree.getByRole("treeitem", { name: secondProcessName, exact: true });
  const processRow = tree.getByRole("treeitem", { name: firstProcessName, exact: true });
  await secondRow.click();
  await expect(page.getByRole("region", { name: secondProcessName })).toContainText("WorkArea 미지정");
  await processRow.click();
  for(const name of ["동일 이름 구역 · Shared label long English operational boundary", "두 번째 구역"]){
    const trigger=await runMasterAction(page, firstProcessName, "작업 구역 추가");
    dialog=page.getByRole("dialog",{name:"작업 구역 추가",exact:true});
    await dialog.getByLabel("작업 구역명",{exact:true}).fill(name);
    await dialog.getByRole("button",{name:"저장",exact:true}).click();
    await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();
  }
  const readContext=async()=>{const response=await read(`${route}/logistics/process-context`);expect(response.status()).toBe(200);return(await response.json() as ProcessContextResponse).data;};
  let context=await readContext();
  expect(context).not.toHaveProperty("mappings");
  expect(context.projectWorkAreas).toHaveLength(2);expect(context.projectWorkAreas!.every(a=>a.source==="project"&&a.occurrenceId===null&&a.processId===process.id)).toBe(true);
  expect(context.projectWorkAreas!.some(a=>a.processId===second.id)).toBe(false);
  const retired = await read(`${route}/logistics/targets`);
  expect(retired.status()).toBe(410);expect((await retired.json()).error.code).toBe("LOGISTICS_API_RETIRED");
  expect(readLegacyFixtureCounts(origin,project.publicId)).toEqual({targets:0,members:0,bindings:0,selectedMembers:0});
  const first=context.projectWorkAreas![0];
  expect(first.code).not.toBe("");
  for(const width of [390,768,1024,1440,1920]){
    await page.setViewportSize({width,height:1000});
    const geometry=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth}));
    expect(geometry.document).toBeLessThanOrEqual(geometry.viewport+1);
    const back = page.getByRole("button", { name: "탐색으로 돌아가기", exact: true });
    if (await back.isVisible()) await back.click();
    const treeWidth = await tree.evaluate(element => ({ scroll: element.scrollWidth, client: element.clientWidth }));
    expect(treeWidth.scroll).toBeLessThanOrEqual(treeWidth.client + 1);
    await info.attach(`issue-762-${width}px`, { body: await page.screenshot(), contentType: "image/png" });
  }
  await page.setViewportSize({width:1440,height:1000});
  await runMasterAction(page, first.name, "수정");
  dialog=page.getByRole("dialog",{name:"작업 구역 수정",exact:true});
  await dialog.getByLabel("작업 구역명",{exact:true}).fill("초안 보존");
  await page.keyboard.press("Escape");
  const discard=page.getByRole("dialog",{name:"작업 구역 변경 내용 버리기",exact:true});
  await expect(discard).toBeVisible();await discard.getByRole("button",{name:"계속 편집",exact:true}).click();
  await expect(dialog.getByLabel("작업 구역명",{exact:true})).toHaveValue("초안 보존");
  await dialog.getByLabel("작업 구역명",{exact:true}).fill("수정 구역");
  await dialog.getByLabel("활성",{exact:true}).uncheck();
  await dialog.getByRole("button",{name:"저장",exact:true}).click();await expect(dialog).toHaveCount(0);
  const inactive = tree.getByRole("treeitem", { name: /수정 구역.*비활성/ });
  await expect(inactive).toBeVisible();
  await runMasterAction(page, /수정 구역.*비활성/, "삭제");
  await page.getByRole("dialog",{name:"작업 구역 삭제 확인",exact:true}).getByRole("button",{name:"삭제 확인",exact:true}).click();
  await expect(inactive).toHaveCount(0);
  context=await readContext();expect(context.projectWorkAreas).toHaveLength(1);
  expect((await snapshot()).logistics!.processes[0].id).toBe(process.id);
  await processRow.click();
  await openWorkspaceView(page,"schedule");
  await expect(page.locator(".project-gantt-frame")).toHaveAttribute("data-project-gantt-instance",instance!);
  await openWorkspaceView(page,"processes");
  await expect(processRow).toHaveAttribute("aria-selected","true");
  const readonlyContext=await browser.newContext();
  try {
    const readonly=await readonlyContext.newPage();
    await readonly.goto(`${origin}/projects/${project.publicId}`);
    await openWorkspaceView(readonly,"processes");
    const node = readonly.getByRole("treeitem", { name: firstProcessName, exact: true });
    await node.focus();
    await node.press("Shift+F10");
    await expect(readonly.getByRole("menuitem", { name:"작업 구역 추가",exact:true })).toHaveCount(0);
  } finally { await readonlyContext.close(); }
  expect(legacyRequests).toEqual([]);
  const persisted=(await readContext()).projectWorkAreas;
  await restartIsolatedApplication();
  await page.reload();await openWorkspaceView(page,"processes");
  expect((await readContext()).projectWorkAreas).toEqual(persisted);
  expect((await snapshot()).logistics!.processes.map(p=>p.id).sort()).toEqual([process.id,second.id].sort());
  await secondRow.click();
  await expect(page.getByRole("region", { name: secondProcessName })).toContainText("WorkArea 미지정");
});

test("#762 direct 구역 Task·설비 소비자 저장 및 412/pending 초안 보호",async({page,isolatedApplication:origin,observeIsolatedApi})=>{
  test.setTimeout(150_000);
  page.setDefaultTimeout(10_000);
  const headers={Origin:origin};
  const created=await page.request.post(`${origin}/api/projects`,{headers,data:{name:"직접 구역 소비자",description:"",ownerName:"E2E",editPassword:"EditPwd1234!"}});
  expect(created.status()).toBe(201);
  const project=(await created.json() as CreateProjectResponse).data.project;
  const route=`/api/projects/${project.publicId}`;
  const api=`${origin}${route}`;
  const read= (path:string)=>observedReadOnlyGet(observeIsolatedApi,path,()=>
    page.request.get(`${origin}${path}`,{headers:{Connection:"close"}}));
  const snapshot=async()=>{const r=await read(route);expect(r.status()).toBe(200);return(await r.json() as ProjectSnapshotResponse).data;};
  const mutate=async(path:string,data:unknown)=>{const s=await snapshot();const r=await page.request.post(`${api}${path}`,{headers:{...headers,"If-Match":`"${s.project.revision}"`},data});expect(r.ok(),await r.text()).toBe(true);return r.json();};
  let result=await mutate("/logistics/processes",{name:"조립"});
  const process=result.data.logistics.processes[0];
  result=await mutate(`/logistics/processes/${process.id}/work-areas`,{name:"A구역"});
  const response=await read(`${route}/logistics/process-context`);expect(response.status()).toBe(200);const context=(await response.json() as ProcessContextResponse).data;
  const area=context.projectWorkAreas![0];
  const taskResult=await mutate("/tasks",{name:"구역 작업",type:"task",start:"2026-10-22",duration:2,progress:0});
  const task=taskResult.data.tasks.find((t:{name:string})=>t.name==="구역 작업");
  await page.goto(`${origin}/projects/${project.publicId}`);
  await openWorkspaceView(page,"equipment");
  await runMasterAction(page, "A구역", "신규 설비 등록");
  let dialog = page.getByRole("dialog", { name: "신규 설비 등록", exact: true });
  await expect(dialog.getByText("소속 WorkArea: 조립 / A구역", { exact: true })).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "설비명 (한국어) *", exact: true })).toBeFocused();
  await dialog.getByLabel(/설비명/).fill("직접 구역 설비");
  await dialog.getByLabel(/설비 코드/).fill("E-DIRECT");
  await dialog.getByLabel(/설비 유형/).selectOption("amr");
  await dialog.getByLabel("관리 단위").selectOption("fleet");
  await dialog.getByRole("spinbutton", { name: /수량/ }).fill("10");
  const createRequest = page.waitForRequest(request => request.method() === "POST" && request.url() === `${api}/logistics/equipment`);
  await dialog.getByRole("button", { name: "저장", exact: true }).click();
  expect((await createRequest).postDataJSON()).toMatchObject({ workAreaLinks: [{ processId: process.id, workAreaId: area.id }] });
  await expect(dialog).toHaveCount(0);
  await runMasterAction(page, "직접 구역 설비", "설비 수정");
  dialog = page.getByRole("dialog", { name: "설비 수정", exact: true });
  await expect(dialog.getByText(/소속 WorkArea|연결 WorkArea/)).toHaveCount(0);
  await dialog.getByLabel("모델명", { exact: true }).fill("MODEL-UPDATED");
  await dialog.getByRole("button", { name: "저장", exact: true }).click();
  const editRequest = page.waitForRequest(request => request.method() === "PATCH" && request.url().startsWith(`${api}/logistics/equipment/`));
  await page.getByRole("dialog", { name: "공유 인스턴스 변경 확인", exact: true }).getByRole("button", { name: "공유 사용처 확인 후 원본 저장", exact: true }).click();
  const edit = (await editRequest).postDataJSON();
  expect(edit).not.toHaveProperty("workAreaLinks");
  expect(edit).not.toHaveProperty("workAreaIds");
  await expect(dialog).toHaveCount(0);
  expect((await snapshot()).logistics!.equipment[0]).toMatchObject({ model: "MODEL-UPDATED", quantity: 10, workAreaLinks: [{ processId: process.id, workAreaId: area.id }] });
  await openWorkspaceView(page,"schedule");
  await page.locator(".project-gantt-widget .wx-row",{hasText:"구역 작업"}).first().getByText("구역 작업",{exact:true}).click({button:"right"});
  await chooseTaskInformation(page);
  dialog=page.getByRole("dialog",{name:"작업 정보",exact:true});
  await dialog.getByRole("tab",{name:/물류 연결/}).click();
  const editor=dialog.getByRole("region",{name:"직접 공정·작업 구역",exact:true});
  await editor.getByRole("checkbox",{name:/^조립 /}).check();
  await editor.getByRole("checkbox",{name:/^A구역 /}).check();
  await editor.getByRole("button",{name:"직접 공정·작업 구역 저장",exact:true}).click();
  await expect.poll(async()=>{const r=await read(`${route}/tasks/${task.taskId}/process-context`);expect(r.status()).toBe(200);return(await r.json()).data.context.workAreaLinks;}).toEqual([{processId:process.id,workAreaId:area.id,scope:"self"}]);
  await dialog.getByRole("button",{name:"작업 편집기 닫기",exact:true}).click();await expect(dialog).toHaveCount(0);
  await openWorkspaceView(page,"unified");
  const dashboard=page.getByTestId("wbs-view-dashboard").filter({visible:true});
  await expect(dashboard).toHaveAttribute("data-ready","true");
  await openWbsViewControls(dashboard);
  const composer=dashboard.locator("details").filter({has:page.locator("summary").filter({hasText:/^조회 구성$/})});
  await composer.locator("summary").click();
  await composer.getByRole("button",{name:"공정 → WorkArea → 설비 / 물류 시스템 → 리소스",exact:true}).click();
  await composer.getByRole("button",{name:"적용",exact:true}).click();
  await expect(dashboard).toHaveAttribute("data-ready","true");
  await dashboard.locator(`tr[data-dimension="process"][data-entity-id="${process.id}"]`).getByRole("button",{name:/하위 펼치기$/}).click();
  const original=dashboard.locator(`tr[data-dimension="workArea"][data-entity-id="${area.id}"]`).getByRole("button",{name:"원본",exact:true});
  await original.click();
  dialog=page.getByRole("dialog",{name:"작업 구역 수정",exact:true});
  await expect(dialog.locator("form")).toHaveAttribute("data-project-workarea-id",area.id);
  await expect(dialog.locator("form")).toHaveAttribute("data-project-process-id",process.id);
  await expect(dialog.getByLabel("작업 구역명",{exact:true})).toHaveValue("A구역");
  await dialog.getByRole("button",{name:"취소",exact:true}).click();await expect(dialog).toHaveCount(0);
  await expect(original).toBeFocused();
  await openWorkspaceView(page,"processes");
  await runMasterAction(page, "A구역", "수정");
  dialog=page.getByRole("dialog",{name:"작업 구역 수정",exact:true});
  await dialog.getByLabel("작업 구역명",{exact:true}).fill("412 보존 초안");
  let release!:()=>void;let writes=0;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  const pattern=`**/api/projects/${project.publicId}/logistics/work-areas/${area.id}`;
  await page.route(pattern,async route=>{if(route.request().method()!=="PATCH")return route.continue();writes++;await gate;await route.fulfill({status:412,json:{error:{code:"REVISION_MISMATCH"}}});});
  await dialog.getByRole("button",{name:"저장",exact:true}).click();
  await expect(dialog.getByRole("button",{name:"저장",exact:true})).toBeDisabled();
  await page.keyboard.press("Escape");await page.keyboard.press("Escape");await expect(dialog).toBeVisible();
  expect(writes).toBe(1);release();
  await expect(dialog).toContainText("초안을 보존");
  await expect(dialog.getByLabel("작업 구역명",{exact:true})).toHaveValue("412 보존 초안");
  await expect(dialog.getByRole("button",{name:"저장",exact:true})).toBeDisabled();
  await page.unroute(pattern);
  await dialog.getByRole("button",{name:"취소",exact:true}).click();
  await page.getByRole("dialog",{name:"작업 구역 변경 내용 버리기",exact:true}).getByRole("button",{name:"변경 내용 버리기",exact:true}).click();
  await page.getByRole("button", { name: "다시 조회", exact: true }).click();
  await expect(page.getByRole("button", { name: "다시 조회", exact: true })).toHaveCount(0);
  await runMasterAction(page, "A구역", "수정");
  dialog=page.getByRole("dialog",{name:"작업 구역 수정",exact:true});
  await dialog.getByLabel("작업 구역명",{exact:true}).fill("연결 오류 초안");
  await page.route(pattern,route=>route.request().method()==="PATCH"?route.abort("failed"):route.continue());
  await dialog.getByRole("button",{name:"저장",exact:true}).click();
  await expect(dialog).toContainText("저장 결과가 불확실");
  await expect(dialog.getByLabel("작업 구역명",{exact:true})).toHaveValue("연결 오류 초안");
  await expect(dialog.getByRole("button",{name:"저장",exact:true})).toBeDisabled();
  await page.unroute(pattern);
  expect((await snapshot()).logistics!.equipment[0].quantity).toBe(10);
});

test("#931 통합 탐색 · 빈 유형 · 교차 구역 Fleet · 실제 HTTP 저장", async ({ page, browser, isolatedApplication: origin, observeIsolatedApi }, info) => {
  test.setTimeout(180_000);
  const headers = { Origin: origin };
  const created = await page.request.post(`${origin}/api/projects`, {
    headers, data: { name: "통합 기준정보 예제", description: "", ownerName: "E2E", editPassword: "EditPwd1234!" },
  });
  expect(created.status()).toBe(201);
  const initial = (await created.json() as CreateProjectResponse).data.project;
  const projectPath = `/api/projects/${initial.publicId}`;
  const base = `${origin}${projectPath}/logistics`;
  const read = (path: string) => observedReadOnlyGet(observeIsolatedApi, path, () =>
    page.request.get(`${origin}${path}`, { headers: { Connection: "close" } }));
  const context = async () => {
    const response = await read(`${projectPath}/logistics/process-context`);
    expect(response.status()).toBe(200);
    return (await response.json() as ProcessContextResponse).data;
  };
  let revision = initial.revision;
  async function add(suffix: string, data: Record<string, unknown>) {
    const response = await page.request.post(`${base}${suffix}`, {
      headers: { ...headers, "If-Match": `"${revision}"` }, data,
    });
    expect(response.status()).toBe(201);
    const { data: result } = await response.json() as { data: { project: { revision: number }; operation: { targetPublicId: string } } };
    revision = result.project.revision;
    return result.operation.targetPublicId;
  }
  const parent = await add("/processes", { name: "전극 공정" });
  const child = await add("/processes", { name: "코팅 공정", parentProcessId: parent });
  const areaA = await add(`/processes/${child}/work-areas`, { name: "코팅 A구역" });
  const areaB = await add(`/processes/${parent}/work-areas`, { name: "코팅 B구역" });
  const processContext = await context();
  const equipmentId = await add("/equipment", {
    code: "SYNTH-FLEET", name: "원자재 이송 Fleet", processId: null, equipmentType: "amr",
    managementUnit: "fleet", quantity: 10, model: "SYN-MODEL",
    workAreaLinks: [{ processId: child, workAreaId: areaA }, { processId: parent, workAreaId: areaB }],
    processCatalogRevision: processContext.processCatalogRevision,
  });
  const requests: string[] = [];
  page.on("request", request => {
    if (["POST", "PATCH", "PUT", "DELETE"].includes(request.method()) && request.url().startsWith(`${origin}${projectPath}`)) requests.push(request.method());
  });
  await page.goto(`${origin}/projects/${initial.publicId}?screen=master.equipment`);
  const tablist = page.getByRole("tablist", { name: "기준정보 보기" });
  await expect(tablist.getByRole("tab")).toHaveCount(3);
  await expect(tablist.getByRole("tab", { name: "공정·설비 관리" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#panel-processes,#panel-equipment")).toHaveCount(0);
  const tree = page.getByRole("tree");
  const root = tree.getByRole("treeitem", { name: "프로젝트 전체", exact: true });
  await expect(root).toBeVisible();
  await expect(page.locator("dd").filter({ hasText: /^10$/ })).toHaveCount(1);
  await info.attach("931-overview", { body: await page.screenshot(), contentType: "image/png" });
  await expandMasterTree(page);
  await expect(tree.getByRole("treeitem", { name: "원자재 이송 Fleet", exact: true })).toHaveCount(3);
  const area = tree.getByRole("treeitem", { name: "코팅 A구역", exact: true });
  await area.click();
  await expect(page.getByRole("heading", { name: "코팅 A구역", exact: true })).toBeVisible();
  await info.attach("931-area", { body: await page.screenshot(), contentType: "image/png" });
  await area.focus();
  await area.press("Shift+F10");
  const menu = page.getByRole("menu", { name: "항목 작업", exact: true });
  await expect(menu.getByRole("menuitem", { name: "설비 유형 추가" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(area).toBeFocused();
  const process = tree.getByRole("treeitem", { name: "코팅 공정", exact: true });
  await process.click({ button: "right" });
  await expect(menu.getByRole("menuitem", { name: "하위 공정 추가" })).toBeVisible();
  await info.attach("931-process-menu", { body: await page.screenshot(), contentType: "image/png" });
  await page.keyboard.press("Escape");
  const search = page.getByRole("searchbox", { name: "이름, 코드 또는 ID 검색" });
  await search.fill(equipmentId);
  await expect(tree.getByRole("treeitem", { name: "원자재 이송 Fleet" })).toHaveCount(3);
  await expect(tree.getByText(equipmentId, { exact: true })).toHaveCount(0);
  await tree.getByRole("treeitem", { name: "원자재 이송 Fleet" }).first().click();
  await expect(page.getByRole("heading", { name: "원자재 이송 Fleet" })).toBeVisible();
  await expect(page.getByRole("button", { name: "전극 공정 / 코팅 공정 / 코팅 A구역" })).toBeVisible();
  const equipmentHeading = page.getByRole("heading", { name: "원자재 이송 Fleet" });
  const selectedEquipment = tree.getByRole("treeitem", { name: "원자재 이송 Fleet", selected: true });
  await selectedEquipment.press("Shift+F10");
  await menu.getByRole("menuitem", { name: "식별 정보" }).click();
  const identity = page.getByRole("dialog", { name: "원자재 이송 Fleet", exact: true });
  await expect(identity.getByLabel("ID", { exact: true })).toHaveValue(equipmentId);
  await page.keyboard.press("Escape");
  await expect(selectedEquipment).toBeFocused();
  await captureSyntheticUiEvidence(page, info, {
    issue: 931, acceptanceCriteria: ["AC03", "AC05", "AC07"], state: "equipment-id-and-density",
    fixture: "issue-931-cross-area-fleet", fixtureData: { areas: 2, aliases: 3, distinctEquipment: 1, quantity: 10 }, locale: "ko",
    flow: { id: "equipment-identity", steps: ["reveal canonical aliases", "open requested identifiers with keyboard", "restore focus"], outcome: "PASS" },
    checks: [{ ac: "AC07", designRef: "DESIGN.md", measurement: "tree item CSS height", expected: 34,
      actual: (await selectedEquipment.boundingBox())!.height, tolerance: 1, outcome: "PASS" }],
    elements: [{ name: "equipment", locator: equipmentHeading }, { name: "selected-treeitem", locator: selectedEquipment }],
  });
  await search.clear();
  expect(requests).toEqual([]);
  await area.click({ button: "right" });
  await menu.getByRole("menuitem", { name: "설비 유형 추가" }).click();
  const dialog = page.getByRole("dialog", { name: "설비 유형 추가" });
  await dialog.getByRole("combobox", { name: "설비 유형" }).selectOption("stocker");
  await info.attach("931-type-picker", { body: await page.screenshot(), contentType: "image/png" });
  await dialog.getByRole("button", { name: "확인", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect((await context()).projectWorkAreas?.find(item => item.id === areaA)?.equipmentTypes?.map(type => type.code)).toContain("stocker");
  expect(requests).toEqual(["POST"]);
  await page.reload();
  await expect(tree.getByRole("treeitem", { name: "코팅 A구역" })).toBeVisible();
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(documentWidth).toBeLessThanOrEqual(width + 1);
    const rect = await tree.boundingBox();
    expect(rect?.width).toBeGreaterThan(0);
    await captureSyntheticUiEvidence(page, info, {
      issue: 931, acceptanceCriteria: ["AC07"], state: `tree-${width}`,
      fixture: "issue-931-cross-area-fleet", fixtureData: { areas: 2, aliases: 3, width }, locale: "ko",
      flow: { id: "navigation-geometry", steps: ["reload selection and expansion", "resize the viewport", "measure document and tree"], outcome: "PASS" },
      checks: [{ ac: "AC07", designRef: "DESIGN.md", measurement: "document overflow", expected: 0,
        actual: Math.max(0, documentWidth - width), tolerance: 1, outcome: "PASS" }],
      elements: [{ name: "tree", locator: tree }],
    });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await runMasterAction(page, /Stocker/, "신규 설비 등록");
  const equipmentEditor = page.getByRole("dialog", { name: "신규 설비 등록", exact: true });
  await expect(equipmentEditor.getByText("소속 WorkArea: 코팅 공정 / 코팅 A구역", { exact: true })).toBeVisible();
  await expect(equipmentEditor.getByRole("checkbox", { name: /코팅 A구역/ })).toHaveCount(0);
  const seededType = equipmentEditor.getByRole("combobox", { name: /설비 유형/ });
  await expect(seededType).toHaveValue("stocker");
  await expect(seededType).toBeDisabled();
  await equipmentEditor.getByRole("combobox", { name: "주 관리 공정 (선택)" }).selectOption("");
  await equipmentEditor.getByRole("textbox", { name: /설비 코드/ }).fill("SYN-STOCKER");
  await equipmentEditor.getByRole("textbox", { name: /설비명/ }).fill("코팅 보관 설비");
  await equipmentEditor.getByRole("button", { name: "저장", exact: true }).click();
  await expect(equipmentEditor).toHaveCount(0);
  const projectRead = await read(projectPath);
  expect(projectRead.status()).toBe(200);
  const saved = (await projectRead.json() as ProjectSnapshotResponse).data.logistics?.equipment.find(item => item.code === "SYN-STOCKER");
  expect(saved).toMatchObject({ processId: null, equipmentType: "stocker", quantity: 1,
    workAreaLinks: [{ processId: child, workAreaId: areaA }] });

  const touch = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 900 } });
  try {
    const touchPage = await touch.newPage();
    await touchPage.goto(`${origin}/projects/${initial.publicId}?screen=master.logistics`);
    for (const locale of ["ko", "en", "vi"] as const) {
      await touchPage.locator(".header-locale-selector select").selectOption(locale);
      await expect(touchPage.locator("html")).toHaveAttribute("lang", locale);
      for (const width of [390, 768, 1024, 1440, 1920]) {
        await touchPage.setViewportSize({ width, height: 900 });
        const node = touchPage.getByRole("treeitem").first();
        const bounds = await node.boundingBox();
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
        expect(await touchPage.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
        await captureSyntheticUiEvidence(touchPage, info, {
          issue: 931, acceptanceCriteria: ["AC07"], state: `touch-${locale}-${width}`,
          fixture: "issue-931-cross-area-fleet", fixtureData: { areas: 2, distinctEquipment: 2, width, locale, pointer: "coarse" }, locale,
          flow: { id: "touch-geometry", steps: ["open a read-only touch context", "switch locale", "measure tree controls"], outcome: "PASS" },
          checks: [{ ac: "AC07", designRef: "DESIGN.md", measurement: "touch tree item height", expected: 44,
            actual: bounds!.height, tolerance: 1, outcome: "PASS" }],
          elements: [{ name: "root-treeitem", locator: node }],
        });
      }
    }
  } finally {
    await touch.close();
  }

});

test("#932 shares and unlinks the existing equipment UUID even with a direct Task reference", async ({ page, browser, isolatedApplication: origin }, info) => {
  test.setTimeout(180_000);
  const headers = { Origin: origin };
  const created = await page.request.post(`${origin}/api/projects`, {
    headers, data: { name: "Shared equipment example", description: "", ownerName: "E2E", editPassword: "EditPwd1234!" },
  });
  expect(created.status()).toBe(201);
  const project = (await created.json() as CreateProjectResponse).data.project;
  const endpoint = `${origin}/api/projects/${project.publicId}`;
  let revision = project.revision;
  async function mutate(path: string, data: unknown, method = "POST") {
    const response = await page.request.fetch(`${endpoint}${path}`, {
      method, headers: { ...headers, "If-Match": `"${revision}"` }, data,
    });
    expect(response.ok(), await response.text()).toBe(true);
    const result = (await response.json()).data;
    revision = result.project.revision;
    return result;
  }
  async function read() {
    const response = await page.request.get(endpoint);
    expect(response.status()).toBe(200);
    return (await response.json() as ProjectSnapshotResponse).data.logistics!;
  }
  const processA = (await mutate("/logistics/processes", { name: "조립" })).operation.targetPublicId;
  const processB = (await mutate("/logistics/processes", { name: "검사" })).operation.targetPublicId;
  const areaA = (await mutate(`/logistics/processes/${processA}/work-areas`, { name: "조립 A구역" })).operation.targetPublicId;
  const areaA2 = (await mutate(`/logistics/processes/${processA}/work-areas`, { name: "조립 B구역" })).operation.targetPublicId;
  const areaB = (await mutate(`/logistics/processes/${processB}/work-areas`, { name: "검사 A구역" })).operation.targetPublicId;
  const context = await page.request.get(`${endpoint}/logistics/process-context`);
  expect(context.status()).toBe(200);
  const { processCatalogRevision } = (await context.json() as ProcessContextResponse).data;
  const areaLinks = [{ processId: processA, workAreaId: areaA }, { processId: processA, workAreaId: areaA2 }];
  const equipment = (await mutate("/logistics/equipment", {
    name: "공유 시험 설비", code: "SYN-FLEET", processId: null, equipmentType: "amr",
    managementUnit: "fleet", quantity: 10, model: "FLEET-10", workAreaLinks: areaLinks, processCatalogRevision,
    translations: { vi: "Thiết bị vận chuyển linh kiện giữa khu vực lắp ráp, kiểm tra và bàn giao trong ca sản xuất" },
  })).logistics.equipment[0];
  const unit = (await mutate("/logistics/equipment", {
    name: "공유 시험 설비", code: "SYN-UNIT", processId: processB, equipmentType: "amr", model: "UNIT-1", managementUnit: "unit", quantity: 1,
  })).logistics.equipment.find((item: { code: string }) => item.code === "SYN-UNIT");
  await mutate("/logistics/equipment", {
    name: "활성 유형 제외 예제", code: "SYN-OTHER", equipmentType: "stocker", model: "STOCKER-01", managementUnit: "unit", quantity: 1,
  });
  await mutate("/logistics/equipment", {
    name: "비활성 예제", code: "SYN-INACTIVE", equipmentType: "amr", active: false, managementUnit: "unit", quantity: 1,
  });
  await mutate(`/logistics/work-areas/${areaB}/equipment-types`, { code: "amr" });
  const tasks = (await mutate("/tasks", { name: "원본 설비 참조", type: "task", start: "2026-11-30", duration: 1, progress: 0 })).tasks;
  const taskId = tasks.find((task: { name: string }) => task.name === "원본 설비 참조").taskId;
  await mutate(`/tasks/${taskId}/logistics-links`, { equipmentLinks: [{ equipmentId: equipment.id, scope: "self" }], systemLinks: [] }, "PUT");
  const original = await read();
  const url = `${origin}/projects/${project.publicId}?screen=master.logistics`;
  await page.goto(url);
  const tree = page.getByRole("tree");
  const search = page.getByRole("searchbox", { name: "이름, 코드 또는 ID 검색" });
  const buttonName = "기존 설비 공유 연결";
  const menu = page.getByRole("menu", { name: "항목 작업" });
  const link = page.getByRole("dialog", { name: buttonName });
  const pickerSearch = link.getByRole("searchbox");
  const share = link.getByRole("button", { name: "공유 연결", exact: true });
  const equipmentRows = tree.getByRole("treeitem", { name: equipment.name, exact: true });
  await search.fill(equipment.id);
  await expect(equipmentRows).toHaveCount(3);
  await expect(equipmentRows.and(tree.locator('[aria-describedby]'))).toHaveCount(0);
  await equipmentRows.first().click();
  await expect(page.getByText("한 공정 내 2개 구역", { exact: true })).toBeVisible();
  await search.clear();

  const openShare = async (actor: Page = page, locale: "ko" | "en" | "vi" = "ko", coarse = false) => {
    const label = (key: string) => translate(locale, key);
    await expandMasterTree(actor, locale, coarse);
    const area = actor.getByRole("treeitem", { name: "검사 A구역", exact: true });
    await area.press("ArrowRight");
    const typeRow = actor.getByRole("treeitem", { name: /^AMR/ }).and(actor.locator(":focus"));
    await expect(typeRow).toBeVisible();
    if (coarse) await typeRow.locator("..").getByRole("button", { name: /AMR/ }).tap();
    else await actor.keyboard.press("Shift+F10");
    const commands = actor.getByRole("menu", { name: label("항목 작업") });
    await expect(commands.getByRole("menuitem", { name: label("신규 설비 등록"), exact: true })).toBeVisible();
    const command = commands.getByRole("menuitem", { name: label(buttonName), exact: true });
    if (coarse) await command.tap();
    else await command.click();
    const picker = actor.getByRole("dialog", { name: label(buttonName), exact: true });
    await expect(picker.getByRole("searchbox")).toBeFocused();
    return picker;
  };
  await openShare();
  await expect(link.getByText("검사 / 검사 A구역 / AMR")).toBeVisible();
  await expect(link.getByRole("radio")).toHaveCount(2);
  await expect(link.getByText("SYN-UNIT", { exact: false })).toBeVisible();
  await expect(link.getByText(equipment.id, { exact: false })).toHaveCount(0);
  await expect(share).toBeDisabled();
  await pickerSearch.fill("no-match");
  await expect(link.getByRole("status").filter({ hasText: "검색 결과가 없습니다." })).toBeVisible();
  await pickerSearch.fill(equipment.id);
  await link.getByRole("radio", { name: /FLEET-10/ }).check();
  await expect(link.getByText(/조립 \/ 조립 A구역/)).toBeVisible();

  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let writes = 0;
  let hold = true;
  const mutation = `**/api/projects/${project.publicId}/logistics/equipment/${equipment.id}`;
  await page.route(mutation, async route => {
    if (route.request().method() !== "PATCH") return route.continue();
    writes += 1;
    if (hold) await gate;
    await route.continue();
  });
  try {
    const response = page.waitForResponse(value => value.url() === `${endpoint}/logistics/equipment/${equipment.id}` && value.request().method() === "PATCH");
    await share.click();
    await expect(link.getByRole("button", { name: "저장 중…" })).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(link).toBeVisible();
    release();
    expect((await response).status()).toBe(200);
    await expect(link).toHaveCount(0);
  } finally { hold = false; release(); }
  expect(writes).toBe(1);
  const updated = await read();
  expect(updated.equipment.find(item => item.id === equipment.id)).toMatchObject({ processId: null, quantity: 10 });
  expect(updated.equipment.find(item => item.id === equipment.id)?.workAreaLinks).toEqual(expect.arrayContaining([
    ...areaLinks, { processId: processB, workAreaId: areaB },
  ]));
  expect(updated.equipment.map(item => item.id)).toEqual(original.equipment.map(item => item.id));
  expect(updated.taskEquipmentLinks).toEqual(original.taskEquipmentLinks);

  await openShare();
  await pickerSearch.fill(equipment.id);
  await expect(link.getByText("이 구역에 이미 연결된 설비입니다.")).toBeVisible();
  await pickerSearch.fill(unit.id);
  await link.getByRole("radio", { name: /UNIT-1/ }).check();
  await share.click();
  await expect(link).toHaveCount(0);
  const unitAfter = (await read()).equipment.find(item => item.id === unit.id);
  expect(unitAfter).toMatchObject({ quantity: 1, workAreaLinks: [{ processId: processB, workAreaId: areaB }] });

  await search.fill(equipment.id);
  const sharedRows = equipmentRows.and(tree.locator('[aria-describedby]'));
  await expect(sharedRows).toHaveCount(3);
  await expect(sharedRows.first()).toHaveAccessibleDescription("공유 설비");
  await sharedRows.first().click();
  await expect(page.getByText("공유 설비 · 2개 공정", { exact: true })).toBeVisible();
  const usageLink = page.getByRole("button", { name: "검사 / 검사 A구역", exact: true });
  await usageLink.click();
  const selected = sharedRows.and(tree.locator('[aria-selected="true"]'));
  await expect(search).toHaveValue("");
  await expect(selected).toBeFocused();
  await expect(usageLink).toHaveAttribute("aria-current", "location");
  await captureSyntheticUiEvidence(page, info, {
    issue: 932, acceptanceCriteria: ["AC03", "AC06"], state: "shared-usage",
    fixture: "issue-932-shared-equipment", fixtureData: { areas: 3, processCount: 2, quantity: 10 }, locale: "ko",
    flow: { id: "reveal-usage", steps: ["filter by UUID", "select an alias", "reveal another usage path"], outcome: "PASS" },
    checks: [{ ac: "AC06", designRef: "DESIGN.md", measurement: "mouse tree row", expected: 34, actual: (await selected.boundingBox())!.height, tolerance: 1, outcome: "PASS" }],
    elements: [{ name: "selected-equipment", locator: selected }, { name: "usage-link", locator: usageLink }],
  });

  await selected.press("Shift+F10");
  await menu.getByRole("menuitem", { name: "설비 원본 삭제" }).click();
  const removeOriginal = page.getByRole("dialog", { name: "설비 원본 삭제" });
  await removeOriginal.getByRole("button", { name: "삭제", exact: true }).click();
  await expect(removeOriginal.getByRole("alert")).toBeVisible();
  await removeOriginal.getByRole("button", { name: "취소", exact: true }).click();
  await expect(selected).toBeFocused();

  await selected.press("Shift+F10");
  await menu.getByRole("menuitem", { name: "이 구역 연결 해제" }).click();
  const unlink = page.getByRole("dialog", { name: "이 구역 연결 해제" });
  await unlink.getByRole("button", { name: "확인", exact: true }).click();
  await expect(unlink).toHaveCount(0);
  await expect(page.getByText("한 공정 내 2개 구역", { exact: true })).toBeVisible();
  const afterUnlink = await read();
  expect(afterUnlink.equipment.find(item => item.id === equipment.id)?.workAreaLinks).toEqual(expect.arrayContaining(areaLinks));
  expect(afterUnlink.equipment.find(item => item.id === equipment.id)?.workAreaLinks).toHaveLength(2);
  expect(afterUnlink.taskEquipmentLinks).toEqual(original.taskEquipmentLinks);

  await search.fill(unit.id);
  const unitRow = tree.getByRole("treeitem", { name: unit.name, exact: true });
  await expect(unitRow).toHaveCount(1);
  await unitRow.press("Shift+F10");
  await menu.getByRole("menuitem", { name: "이 구역 연결 해제", exact: true }).click();
  await unlink.getByRole("button", { name: "확인", exact: true }).click();
  await expect(unlink).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "선택 경로" }).getByRole("button", { name: "WorkArea 미지정" })).toBeVisible();
  expect((await read()).equipment.find(item => item.id === unit.id)).toMatchObject({ quantity: 1, workAreaLinks: [] });

  // A real concurrent revision change invalidates the existing draft.
  await openShare();
  await pickerSearch.fill(equipment.id);
  await link.getByRole("radio", { name: /FLEET-10/ }).check();
  const snapshotResponse = await page.request.get(endpoint);
  revision = (await snapshotResponse.json() as ProjectSnapshotResponse).data.project.revision;
  await mutate("/logistics/processes", { name: "동시 변경 공정" });
  const staleResponse = page.waitForResponse(response => response.url() === `${endpoint}/logistics/equipment/${equipment.id}` &&
    response.request().method() === "PATCH");
  await share.click();
  expect((await staleResponse).status()).toBe(412);
  await expect(link.getByRole("radio", { name: /FLEET-10/ })).toBeChecked();
  await expect(share).toBeDisabled();
  await expect(link.getByRole("alert").filter({ hasText: /변경|갱신/ }).first()).toBeVisible();
  await link.getByRole("button", { name: "취소", exact: true }).click();
  expect((await read()).equipment.find(item => item.id === equipment.id)?.workAreaLinks).toHaveLength(2);

  const profile = async (actor: Page, coarse: boolean) => {
    // First open both menus from the native tree, then exercise each locale in the
    // same authenticated fixture with its own pointer and viewport.
    await actor.goto(url);
    const actorTree = actor.getByRole("tree");
    for (const locale of ["ko", "en", "vi"] as const) {
      await actor.locator(".header-locale-selector select").selectOption(locale);
      await expect(actor.locator("html")).toHaveAttribute("lang", locale);
      const dialog = await openShare(actor, locale, coarse);
      const input = dialog.getByRole("searchbox");
      await input.fill("FLEET-10");
      const candidate = dialog.getByRole("radio", { name: /FLEET-10/ });
      await expect(candidate).toBeVisible();
      const trigger = dialog.getByRole("button", { name: translate(locale, "공유 연결"), exact: true });
      for (const width of [390, 768, 1024, 1440, 1920]) {
        await actor.setViewportSize({ width, height: 900 });
        const documentWidth = await actor.evaluate(() => document.documentElement.scrollWidth);
        const rowHeight = (await actor.locator('[role="treeitem"]').first().boundingBox())!.height;
        const inputHeight = (await input.boundingBox())!.height;
        const submitHeight = (await trigger.boundingBox())!.height;
        expect(documentWidth).toBeLessThanOrEqual(width + 1);
        expect(rowHeight).toBe(coarse ? 44 : 34);
        const dialogOverflow = await dialog.evaluate(element => element.scrollWidth - element.clientWidth);
        expect(dialogOverflow).toBeLessThanOrEqual(1);
        expect(inputHeight).toBeGreaterThanOrEqual(44);
        expect(submitHeight).toBeGreaterThanOrEqual(44);
        await captureSyntheticUiEvidence(actor, info, {
          issue: 932, acceptanceCriteria: ["AC02", "AC06"], state: `picker-${coarse ? "touch" : "mouse"}-${locale}-${width}`,
          fixture: "issue-932-shared-equipment", fixtureData: { candidates: 1, width, locale, coarse }, locale,
          flow: { id: "picker-geometry", steps: ["open the sharing dialog", "search by model", "measure the dialog controls"], outcome: "PASS" },
          checks: [
            { ac: "AC06", designRef: "DESIGN.md", measurement: "document overflow", expected: 0,
              actual: Math.max(0, documentWidth - width), tolerance: 1, outcome: "PASS" },
            { ac: "AC06", designRef: "DESIGN.md", measurement: "tree row height", expected: coarse ? 44 : 34,
              actual: rowHeight, tolerance: 0, outcome: "PASS" },
            { ac: "AC06", designRef: "DESIGN.md", measurement: "dialog overflow", expected: 0,
              actual: Math.max(0, dialogOverflow), tolerance: 1, outcome: "PASS" },
            { ac: "AC06", designRef: "DESIGN.md", measurement: "dialog control minimum height deficit", expected: 0,
              actual: Math.max(0, 44 - Math.min(inputHeight, submitHeight)), tolerance: 0, outcome: "PASS" },
          ],
          elements: [{ name: "picker", locator: dialog }, { name: "search-input", locator: input }, { name: "submit", locator: trigger }],
        });
      }
      await actor.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(actorTree).toBeVisible();
    }
  };
  await profile(page, false);
  const touch = await browser.newContext({
    hasTouch: true, viewport: { width: 390, height: 900 }, storageState: await page.context().storageState(),
  });
  try { await profile(await touch.newPage(), true); }
  finally { await touch.close(); }

  const readOnly = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 900 } });
  try {
    const touchPage = await readOnly.newPage();
    await touchPage.goto(url);
    await expandMasterTree(touchPage, "ko", true);
    const area = touchPage.getByRole("treeitem", { name: "검사 A구역" });
    await area.press("ArrowRight");
    await touchPage.getByRole("treeitem", { name: /^AMR/ }).and(touchPage.locator(":focus"))
      .locator("..").getByRole("button").tap();
    await expect(touchPage.getByRole("menu")).toBeVisible();
    await expect(touchPage.getByRole("menu").getByRole("menuitem", { name: buttonName })).toHaveCount(0);
    expect(await touchPage.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
  } finally { await readOnly.close(); }
});

test("#933 root overview and locale-first registration retain canonical values", async ({ page, browser, isolatedApplication: origin }, info) => {
  test.setTimeout(120_000);
  const headers = { Origin: origin };
  const created = await page.request.post(`${origin}/api/projects`, { headers, data: {
    name: "Project 933", description: "", ownerName: "E2E", editPassword: "EditPwd1234!",
  } });
  expect(created.status()).toBe(201);
  const project = (await created.json() as CreateProjectResponse).data.project;
  const api = `${origin}/api/projects/${project.publicId}`;
  await page.goto(`${origin}/projects/${project.publicId}?screen=master.equipment`);
  const locale = page.locator(".header-locale-selector select");
  const setLocaleForOpenDialog = async (value: "ko" | "en" | "vi") => {
    await page.evaluate(value => {
      const key = "mastergantt.ui.locale";
      localStorage.setItem(key, value);
      window.dispatchEvent(new StorageEvent("storage", { key, newValue: value }));
    }, value);
  };
  const summary = page.getByRole("definition").filter({ hasText: "0" });
  await expect(page.getByRole("heading", { name: "프로젝트 전체 개요", exact: true })).toBeVisible();
  await expect(summary).not.toHaveCount(0);
  await expect(page.getByRole("combobox", { name: "공정 필터", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "모두 펼치기", exact: true })).toHaveCount(0);

  await locale.selectOption("en");
  const enTree = await expandMasterTree(page, "en");
  const enRoot = enTree.getByRole("treeitem", { name: translate("en", "프로젝트 전체"), exact: true });
  await enRoot.press("Shift+F10");
  await page.getByRole("menuitem", { name: translate("en", "공정 추가"), exact: true }).click();
  const process = page.getByRole("dialog");
  const processName = process.getByRole("textbox", { name: "Process name (English) *", exact: true });
  await expect(processName).toBeFocused();
  await processName.fill("Assembly");
  await expect(process.locator("details[open]")).toHaveCount(0);
  await process.getByText("Names in other languages (optional)", { exact: true }).click();
  await expect(process.locator('input[lang="en"]')).toHaveCount(1);
  await process.getByLabel("한국어", { exact: true }).fill("조립");
  await expect(process.getByLabel("Tiếng Việt", { exact: true })).toHaveValue("");
  await setLocaleForOpenDialog("vi");
  await expect(process.getByRole("textbox", { name: "Tên công đoạn (English) *", exact: true })).toHaveValue("Assembly");
  await expect(process.getByLabel("한국어", { exact: true })).toHaveValue("조립");
  const processResponse = page.waitForResponse(response => response.request().method() === "POST" && response.url() === `${api}/logistics/processes`);
  await process.getByRole("button", { name: translate("vi", "저장"), exact: true }).click();
  const savedProcess = await processResponse;
  expect(savedProcess.status()).toBe(201);
  expect(savedProcess.request().postDataJSON()).toMatchObject({ name: "Assembly", translations: { ko: "조립" } });
  await expect(process).toHaveCount(0);
  await expect(page.getByRole("treeitem", { name: "Assembly", exact: true })).toBeVisible();

  await locale.selectOption("ko");
  await expect(page.getByRole("treeitem", { name: "조립", exact: true })).toBeVisible();
  await runMasterAction(page, "공정 미지정 설비", "설비 추가");
  const equipment = page.getByRole("dialog", { name: "설비 추가", exact: true });
  await expect(equipment.getByRole("textbox", { name: "설비명 (한국어) *", exact: true })).toBeFocused();
  await expect(equipment.getByText(/소속 WorkArea/)).toHaveCount(0);
  await equipment.getByLabel(/설비명/).fill("모터 원본");
  await equipment.getByLabel(/설비 코드/).fill("MOTOR-933");
  const equipmentResponse = page.waitForResponse(response => response.request().method() === "POST" && response.url() === `${api}/logistics/equipment`);
  await equipment.getByRole("button", { name: "저장", exact: true }).click();
  const savedEquipment = await equipmentResponse;
  expect(savedEquipment.status()).toBe(201);
  expect(savedEquipment.request().postDataJSON()).toMatchObject({ name: "모터 원본", processId: null, workAreaLinks: [] });
  expect(savedEquipment.request().postDataJSON()).not.toHaveProperty("translations");
  await expect(equipment).toHaveCount(0);
  const tree = await expandMasterTree(page);
  const root = tree.getByRole("treeitem", { name: "프로젝트 전체", exact: true });
  await root.click();
  const totals = page.locator('dl[aria-label="전체 기준정보 요약"]');
  await expect(totals.locator("div").filter({ hasText: "설비 원본 수" }).locator("dd")).toHaveText("1");
  await expect(totals.locator("div").filter({ hasText: "물리 수량" }).locator("dd")).toHaveText("1");
  await expect(page.getByRole("heading", { name: "범위 내 설비", exact: true })).toHaveCount(0);
  const search = page.getByRole("searchbox", { name: "이름, 코드 또는 ID 검색" });
  await search.fill("MOTOR-933");
  await expect(tree.getByRole("treeitem", { name: "모터 원본" })).toBeVisible();
  await expect(totals.locator("div").filter({ hasText: "설비 원본 수" }).locator("dd")).toHaveText("1");
  await root.press("Shift+F10");
  const collapse = page.getByRole("menuitem", { name: "모두 접기", exact: true });
  await expect(collapse).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(root).toBeFocused();
  await search.clear();
  await root.press("Shift+F10");
  const font = (element: HTMLElement) => {
    const computed = getComputedStyle(element);
    return [computed.fontFamily, computed.fontSize, computed.lineHeight];
  };
  expect(await collapse.evaluate(font)).toEqual(await root.evaluate(font));
  await collapse.click();
  await expect(tree.getByRole("treeitem", { name: "모터 원본" })).toHaveCount(0);
  await page.getByRole("button", { name: "조립", exact: true }).click();
  await expect(tree.getByRole("treeitem", { name: "조립", selected: true, exact: true })).toBeVisible();

  const profile = async (actor: Page, coarse: boolean) => {
    const actorLocale = actor.locator(".header-locale-selector select");
    for (const language of ["ko", "en", "vi"] as const) {
      const label = (key: string) => translate(language, key);
      await actorLocale.selectOption(language);
      for (const width of [390, 768, 1024, 1440, 1920]) {
        await actor.setViewportSize({ width, height: 850 });
        const actorTree = await expandMasterTree(actor, language, coarse);
        const actorRoot = actorTree.getByRole("treeitem", { name: label("프로젝트 전체"), exact: true });
        if (coarse) await actorRoot.locator("..").getByRole("button").tap();
        else await actorRoot.press("Shift+F10");
        const menuItem = actor.getByRole("menuitem", { name: label("모두 펼치기"), exact: true });
        expect(await menuItem.evaluate(font)).toEqual(await actorRoot.evaluate(font));
        expect(await menuItem.evaluate(font)).toEqual(expect.arrayContaining(["14px", "20px"]));
        expect((await menuItem.boundingBox())!.height).toBeGreaterThanOrEqual(coarse ? 44 : 34);
        const rowBounds = (await actorRoot.boundingBox())!;
        expect(rowBounds.height).toBe(coarse ? 44 : 34);
        await actor.keyboard.press("Escape");
        const group = actorTree.getByRole("treeitem", { name: label("공정 미지정 설비"), exact: true });
        if (coarse) await group.locator("..").getByRole("button").tap();
        else await group.press("Shift+F10");
        const add = actor.getByRole("menuitem", { name: label("설비 추가"), exact: true });
        if (coarse) await add.tap();
        else await add.click();
        const dialog = actor.getByRole("dialog", { name: label("설비 추가"), exact: true });
        const inputs = dialog.getByRole("textbox");
        const name = inputs.first();
        const code = inputs.nth(1);
        const save = dialog.getByRole("button", { name: label("저장"), exact: true });
        await expect(name).toBeFocused();
        const [nameBox, codeBox, saveBox, dialogBox] = await Promise.all([name.boundingBox(), code.boundingBox(), save.boundingBox(), dialog.boundingBox()]);
        expect(nameBox!.height).toBeGreaterThanOrEqual(44);
        expect(saveBox!.height).toBeGreaterThanOrEqual(44);
        if (width <= 768) expect(codeBox!.y).toBeGreaterThan(nameBox!.y);
        else expect(codeBox!.x).toBeGreaterThan(nameBox!.x);
        const overflow = await actor.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(overflow).toBeLessThanOrEqual(1);
        expect(dialogBox!.width).toBeLessThanOrEqual(width);
        expect(saveBox!.y + saveBox!.height).toBeLessThanOrEqual(850);
        if (width === (coarse ? 390 : 1440) && language === (coarse ? "vi" : "ko")) {
          const visibleInternalId = await actor.getByText(project.publicId, { exact: true }).filter({visible:true}).count();
          expect(visibleInternalId).toBe(0);
          await captureSyntheticUiEvidence(actor, info, {
            issue: 933, acceptanceCriteria: ["AC04", "AC06", "AC07"], state: coarse ? "registration-touch-vi-390" : "registration-mouse-ko-1440",
            fixture: "issue-933-locale-registration", fixtureData: { coarse, language, width }, locale: language,
            flow: { id: "equipment-registration-geometry", steps: ["open root menu", "compare tree and menu type", "measure equipment dialog", "check hidden identifiers"], outcome: "PASS" },
            checks: [{ ac: "AC04", designRef: "DESIGN.md", measurement: "document overflow", expected: 0, actual: Math.max(0, overflow), tolerance: 1, outcome: "PASS" },
              { ac: "AC06", designRef: "DESIGN.md", measurement: "input height deficit", expected: 0, actual: Math.max(0, 44 - nameBox!.height), tolerance: 0, outcome: "PASS" },
              { ac: "AC07", designRef: "DESIGN.md", measurement: "visible internal project UUID", expected: 0, actual: visibleInternalId, tolerance: 0, outcome: "PASS" }],
            elements: [{ name: "equipment-dialog", locator: dialog }, { name: "primary-name", locator: name }, { name: "save", locator: save }],
          });
        }
        await info.attach(`933-typography-${coarse ? "touch" : "mouse"}-${language}-${width}`, {
          contentType: "application/json", body: JSON.stringify({ width, language, coarse, font: await name.evaluate(font), rowY: rowBounds.y,
            rowHeight: rowBounds.height, dialogWidth: dialogBox!.width, nameHeight: nameBox!.height, saveHeight: saveBox!.height, overflow }),
        });
        await actor.keyboard.press("Escape");
        await expect(dialog).toHaveCount(0);
      }
    }
  };
  await profile(page, false);
  const touch = await browser.newContext({ hasTouch: true, storageState: await page.context().storageState() });
  try {
    const touchPage = await touch.newPage();
    await touchPage.goto(`${origin}/projects/${project.publicId}?screen=master.equipment`);
    await profile(touchPage, true);
  } finally { await touch.close(); }
});

test("#936 M05 has one vertical scroll owner for long details", async ({ page, browser, isolatedApplication: origin }, info) => {
  test.setTimeout(120_000);
  const headers = { Origin: origin };
  const created = await page.request.post(`${origin}/api/projects`, {
    headers, data: { name: "M05 synthetic scroll", description: "", ownerName: "E2E", editPassword: "EditPwd1234!" },
  });
  expect(created.status()).toBe(201);
  const { publicId, revision: initialRevision } = (await created.json() as CreateProjectResponse).data.project;
  const api = `${origin}/api/projects/${publicId}/logistics`;
  let revision = initialRevision;
  const add = async (path: string, data: Record<string, unknown>) => {
    const response = await page.request.post(api + path, { headers: { ...headers, "If-Match": `"${revision}"` }, data });
    expect(response.status(), response.ok() ? path : await response.text()).toBe(201);
    const { data: saved } = await response.json() as { data: { project: { revision: number }; operation: { targetPublicId: string } } };
    revision = saved.project.revision;
    return saved.operation.targetPublicId;
  };
  const workspaceUrl = `${origin}/projects/${publicId}?screen=master.equipment`;
  const desktop = { width: 1920, height: 900 };
  const desktopActor = await browser.newContext({ viewport: desktop, locale: "ko-KR" });
  const touchActor = await browser.newContext({ hasTouch: true, viewport: desktop, locale: "ko-KR" });
  const actor = await desktopActor.newPage();
  const touch = await touchActor.newPage();
  const mutations: string[] = [];
  for (const subject of [actor, touch]) {
    subject.on("request", request => {
      if (request.url().startsWith(api) && !["GET", "HEAD"].includes(request.method())) mutations.push(request.method());
    });
  }
  const measure = (detail: Locator) => detail.evaluate(node => {
    const chain = [];
    for (let element: Element | null = node; element; element = element.parentElement) {
      const rect = element.getBoundingClientRect();
      const { overflowY, overflowX } = getComputedStyle(element);
      chain.push({
        element: element === node ? "detail" : element.id || element.classList[0] || element.tagName,
        overflowY, overflowX, clientHeight: element.clientHeight, scrollHeight: element.scrollHeight,
        scrollTop: element.scrollTop, top: rect.top, bottom: rect.bottom,
        document: element === document.scrollingElement,
      });
    }
    return { chain, viewport: [innerWidth, innerHeight], dpr: devicePixelRatio, zoom: getComputedStyle(document.documentElement).zoom };
  });
  type Sample = Awaited<ReturnType<typeof measure>>;
  const owners = (sample: Sample) => sample.chain.filter(({ document, overflowY, clientHeight, scrollHeight }) =>
    (document || ["auto", "scroll"].includes(overflowY)) && scrollHeight > clientHeight).map(({ element }) => element);
  const scrollTop = (sample: Sample) => sample.chain[0].scrollTop;
  const rootDetail = (subject: Page, locale: "ko" | "en" | "vi" = "ko") => subject.getByRole("region", {
    name: translate(locale, "프로젝트 전체 개요"), exact: true,
  });

  try {
    await actor.goto(workspaceUrl);
    const detail = rootDetail(actor);
    await expect(detail).toBeVisible();
    const empty = await measure(detail);

    const parent = await add("/processes", { name: "Assembly" });
    const child = await add("/processes", { name: "Receiving", parentProcessId: parent });
    const area = await add(`/processes/${child}/work-areas`, { name: "Receiving area" });
    const usageCount = 22;
    const usageLinks = [{ processId: child, workAreaId: area }];
    for (let index = 1; index < usageCount; index++) {
      const workAreaId = await add(`/processes/${parent}/work-areas`, { name: `Assembly usage ${String(index).padStart(2, "0")}` });
      usageLinks.push({ processId: parent, workAreaId });
    }
    const processCount = 28;
    for (let index = 1; index <= processCount; index++) {
      await add("/processes", { name: `Synthetic process ${String(index).padStart(2, "0")}` });
    }
    const contextResponse = await page.request.get(api + "/process-context");
    expect(contextResponse.ok()).toBe(true);
    const { data: context } = await contextResponse.json() as ProcessContextResponse;
    const equipmentCount = 28;
    for (let index = 1; index <= equipmentCount; index++) {
      const name = `Synthetic equipment ${String(index).padStart(2, "0")}`;
      await add("/equipment", {
        code: `M05-${index}`, name, processId: child, equipmentType: "amr", managementUnit: "unit", quantity: 1,
        workAreaLinks: index === 1 ? usageLinks : [{ processId: child, workAreaId: area }],
        processCatalogRevision: context.processCatalogRevision,
      });
    }

    await actor.reload();
    await expect(detail.getByRole("button", { name: "Synthetic process 28", exact: true })).toHaveCount(1);
    const rootBeforeWheel = await measure(detail);
    const detailBox = (await detail.boundingBox())!;
    await actor.mouse.move(detailBox.x + detailBox.width / 2, detailBox.y + 80);
    await actor.mouse.wheel(0, 480);
    await expect.poll(async () => scrollTop(await measure(detail))).toBeGreaterThan(0);
    const rootAfterWheel = await measure(detail);
    await actor.screenshot({ path: info.outputPath("936-root.png") });

    const tree = await expandMasterTree(actor);
    const namedRegion = (name: string) => actor.getByRole("region", { name, exact: true });
    await tree.getByRole("treeitem", { name: "Receiving", exact: true }).click();
    const receiving = namedRegion("Receiving");
    await expect(receiving.getByRole("button", { name: "Synthetic equipment 28", exact: true })).toBeAttached();
    const processGeometry = await measure(receiving);
    await actor.screenshot({ path: info.outputPath("936-process.png") });
    await writeFile(info.outputPath("936-scroll.json"), JSON.stringify({ empty, rootBeforeWheel, rootAfterWheel, processGeometry }, null, 2));
    expect(owners(rootBeforeWheel)).toEqual(["detail"]);
    expect(owners(empty)).toEqual([]);
    expect(owners(processGeometry)).toEqual(["detail"]);
    expect(rootAfterWheel.chain.slice(1).map(({ scrollTop }) => scrollTop)).toEqual(rootBeforeWheel.chain.slice(1).map(({ scrollTop }) => scrollTop));

    const availability = { x: detailBox.x + detailBox.width / 2, y: detailBox.y + 160 };
    const receivingBox = (await receiving.boundingBox())!;
    await receiving.focus();
    await actor.keyboard.press("Home");
    await expect.poll(async () => scrollTop(await measure(receiving))).toBe(0);
    await actor.keyboard.press("PageDown");
    await expect.poll(async () => scrollTop(await measure(receiving))).toBeGreaterThan(0);
    await actor.keyboard.press("End");
    await expect.poll(async () => {
      const row = (await measure(receiving)).chain[0];
      return row.scrollHeight - row.clientHeight - row.scrollTop;
    }).toBeLessThanOrEqual(1);
    await actor.mouse.move(availability.x, availability.y);
    await actor.mouse.wheel(0, 800);
    await expect.poll(async () => (await measure(receiving)).chain.slice(1).map(row => row.scrollTop)).toEqual(processGeometry.chain.slice(1).map(row => row.scrollTop));
    await receiving.getByRole("button", { name: "Synthetic equipment 27", exact: true }).focus();
    await actor.keyboard.press("Tab");
    const lastEquipment = receiving.getByRole("button", { name: "Synthetic equipment 28", exact: true });
    await expect(lastEquipment).toBeFocused();
    await expect(lastEquipment).toBeInViewport({ ratio: 1 });
    const scrollbar = await receiving.evaluate(element => ({
      width: (element as HTMLElement).offsetWidth - element.clientWidth,
      thumb: element.clientHeight ** 2 / element.scrollHeight,
    }));
    if (scrollbar.width > 0) {
      await receiving.focus();
      await actor.keyboard.press("Home");
      await expect.poll(async () => scrollTop(await measure(receiving))).toBe(0);
      const x = receivingBox.x + receivingBox.width - scrollbar.width / 2;
      const y = receivingBox.y + scrollbar.thumb / 2;
      await actor.mouse.move(x, y);
      await actor.mouse.down();
      await actor.mouse.move(x, y + receivingBox.height / 3, { steps: 8 });
      await actor.mouse.up();
      await expect.poll(async () => scrollTop(await measure(receiving))).toBeGreaterThan(0);
    }

    const areaRow = tree.getByRole("treeitem", { name: "Receiving area", exact: true });
    const typeRow = tree.getByRole("treeitem", { name: /^AMR/ }).and(areaRow.locator("xpath=../following-sibling::div[1]").getByRole("treeitem"));
    const equipmentRow = tree.getByRole("treeitem", { name: "Synthetic equipment 01", exact: true }).and(typeRow.locator("xpath=../following-sibling::div[1]").getByRole("treeitem"));
    const nodeResults: Record<string, Sample> = {};
    for (const [row, name] of [
      [tree.getByRole("treeitem", { name: "Assembly", exact: true }), "Assembly"],
      [areaRow, "Receiving area"],
      [typeRow, /^AMR/],
      [equipmentRow, "Synthetic equipment 01"],
    ] as const) {
      await row.click();
      const region = actor.getByRole("region", { name, exact: typeof name === "string" });
      if (name === "Synthetic equipment 01") {
        await expect(region.getByRole("button", { name: /Assembly usage/ })).toHaveCount(usageCount - 1);
      }
      const result = await measure(region);
      expect(owners(result)).toEqual(["detail"]);
      nodeResults[typeof name === "string" ? name : "AMR"] = result;
    }
    const leaf = tree.getByRole("treeitem", { name: "Synthetic process 28", exact: true });
    await leaf.click();
    expect(owners(await measure(namedRegion("Synthetic process 28")))).toEqual([]);
    expect(await tree.evaluate(node => node.scrollHeight - node.clientHeight)).toBeGreaterThan(0);
    await expect.poll(() => tree.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    const priorTreeScroll = await tree.evaluate(node => node.scrollTop);
    await openWorkspaceView(actor, "systems");
    await openWorkspaceView(actor, "equipment");
    await expect(leaf).toHaveAttribute("aria-selected", "true");
    await expect.poll(() => tree.evaluate(node => node.scrollTop)).toBe(priorTreeScroll);
    const splitter = actor.getByRole("separator", { name: "탐색 창 너비" });
    const splitterBefore = Number(await splitter.getAttribute("aria-valuenow"));
    await splitter.press("ArrowRight");
    await expect.poll(async () => Number(await splitter.getAttribute("aria-valuenow"))).toBeGreaterThan(splitterBefore);

    const matrix = [];
    await touch.goto(workspaceUrl);
    for (const [subject, coarse] of [[actor, false], [touch, true]] as const) {
      const localeSelector = subject.locator(".header-locale-selector select");
      for (const locale of ["ko", "en", "vi"] as const) {
        await localeSelector.selectOption(locale);
        for (const width of [390, 768, 1024, 1440, 1920]) {
          await subject.setViewportSize({ width, height: 850 });
          const back = subject.getByRole("button", { name: translate(locale, "탐색으로 돌아가기"), exact: true });
          if (await back.isVisible()) await back.click();
          const root = subject.getByRole("treeitem", { name: translate(locale, "프로젝트 전체"), exact: true });
          if (coarse) await root.tap();
          else await root.click();
          const region = rootDetail(subject, locale);
          await expect(region).toBeVisible();
          const result = await measure(region);
          if (owners(result).length !== 1) {
            const candidates = await subject.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>("body *")).map(el => ({
              name: el.id || el.classList[0] || el.tagName,
              bottom: el.getBoundingClientRect().bottom + scrollY,
              clientHeight: el.clientHeight,
              scrollHeight: el.scrollHeight,
            })).filter(row => row.bottom > innerHeight && row.clientHeight > 0)
              .sort((a, b) => b.bottom - a.bottom).slice(0, 20));
            await writeFile(info.outputPath("936-overflow.json"), JSON.stringify({ width, locale, coarse, result, candidates }, null, 2));
          }
          expect(owners(result), `${width}px ${locale} ${coarse ? "coarse" : "fine"}`).toEqual([width === 390 ? "HTML" : "detail"]);
          const overflow = await subject.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          expect(overflow).toBeLessThanOrEqual(1);
          if (width === 390) {
            const last = region.getByRole("button", { name: "Synthetic process 28", exact: true });
            await last.focus();
            await expect(last).toBeInViewport({ ratio: 1 });
            if (coarse) await back.tap();
            else await back.click();
            await expect(root).toBeFocused();
          }
          matrix.push({ locale, coarse, width, overflow, result });
        }
      }
    }

    await actor.locator(".header-locale-selector select").selectOption("ko");
    await actor.setViewportSize({ width: 1366, height: 600 });
    expect(owners(await measure(detail))).toEqual(["HTML"]);
    const lastProcess = detail.getByRole("button", { name: "Synthetic process 28", exact: true });
    await lastProcess.focus();
    await expect(lastProcess).toBeInViewport({ ratio: 1 });

    await actor.setViewportSize(desktop);
    expect(owners(await measure(detail))).toEqual(["detail"]);
    // Exercise the measured-height fallback independently of the viewport media rule.
    const tallContext = await actor.addStyleTag({ content: ".project-context-bar { min-height: 37rem }" });
    expect(owners(await measure(detail))).toEqual(["project-panel-logistics"]);
    await detail.getByRole("button", { name: "Synthetic process 27", exact: true }).focus();
    await actor.keyboard.press("Tab");
    await expect(lastProcess).toBeFocused();
    await expect(lastProcess).toBeInViewport({ ratio: 1 });
    await tallContext.evaluate(node => node.parentNode?.removeChild(node));
    await detail.focus();
    await actor.keyboard.press("Home");
    await expect.poll(async () => scrollTop(await measure(detail))).toBe(0);
    const root = tree.getByRole("treeitem", { name: "프로젝트 전체", exact: true });
    const treeRow = await root.boundingBox();
    expect(treeRow!.height).toBe(34);
    const touchRoot = touch.getByRole("treeitem", { name: translate("vi", "프로젝트 전체"), exact: true });
    expect((await touchRoot.boundingBox())!.height).toBe(44);
    const exposedProjectId = (await detail.innerText()).includes(publicId);
    expect(exposedProjectId).toBe(false);
    expect(mutations).toEqual([]);
    await writeFile(info.outputPath("936-matrix.json"), JSON.stringify({ matrix, nodeResults, scrollbar }, null, 2));
    await captureSyntheticUiEvidence(actor, info, {
      issue: 936, acceptanceCriteria: ["AC02", "AC03", "AC04"], state: "master-scroll-root",
      locale: "ko", fixture: "m05-synthetic-scroll", fixtureData: { processCount, equipmentCount, usageCount, matrix },
      flow: { id: "m05-scroll", steps: ["measure live ancestor geometry", "wheel and keyboard to final controls", "resize and return from detail", "check tree density, identifiers and write requests"], outcome: "PASS" },
      checks: [
        { ac: "AC02", designRef: "DESIGN.md", measurement: "desktop right scroll owners", expected: 1, actual: owners(await measure(detail)).length, outcome: "PASS" },
        { ac: "AC03", designRef: "docs/UI_UX_GUIDELINES.md", measurement: "fine/coarse × locale × width combinations", expected: 30, actual: matrix.length, outcome: "PASS" },
        { ac: "AC03", designRef: "docs/UI_UX_GUIDELINES.md", measurement: "fine tree row height in pixels", expected: 34, actual: treeRow!.height, outcome: "PASS" },
        { ac: "AC04", designRef: "DESIGN.md", measurement: "visible internal project UUID", expected: false, actual: exposedProjectId, outcome: "PASS" },
        { ac: "AC04", designRef: "DESIGN.md", measurement: "logistics mutations during navigation", expected: 0, actual: mutations.length, outcome: "PASS" },
      ],
      elements: [{ name: "detail", locator: detail }, { name: "tree", locator: tree }, { name: "splitter", locator: splitter }],
    });
  } finally {
    await desktopActor.close();
    await touchActor.close();
  }
});
