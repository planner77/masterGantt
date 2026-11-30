import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";
import { captureSyntheticUiEvidence } from "./ui-evidence";

interface DensityScreen {
  id: string;
  fixture: string;
  fixtureData: unknown;
  body: string;
  toolbar?: string;
  form?: string;
  rows?: string;
  name?: string;
  scroll?: string;
  content?: string;
}

export async function observeDensity(page: Page, host: Locator, info: TestInfo, screen: DensityScreen) {
  await expect(host.locator(screen.body).first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const facts = await host.evaluate((element, screen) => {
    const bounds = (node: Element) => {
      const { x, y, width, height, bottom } = node.getBoundingClientRect();
      return { x, y, width, height, bottom };
    };
    const get = (selector?: string) => selector ? element.querySelector(selector) : null;
    const measure = (selector?: string) => {
      const node = get(selector);
      return node ? bounds(node) : null;
    };
    const scroller = get(screen.scroll);
    const scrollBox = scroller ? bounds(scroller) : null;
    const body = measure(screen.body);
    const name = get(screen.name);
    const nameStyle = name ? getComputedStyle(name) : null;
    const controls = Array.from(element.querySelectorAll("button,input:not([type=hidden]),select,textarea,summary"))
      .filter(node => node.checkVisibility({ checkVisibilityCSS: true }))
      .map(node => {
        const css = getComputedStyle(node);
        return { tag: node.tagName, id: node.id, box: bounds(node), font: css.fontFamily,
          fontSize: css.fontSize, lineHeight: css.lineHeight, height: css.height, padding: css.padding,
          radius: css.borderRadius, margin: css.margin, disabled: node.matches(":disabled") };
      });
    const rows = screen.rows ? Array.from(element.querySelectorAll(screen.rows)) : null;
    const fullyVisibleRows = rows?.filter(row => {
      const { y, bottom, height } = bounds(row);
      return height > 0 && y >= Math.max(0, scrollBox?.y ?? 0)
        && bottom <= Math.min(innerHeight, scrollBox?.bottom ?? innerHeight);
    }).length ?? null;
    return {
      body, toolbar: measure(screen.toolbar), form: measure(screen.form), content: measure(screen.content),
      fullyVisibleRows,
      nameUsableWidth: name && nameStyle ? bounds(name).width - parseFloat(nameStyle.paddingLeft) - parseFloat(nameStyle.paddingRight) : null,
      scroll: scroller ? { box: scrollBox, x: scroller.scrollWidth - scroller.clientWidth,
        y: scroller.scrollHeight - scroller.clientHeight, overflowX: getComputedStyle(scroller).overflowX,
        overflowY: getComputedStyle(scroller).overflowY } : null,
      documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      input: matchMedia("(pointer: coarse)").matches ? "coarse" : "fine", controls,
    };
  }, screen);

  expect(facts.documentOverflow).toBe(0);
  const locale = await page.locator("html").getAttribute("lang");
  if (locale !== "ko" && locale !== "en" && locale !== "vi") throw new Error("합성 UI 언어 누락");
  const width = page.viewportSize()!.width;
  const state = `${screen.id.toLowerCase()}-${locale}-${facts.input}-${width}`;
  const locations = [{ name: "body", locator: host.locator(screen.body).first() }];
  if (screen.toolbar) locations.push({ name: "toolbar", locator: host.locator(screen.toolbar).first() });
  if (screen.content) locations.push({ name: "content", locator: host.locator(screen.content).first() });
  await page.clock.setFixedTime(new Date("2026-11-30T03:00:00Z"));
  try {
    await captureSyntheticUiEvidence(page, info, {
      issue: 929, acceptanceCriteria: ["AC02", "AC03", "AC04"], state, locale,
      fixture: screen.fixture, fixtureData: screen.fixtureData,
      flow: { id: state, steps: ["wait for the synthetic data to render", "measure the body and controls", "check document overflow"], outcome: "PASS" },
      checks: [{ ac: "AC04", designRef: "docs/UI_UX_GUIDELINES.md", measurement: "document overflow", expected: 0, actual: facts.documentOverflow, outcome: "PASS" }],
      elements: locations,
    });
  } finally {
    await page.clock.setFixedTime(new Date());
  }
  await info.attach(`density-${state}`, { body: JSON.stringify(facts), contentType: "application/json" });
  return facts;
}
