import { markdownEnglishDefaults, translateMarkdownToolbar } from "../../features/markdown/description-translations";
import { LOCALE_FORMATS, type AppLocale } from "./locales";
import type { OverrideManifestEntry, OverrideText } from "./override-contract";

export const MAX_OVERRIDE_TEXT = 2000;
const forbiddenMarkup = /[<>`]|!\[|\]\s*\(|(?:https?:\/\/|www\.|(?:javascript|vbscript|data|file|mailto):|\/\/\S+)|(?:\*\*|__|~~)|(?:^|\n)\s*(?:#{1,6}\s|[-*+]\s|\d+\.\s)/iu;
const forbiddenCharacters = /[\p{Cf}\p{Cs}\u0000-\u0009\u000b-\u001f\u007f-\u009f\u2028\u2029]/u;
const shortcut = /(?:\b(?:(?:ctrl|control|shift|alt|option|meta|cmd|command)\s*\+\s*)+[\p{L}\p{N}]+|[⌘⌥⇧⌃]+[\p{L}\p{N}]?|\b(?:F(?:[1-9]|1[0-2])|Esc|Escape)\b)/giu;
const branches = ["base", "one", "other"] as const;

function placeholderPattern(mustache: boolean): RegExp {
  return mustache ? /\{\{([A-Za-z0-9_]+)\}\}/g : /\{([A-Za-z][A-Za-z0-9_]*)\}/g;
}

function validateText(baseline: string | undefined, value: unknown, mustache: boolean): string[] {
  if (typeof value !== "string" || !value.trim()) return ["TEXT_REQUIRED"];
  const issues: string[] = [];
  if (value.length > MAX_OVERRIDE_TEXT) issues.push("TEXT_TOO_LONG");
  if (value.normalize("NFC") !== value) issues.push("NFC_REQUIRED");
  if (forbiddenCharacters.test(value) || (value.includes("\n") && !baseline?.includes("\n"))) issues.push("INVALID_CHARACTER");
  if (forbiddenMarkup.test(value)) issues.push("PLAIN_TEXT_REQUIRED");
  const pattern = placeholderPattern(mustache);
  if (/\{|\}/.test(value.replace(pattern, "")) ||
      (baseline !== undefined && JSON.stringify(value.match(pattern)?.sort() ?? []) !== JSON.stringify(baseline.match(pattern)?.sort() ?? []))) {
    issues.push("PLACEHOLDER_MISMATCH");
  }
  if (JSON.stringify(value.match(shortcut) ?? []) !== JSON.stringify(baseline?.match(shortcut) ?? [])) issues.push("SHORTCUT_MISMATCH");
  return issues;
}

export function validateOverride(entry: OverrideManifestEntry | undefined, locale: AppLocale, value: unknown): string[] {
  if (value === null) return [];
  const baseline = entry?.baseline[locale];
  const mustache = entry?.namespace === "mdx.toolbar";
  if (!baseline || typeof baseline === "string") return validateText(baseline, value, mustache);
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      Object.keys(value).length !== branches.length || !branches.every(branch => Object.hasOwn(value, branch))) return ["PLURAL_SHAPE_MISMATCH"];
  return [...new Set(branches.flatMap(branch => validateText(baseline[branch], Reflect.get(value, branch), mustache)))];
}

export function overrideTemplate(value: OverrideText, locale: AppLocale, count: unknown): string {
  if (typeof value === "string") return value;
  if (typeof count !== "number") return value.base;
  return value[new Intl.PluralRules(LOCALE_FORMATS[locale]).select(count) === "one" ? "one" : "other"];
}

export function previewOverride(value: OverrideText, locale: AppLocale, count = 2, entry?: OverrideManifestEntry): string {
  if (entry?.namespace === "mdx.toolbar" && typeof value === "string") {
    const fallback = markdownEnglishDefaults[entry.key];
    if (fallback) return translateMarkdownToolbar(locale, entry.key, fallback, { level: count }, false, value);
  }
  return overrideTemplate(value, locale, count).replace(/\{\{(\w+)\}\}|\{(\w+)\}/g, (_, mdx, app) => {
    const name = mdx ?? app;
    if (name === "shortcut") return "Ctrl+Z";
    if (name === "count" || name === "level") return new Intl.NumberFormat(LOCALE_FORMATS[locale]).format(count);
    return `[${name}]`;
  });
}
