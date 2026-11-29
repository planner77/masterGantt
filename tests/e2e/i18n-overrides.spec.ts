import { getOverrideEntry } from "../../src/lib/i18n/override-manifest";
import { chromium } from "@playwright/test";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureSyntheticUiEvidence } from "./helpers/ui-evidence";
import { expect, test, isolatedApplicationOptions } from "./fixtures/isolated-application";

const password = "I18n892AdminLong!";
test.use({ ...isolatedApplicationOptions, isolatedProjectMasterAdminPassword: password, locale: "ko-KR" });

test("#892 관리자가 초안을 저장하고 게시·철회하며 동시 수정 시 입력을 보존한다", async ({ page, baseURL }, info) => {
  test.setTimeout(120_000);
  await page.goto("/project-master-admin");
  await page.getByRole("link", { name: "다국어 관리", exact: true }).click();
  await page.getByLabel("관리자 비밀번호").fill(password);
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  const workspace = page.getByRole("region", { name: "다국어 관리" });
  await expect(workspace).toBeVisible();
  await page.getByLabel("문구 검색").fill("app:주요 메뉴");
  await page.getByRole("button", { name: "주요 메뉴", exact: true }).click();
  const detail = page.getByRole("region", { name: "번역 상세" });
  await expect(page.getByRole("table").getByText("app:주요 메뉴", { exact: true })).toHaveCount(0);
  await expect(detail.getByRole("heading", { name: "주요 메뉴", exact: true })).toBeVisible();
  await expect(detail.getByLabel("기술 키", { exact: true })).toBeHidden();
  await detail.locator("summary").press("Enter");
  await expect(detail.getByLabel("기술 키", { exact: true })).toHaveValue("app:주요 메뉴");
  await detail.locator("summary").press("Enter");
  const korean = page.locator('[data-locale="ko"]');
  const draft = korean.locator("textarea").first();
  await draft.fill("합성 메뉴 문구");
  await detail.getByRole("button", { name: "초안 저장" }).click();
  await expect(page.getByRole("status")).toContainText("변경을 처리했습니다.");
  const reader = await page.context().browser()!.newContext({ locale: "ko-KR" });
  const readerPage = await reader.newPage();
  await readerPage.goto(baseURL!);
  await expect(readerPage.getByRole("navigation", { name: "주요 메뉴" })).toBeVisible();
  await detail.getByRole("button", { name: "검증", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("검증 결과를 확인해 주세요.");
  await detail.getByRole("checkbox").check();
  await detail.getByRole("button", { name: "게시", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("변경을 처리했습니다.");
  const published = await (await page.request.get("/api/i18n/runtime")).json();
  expect(published.data.entries["app:주요 메뉴"].values.ko).toBe("합성 메뉴 문구");
  await readerPage.reload();
  await expect(readerPage.getByRole("navigation", { name: "합성 메뉴 문구" })).toBeVisible();
  await draft.fill("충돌 후 보존된 초안");
  let releaseRefresh!: () => void;
  let refreshStarted!: () => void;
  let refreshContinued!: () => void;
  const started = new Promise<void>(resolve => { refreshStarted = resolve; });
  const release = new Promise<void>(resolve => { releaseRefresh = resolve; });
  const continued = new Promise<void>(resolve => { refreshContinued = resolve; });
  await page.route("**/api/i18n/admin", async route => { refreshStarted(); await release; await route.continue(); refreshContinued(); });
  try {
    await workspace.getByRole("button", { name: "새로고침" }).click();
    await started;
    await expect(draft).toBeDisabled();
    await expect(korean.getByRole("button", { name: "Override 제거" })).toBeDisabled();
    await expect(detail.getByRole("button", { name: "초안 저장" })).toBeDisabled();
  } finally { releaseRefresh(); }
  await continued;
  await page.unroute("**/api/i18n/admin");
  await expect(draft).toBeEnabled();
  await expect(draft).toHaveValue("충돌 후 보존된 초안");
  const snapshot = await (await page.request.get("/api/i18n/admin")).json();
  const other = await page.request.post("/api/i18n/admin/commands", { headers: { Origin: baseURL!, "If-Match": `"${snapshot.data.revision}"` }, data: { action: "withdraw", id: "app:주요 메뉴", signature: snapshot.data.records.find((record: { id: string }) => record.id === "app:주요 메뉴").signature } });
  expect(other.ok()).toBeTruthy();
  await readerPage.reload();
  await expect(readerPage.getByRole("navigation", { name: "주요 메뉴" })).toBeVisible();
  await reader.close();
  await workspace.getByRole("button", { name: "새로고침" }).click();
  await expect(page.getByText("최신 서버 값과 보존된 초안을 비교한 후 계속하세요.")).toBeVisible();
  await expect(draft).toHaveValue("충돌 후 보존된 초안");
  await page.getByRole("button", { name: "비교 확인 후 계속" }).click();
  const refreshed = await (await page.request.get("/api/i18n/admin")).json();
  const concurrent = await page.request.post("/api/i18n/admin/commands", { headers: { Origin: baseURL!, "If-Match": `"${refreshed.data.revision}"` }, data: { action: "save", id: "app:주요 메뉴", signature: refreshed.data.records.find((record: { id: string }) => record.id === "app:주요 메뉴").signature, values: { ko: "다른 관리자의 초안" } } });
  expect(concurrent.ok()).toBeTruthy();
  await detail.getByRole("button", { name: "초안 저장" }).click();
  await expect(workspace.getByRole("alert")).toContainText("다른 변경이 먼저 저장되었습니다");
  await expect(draft).toHaveValue("충돌 후 보존된 초안");
  await page.getByRole("button", { name: "비교 확인 후 계속" }).click();
  await expect(detail.getByRole("button", { name: "초안 저장" })).toBeEnabled();
  const revoked = await page.request.delete("/api/project-master/admin-sessions", { headers: { Origin: baseURL! } });
  expect(revoked.ok()).toBeTruthy();
  await detail.getByRole("button", { name: "초안 저장" }).click();
  await expect(page.getByRole("heading", { name: "다국어 관리자 로그인" })).toBeVisible();
  await page.getByLabel("관리자 비밀번호").fill(password);
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(draft).toHaveValue("충돌 후 보존된 초안");
  await expect(page.getByRole("button", { name: "비교 확인 후 계속" })).toBeEnabled();
  await page.getByRole("button", { name: "비교 확인 후 계속" }).click();
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await captureSyntheticUiEvidence(page, info, {
      issue: 892, acceptanceCriteria: ["AC01", "AC02", "AC07"], state: `admin-${width}`,
      fixture: "i18n-892-synthetic", fixtureData: { key: "app:주요 메뉴", value: "충돌 후 보존된 초안" }, locale: "ko",
      elements: [{ name: "workspace", locator: workspace }, { name: "detail", locator: detail }, { name: "draft", locator: draft }],
      flow: { id: "draft-conflict", steps: ["save", "validate", "publish", "conflict", "retain-draft"], outcome: "PASS" },
    });
  }
  await draft.focus(); await expect(draft).toBeFocused();
  await page.keyboard.press("Tab"); await expect(korean.getByRole("button", { name: "Override 제거" })).toBeFocused();
});

test("#892 관리 화면은 실제 125% 확대와 세 언어 전환에서 초안과 키보드 조작을 유지한다", async ({ page, baseURL }, info) => {
  test.setTimeout(120_000);
  const login = await page.request.post("/api/project-master/admin-sessions", { headers: { Origin: baseURL! }, data: { password } });
  expect(login.status()).toBe(201);
  const temporary = await mkdtemp(join(tmpdir(), "mastergantt-i18n892-zoom-"));
  const extension = join(temporary, "extension");
  await mkdir(extension);
  await writeFile(join(extension, "manifest.json"), JSON.stringify({ manifest_version: 3, name: "Synthetic tab zoom validation", version: "1.0", permissions: ["tabs"], background: { service_worker: "background.js" } }));
  await writeFile(join(extension, "background.js"), "chrome.runtime.onInstalled.addListener(() => {});\n");
  try {
    const context = await chromium.launchPersistentContext(join(temporary, "profile"), { channel: "chromium", headless: true, viewport: { width: 1440, height: 900 }, locale: "ko-KR", args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`] });
    try {
      await context.addCookies(await page.context().cookies());
      const worker = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker");
      const check = context.pages()[0] ?? await context.newPage();
      await check.goto(`${baseURL}/i18n-admin`);
      const before = await check.evaluate(() => ({ width: innerWidth, dpr: devicePixelRatio }));
      const zoom = await worker.evaluate(async url => {
        const tabs = (globalThis as unknown as { chrome: { tabs: { query: (query: object) => Promise<Array<{ id: number; url: string }>>; setZoomSettings: (id: number, settings: object) => Promise<void>; setZoom: (id: number, factor: number) => Promise<void>; getZoom: (id: number) => Promise<number> } } }).chrome.tabs;
        const tab = (await tabs.query({})).find(item => item.url === url);
        if (!tab) throw new Error("synthetic tab missing");
        await tabs.setZoomSettings(tab.id, { mode: "automatic", scope: "per-tab" });
        await tabs.setZoom(tab.id, 1.25);
        return tabs.getZoom(tab.id);
      }, check.url());
      expect(zoom).toBe(1.25);
      await expect.poll(() => check.evaluate(() => devicePixelRatio)).toBe(before.dpr * 1.25);
      await expect.poll(() => check.evaluate(() => innerWidth)).toBe(Math.round(before.width / 1.25));
      await check.getByLabel("문구 검색").fill("app:주요 메뉴");
      await check.getByRole("button", { name: "주요 메뉴", exact: true }).click();
      const draft = check.locator('[data-locale="ko"] textarea').first();
      const longText = "합성 긴 번역 문구 ".repeat(20);
      await draft.fill(longText);
      for (const locale of ["ko", "en", "vi"]) {
        await check.locator("header select").selectOption(locale);
        await expect.poll(() => check.evaluate(() => document.documentElement.lang)).toBe(locale);
        await expect(draft).toHaveValue(longText);
        await draft.focus(); await expect(draft).toBeFocused();
        await check.keyboard.press("Tab");
        await expect(check.locator('[data-locale="ko"] button')).toBeFocused();
        expect(await check.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await captureSyntheticUiEvidence(check, info, { issue: 892, acceptanceCriteria: ["AC07"], state: `zoom-${locale}`, fixture: "i18n-892-long-text", fixtureData: { length: longText.length, zoom }, locale: locale as "ko" | "en" | "vi", elements: [{ name: "draft", locator: draft }] });
      }
    } finally { await context.close(); }
  } finally { await rm(temporary, { recursive: true, force: true }); }
});

import { seedMarkdownFixture891, openMarkdownTask891 } from "./helpers/markdown-editor-891";
import { isWbsViewReadQuery } from "./helpers/read-only-requests";

test("#923 Markdown help follows real published UI overrides without resetting the Task draft", async ({ page, baseURL }) => {
  test.setTimeout(90_000);
  const fixture = await seedMarkdownFixture891(page);
  await openMarkdownTask891(page, fixture.tasks[0]);
  const field = page.locator("#task-description");
  const rich = field.locator('.mastergantt-markdown-contenteditable[contenteditable="true"]');
  await rich.fill("Override draft 923");
  const identity = await rich.elementHandle();
  const before = await (await page.request.get(fixture.api)).json();
  let writes = 0;
  page.on("request",request=>{if(new URL(request.url()).pathname.startsWith(fixture.api)&&["POST","PUT","PATCH","DELETE"].includes(request.method())&&!isWbsViewReadQuery(request))writes++;});
  await field.getByRole("button",{name:/^Markdown 문법 도움말/}).click();
  await expect(page.getByRole("dialog",{name:"Markdown 문법 도움말",exact:true})).toBeVisible();
  expect((await page.request.post("/api/project-master/admin-sessions",{headers:{Origin:baseURL!},data:{password}})).status()).toBe(201);
  const command = async (action: "save"|"publish"|"withdraw") => {
    const state=(await (await page.request.get("/api/i18n/admin")).json()).data;
    const entry=getOverrideEntry("mdx.ui:helpTitle");
    expect(entry).toBeTruthy();
    const response=await page.request.post("/api/i18n/admin/commands",{headers:{Origin:baseURL!,"If-Match":`"${state.revision}"`},data:{action,id:entry!.id,signature:entry!.signature,...(action==="withdraw"?{}:{values:{ko:"합성 문법 도움말"},...(action==="publish"?{confirmed:true}:{})})}});
    expect(response.ok()).toBe(true);
  };
  await command("save");await command("publish");
  await page.evaluate(()=>window.dispatchEvent(new Event("focus")));
  await expect(page.getByRole("dialog",{name:"합성 문법 도움말",exact:true})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(field.getByRole("button",{name:/^합성 문법 도움말/})).toBeFocused();
  await expect(rich).toHaveText("Override draft 923");
  expect(await rich.evaluate((element,original)=>element===original,identity)).toBe(true);
  await command("withdraw");
  await page.evaluate(()=>window.dispatchEvent(new Event("focus")));
  await expect(field.getByRole("button",{name:/^Markdown 문법 도움말/})).toBeVisible();
  expect(await (await page.request.get(fixture.api)).json()).toEqual(before);
  expect(writes).toBe(0);
});
