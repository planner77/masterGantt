import { createHash } from "node:crypto";
import type Database from "better-sqlite3";
import type { AppLocale } from "../../lib/i18n/locales";
import { isAppLocale } from "../../lib/i18n/locales";
import type { OverrideAdminResponse, OverrideCommand, OverrideCommandResponse, OverrideRecord as AdminRecord, OverrideText, RuntimeOverrideSnapshot } from "../../lib/i18n/override-contract";
import { getOverrideEntry } from "../../lib/i18n/override-manifest";
import { validateOverride } from "../../lib/i18n/override-validation";
import { PublicApiError } from "../http/api-error-core";
import { ProjectMasterService } from "../project-master/project-master-service-core";
import { I18nRepository, type PublishedRecord } from "./i18n-repository-core";

type Session = { id: number; expiresAt: string };
export interface I18nServiceOptions { clock?: () => Date; authorizeAdmin?: (token: string | undefined) => Session | undefined }
const invalid = (message: string): never => { throw new PublicApiError(422, "INVALID_I18N_OVERRIDE", message); };
const parseText = (value: string): OverrideText => JSON.parse(value) as OverrideText;
const encode = (value: OverrideText | null): string | null => value === null || (typeof value === "string" && !value.trim()) ? null : JSON.stringify(value);
function adminText(raw: string): { value: OverrideText; malformed: boolean } {
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value === "string" || (value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 3 && ["base", "one", "other"].every(key => typeof Reflect.get(value, key) === "string"))) return { value: value as OverrideText, malformed: false };
  } catch { /* Keep the literal stored bytes available for an administrator to replace. */ }
  return { value: raw, malformed: true };
}

function commandObject(input: unknown): OverrideCommand {
  if (!input || typeof input !== "object" || Array.isArray(input)) invalid("Use a translation command object.");
  const object = input as Record<string, unknown>;
  const allowed = object.action === "restore" ? ["action", "publishedRevision", "confirmed"] : object.action === "withdraw" ? ["action", "id", "signature"] : ["action", "id", "signature", "values", "confirmed"];
  if (Object.keys(object).some((key) => !allowed.includes(key))) invalid("Unknown command fields.");
  if (typeof object.action !== "string" || !["save", "validate", "publish", "withdraw", "restore"].includes(object.action)) invalid("Unknown translation action.");
  if (object.action === "restore") {
    if (!Number.isSafeInteger(object.publishedRevision) || Number(object.publishedRevision) < 1 || object.confirmed !== true) invalid("Confirm the published revision to restore.");
    return object as OverrideCommand;
  }
  if (typeof object.id !== "string" || object.id.length < 1 || object.id.length > 1000 || /[\u0000-\u001f\u007f]/u.test(object.id)) invalid("Invalid translation key ID.");
  if (typeof object.signature !== "string" || object.signature.length > 32768) invalid("Invalid source signature.");
  if (object.action !== "withdraw") {
    if (!object.values || typeof object.values !== "object" || Array.isArray(object.values) || Object.keys(object.values).length < 1 || Object.keys(object.values).some((key) => !isAppLocale(key))) invalid("Use at least one supported locale.");
    if (object.action === "publish" && object.confirmed !== true) invalid("Confirm translation meaning before publishing.");
  }
  if (object.action !== "withdraw") {
    const values = Object.fromEntries(Object.entries(object.values as Record<string, unknown>).map(([locale, value]) => [locale, typeof value === "string" && !value.trim() ? null : value]));
    return { ...object, values } as OverrideCommand;
  }
  return object as OverrideCommand;
}

export class I18nService {
  readonly repository: I18nRepository;
  private readonly clock: () => Date;
  private readonly authorize: (token: string | undefined) => Session | undefined;
  constructor(private readonly database: Database.Database, options: I18nServiceOptions = {}) {
    this.repository = new I18nRepository(database);
    this.clock = options.clock ?? (() => new Date());
    const master = new ProjectMasterService(database, { clock: this.clock });
    this.authorize = options.authorizeAdmin ?? master.authorizeAdmin.bind(master);
  }

  requireAdmin(token: string | undefined): Session {
    const session = this.authorize(token);
    if (!session || !Number.isFinite(Date.parse(session.expiresAt)) || Date.parse(session.expiresAt) <= this.clock().getTime()) throw new PublicApiError(401, "PROJECT_MASTER_ADMIN_REQUIRED", "A valid project master administrator session is required.");
    return session;
  }

  private requireRevision(expected: number): void {
    if (!Number.isSafeInteger(expected) || expected < 1 || this.repository.state().revision !== expected) throw new PublicApiError(412, "I18N_REVISION_MISMATCH", "Translations changed. Reload and compare your draft.");
  }

  private published(): PublishedRecord[] {
    return this.repository.rows().flatMap((row) => {
      const entry = getOverrideEntry(row.key);
      if (!entry || entry.unused || row.namespace !== entry.namespace || row.publishedSignature !== entry.signature || row.publishedValue === null) return [];
      try {
        const value = parseText(row.publishedValue);
        return validateOverride(entry, row.locale, value).length ? [] : [{ namespace: row.namespace, key: row.key, locale: row.locale, sourceSignature: row.publishedSignature, value: row.publishedValue }];
      } catch { return []; }
    });
  }

  runtime(): RuntimeOverrideSnapshot {
    return this.database.transaction(() => {
      const entries: RuntimeOverrideSnapshot["entries"] = {};
      for (const row of this.published()) {
        entries[row.key] ??= { signature: row.sourceSignature, values: {} };
        entries[row.key].values[row.locale] = parseText(row.value);
      }
      const snapshot = { revision: this.repository.state().publishedRevision, entries };
      if (Buffer.byteLength(JSON.stringify(snapshot), "utf8") > 4 * 1024 * 1024) throw new PublicApiError(503, "I18N_RUNTIME_TOO_LARGE", "Translation snapshot exceeded its bound.");
      return snapshot;
    }).deferred();
  }

  admin(token: string | undefined): OverrideAdminResponse {
    return this.database.transaction(() => {
      this.requireAdmin(token);
      type RecordWithValidation = AdminRecord & Required<Pick<AdminRecord,
        "publishedSignatures" | "draftSignatures" | "validationIssues" | "publishedValidationIssues"
      >>;
      const records = new Map<string, RecordWithValidation>();
      const rows = this.repository.rows();
      const currentRows = new Set(rows.filter(row => getOverrideEntry(row.key)?.namespace === row.namespace)
        .map(row => JSON.stringify([row.key, row.locale])));
      for (const row of rows) {
        if (getOverrideEntry(row.key)?.namespace !== row.namespace && currentRows.has(JSON.stringify([row.key, row.locale]))) continue;
        let record = records.get(row.key);
        if (!record) {
          record = { id: row.key, signature: row.sourceSignature, draft: {}, published: {}, updatedAt: row.updatedAt, actor: row.updatedBy, revision: row.revision, publishedSignatures: {}, draftSignatures: {}, validationIssues: {}, publishedValidationIssues: {} };
          records.set(row.key, record);
        }
        if (row.draftPresent) {
          const parsed = row.draftValue === null ? undefined : adminText(row.draftValue);
          record.draft[row.locale] = parsed?.value ?? null;
          record.draftSignatures[row.locale] = row.sourceSignature;
          if (parsed?.malformed) record.validationIssues[row.locale] = ["STORED_VALUE_INVALID"];
        }
        if (row.publishedValue !== null) {
          const parsed = adminText(row.publishedValue);
          record.published[row.locale] = parsed.value;
          record.publishedSignatures[row.locale] = row.publishedSignature ?? "";
          const entry = getOverrideEntry(row.key);
          const errors = parsed.malformed ? ["STORED_VALUE_INVALID"] : validateOverride(entry, row.locale, parsed.value);
          if (errors.length) {
            record.publishedValidationIssues[row.locale] = errors;
            record.validationIssues[row.locale] = [...new Set([...(record.validationIssues[row.locale] ?? []), ...errors])];
          }
        }
        if (row.revision >= record.revision) Object.assign(record, { signature: row.sourceSignature, revision: row.revision, updatedAt: row.updatedAt, actor: row.updatedBy });
      }
      const state = this.repository.state();
      const history = (this.repository.audit() as { id: number; revision: number; publishedRevision: number; key: string; locale: AppLocale; action: string; actor: string; createdAt: string; beforeValue: string | null; afterValue: string | null }[]).map((row) => ({ id: row.id, revision: row.revision, publishedRevision: row.publishedRevision, keyId: row.key, action: row.action, actor: row.actor, at: row.createdAt, before: { [row.locale]: row.beforeValue === null ? null : adminText(row.beforeValue).value }, after: { [row.locale]: row.afterValue === null ? null : adminText(row.afterValue).value } }));
      const snapshot = { revision: state.revision, publishedRevision: state.publishedRevision, records: [...records.values()], history };
      if (Buffer.byteLength(JSON.stringify(snapshot), "utf8") > 8 * 1024 * 1024) throw new PublicApiError(503, "I18N_ADMIN_TOO_LARGE", "Translation administration snapshot exceeded its bound.");
      return snapshot;
    }).deferred();
  }

  command(token: string | undefined, expected: number, input: unknown): OverrideCommandResponse {
    this.requireAdmin(token);
    const command = commandObject(input);
    return this.database.transaction(() => {
      const session = this.requireAdmin(token);
      this.requireRevision(expected);
      const now = this.clock().toISOString();
      const actor = createHash("sha256").update(`i18n-admin:${session.id}`).digest("hex").slice(0, 24);
      if (command.action === "restore") return this.restore(command.publishedRevision, now, actor, expected, token);
      const entry = getOverrideEntry(command.id);
      const proposal = !entry && /^proposal:[a-zA-Z0-9_-]{1,120}$/.test(command.id) && command.signature === "";
      const rows = this.repository.rows().filter((row) => row.key === command.id);
      if (command.action === "withdraw") {
        if (command.signature !== entry?.signature && !rows.some(row => row.sourceSignature === command.signature || row.publishedSignature === command.signature)) invalid("The source key or signature changed. Compare the current source.");
        const selected = rows.filter((row) => row.publishedValue !== null);
        if (!selected.length) return { ...this.revisions(), issues: {} };
        const state = { revision: expected + 1, publishedRevision: this.repository.state().publishedRevision + 1, updatedAt: now };
        for (const row of selected) {
          this.repository.withdraw(row, now, actor, state.revision);
          this.repository.addAudit(row, row.publishedValue, null, state, "RETRACT", now, actor);
        }
        this.finish(expected, true, now, actor, "RETRACT");
        return { ...this.revisions(), issues: {} };
      }
      if ((!entry && !proposal) || (entry && command.signature !== entry.signature)) invalid("The source key or signature changed. Compare the current source.");
      const issues: OverrideCommandResponse["issues"] = {};
      for (const [locale, value] of Object.entries(command.values) as [AppLocale, OverrideText | null][]) {
        const errors = validateOverride(entry, locale, value);
        if (errors.length) issues[locale] = errors;
      }
      if (command.action === "validate") {
        const state = this.repository.state();
        for (const [locale, value] of Object.entries(command.values) as [AppLocale, OverrideText | null][]) this.repository.addAudit({ namespace: entry?.namespace ?? "proposal", key: command.id, locale }, null, issues[locale]?.length ? null : encode(value), state, "VALIDATE", now, actor);
        return { ...this.revisions(), issues: proposal ? { ...issues, ko: [...(issues.ko ?? []), "UNREGISTERED"] } : issues };
      }
      if (Object.keys(issues).length) throw new PublicApiError(422, "INVALID_I18N_OVERRIDE", "Translation validation failed.", Object.entries(issues).flatMap(([locale, errors]) => (errors ?? []).map((message) => ({ path: `values.${locale}`, code: "INVALID_I18N_OVERRIDE", message }))));
      if (command.action === "publish" && (!entry || entry.unused)) invalid("Unregistered or unused source keys cannot be published.");
      const published = command.action === "publish";
      const state = { revision: expected + 1, publishedRevision: this.repository.state().publishedRevision + (published ? 1 : 0), updatedAt: now };
      for (const [locale, value] of Object.entries(command.values) as [AppLocale, OverrideText | null][]) {
        const old = rows.find((row) => row.locale === locale && row.namespace === (entry?.namespace ?? "proposal"));
        if (published) {
          if (!old?.draftPresent || old.sourceSignature !== command.signature || old.draftValue !== encode(value)) throw new PublicApiError(409, "I18N_DRAFT_CHANGED", "Save and review this exact draft before publishing.");
          this.repository.publish(old, encode(value), command.signature, now, actor, state.revision);
        } else this.repository.saveDraft({ namespace: entry?.namespace ?? "proposal", key: command.id, locale, sourceSignature: command.signature, value: encode(value) }, now, actor, state.revision);
        this.repository.addAudit({ namespace: entry?.namespace ?? "proposal", key: command.id, locale }, published ? old?.publishedValue ?? null : old?.draftValue ?? null, encode(value), state, published ? "PUBLISH" : "SAVE_DRAFT", now, actor);
      }
      this.finish(expected, published, now, actor, "PUBLISH");
      // Reject oversized aggregates within this transaction so administration stays recoverable.
      this.admin(token);
      this.runtime();
      return { ...this.revisions(), issues: {} };
    }).immediate();
  }

  private revisions() { const { revision, publishedRevision } = this.repository.state(); return { revision, publishedRevision }; }

  private finish(expected: number, published: boolean, now: string, actor: string, action: "PUBLISH" | "RETRACT" | "RESTORE"): void {
    if (!this.repository.advance(expected, published, now)) throw new PublicApiError(412, "I18N_REVISION_MISMATCH", "Translations changed. Reload and compare your draft.");
    if (published) this.repository.addHistory(this.repository.state().publishedRevision, this.published(), now, actor, action);
  }

  private restore(revision: number, now: string, actor: string, expected: number, token: string | undefined): OverrideCommandResponse {
    let snapshot: PublishedRecord[] | undefined;
    try { snapshot = this.repository.historySnapshot(revision); }
    catch { invalid("Published history is invalid. Select another revision."); }
    if (!snapshot) throw new PublicApiError(404, "I18N_HISTORY_NOT_FOUND", "Published history was not found.");
    if (!Array.isArray(snapshot)) invalid("Published history is invalid. Select another revision.");
    for (const row of snapshot) {
      if (!row || typeof row !== "object" || typeof row.key !== "string" || typeof row.value !== "string") invalid("Published history is invalid. Select another revision.");
      const parsed = adminText(row.value);
      if (parsed.malformed) invalid("Published history is invalid. Select another revision.");
      const entry = getOverrideEntry(row.key);
      if (!entry || entry.unused || !isAppLocale(row.locale) || row.namespace !== entry.namespace || row.sourceSignature !== entry.signature || validateOverride(entry, row.locale, parsed.value).length) invalid("History contains changed source. Review and publish a fresh draft.");
    }
    const before = this.published();
    const state = { revision: expected + 1, publishedRevision: this.repository.state().publishedRevision + 1, updatedAt: now };
    this.repository.replacePublished(snapshot, now, actor, state.revision);
    const identities = new Map([...before, ...snapshot].map((row) => [JSON.stringify([row.namespace, row.key, row.locale]), row]));
    for (const row of identities.values()) {
      const previous = before.find((candidate) => candidate.key === row.key && candidate.locale === row.locale)?.value ?? null;
      const next = snapshot.find((candidate) => candidate.key === row.key && candidate.locale === row.locale)?.value ?? null;
      this.repository.addAudit(row, previous, next, state, "RESTORE", now, actor);
    }
    if (!identities.size) this.repository.addAudit({ namespace: "catalog", key: "catalog:published", locale: "ko" }, null, null, state, "RESTORE", now, actor);
    this.finish(expected, true, now, actor, "RESTORE");
    this.admin(token);
    this.runtime();
    return { ...this.revisions(), issues: {} };
  }
}
