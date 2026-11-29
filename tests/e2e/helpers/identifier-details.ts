import { expect, type TestInfo, type Locator } from "@playwright/test";

/** Assert the complete raw identifier through the user-visible disclosure. */
export async function expectRawIdentifier(scope: Locator, label: string, value: string) {
  const disclosures = scope.locator("details");
  const matchingIndex = async () => disclosures.evaluateAll((nodes, expected) => nodes.findIndex(node => Array.from(node.querySelectorAll("textarea")).some(field => field.closest("details") === node && field.value === expected)), value);
  await expect.poll(matchingIndex).toBeGreaterThanOrEqual(0);
  const disclosure = disclosures.nth(await matchingIndex());
  const wasOpen = await disclosure.evaluate(node => (node as HTMLDetailsElement).open);
  if (!wasOpen) await disclosure.locator("summary").first().click();
  const fields = disclosure.getByLabel(label, { exact: true });
  const fieldIndex = await fields.evaluateAll((nodes, expected) => nodes.findIndex(node => (node as HTMLTextAreaElement).value === expected), value);
  expect(fieldIndex).toBeGreaterThanOrEqual(0);
  const field = fields.nth(fieldIndex);
  await expect(field).toBeVisible();
  await expect(field).toHaveValue(value);
  if (!wasOpen) await disclosure.locator("summary").first().click();
}


/** #927: observe existing synthetic hosts; this records differences without approving them. */
export async function captureUiPolicyObservation(scope: Locator, screen: string, info: TestInfo) {
  const facts = await scope.evaluate(host => {
    const box = (node: Element) => { const r = node.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, bottom: r.bottom }; };
    const visible = (node: Element) => node.checkVisibility({ checkVisibilityCSS: true });
    const controls = Array.from(host.querySelectorAll("button,input:not([type=hidden]),select")).filter(visible).map(node => {
      const css = getComputedStyle(node);
      return { tag: node.tagName, box: box(node), font: css.fontFamily, fontSize: css.fontSize, lineHeight: css.lineHeight,
        padding: css.padding, radius: css.borderRadius, margin: css.margin, minWidth: css.minWidth, disabled: node.matches(":disabled") };
    });
    const rows = Array.from(host.querySelectorAll("tbody tr")).filter(visible);
    const first = rows[0] ?? host.querySelector("form,input,textarea");
    const toolbar = host.querySelector('[role="toolbar"], form, [class*="filter"], [class*="toolbar"]');
    const name = rows[0]?.querySelector("td");
    return { viewport: { width: innerWidth, height: innerHeight }, host: box(host), firstBodyY: first ? box(first).y : null,
      visibleRows: rows.filter(node => box(node).y >= 0 && box(node).bottom <= innerHeight).length,
      toolbar: toolbar ? box(toolbar) : null, nameColumnWidth: name ? box(name).width : null,
      documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      inputProfile: matchMedia("(any-pointer: coarse)").matches ? "coarse" : "fine", controls };
  });
  await info.attach(`927-${screen}-${facts.viewport.width}-computed`, { body: JSON.stringify({ screen, facts, approval: "OBSERVED_NOT_APPROVED", comparison: "before=after: product UI source unchanged" }), contentType: "application/json" });
}
