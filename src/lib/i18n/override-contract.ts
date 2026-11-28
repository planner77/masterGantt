import type { AppLocale } from "./locales";

export type OverrideText = string | { base: string; one: string; other: string };
export type LocalizedOverrides = Partial<Record<AppLocale, OverrideText>>;
export type OverrideDraft = Partial<Record<AppLocale, OverrideText | null>>;

export interface OverrideManifestEntry {
  id: string;
  key: string;
  namespace: string;
  source: string;
  signature: string;
  baseline: Record<AppLocale, OverrideText>;
  missing: AppLocale[];
  unused?: boolean;
}

export interface OverrideRecord {
  id: string;
  signature: string;
  draft: OverrideDraft;
  published: LocalizedOverrides;
  draftSignatures?: Partial<Record<AppLocale, string>>;
  publishedSignatures?: Partial<Record<AppLocale, string>>;
  validationIssues?: Partial<Record<AppLocale, string[]>>;
  publishedValidationIssues?: Partial<Record<AppLocale, string[]>>;
  updatedAt: string;
  actor: string;
  revision: number;
}

export interface OverrideHistory {
  id: number;
  revision: number;
  publishedRevision: number;
  keyId: string;
  action: string;
  actor: string;
  at: string;
  before: unknown;
  after: unknown;
}

export interface OverrideAdminResponse {
  revision: number;
  publishedRevision: number;
  records: OverrideRecord[];
  history: OverrideHistory[];
}

export type OverrideCommand =
  | { action: "save" | "validate" | "publish"; id: string; signature: string; values: OverrideDraft; confirmed?: boolean }
  | { action: "withdraw"; id: string; signature: string }
  | { action: "restore"; publishedRevision: number; confirmed: boolean };

export interface OverrideCommandResponse {
  revision: number;
  publishedRevision: number;
  issues: Partial<Record<AppLocale, string[]>>;
}

export interface RuntimeOverrideSnapshot {
  revision: number;
  entries: Record<string, { signature: string; values: LocalizedOverrides }>;
}
