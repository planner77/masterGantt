import { messages, type MessageParameters } from "./app-catalog";
import { LOCALE_FORMATS, type AppLocale } from "./locales";
import { getRuntimeOverrides, overrideLookup } from "./override-runtime";
import { overrideTemplate } from "./override-validation";
import type { RuntimeOverrideSnapshot } from "./override-contract";

export { messages } from "./app-catalog";
export type { MessageCatalog, MessageEntry, MessageKey, MessageParameters } from "./app-catalog";

/** Values are plain text. Callers render through React, never as HTML. */
export function translate(locale: AppLocale, key: string | null | undefined, parameters: MessageParameters = {}, overrides: RuntimeOverrideSnapshot = getRuntimeOverrides()): string {
  const source = key ?? "";
  const entry = messages[source];
  const variants = entry?.plural?.[locale];
  const plural = variants && typeof parameters.count === "number"
    ? variants[new Intl.PluralRules(LOCALE_FORMATS[locale]).select(parameters.count) === "one" ? "one" : "other"]
    : undefined;
  const override = entry ? overrideLookup(`app:${source}`, locale, overrides) : undefined;
  const baseline = locale === "ko" ? entry?.ko ?? source : plural ?? entry?.[locale] ?? entry?.ko ?? source;
  const message = override ? overrideTemplate(override, locale, parameters.count) : baseline;
  return message.replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g, (placeholder, name: string) =>
    Object.hasOwn(parameters, name) ? (typeof parameters[name] === "number" ? formatLocaleNumber(parameters[name], locale) : String(parameters[name] ?? "")) : placeholder);
}

export function displayName(item: { name: string; translations?: Partial<Record<AppLocale, string>> }, locale: AppLocale): string {
  const translated = item.translations?.[locale];
  return typeof translated === "string" && translated.trim().length > 0 ? translated : item.name;
}

export function formatLocaleNumber(value: number, locale: AppLocale, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(LOCALE_FORMATS[locale], options).format(value);
}

const safeErrors: Readonly<Record<string, string>> = {
  VALIDATION_ERROR: "입력값을 확인해 주세요.", INVALID_REQUEST: "입력값을 확인해 주세요.",
  UNAUTHORIZED: "인증이 필요합니다.", FORBIDDEN: "이 작업을 수행할 권한이 없습니다.",
  PROJECT_NOT_FOUND: "프로젝트를 찾을 수 없습니다.",
  NOT_FOUND: "요청한 항목을 찾을 수 없습니다.", REVISION_CONFLICT: "다른 변경사항이 있습니다. 최신 정보를 확인해 주세요.",
  PRECONDITION_FAILED: "다른 변경사항이 있습니다. 최신 정보를 확인해 주세요.", RATE_LIMITED: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
};
/** Unknown upstream exceptions never become user-visible text through this mapper. */
export function translateErrorCode(locale: AppLocale, code: unknown): string {
  return translate(locale, typeof code === "string" && Object.hasOwn(safeErrors, code) ? safeErrors[code] : "요청을 처리하지 못했습니다. 다시 시도해 주세요.");
}
