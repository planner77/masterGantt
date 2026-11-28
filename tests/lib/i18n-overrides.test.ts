import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { unusedAppMessageKeys } from "../../scripts/i18n-consumer-inventory";
import { getSvarOverrideWords } from "../../src/features/gantt/svar-override-words";
import { ganttColumnHeader, SVAR_LOCALES } from "../../src/features/gantt/svar-locales";
import { translateMarkdownToolbar } from "../../src/features/markdown/description-translations";
import { displayName, messages, translate } from "../../src/lib/i18n";
import { appCatalogCollisions, getOverrideEntry, overrideManifest } from "../../src/lib/i18n/override-manifest";
import { decodeRuntimeOverrides, EMPTY_OVERRIDES, getRuntimeOverrides, startOverrideRefresh } from "../../src/lib/i18n/override-runtime";
import { previewOverride, validateOverride } from "../../src/lib/i18n/override-validation";
import { unusedAppMessages } from "../../src/lib/i18n/unused-app-messages";

const greeting = getOverrideEntry("app:선택한 리소스: {name}")!;
const date = getOverrideEntry("svar.gantt:시작")!;
const undo = getOverrideEntry("mdx:toolbar.undo")!;
const days = getOverrideEntry("app:{count}일")!;
const snapshot = (revision = 1) => decodeRuntimeOverrides({ revision, entries: {
  [greeting.id]: { signature: greeting.signature, values: { en: "Owner {name}" } },
  [date.id]: { signature: date.signature, values: { en: "Scheduled start" } },
  [undo.id]: { signature: undo.signature, values: { en: "Undo edit {{shortcut}}" } },
}});

describe("#892 fixed UI manifest", () => {
  it("matches static source, preserves merge precedence and explicitly checks reviewed collisions", () => {
    expect(new Set(overrideManifest.map(entry => entry.id)).size).toBe(overrideManifest.length);
    expect(overrideManifest.filter(entry => entry.id.startsWith("app:"))).toHaveLength(Object.keys(messages).length);
    expect([...appCatalogCollisions.keys()].sort()).toEqual([
      "다시 조회", "하위 작업 없음", "SVAR Gantt 데모 일정", "미지정", "미산정", "수정", "삭제", "저장",
      "취소", "닫기", "선택", "선택 해제", "작업", "개", "리소스", "완전 미할당", "기간",
    ].sort());
    for (const [key, provenance] of appCatalogCollisions) expect(getOverrideEntry(`app:${key}`)?.namespace).toBe(provenance.at(-1));
    expect(getOverrideEntry("app:다국어 관리")?.baseline.en).toBe("Translation management");
    expect(unusedAppMessageKeys(fileURLToPath(new URL("../../src", import.meta.url)))).toEqual(unusedAppMessages);
    expect(getOverrideEntry('app:[role="tablist"][aria-label="프로젝트 작업공간"]')?.unused).toBe(true);
    expect(getOverrideEntry("svar.calendar:weekStart")).toBeUndefined();
  });

  it("validates placeholders, plural shape, control characters, URL, markdown, Unicode and actual shortcut ownership", () => {
    expect(validateOverride(greeting, "en", "Owner {name}")).toEqual([]);
    expect(validateOverride(greeting, "en", "Owner {name} {name}")).toContain("PLACEHOLDER_MISMATCH");
    expect(validateOverride(greeting, "en", "Owner {key}")).toContain("PLACEHOLDER_MISMATCH");
    expect(validateOverride(greeting, "en", "Owner {{name}}")).toContain("PLACEHOLDER_MISMATCH");
    expect(validateOverride(greeting, "en", "Owner {name}\u202e")).toContain("INVALID_CHARACTER");
    expect(validateOverride(greeting, "en", "Owner {name}\ud800")).toContain("INVALID_CHARACTER");
    expect(validateOverride(greeting, "en", "a\u0301 {name}")).toContain("NFC_REQUIRED");
    for (const content of ["<script>", "[Click](./post)", "https://example.invalid", "**bold**", "<Component />"]) {
      expect(validateOverride(greeting, "en", `Owner {name} ${content}`)).toContain("PLAIN_TEXT_REQUIRED");
    }
    expect(validateOverride(greeting, "en", "a".repeat(2001) + "{name}")).toContain("TEXT_TOO_LONG");
    expect(validateOverride(undo, "en", "Undo Ctrl+X {{shortcut}}")).toContain("SHORTCUT_MISMATCH");
    const copy = { ...greeting, baseline: { ...greeting.baseline, en: "Copy with Ctrl+C" } };
    expect(validateOverride(copy, "en", "Use Ctrl+C to copy")).toEqual([]);
    expect(validateOverride(copy, "en", "Use Ctrl+X to copy")).toContain("SHORTCUT_MISMATCH");
    expect(validateOverride(undo, "en", "Undo edit {shortcut}")).toContain("PLACEHOLDER_MISMATCH");
    expect(validateOverride(undo, "en", null)).toEqual([]);
    expect(validateOverride(days, "en", "{count} days")).toContain("PLURAL_SHAPE_MISMATCH");
    const variants = { base: "{count} calendar days", one: "{count} calendar day", other: "{count} calendar days" };
    expect(validateOverride(days, "en", variants)).toEqual([]);
    expect(previewOverride(variants, "en", 1)).toBe("1 calendar day");
    expect(previewOverride(variants, "en", 1200)).toBe("1,200 calendar days");
  });

  it("accepts only compatible published values and never retranslates an opaque name", () => {
    const decoded = decodeRuntimeOverrides({ revision: 7, entries: {
      ...snapshot().entries,
      [greeting.id]: { signature: greeting.signature, values: { en: "Owner {name}", ko: "<unsafe>", xx: "Unknown" } },
      [date.id]: { signature: "older source", values: { en: "Wrong" } },
      "proposal:sample": { signature: "", values: { en: "Unregistered" } },
    } });
    expect(Object.keys(decoded.entries)).toEqual([greeting.id, undo.id]);
    expect(decoded.entries[greeting.id].values).toEqual({ en: "Owner {name}" });
    expect(() => decodeRuntimeOverrides({ revision: -1, entries: {} })).toThrow();
    expect(translate("en", greeting.key, { name: "작업" }, decoded)).toBe("Owner 작업");
    expect(displayName({ name: "작업" }, "en")).toBe("작업");
    expect(translate("ko", greeting.key, { name: "Task" }, decoded)).toBe("선택한 리소스: Task");
    expect(translate("en", "__proto__", {}, decoded)).toBe("__proto__");
  });

  it("uses the official adapter words and actual MDX shortcut binding, retaining static fallbacks", () => {
    const next = snapshot();
    const words = getSvarOverrideWords("en", next);
    expect(ganttColumnHeader("projectStart", "en", words)).toBe("Scheduled start");
    expect(words.calendar).toEqual(SVAR_LOCALES.en.calendar);
    expect(getSvarOverrideWords("ko", next)).toBe(SVAR_LOCALES.ko);
    expect(getSvarOverrideWords("en", snapshot(2))).toBe(words);
    expect(getSvarOverrideWords("en", EMPTY_OVERRIDES)).toBe(SVAR_LOCALES.en);
    expect(translateMarkdownToolbar("en", undo.key, "Undo {{shortcut}}", {}, false, "Undo edit {{shortcut}}")).toBe("Undo edit (Ctrl+Z)");
    expect(translateMarkdownToolbar("en", undo.key, "Undo {{shortcut}}", {}, true, "Undo edit {{shortcut}}")).toBe("Undo edit (⌘Z)");
    expect(translateMarkdownToolbar("en", undo.key, "Changed upstream {{shortcut}}", {}, false, "Undo edit {{shortcut}}")).toBe("Changed upstream (Ctrl+Z)");
    expect(previewOverride("Redo edit {{shortcut}}", "en", 2, getOverrideEntry("mdx:toolbar.redo"))).toBe("Redo edit (Ctrl+Y / Ctrl+Shift+Z)");
  });
});

describe("#892 public snapshot refresh", () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it("uses a single conditional request, ignores an older generation and falls back on an unavailable response", async () => {
    vi.useFakeTimers();
    const browser = new EventTarget();
    const fakeWindow = Object.assign(browser, { setTimeout, clearTimeout, setInterval, clearInterval });
    vi.stubGlobal("window", fakeWindow);
    let resolveFirst!: (response: Response) => void;
    const first = new Promise<Response>(resolve => { resolveFirst = resolve; });
    const fetcher = vi.fn<typeof fetch>()
      .mockReturnValueOnce(first)
      .mockResolvedValueOnce(new Response(null, { status: 304 }))
      .mockResolvedValueOnce(Response.json({ data: snapshot(3) }, { headers: { ETag: '"3"' } }))
      .mockResolvedValueOnce(Response.json({}, { status: 503 }));
    vi.stubGlobal("fetch", fetcher);
    const stop = startOverrideRefresh();
    try {
      browser.dispatchEvent(new Event("focus"));
      expect(fetcher).toHaveBeenCalledTimes(1);
      resolveFirst(Response.json({ data: snapshot(4) }, { headers: { ETag: '"4"' } }));
      await vi.advanceTimersByTimeAsync(0);
      expect(getRuntimeOverrides().revision).toBe(4);
      expect(fetcher.mock.calls[1][1]?.headers).toEqual({ "If-None-Match": '"4"' });
      browser.dispatchEvent(new Event("focus"));
      await vi.advanceTimersByTimeAsync(0);
      expect(getRuntimeOverrides().revision).toBe(4);
      browser.dispatchEvent(new Event("focus"));
      await vi.advanceTimersByTimeAsync(0);
      expect(getRuntimeOverrides()).toBe(EMPTY_OVERRIDES);
    } finally { stop(); }
  });
  it("recovers an open tab after two matching origin reads of a restored lower SQLite revision", async () => {
    vi.useFakeTimers();
    const browser = new EventTarget();
    vi.stubGlobal("window", Object.assign(browser, { setTimeout, clearTimeout, setInterval, clearInterval }));
    const response = (revision: number) => Response.json({ data: snapshot(revision) }, { headers: { ETag: `"${revision}"` } });
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(response(10))
      .mockResolvedValueOnce(Response.json({}, { status: 503 }))
      .mockResolvedValueOnce(response(2))
      .mockResolvedValueOnce(response(2))
      .mockResolvedValueOnce(Response.json({}, { status: 503 }));
    vi.stubGlobal("fetch", fetcher);
    const stop = startOverrideRefresh();
    try {
      await vi.advanceTimersByTimeAsync(0);
      expect(getRuntimeOverrides().revision).toBe(10);
      for (const expected of [0, 0, 2, 0]) {
        browser.dispatchEvent(new Event("focus"));
        await vi.advanceTimersByTimeAsync(0);
        expect(getRuntimeOverrides().revision).toBe(expected);
      }
    } finally { stop(); }
  });

});


it("#923 registers local Markdown help in the existing MDX UI override manifest", () => {
  const help = getOverrideEntry("mdx.ui:helpTitle")!;
  expect(help.namespace).toBe("mdx.ui");
  expect(help.baseline).toEqual({ko:"Markdown 문법 도움말",en:"Markdown syntax help",vi:"Trợ giúp cú pháp Markdown"});
  expect(validateOverride(help,"ko","합성 문법 도움말")).toEqual([]);
  expect(getOverrideEntry("mdx.ui:helpRule")?.baseline.en).toBe("Thematic break");
  expect(getOverrideEntry("mdx.ui:helpNote")?.baseline.ko).toContain("[ ]");
});
