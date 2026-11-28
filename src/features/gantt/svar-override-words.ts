import type { AppLocale } from "../../lib/i18n/locales";
import type { RuntimeOverrideSnapshot } from "../../lib/i18n/override-contract";
import { svarWordGroups } from "../../lib/i18n/override-manifest";
import { overrideLookup } from "../../lib/i18n/override-runtime";
import { SVAR_LOCALES } from "./svar-locales";

type SvarWords = (typeof SVAR_LOCALES)[AppLocale];
const cache = new Map<AppLocale, { signature: string; words: SvarWords }>();

/** A revision that changed only App or MDX strings does not reinitialize Core. */
export function getSvarOverrideWords(locale: AppLocale, snapshot: RuntimeOverrideSnapshot): SvarWords {
  const original = SVAR_LOCALES[locale];
  const replacements = svarWordGroups.map(group => [group, Object.fromEntries(
    Object.keys(original[group]).flatMap(key => {
      const value = overrideLookup(`svar.${group}:${key}`, locale, snapshot);
      return typeof value === "string" && value !== (original[group] as Record<string, unknown>)[key] ? [[key, value]] : [];
    }),
  )] as const);
  if (replacements.every(([, values]) => Object.keys(values).length === 0)) return original;
  const signature = JSON.stringify(replacements);
  const previous = cache.get(locale);
  if (previous?.signature === signature) return previous.words;
  const words = { ...original };
  for (const [group, values] of replacements) Object.assign(words, { [group]: { ...original[group], ...values } });
  cache.set(locale, { signature, words });
  return words;
}
