import { afterEach, describe, expect, it, vi } from "vitest";
import { join } from "node:path";
import { cpSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import type Database from "better-sqlite3";
import { openDatabase } from "../../../src/server/db/core";
import { runMigrations } from "../../../src/server/db/migrations";
import { I18nService } from "../../../src/server/i18n/i18n-service-core";
import { I18nRepository } from "../../../src/server/i18n/i18n-repository-core";
import { handleI18n } from "../../../src/server/i18n/i18n-handlers-core";
import { ProjectMasterRepository } from "../../../src/server/repositories/project-master-repository-core";
import { createSessionToken } from "../../../src/server/security/session-core";
import { FixedWindowRateLimiter } from "../../../src/server/security/rate-limit-core";
import { getOverrideEntry, overrideManifest } from "../../../src/lib/i18n/override-manifest";
import { ResourceCatalogService } from "../../../src/server/resources/resource-catalog-service-core";
import { LogisticsTypeCatalogService } from "../../../src/server/logistics/logistics-type-catalog-service-core";
import { ProjectService } from "../../../src/server/projects/project-service-core";
import type { OverrideCommand } from "../../../src/lib/i18n/override-contract";

const databases: Database.Database[] = [];
const directories: string[] = [];
afterEach(() => { vi.restoreAllMocks(); for (const database of databases.splice(0)) if (database.open) database.close(); for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true }); });
const migrations = join(process.cwd(), "db/migrations");
const entry = getOverrideEntry("app:저장")!;
function fixture(filename = ":memory:") {
  const database = openDatabase({ filename, migrationsDirectory: migrations }).database;
  databases.push(database);
  let now = new Date("2026-11-28T00:00:00.000Z");
  const session = createSessionToken();
  const adminRepo = new ProjectMasterRepository(database);
  adminRepo.insertAdminSession({ tokenHash: session.tokenHash, createdAt: now.toISOString(), expiresAt: "2026-11-28T08:00:00.000Z" });
  const service = new I18nService(database, { clock: () => now });
  const deps = { service, applicationBaseUrl: "http://localhost:3000", environment: "test", limiter: new FixedWindowRateLimiter(120, 60_000), requestId: () => "i18n-synthetic" };
  const command = (input: OverrideCommand, revision = service.repository.state().revision) => service.command(session.rawToken, revision, input);
  const request = (body?: unknown, headers: Record<string, string> = {}, method = "POST") => new Request("http://localhost:3000/api/i18n/admin/commands", { method, headers: { Origin: "http://localhost:3000", Cookie: `mastergantt_project_master_admin=${session.rawToken}`, "Content-Type": "application/json", "If-Match": `"${service.repository.state().revision}"`, ...headers }, ...(method === "GET" ? {} : { body: JSON.stringify(body) }) });
  const save = (values = { en: "Save changes" }) => command({ action: "save", id: entry.id, signature: entry.signature, values });
  const publish = (values = { en: "Save changes" }) => command({ action: "publish", id: entry.id, signature: entry.signature, values, confirmed: true });
  return { database, service, session, adminRepo, deps, request, command, save, publish, setNow: (value: string) => { now = new Date(value); } };
}
function allData(database: Database.Database) {
  return ["i18n_catalog_state", "i18n_overrides", "i18n_published_history", "i18n_audit"].map((table) => database.prepare(`SELECT * FROM ${table}`).all());
}
function temporary() { const directory = mkdtempSync(join(tmpdir(), "mastergantt-i18n-")); directories.push(directory); return directory; }

describe("Issue #892 authenticated translation transactions", () => {
  it("#925 retains obsolete published relationship overrides as history while excluding them from runtime",()=>{
    const f=fixture();f.save();f.publish();
    const retiredId="app:제어·조율 관계";
    f.database.prepare("INSERT INTO i18n_overrides(namespace,key,locale,source_signature,published_value,published_signature,updated_at,updated_by,revision) VALUES(?,?,?,?,?,?,?,?,?)")
      .run("app.domains",retiredId,"vi","legacy-relationship-signature",JSON.stringify("Synthetic retired translation"),"legacy-relationship-signature","2026-11-28T00:00:00.000Z","synthetic",2);
    const before=allData(f.database);
    expect(f.service.runtime().entries).not.toHaveProperty(retiredId);
    expect(f.service.runtime().entries[entry.id].values.en).toBe("Save changes");
    expect(f.service.admin(f.session.rawToken).records.some(row=>row.id===retiredId)).toBe(true);
    expect(allData(f.database)).toEqual(before);
  });
  it("isolates draft from public runtime and preserves other catalog revisions through publish, partial removal, withdrawal and restore", () => {
    const f = fixture();
    const unrelated = () => ["project_master_catalog_state", "country_calendar_catalog_state", "resource_catalog_state", "logistics_type_catalog_state"].map((table) => f.database.prepare(`SELECT * FROM ${table}`).all());
    const before = unrelated();
    f.save();
    expect(f.service.runtime()).toEqual({ revision: 1, entries: {} });
    expect(f.service.admin(f.session.rawToken).records[0].draft).toEqual({ en: "Save changes" });
    f.publish();
    expect(f.service.runtime()).toEqual({ revision: 2, entries: { [entry.id]: { signature: entry.signature, values: { en: "Save changes" } } } });
    f.command({ action: "save", id: entry.id, signature: entry.signature, values: { vi: "Lưu thay đổi", ko: "변경 저장" } });
    f.command({ action: "publish", id: entry.id, signature: entry.signature, values: { vi: "Lưu thay đổi", ko: "변경 저장" }, confirmed: true });
    expect(f.service.runtime().entries[entry.id].values).toEqual({ en: "Save changes", ko: "변경 저장", vi: "Lưu thay đổi" });
    f.command({ action: "save", id: entry.id, signature: entry.signature, values: { en: "" } });
    f.command({ action: "publish", id: entry.id, signature: entry.signature, values: { en: null }, confirmed: true });
    expect(f.service.runtime().entries[entry.id].values).toEqual({ ko: "변경 저장", vi: "Lưu thay đổi" });
    f.command({ action: "withdraw", id: entry.id, signature: entry.signature });
    expect(f.service.runtime().entries).toEqual({});
    f.command({ action: "restore", publishedRevision: 2, confirmed: true });
    expect(f.service.runtime().entries[entry.id].values).toEqual({ en: "Save changes" });
    const admin = f.service.admin(f.session.rawToken);
    expect(admin.history.map((row) => row.action)).toEqual(expect.arrayContaining(["SAVE_DRAFT", "PUBLISH", "RETRACT", "RESTORE"]));
    expect(JSON.stringify(admin)).not.toContain(f.session.rawToken);
    expect(admin.history.every((row) => /^[a-f0-9]{24}$/.test(row.actor))).toBe(true);
    expect(unrelated()).toEqual(before);
    expect(f.database.prepare("SELECT count(*) FROM projects").pluck().get()).toBe(0);
  });

  it("requires exact saved drafts, semantic confirmation and strong catalog CAS without partial writes", () => {
    const f = fixture();
    expect(() => f.publish()).toThrow("Save and review");
    f.save();
    const before = allData(f.database);
    expect(() => f.publish({ en: "Different" })).toThrow("Save and review");
    expect(() => f.command({ action: "publish", id: entry.id, signature: entry.signature, values: { en: "Save changes" } })).toThrow("Confirm");
    expect(() => f.command({ action: "save", id: entry.id, signature: entry.signature, values: { en: "Other" } }, 1)).toThrow("Translations changed");
    expect(allData(f.database)).toEqual(before);
    f.publish();
    const stable = allData(f.database);
    vi.spyOn(I18nRepository.prototype, "advance").mockReturnValue(false);
    expect(() => f.command({ action: "withdraw", id: entry.id, signature: entry.signature })).toThrow("Translations changed");
    expect(allData(f.database)).toEqual(stable);
  });

  it("revalidates on save, publish, runtime and historical restore and fails closed on source drift or schema tampering", () => {
    const f = fixture();
    const malformed = ["<script>x</script>", "https://example.com", "Ctrl+B", "x\u0000", "e\u0301", "{unknown}", "x".repeat(2001), "\uD800"];
    for (const value of malformed) expect(() => f.save({ en: value })).toThrow("validation failed");
    expect(() => f.command({ action: "save", id: entry.id, signature: "old", values: { en: "Save" } })).toThrow("source key or signature changed");
    expect(() => f.command({ action: "save", id: "server:INTERNAL_ERROR", signature: "", values: { en: "Visible" } })).toThrow();
    f.save(); f.publish();
    f.database.prepare("UPDATE i18n_overrides SET published_signature='old'").run();
    expect(f.service.runtime().entries).toEqual({});
    f.database.prepare("UPDATE i18n_overrides SET published_signature=?,published_value=?").run(entry.signature, JSON.stringify("<img src=x>"));
    expect(f.service.runtime().entries).toEqual({});
    f.database.prepare("UPDATE i18n_published_history SET snapshot_json=? WHERE revision=2").run(JSON.stringify([{ namespace: entry.namespace, key: entry.id, locale: "en", sourceSignature: "old", value: JSON.stringify("Save") }]));
    const before = allData(f.database);
    expect(() => f.command({ action: "restore", publishedRevision: 2, confirmed: true })).toThrow("changed source");
    expect(allData(f.database)).toEqual(before);
  });

  it("reports malformed saved drafts without hiding an independently valid published value", () => {
    const f = fixture();
    f.save(); f.publish();
    f.save({ en: "Later draft" });
    f.database.prepare("UPDATE i18n_overrides SET draft_value = ?").run("[true]");
    const record = f.service.admin(f.session.rawToken).records[0];
    expect(record.validationIssues?.en).toEqual(["STORED_VALUE_INVALID"]);
    expect(record.publishedValidationIssues).toEqual({});
    expect(record.published.en).toBe("Save changes");
    expect(f.service.runtime().entries[entry.id].values.en).toBe("Save changes");

    f.database.prepare("UPDATE i18n_overrides SET published_value = ?").run("[true]");
    expect(f.service.admin(f.session.rawToken).records[0].publishedValidationIssues?.en).toEqual(["STORED_VALUE_INVALID"]);
    expect(f.service.runtime().entries).toEqual({});
  });

  it("retains safe unregistered proposals and blocks their publication", () => {
    const f = fixture();
    f.command({ action: "save", id: "proposal:review-label", signature: "", values: { en: "Review label" } });
    expect(f.service.admin(f.session.rawToken).records[0]).toMatchObject({ id: "proposal:review-label", draft: { en: "Review label" }, published: {} });
    expect(f.command({ action: "validate", id: "proposal:review-label", signature: "", values: { en: "Review label" } }).issues.ko).toContain("UNREGISTERED");
    expect(() => f.command({ action: "publish", id: "proposal:review-label", signature: "", values: { en: "Review label" }, confirmed: true })).toThrow("Unregistered");
    expect(f.service.runtime().entries).toEqual({});
  });

  it("preserves draft and drift metadata through withdrawal, exposes malformed stored text, and restores the initial empty snapshot", () => {
    const f = fixture();
    f.save(); f.publish();
    f.save({ en: "Later draft" });
    f.database.prepare("UPDATE i18n_overrides SET published_signature='older-signature'").run();
    const metadata = f.service.admin(f.session.rawToken).records[0];
    expect(metadata.publishedSignatures?.en).toBe("older-signature");
    expect(metadata.draftSignatures?.en).toBe(entry.signature);
    f.command({ action: "withdraw", id: entry.id, signature: entry.signature });
    expect(f.service.admin(f.session.rawToken).records[0].draft.en).toBe("Later draft");
    f.database.prepare("UPDATE i18n_overrides SET draft_value='{'").run();
    expect(f.service.admin(f.session.rawToken).records[0].draft.en).toBe("{");
    f.command({ action: "restore", publishedRevision: 1, confirmed: true });
    expect(f.service.runtime().entries).toEqual({});
    expect(f.service.admin(f.session.rawToken).history[0].action).toBe("RESTORE");
    f.command({ action: "validate", id: entry.id, signature: entry.signature, values: { en: "<script>synthetic</script>" } });
    expect(f.database.prepare("SELECT after_value FROM i18n_audit ORDER BY id DESC LIMIT 1").pluck().get()).toBeNull();
    expect(() => f.service.command(f.session.rawToken, f.service.repository.state().revision, { action: ["save"], id: entry.id, signature: entry.signature, values: { en: "Wrong action shape" } })).toThrow("Unknown translation action");
  });

  it("supports actual plural branches and MDX mustache grammar without modifying shortcut execution", () => {
    const f = fixture();
    const plural = overrideManifest.find((candidate) => typeof candidate.baseline.en === "object")!;
    expect(plural).toBeDefined();
    const values = { en: plural.baseline.en };
    f.command({ action: "save", id: plural.id, signature: plural.signature, values });
    f.command({ action: "publish", id: plural.id, signature: plural.signature, values, confirmed: true });
    expect(f.service.runtime().entries[plural.id].values).toEqual(values);
    expect(() => f.command({ action: "save", id: plural.id, signature: plural.signature, values: { en: "Only singular" } })).toThrow();
    const mdx = getOverrideEntry("mdx:toolbar.undo")!;
    f.command({ action: "save", id: mdx.id, signature: mdx.signature, values: { en: "Revert {{shortcut}}" } });
    f.command({ action: "publish", id: mdx.id, signature: mdx.signature, values: { en: "Revert {{shortcut}}" }, confirmed: true });
    expect(() => f.command({ action: "save", id: mdx.id, signature: mdx.signature, values: { en: "Revert {shortcut}" } })).toThrow();
  });
});

describe("Issue #892 HTTP authorization and runtime cache", () => {
  it("rejects foreign and expired administrators, cross-site reads, missing Origin and malformed revisions", async () => {
    const f = fixture();
    const body = { action: "save", id: entry.id, signature: entry.signature, values: { en: "Save changes" } };
    for (const cookie of ["", `mastergantt_resource_admin=${f.session.rawToken}`, `mastergantt_logistics_admin=${f.session.rawToken}`, `mastergantt_edit=${f.session.rawToken}`]) expect((await handleI18n(f.request(body, { Cookie: cookie }), "command", f.deps)).status).toBe(401);
    for (const Origin of ["http://evil.test", "null", ""]) expect((await handleI18n(f.request(body, { Origin }), "command", f.deps)).status).toBe(403);
    expect((await handleI18n(f.request(undefined, { "Sec-Fetch-Site": "cross-site" }, "GET"), "admin", f.deps)).status).toBe(403);
    for (const value of ['W/"1"', "1", '"1", "2"']) expect((await handleI18n(f.request(body, { "If-Match": value }), "command", f.deps)).status).toBe(400);
    const stale = await handleI18n(f.request(body, { "If-Match": '"2"' }), "command", f.deps);
    expect(stale.status).toBe(412);
    f.setNow("2026-11-28T08:00:00.000Z");
    expect((await handleI18n(f.request(body), "command", f.deps)).status).toBe(401);
    expect(f.service.repository.rows()).toEqual([]);
  });

  it("rejects real project edit and other administrator session tokens even when put in the correct cookie", async () => {
    const f = fixture();
    const options = { clock: () => new Date("2026-11-28T00:00:00.000Z") };
    const services = [new ResourceCatalogService(f.database, options), new LogisticsTypeCatalogService(f.database, options)];
    const tokens = services.map((service) => service.unlockAdmin("Synthetic-only-16", "Synthetic-only-16")!.rawToken);
    const project = await new ProjectService(f.database, options).create({ name: "Synthetic i18n isolation", description: "", editPassword: "Synthetic-only-16" });
    tokens.push(project.rawSessionToken);
    for (const token of tokens) {
      const response = await handleI18n(f.request(undefined, { Cookie: `mastergantt_project_master_admin=${token}` }, "GET"), "admin", f.deps);
      expect(response.status).toBe(401);
    }
  });

  it("keeps runtime public, payload minimal, ETag atomic across instances and returns 503 on SQLite failure", async () => {
    const f = fixture();
    const request = (etag?: string) => new Request("http://localhost:3000/api/i18n/runtime", { headers: etag ? { "If-None-Match": etag } : {} });
    const first = await handleI18n(request(), "runtime", f.deps);
    expect(first.status).toBe(200);
    expect(await first.json()).toEqual({ data: { revision: 1, entries: {} } });
    expect((await handleI18n(request(first.headers.get("etag")!), "runtime", f.deps)).status).toBe(304);
    f.save();
    expect((await handleI18n(request(first.headers.get("etag")!), "runtime", f.deps)).status).toBe(304);
    f.publish();
    const second = await handleI18n(request(first.headers.get("etag")!), "runtime", { ...f.deps, service: new I18nService(f.database) });
    expect(second.status).toBe(200);
    const json = await second.text();
    expect(json).not.toContain("draft"); expect(json).not.toContain("actor"); expect(json).not.toContain(f.session.rawToken);
    expect(second.headers.get("etag")).not.toBe(first.headers.get("etag"));
    vi.spyOn(I18nRepository.prototype, "state").mockImplementation(() => { throw new Error("Injected SQLite failure"); });
    expect((await handleI18n(request(), "runtime", f.deps)).status).toBe(503);
  });

  it("applies bounded session rate limits and body/schema limits while preserving rejected drafts", async () => {
    const f = fixture();
    const body = { action: "save", id: entry.id, signature: entry.signature, values: { en: "Save changes" } };
    const deps = { ...f.deps, limiter: new FixedWindowRateLimiter(1, 60_000) };
    expect((await handleI18n(f.request(body), "command", deps)).status).toBe(200);
    const second = await handleI18n(f.request(body), "command", deps);
    expect(second.status).toBe(429); expect(second.headers.get("Retry-After")).toBeTruthy();
    expect((await handleI18n(f.request({ ...body, secret: "synthetic" }), "command", f.deps)).status).toBe(422);
    expect((await handleI18n(f.request({ ...body, values: { ja: "Unsupported" } }), "command", f.deps)).status).toBe(422);
    expect((await handleI18n(f.request({ ...body, values: { en: "x".repeat(140_000) } }), "command", f.deps)).status).toBe(413);
    expect(f.service.admin(f.session.rawToken).records[0].draft).toEqual({ en: "Save changes" });
  });
});

describe("Issue #892 additive migration and SQLite persistence", () => {
  it("upgrades a v40 database without touching original checksums and preserves published state through backup, restore and restart", async () => {
    const directory = temporary();
    const previous = join(directory, "migrations");
    cpSync(migrations, previous, { recursive: true, filter: (source) => !/00(?:41|42|43|44)_/.test(source) });
    const filename = join(directory, "catalog.sqlite");
    const database = openDatabase({ filename, migrationsDirectory: previous }).database;
    databases.push(database);
    const ledger = database.prepare("SELECT version,name,checksum FROM schema_migrations ORDER BY version").all();
    runMigrations(database, migrations);
    expect(database.prepare("SELECT version,name,checksum FROM schema_migrations WHERE version<=40 ORDER BY version").all()).toEqual(ledger);
    expect(database.prepare("SELECT max(version) FROM schema_migrations").pluck().get()).toBe(44);
    const service = new I18nService(database, { authorizeAdmin: () => ({ id: 1, expiresAt: "2099-01-01T00:00:00.000Z" }) });
    const values = { en: "Save changes" };
    service.command("synthetic", 1, { action: "save", id: entry.id, signature: entry.signature, values });
    service.command("synthetic", 2, { action: "publish", id: entry.id, signature: entry.signature, values, confirmed: true });
    const expected = service.runtime();
    const backup = join(directory, "backup.sqlite");
    await database.backup(backup);
    database.close();
    const restored = openDatabase({ filename: backup, migrationsDirectory: migrations }).database;
    databases.push(restored);
    expect(new I18nService(restored).runtime()).toEqual(expected);
    expect(restored.pragma("integrity_check", { simple: true })).toBe("ok");
    expect(restored.pragma("foreign_key_check")).toEqual([]);
    restored.close();
    const restarted = openDatabase({ filename: backup, migrationsDirectory: migrations }).database;
    databases.push(restarted);
    expect(new I18nService(restarted).runtime()).toEqual(expected);
  });

  it("rolls back all v41 DDL and ledger updates when the migration fails", () => {
    const directory = temporary();
    const previous = join(directory, "previous");
    cpSync(migrations, previous, { recursive: true, filter: (source) => !/00(?:41|42|43|44)_/.test(source) });
    const database = openDatabase({ filename: ":memory:", migrationsDirectory: previous }).database;
    databases.push(database);
    const broken = join(directory, "broken");
    cpSync(migrations, broken, { recursive: true });
    writeFileSync(join(broken, "0041_ui_translation_overrides.sql"), "CREATE TABLE i18n_catalog_state(id INTEGER); INSERT INTO nonexistent_i18n_table VALUES (1);");
    expect(() => runMigrations(database, broken)).toThrow();
    expect(database.prepare("SELECT name FROM sqlite_master WHERE name LIKE 'i18n_%'").all()).toEqual([]);
    expect(database.prepare("SELECT max(version) FROM schema_migrations").pluck().get()).toBe(40);
    expect(readdirSync(previous)).toHaveLength(40);
  });
});
