import { expect, type Page } from "@playwright/test";
import { translate } from "../../../src/lib/i18n";
import type { AppLocale } from "../../../src/lib/i18n/locales";

type View = "schedule" | "milestones" | "resources" | "logistics" | "kpi" | "processes" | "equipment" | "systems" | "unified" | "targets" | "resource-master";
const destinations: Record<View, readonly [string, string?]> = {
  schedule: ["일정"], milestones: ["대시보드", "Milestone"], resources: ["대시보드", "리소스"],
  logistics: ["기준정보", "공정·설비 관리"], processes: ["기준정보", "공정·설비 관리"],
  equipment: ["기준정보", "공정·설비 관리"], systems: ["기준정보", "물류 시스템"],
  kpi: ["대시보드", "KPI"], unified: ["대시보드", "공정&WorkArea"],
  targets: ["기준정보"], "resource-master": ["기준정보", "리소스"],
};
/** Follow the same two-level navigation as a user; ordinary schedule return preserves scope. */
export async function openWorkspaceView(page: Page, view: View) {
  const [section, label] = destinations[view];
  await page.getByRole("tablist", { name: "프로젝트 작업공간" }).getByRole("tab", { name: section, exact: true }).click();
  if (label) await page.getByRole("tablist", { name: `${section} 보기` }).getByRole("tab", { name: label, exact: true }).click();
  if (view === "targets") await page.getByRole("button", { name: "Target 관리", exact: true }).click();
}
export function workspaceViewTab(page: Page, view: "milestones" | "resources" | "logistics") {
  const [section, label] = destinations[view];
  return page.getByRole("tablist", { name: `${section} 보기` }).getByRole("tab", { name: label!, exact: true });
}

export async function expandMasterTree(page: Page, locale: AppLocale = "ko", coarse = false) {
  const label = (key: string) => translate(locale, key);
  const tree = page.getByRole("tree", { name: label("공정·설비 탐색") });
  const back = page.getByRole("button", { name: label("탐색으로 돌아가기"), exact: true });
  if (await back.isVisible()) await back.click();
  const root = tree.getByRole("treeitem", { name: label("프로젝트 전체"), exact: true });
  if (coarse) await root.locator("..").getByRole("button").tap();
  else await root.press("Shift+F10");
  const command = page.getByRole("menuitem", { name: label("모두 펼치기"), exact: true });
  await expect(command).toBeEnabled();
  if (coarse) await command.tap();
  else await command.click();
  return tree;
}

export async function runMasterAction(page: Page, nodeName: string | RegExp, action: string) {
  const tree = await expandMasterTree(page);
  const node = tree.getByRole("treeitem", { name: nodeName, exact: typeof nodeName === "string" }).first();
  await node.focus();
  await node.press("Shift+F10");
  await page.getByRole("menu", { name: "항목 작업", exact: true }).getByRole("menuitem", { name: action, exact: true }).click();
  return node;
}
