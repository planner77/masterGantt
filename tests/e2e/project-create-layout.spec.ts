import { observeDensity } from "./helpers/issue-929-density";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { captureUi } from "./helpers/ui-geometry";

const templates = [
  {
    id: "template-alpha",
    name: "Alpha",
    description: "반응형 생성 폼 검증용 템플릿",
    sourceProjectId: null,
    sourceProjectName: null,
    active: true,
    taskCount: 2,
    milestoneCount: 1,
    processCount: 0,
    equipmentCount: 0,
    systemCount: 0,
    createdAt: "",
    updatedAt: "",
  },
];

const projectMasterCatalog = {
  data: {
    revision: 1,
    businessUnits: [
      { id: "bu-1", category: "BUSINESS_UNIT", code: "SMART-FACTORY-BUSINESS", name: "스마트팩토리 자동화 사업부", active: true, sortOrder: 10 },
    ],
    products: [
      { id: "product-1", category: "PRODUCT", code: "MASTER-GANTT-LOGISTICS", name: "물류자동화 통합 제어 제품군", active: true, sortOrder: 10 },
    ],
    siteEntities: [
      { id: "site-1", category: "SITE_ENTITY", code: "VIETNAM-MANUFACTURING-CORP", name: "베트남 생산 법인 및 장기 명칭 사업장", active: true, sortOrder: 10 },
    ],
    relations: [
      { businessUnitId: "bu-1", productId: "product-1", siteEntityId: null },
      { businessUnitId: "bu-1", productId: "product-1", siteEntityId: "site-1" },
    ],
  },
};

async function installTemplates(page: Page) {
  await page.route("**/api/project-templates?activeOnly=true", (route) =>
    route.fulfill({ json: { data: templates } }),
  );
}

async function installProjectMasterCatalog(page: Page) {
  await page.route("**/api/project-master/catalog", (route) =>
    route.fulfill({ json: projectMasterCatalog }),
  );
}

async function box(locator: Locator) {
  const value = await locator.boundingBox();
  expect(value).not.toBeNull();
  return value!;
}

function sameRow(a: { y: number }, b: { y: number }, tolerance = 3) {
  return Math.abs(a.y - b.y) <= tolerance;
}

test("프로젝트 생성 오류의 상속 코드가 화면을 중단하거나 원문 초안을 바꾸지 않는다", async ({ page }) => {
  await installTemplates(page); await installProjectMasterCatalog(page);
  let code = "__proto__", submissions = 0;
  await page.route("**/api/projects", async route => {
    expect(route.request().method()).toBe("POST");
    submissions++;
    await route.fulfill({ status: 500, json: { error: { code, message: "저장" } } });
  });
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/projects/new");
  await page.locator("#project-name").fill("저장 <보존 이름>");
  await page.locator("#project-owner").fill("원문 작성자");
  await page.locator("#project-description").fill("locale 변경에도 같은 초안");
  const submit = page.locator('#panel-blank form button[type="submit"]');
  for (const nextCode of ["__proto__", "constructor", "toString"]) {
    code = nextCode;
    await page.locator(".header-locale-selector select").selectOption("en");
    await page.locator("#project-edit-password").fill("create-pw");
    await submit.click();
    const alert = page.locator('#panel-blank [role="alert"]');
    await expect(alert).toHaveText("Could not create the project. Try again shortly.");
    const before = submissions;
    await page.locator(".header-locale-selector select").selectOption("vi");
    await expect(alert).toHaveText("Không thể tạo dự án. Hãy thử lại sau ít phút.");
    expect(submissions).toBe(before);
    await expect(page.locator("#project-name")).toHaveValue("저장 <보존 이름>");
    await expect(page.locator("#project-owner")).toHaveValue("원문 작성자");
    await expect(page.locator("#project-description")).toHaveValue("locale 변경에도 같은 초안");
    await expect(page.locator("#project-edit-password")).toHaveValue("");
    await expect(submit).toBeEnabled();
  }
  expect(submissions).toBe(3); expect(errors).toEqual([]);
});

for (const width of [320, 390, 768, 1024, 1440, 1600, 1920]) {
  test(`Issue #282: 프로젝트 생성 화면이 ${width}px에서 wide/reflow 계약을 지킨다`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await installTemplates(page);
    await installProjectMasterCatalog(page);
    await page.goto("/projects/new");
    await expect(page.locator("#project-business-unit")).toBeVisible();

    const createTab = page.getByRole("tab", { name: "빈 프로젝트 만들기", exact: true });
    await expect(createTab).toHaveCSS("font-size", "14px");
    await expect(createTab).toHaveCSS("line-height", "20px");

    const header = await box(page.locator("header.site-header"));
    const eyebrow = await box(page.locator(".new-project-page .eyebrow"));
    const main = await box(page.locator("main.main-content"));
    const blankForm = await box(page.locator("#panel-blank > form.project-form"));

    expect(eyebrow.y - (header.y + header.height)).toBeLessThanOrEqual(32);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);

    if (width >= 1440) {
      expect(main.width).toBeGreaterThan(1200);
      expect(blankForm.width).toBeGreaterThan(1000);
    }

    const basicSection = await box(page.locator(".project-create-basic-section"));
    const classificationSection = await box(page.locator(".project-create-classification-section"));
    const descriptionSection = await box(page.locator(".project-create-description-section"));
    const permissionSection = await box(page.locator(".project-create-permission-section"));

    expect(classificationSection.y).toBeGreaterThan(basicSection.y + basicSection.height - 2);
    expect(descriptionSection.y).toBeGreaterThan(classificationSection.y + classificationSection.height - 2);
    expect(permissionSection.y).toBeGreaterThan(descriptionSection.y + descriptionSection.height - 2);

    const blankName = await box(page.locator("#project-name").locator(".."));
    const blankOwner = await box(page.locator("#project-owner").locator(".."));
    const blankStatus = await box(page.locator("#project-status").locator(".."));
    const businessUnit = await box(page.locator("#project-business-unit").locator(".."));
    const product = await box(page.locator("#project-product").locator(".."));
    const siteEntity = await box(page.locator("#project-site-entity").locator(".."));
    const blankDescription = await box(page.locator("#project-description").locator(".."));
    const blankPassword = await box(page.locator("#project-edit-password").locator(".."));

    if (width > 1024) {
      expect(sameRow(blankName, blankOwner)).toBe(true);
      expect(sameRow(blankName, blankStatus)).toBe(true);
      expect(blankName.width).toBeGreaterThan(blankOwner.width);
      expect(blankOwner.width).toBeGreaterThan(blankStatus.width);
    } else if (width >= 768) {
      expect(sameRow(blankName, blankOwner)).toBe(true);
      expect(blankStatus.y).toBeGreaterThan(blankName.y + blankName.height - 2);
    } else {
      expect(blankOwner.y).toBeGreaterThan(blankName.y + blankName.height - 2);
      expect(blankStatus.y).toBeGreaterThan(blankOwner.y + blankOwner.height - 2);
    }

    if (width >= 1024) {
      expect(sameRow(businessUnit, product)).toBe(true);
      expect(sameRow(product, siteEntity)).toBe(true);
    } else if (width >= 768) {
      expect(sameRow(businessUnit, product)).toBe(true);
      expect(siteEntity.y).toBeGreaterThan(businessUnit.y + businessUnit.height - 2);
    } else {
      expect(product.y).toBeGreaterThan(businessUnit.y + businessUnit.height - 2);
      expect(siteEntity.y).toBeGreaterThan(product.y + product.height - 2);
    }

    if (width >= 1440) {
      expect(classificationSection.width).toBeGreaterThan(blankForm.width - 100);
      expect(blankDescription.width).toBeGreaterThan(blankPassword.width * 2);
    }

    await captureUi(page, testInfo, `create-blank-${width}`);
    await observeDensity(page, page.locator("#panel-blank"), testInfo, {
      id: "P02", fixture: "blank-project-with-master-catalog", fixtureData: projectMasterCatalog, body: "#project-name",
      content: "#project-description", form: "form",
    });
    await page.getByRole("tab", { name: "템플릿에서 만들기", exact: true }).click();
    const templateForm = page.locator("#panel-template .template-instantiate-container > form.project-form");
    await expect(templateForm).toBeVisible();

    const templateName = await box(page.locator("#inst-project-name").locator(".."));
    const templateOwner = await box(page.locator("#inst-owner-name").locator(".."));
    const templateDate = await box(page.locator("#inst-start-date").locator(".."));
    const templatePassword = await box(page.locator("#inst-password").locator(".."));
    const visibilityFieldset = page.locator("#panel-template fieldset.template-visibility-fieldset");
    const templateVisibility = await box(visibilityFieldset);
    const templateDescription = await box(page.locator("#inst-desc").locator(".."));
    const publicRadio = visibilityFieldset.getByRole("radio", { name: "공개", exact: true });
    const privateRadio = visibilityFieldset.getByRole("radio", { name: "비공개", exact: true });
    await expect(publicRadio).toBeChecked();
    await expect(privateRadio).toBeVisible();
    // Selection must fit inside a dedicated row without altering adjacent fields.
    const publicRadioBox = await box(publicRadio);
    const privateRadioBox = await box(privateRadio);
    expect(sameRow(publicRadioBox, privateRadioBox)).toBe(true);
    expect(templateVisibility.y).toBeGreaterThan(templatePassword.y + templatePassword.height - 2);
    expect(templateDescription.y).toBeGreaterThan(templateVisibility.y + templateVisibility.height - 2);
    await privateRadio.check();
    await expect(privateRadio).toBeChecked();
    await publicRadio.check();
    await expect(publicRadio).toBeChecked();

    if (width >= 768) {
      expect(sameRow(templateName, templateOwner)).toBe(true);
      expect(sameRow(templateDate, templatePassword)).toBe(true);
    } else {
      expect(templateOwner.y).toBeGreaterThan(templateName.y + templateName.height - 2);
      expect(templateDate.y).toBeGreaterThan(templateOwner.y + templateOwner.height - 2);
      expect(templatePassword.y).toBeGreaterThan(templateDate.y + templateDate.height - 2);
      expect(templateDescription.y).toBeGreaterThan(templatePassword.y + templatePassword.height - 2);
    }

    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    await captureUi(page, testInfo, `create-template-${width}`);
  });
}
