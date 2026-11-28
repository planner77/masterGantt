import { SVAR_LOCALES } from "../../features/gantt/svar-locales";
import { descriptionUi, markdownEnglishDefaults, markdownToolbarTranslations } from "../../features/markdown/description-translations";
import { appCatalogs, type MessageCatalog } from "./app-catalog";
import unusedAppMessages from "./unused-app-messages.json";
import { SUPPORTED_LOCALES, type AppLocale } from "./locales";
import type { OverrideManifestEntry, OverrideText } from "./override-contract";

const unusedKeys = new Set(unusedAppMessages);
const entries = new Map<string, OverrideManifestEntry>();
const shadowedAppKeys = new Map<string, string[]>();

function register(id: string, namespace: string, key: string, baseline: Record<AppLocale, OverrideText>, missing: AppLocale[] = []) {
  const existing = entries.get(id);
  if (existing) {
    if (!id.startsWith("app:")) throw new Error(`Duplicate UI translation ID: ${id}`);
    const history = shadowedAppKeys.get(key) ?? [existing.namespace];
    history.push(namespace);
    shadowedAppKeys.set(key, history);
  }
  const source = typeof baseline.ko === "string" ? baseline.ko : baseline.ko.base;
  // Retain exact source identity across Node and browsers without a truncated hash.
  const unused = id.startsWith("app:") && unusedKeys.has(key);
  const signature = JSON.stringify([1, namespace, key, baseline.ko, baseline.en, baseline.vi, missing, unused]);
  entries.set(id, { id, namespace, key, source, baseline, signature, missing, ...(unused ? { unused } : {}) });
}

function baselines(read: (locale: AppLocale) => OverrideText): Record<AppLocale, OverrideText> {
  return { ko: read("ko"), en: read("en"), vi: read("vi") };
}

for (const [catalog, messages] of appCatalogs) {
  for (const [key, entry] of Object.entries(messages as MessageCatalog)) {
    // Follow translate's historical Korean base and EN/VI plural behavior.
    const baseline = baselines(locale => {
      const base = locale === "ko" ? entry.ko ?? key : entry[locale] || entry.ko || key;
      const variants = locale === "ko" ? undefined : entry.plural?.[locale];
      return variants ? { base, ...variants } : base;
    });
    register(`app:${key}`, `app.${catalog}`, key, baseline,
      SUPPORTED_LOCALES.filter(locale => locale !== "ko" && !entry[locale]?.trim()));
  }
}

export const svarWordGroups = ["gantt", "core", "calendar"] as const;
for (const group of svarWordGroups) {
  for (const [key, value] of Object.entries(SVAR_LOCALES.ko[group])) {
    if (typeof value !== "string") continue;
    register(`svar.${group}:${key}`, `svar.${group}`, key, baselines(locale =>
      (SVAR_LOCALES[locale][group] as Record<string, unknown>)[key] as string));
  }
}

for (const [key, english] of Object.entries(markdownEnglishDefaults)) {
  const [ko, vi] = markdownToolbarTranslations[key];
  register(`mdx:${key}`, "mdx.toolbar", key, { ko, en: english, vi });
}
for (const key of Object.keys(descriptionUi.ko)) {
  register(`mdx.ui:${key}`, "mdx.ui", key, baselines(locale => descriptionUi[locale][key]));
}

export const overrideManifest: readonly OverrideManifestEntry[] = [...entries.values()];
export const appCatalogCollisions: ReadonlyMap<string, readonly string[]> = shadowedAppKeys;

export function getOverrideEntry(id: string): OverrideManifestEntry | undefined {
  return entries.get(id);
}
