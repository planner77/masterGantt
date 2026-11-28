import type Database from "better-sqlite3";
import type { AppLocale } from "../../lib/i18n/locales";

export interface OverrideRecord {
  namespace: string;
  key: string;
  locale: AppLocale;
  sourceSignature: string;
  draftValue: string | null;
  draftPresent: number;
  publishedValue: string | null;
  publishedSignature: string | null;
  updatedAt: string;
  updatedBy: string;
  revision: number;
}
export type PublishedRecord = Pick<OverrideRecord, "namespace" | "key" | "locale" | "sourceSignature"> & { value: string };
export interface I18nState { revision: number; publishedRevision: number; updatedAt: string }
export type I18nAction = "SAVE_DRAFT" | "VALIDATE" | "PUBLISH" | "RETRACT" | "RESTORE";

export class I18nRepository {
  constructor(private readonly database: Database.Database) {}

  state(): I18nState {
    return this.database.prepare("SELECT revision, published_revision AS publishedRevision, updated_at AS updatedAt FROM i18n_catalog_state WHERE id = 1").get() as I18nState;
  }

  rows(): OverrideRecord[] {
    return this.database.prepare(`SELECT namespace,key,locale,source_signature AS sourceSignature,draft_value AS draftValue,
      draft_present AS draftPresent,published_value AS publishedValue,published_signature AS publishedSignature,
      updated_at AS updatedAt,updated_by AS updatedBy,revision FROM i18n_overrides ORDER BY namespace,key,locale`).all() as OverrideRecord[];
  }

  saveDraft(row: { namespace: string; key: string; locale: AppLocale; sourceSignature: string; value: string | null }, now: string, actor: string, revision: number): void {
    this.database.prepare(`INSERT INTO i18n_overrides(namespace,key,locale,source_signature,draft_value,draft_present,updated_at,updated_by,revision)
      VALUES (@namespace,@key,@locale,@sourceSignature,@value,1,@now,@actor,@revision)
      ON CONFLICT(namespace,key,locale) DO UPDATE SET source_signature=excluded.source_signature,draft_value=excluded.draft_value,
      draft_present=1,updated_at=excluded.updated_at,updated_by=excluded.updated_by,revision=excluded.revision`).run({ ...row, now, actor, revision });
  }

  publish(row: OverrideRecord, value: string | null, signature: string, now: string, actor: string, revision: number): void {
    this.database.prepare(`UPDATE i18n_overrides SET published_value=@value,published_signature=@signature,draft_value=NULL,draft_present=0,
      updated_at=@now,updated_by=@actor,revision=@revision WHERE namespace=@namespace AND key=@key AND locale=@locale`).run({ namespace: row.namespace, key: row.key, locale: row.locale, value, signature, now, actor, revision });
  }

  withdraw(row: OverrideRecord, now: string, actor: string, revision: number): void {
    this.database.prepare("UPDATE i18n_overrides SET published_value=NULL,published_signature=NULL,updated_at=?,updated_by=?,revision=? WHERE namespace=? AND key=? AND locale=?").run(now, actor, revision, row.namespace, row.key, row.locale);
  }

  replacePublished(rows: PublishedRecord[], now: string, actor: string, revision: number): void {
    this.database.prepare("UPDATE i18n_overrides SET published_value=NULL,published_signature=NULL,updated_at=?,updated_by=?,revision=? WHERE published_value IS NOT NULL").run(now, actor, revision);
    const statement = this.database.prepare(`INSERT INTO i18n_overrides(namespace,key,locale,source_signature,published_value,published_signature,updated_at,updated_by,revision)
      VALUES (@namespace,@key,@locale,@sourceSignature,@value,@sourceSignature,@now,@actor,@revision)
      ON CONFLICT(namespace,key,locale) DO UPDATE SET published_value=excluded.published_value,published_signature=excluded.published_signature,
      updated_at=excluded.updated_at,updated_by=excluded.updated_by,revision=excluded.revision`);
    for (const row of rows) statement.run({ ...row, now, actor, revision });
  }

  advance(expected: number, published: boolean, now: string): boolean {
    return this.database.prepare("UPDATE i18n_catalog_state SET revision=revision+1,published_revision=published_revision+?,updated_at=? WHERE id=1 AND revision=?").run(published ? 1 : 0, now, expected).changes === 1;
  }

  addHistory(revision: number, rows: PublishedRecord[], now: string, actor: string, action: "PUBLISH" | "RETRACT" | "RESTORE"): void {
    this.database.prepare("INSERT INTO i18n_published_history(revision,snapshot_json,created_at,actor,action) VALUES (?,?,?,?,?)").run(revision, JSON.stringify(rows), now, actor, action);
  }

  history() {
    return this.database.prepare("SELECT revision,created_at AS createdAt,actor,action FROM i18n_published_history ORDER BY revision DESC LIMIT 100").all() as { revision: number; createdAt: string; actor: string; action: string }[];
  }

  historySnapshot(revision: number): PublishedRecord[] | undefined {
    const json = this.database.prepare("SELECT snapshot_json FROM i18n_published_history WHERE revision=?").pluck().get(revision) as string | undefined;
    return json === undefined ? undefined : JSON.parse(json) as PublishedRecord[];
  }

  audit() {
    return this.database.prepare(`SELECT id,revision,published_revision AS publishedRevision,namespace,key,locale,action,before_value AS beforeValue,
      after_value AS afterValue,created_at AS createdAt,actor FROM i18n_audit ORDER BY id DESC LIMIT 200`).all();
  }

  addAudit(row: { namespace: string; key: string; locale: AppLocale }, before: string | null, after: string | null, state: I18nState, action: I18nAction, now: string, actor: string): void {
    this.database.prepare(`INSERT INTO i18n_audit(revision,published_revision,namespace,key,locale,action,before_value,after_value,created_at,actor)
      VALUES (@revision,@publishedRevision,@namespace,@key,@locale,@action,@before,@after,@now,@actor)`).run({ ...row, revision: state.revision, publishedRevision: state.publishedRevision, action, before, after, now, actor });
  }
}
