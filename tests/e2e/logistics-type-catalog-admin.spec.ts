import { captureSyntheticUiEvidence } from "./helpers/ui-evidence";
import { expect, test } from "@playwright/test";

const catalog = {
  data: {
    revision: 2,
    equipmentTypes: [
      { code: "stocker", name: "Stocker (보관설비)", active: true, sortOrder: 10, usageCount: 0 },
      { code: "legacy", name: "Legacy Stocker", active: false, sortOrder: 20, usageCount: 2 },
    ],
    systemTypes: [
      { code: "mcs", name: "MCS (통합 조율 시스템)", active: true, sortOrder: 10, usageCount: 0 },
    ],
  },
};

test("Issue #280: logistics admin clears password drafts and reports unconfirmed server logout", async ({ page }) => {
  await page.route("**/api/logistics-catalog/admin-sessions", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({ status: 201, json: { data: { permission: "logistics_catalog_admin" } } });
      return;
    }
    if (route.request().method() === "DELETE") {
      await route.fulfill({ status: 503, json: { error: { code: "TEMPORARY_FAILURE" } } });
      return;
    }
    await route.continue();
  });
  await page.route("**/api/logistics-catalog/admin/equipment-types", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({ status: 200, json: catalog });
      return;
    }
    await route.continue();
  });

  await page.goto("/logistics-admin");
  await page.getByLabel("관리자 비밀번호", { exact: true }).fill("admin");
  await page.getByRole("button", { name: "로그인", exact: true }).click();

  const changePassword = page.getByRole("button", { name: "관리자 비밀번호 변경", exact: true });
  await expect(changePassword).toBeVisible();
  await changePassword.click();

  let dialog = page.getByRole("dialog", { name: "관리자 비밀번호 변경", exact: true });
  await dialog.getByLabel("새 비밀번호", { exact: true }).fill("Draft1!");
  await dialog.getByLabel("새 비밀번호 확인", { exact: true }).fill("Draft1!");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(changePassword).toBeFocused();

  await changePassword.click();
  dialog = page.getByRole("dialog", { name: "관리자 비밀번호 변경", exact: true });
  await expect(dialog.getByLabel("새 비밀번호", { exact: true })).toHaveValue("");
  await expect(dialog.getByLabel("새 비밀번호 확인", { exact: true })).toHaveValue("");
  await dialog.getByRole("button", { name: "취소", exact: true }).click();

  await page.getByRole("button", { name: "로그아웃", exact: true }).click();
  await expect(page.getByRole("heading", { name: "관리자 로그인", exact: true })).toBeVisible();
  await expect(page.getByRole("alert").first()).toContainText("서버 로그아웃을 확인하지 못했습니다. 관리 화면을 잠갔습니다.");
});


test("Issue #330: logistics admin filters status client-side and keeps controls non-overlapping", async ({ page }, info) => {
  let catalogReads = 0;
  let mutations = 0;
  await page.route("**/api/logistics-catalog/admin-sessions", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({ status: 201, json: { data: { permission: "logistics_catalog_admin" } } });
      return;
    }
    await route.continue();
  });
  await page.route("**/api/logistics-catalog/admin/**", async (route) => {
    if (route.request().method() === "GET") {
      catalogReads += 1;
      await route.fulfill({ status: 200, json: catalog });
      return;
    }
    mutations += 1;
    await route.fulfill({ status: 500, json: { error: { code: "UNEXPECTED_MUTATION" } } });
  });

  await page.goto("/logistics-admin");
  await page.getByLabel("관리자 비밀번호", { exact: true }).fill("admin");
  await page.getByRole("button", { name: "로그인", exact: true }).click();

  const filters = page.getByRole("group", { name: "유형 상태 필터" });
  await expect(filters.getByRole("button", { name: "전체", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Stocker (보관설비)", { exact: true })).toBeVisible();
  await expect(page.getByText("Legacy Stocker", { exact: true })).toBeVisible();

  await filters.getByRole("button", { name: "비활성", exact: true }).click();
  await expect(filters.getByRole("button", { name: "비활성", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Legacy Stocker", { exact: true })).toBeVisible();
  await expect(page.getByText("Stocker (보관설비)", { exact: true })).toHaveCount(0);

  await page.getByRole("button", { name: "시스템 유형", exact: true }).click();
  await expect(page.getByRole("button", { name: "시스템 유형", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("비활성 유형이 없습니다.", { exact: true })).toBeVisible();
  expect(catalogReads).toBe(1);
  expect(mutations).toBe(0);

  await page.getByRole("button", { name: "설비 유형", exact: true }).click();
  await filters.getByRole("button", { name: "전체", exact: true }).click();
  const search = page.getByLabel("이름 또는 코드 검색");
  await search.fill("legacy");
  const row = page.getByRole("row", { name: /Legacy Stocker/ });
  const edit = row.getByRole("button", { name: "이름 수정", exact: true });
  await expect(row).toBeVisible();
  await expect(row.getByText("legacy", { exact: true })).toHaveCount(0);
  await edit.press("Enter");
  const identityDialog = page.getByRole("dialog", { name: "유형 이름 수정" });
  const summary = identityDialog.locator("details > summary").filter({ hasText: "식별 정보" });
  const identifier = identityDialog.getByLabel("코드", { exact: true });
  await expect(identifier).toBeHidden();
  await summary.press("Enter");
  await expect(identifier).toHaveValue("legacy");
  await page.keyboard.press("Escape");
  await expect(edit).toBeFocused();
  await search.clear();

  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await filters.getByRole("button", { name: "전체", exact: true }).click();
    const controls = [
      page.getByLabel("유형명", { exact: true }),
      page.getByLabel("코드", { exact: true }),
      page.getByLabel("정렬", { exact: true }),
      page.getByRole("button", { name: "유형 추가", exact: true }),
    ];
    const boxes = await Promise.all(controls.map((control) => control.boundingBox()));
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        expect(a && b ? !(a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y) : false).toBe(true);
      }
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    const rowActions = row.getByRole("button");
    const metrics = await rowActions.evaluateAll(buttons => buttons.map(button => {
      const bounds = button.getBoundingClientRect();
      const style = getComputedStyle(button);
      return { top: bounds.top, bottom: bounds.bottom, height: bounds.height, width: bounds.width,
        group: [style.fontFamily, style.fontSize, style.lineHeight, style.padding, style.borderRadius] };
    }));
    expect(metrics).toHaveLength(2);
    expect(metrics[0].group).toEqual(metrics[1].group);
    expect(metrics[0].height).toBe(40);
    expect(metrics[1].height).toBe(40);
    if (metrics[0].width + metrics[1].width <= 198) {
      expect(Math.abs(metrics[0].top - metrics[1].top)).toBeLessThanOrEqual(1);
      expect(Math.abs(metrics[0].bottom - metrics[1].bottom)).toBeLessThanOrEqual(1);
    }
    if (width === 390 || width === 1440) {
      await row.scrollIntoViewIfNeeded();
      await captureSyntheticUiEvidence(page, info, {
        issue: 928, acceptanceCriteria: ["AC01", "AC02", "AC03", "AC04"], state: `types-${width}`,
        fixture: "logistics-catalog-types-admin", fixtureData: catalog, locale: "ko",
        flow: { id: "type-code-on-demand", steps: ["search by stable code", "confirm the table omits it", "read the code in the edit dialog", "restore focus"], outcome: "PASS" },
        checks: [
          { ac: "AC04", designRef: "docs/UI_UX_GUIDELINES.md", measurement: "row action CSS height", expected: 40, actual: metrics[0].height, outcome: "PASS" },
          { ac: "AC04", designRef: "docs/UI_UX_GUIDELINES.md", measurement: "document overflow", expected: 0, actual: overflow, outcome: "PASS" },
        ],
        elements: [{ name: "type-row", locator: row }, { name: "row-edit", locator: edit }],
      });
    }
  }
  for (const locale of ["en", "vi"] as const) {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.locator("header select").selectOption(locale);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(row).toBeVisible();
    await expect(row.getByText("legacy", { exact: true })).toHaveCount(0);
    const [rename] = await row.getByRole("button").all();
    await rename.click();
    const localizedDialog = page.getByRole("dialog");
    await localizedDialog.locator("details > summary").press("Enter");
    const code = localizedDialog.locator("textarea[readonly]");
    await expect(code).toHaveValue("legacy");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await captureSyntheticUiEvidence(page, info, {
      issue: 928, acceptanceCriteria: ["AC02", "AC03"], state: `types-${locale}-390`,
      fixture: "logistics-catalog-types-admin", fixtureData: catalog, locale,
      flow: { id: "localized-type-details", steps: ["switch language", "request the code", "verify the complete code"], outcome: "PASS" },
      elements: [{ name: "edit-dialog", locator: localizedDialog }, { name: "code", locator: code }],
    });
    await page.keyboard.press("Escape");
    await expect(rename).toBeFocused();
  }
});


test("Issue #866: logistics type editor rejects stale translation replacement after 412 and preserves the other administrator's language", async ({ page }) => {
  let revision = 4;
  let writes = 0;
  let translations = { en: "Old English", vi: "Kho cũ" };
  const catalogNow = () => ({
    data: {
      revision,
      equipmentTypes: [{
        code: "stocker", name: "보관 설비", active: true, sortOrder: 1, usageCount: 0,
        translations: { ...translations },
      }],
      systemTypes: [],
    },
  });
  await page.route("**/api/logistics-catalog/admin-sessions", route =>
    route.fulfill({ status: 201, json: { data: { permission: "logistics_catalog_admin" } } }));
  await page.route("**/api/logistics-catalog/admin/equipment-types**", async route => {
    const method = route.request().method();
    if (method === "GET") {
      await route.fulfill({ status: 200, json: catalogNow() });
      return;
    }
    if (method !== "PATCH") {
      await route.fulfill({ status: 405, json: { error: { code: "METHOD_NOT_ALLOWED" } } });
      return;
    }
    writes++;
    if (writes === 1) {
      expect(route.request().headers()["if-match"]).toBe('"4"');
      // Another administrator updated Vietnamese before the first request committed.
      revision = 5;
      translations = { ...translations, vi: "Kho mới" };
      await route.fulfill({ status: 412, json: { error: { code: "PRECONDITION_FAILED" } } });
      return;
    }
    expect(writes).toBe(2);
    expect(route.request().headers()["if-match"]).toBe('"5"');
    expect(route.request().postDataJSON()).toEqual({
      name: "보관 설비",
      translations: { en: "New English", vi: "Kho mới" },
    });
    translations = { en: "New English", vi: "Kho mới" };
    revision = 6;
    await route.fulfill({ status: 200, json: catalogNow() });
  });

  await page.goto("/logistics-admin");
  await page.getByLabel("관리자 비밀번호", { exact: true }).fill("admin");
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await page.getByRole("button", { name: "이름 수정", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "유형 이름 수정", exact: true });
  await dialog.getByLabel("English", { exact: true }).fill("Stale English");
  await dialog.getByRole("button", { name: "저장", exact: true }).click();

  await expect(dialog.getByRole("alert").last()).toContainText("기준정보가 변경되었습니다");
  await expect(dialog.getByLabel("English", { exact: true })).toHaveValue("Stale English");
  await expect(dialog.getByLabel("Tiếng Việt", { exact: true })).toHaveValue("Kho cũ");
  await expect(dialog.getByRole("button", { name: "저장", exact: true })).toBeDisabled();
  expect(writes).toBe(1);

  // A deliberate cancel/reopen rebinds the draft to the newest catalog revision.
  await dialog.getByRole("button", { name: "취소", exact: true }).click();
  await page.getByRole("button", { name: "이름 수정", exact: true }).click();
  await expect(dialog.getByLabel("Tiếng Việt", { exact: true })).toHaveValue("Kho mới");
  await dialog.getByLabel("English", { exact: true }).fill("New English");
  await dialog.getByRole("button", { name: "저장", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect(writes).toBe(2);
  expect(translations).toEqual({ en: "New English", vi: "Kho mới" });
});
