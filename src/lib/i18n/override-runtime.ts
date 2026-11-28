import { SUPPORTED_LOCALES, type AppLocale } from "./locales";
import type { LocalizedOverrides, OverrideText, RuntimeOverrideSnapshot } from "./override-contract";
import { getOverrideEntry } from "./override-manifest";
import { validateOverride } from "./override-validation";

export const EMPTY_OVERRIDES: RuntimeOverrideSnapshot = Object.freeze({ revision: 0, entries: Object.freeze({}) });
export const OVERRIDE_REFRESH_MS = 15_000;
const REQUEST_TIMEOUT_MS = 5_000;
const REFRESH_EVENT = "mastergantt:i18n-published";
let snapshot = EMPTY_OVERRIDES;
const listeners = new Set<() => void>();

export function getRuntimeOverrides() {
  return snapshot;
}

export function getServerOverrides() {
  return EMPTY_OVERRIDES;
}

export function subscribeOverrides(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function overrideLookup(id: string, locale: AppLocale, source: RuntimeOverrideSnapshot = snapshot): OverrideText | undefined {
  return Object.hasOwn(source.entries, id) ? source.entries[id].values[locale] : undefined;
}

export function decodeRuntimeOverrides(input: unknown): RuntimeOverrideSnapshot {
  if (!input || typeof input !== "object") throw new Error("Invalid UI override envelope");
  const { revision, entries } = input as Partial<RuntimeOverrideSnapshot>;
  if (typeof revision !== "number" || !Number.isSafeInteger(revision) || revision < 0 ||
      !entries || typeof entries !== "object" || Array.isArray(entries)) throw new Error("Invalid UI override snapshot");
  const decoded: RuntimeOverrideSnapshot["entries"] = {};
  for (const [id, candidate] of Object.entries(entries)) {
    const manifest = getOverrideEntry(id);
    if (!manifest || manifest.unused || !candidate || candidate.signature !== manifest.signature || !candidate.values ||
        typeof candidate.values !== "object") continue;
    const values: LocalizedOverrides = {};
    for (const locale of SUPPORTED_LOCALES) {
      const value = candidate.values[locale];
      if (value != null && validateOverride(manifest, locale, value).length === 0) values[locale] = value;
    }
    if (Object.keys(values).length) decoded[id] = { signature: candidate.signature, values };
  }
  return { revision, entries: decoded };
}

function replaceSnapshot(next: RuntimeOverrideSnapshot) {
  if (next.revision === snapshot.revision && JSON.stringify(next.entries) === JSON.stringify(snapshot.entries)) return;
  snapshot = next;
  for (const listener of listeners) listener();
}

/** One nonblocking, conditional read for all languages, per mounted application. */
export function startOverrideRefresh() {
  let stopped = false;
  let active: AbortController | undefined;
  let etag: string | null = null;
  let latestRevision = 0;
  let older: { revision: number; etag: string } | undefined;
  let followUp = false;
  async function refresh() {
    if (stopped) return;
    if (active) { followUp = true; return; }
    const controller = new AbortController();
    active = controller;
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch("/api/i18n/runtime", {
        credentials: "omit", cache: "no-store", signal: controller.signal,
        headers: etag ? { "If-None-Match": etag } : {},
      });
      if (stopped) return;
      if (response.status === 304 && etag) { older = undefined; return; }
      if (!response.ok) throw new Error("UI overrides unavailable");
      const next = decodeRuntimeOverrides((await response.json()).data);
      if (stopped) return;
      const nextEtag = response.headers.get("ETag");
      if (next.revision < latestRevision) {
        // One older response may be stale. Two identical, sequential origin
        // reads confirm a restored database with a lower revision counter.
        if (!nextEtag || older?.revision !== next.revision || older.etag !== nextEtag) {
          older = nextEtag ? { revision: next.revision, etag: nextEtag } : undefined;
          return;
        }
      }
      older = undefined;
      latestRevision = next.revision;
      etag = nextEtag;
      replaceSnapshot(next);
    } catch {
      if (!stopped) {
        etag = null;
        older = undefined;
        replaceSnapshot(EMPTY_OVERRIDES);
      }
    } finally {
      window.clearTimeout(timeout);
      active = undefined;
      if (followUp) {
        followUp = false;
        void refresh();
      }
    }
  }
  const onRefresh = () => { void refresh(); };
  const timer = window.setInterval(onRefresh, OVERRIDE_REFRESH_MS);
  window.addEventListener("focus", onRefresh);
  window.addEventListener(REFRESH_EVENT, onRefresh);
  onRefresh();
  return () => {
    stopped = true;
    active?.abort();
    window.clearInterval(timer);
    window.removeEventListener("focus", onRefresh);
    window.removeEventListener(REFRESH_EVENT, onRefresh);
  };
}

export function requestOverrideRefresh() {
  window.dispatchEvent(new Event(REFRESH_EVENT));
}
