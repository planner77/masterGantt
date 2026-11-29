"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { IdentifierDetails } from "@/components/identifier-details";
import { AdminAuth, adminAuthStyles } from "@/components/admin-auth";
import { useI18n } from "@/lib/i18n/provider";
import { SUPPORTED_LOCALES, type AppLocale } from "@/lib/i18n/locales";
import { overrideManifest } from "@/lib/i18n/override-manifest";
import { requestOverrideRefresh } from "@/lib/i18n/override-runtime";
import { previewOverride, validateOverride } from "@/lib/i18n/override-validation";
import type { OverrideAdminResponse, OverrideCommand, OverrideManifestEntry, OverrideRecord, OverrideText } from "@/lib/i18n/override-contract";
import styles from "./i18n-admin.module.css";

type Values = Partial<Record<AppLocale, OverrideText | null>>;
type Drafts = Record<string, Values>;
const languages: Record<AppLocale, string> = { ko: "한국어", en: "English", vi: "Tiếng Việt" };
const pageSize = 20;
function entryName(entry: OverrideManifestEntry) {
  return entry.namespace === "ORPHAN" || entry.namespace === "UNREGISTERED" ? "" : entry.source.trim();
}
function publishedValue(entry: OverrideManifestEntry, record: OverrideRecord | undefined, locale: AppLocale): OverrideText | undefined {
  const value = record?.published[locale];
  if (record?.publishedValidationIssues?.[locale]?.length || entry.unused || entry.namespace === "ORPHAN" || entry.namespace === "UNREGISTERED" || value === undefined || record?.publishedSignatures?.[locale] !== entry.signature || validateOverride(entry, locale, value).length) return undefined;
  return value;
}
function searchable(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") return Object.values(value).map(searchable).join(" ");
  return "";
}
const textValue = (value: OverrideText | null | undefined) => typeof value === "string" ? value : value?.base ?? "";
const unpack = <T,>(value: unknown): T => (value as { data: T }).data;

export function I18nAdmin() {
  const { t } = useI18n();
  const [catalog, setCatalog] = useState<OverrideAdminResponse | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [namespace, setNamespace] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("source");
  const [errorKeys, setErrorKeys] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [issues, setIssues] = useState<Partial<Record<AppLocale, string[]>>>({});
  const [comparison, setComparison] = useState(false);
  const [fresh, setFresh] = useState(false);
  const [lastRefresh, setLastRefresh] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [proposal, setProposal] = useState("");
  const [proposalIds, setProposalIds] = useState<string[]>([]);
  const loginInput = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!checking && !authenticated) loginInput.current?.focus(); }, [checking, authenticated]);

  const load = useCallback(async (previousRevision?: number, hasLocalDraft = false) => {
    try {
      const response = await fetch("/api/i18n/admin", { credentials: "same-origin", cache: "no-store" });
      if (response.status === 401) { setFresh(false); setAuthenticated(false); return false; }
      const result = unpack<OverrideAdminResponse>(await response.json());
      if (!response.ok || !result || !Array.isArray(result.records) || !Array.isArray(result.history)) throw new Error();
      setCatalog(result); setFresh(true); setLastRefresh(new Date().toISOString()); setAuthenticated(true);
      if (hasLocalDraft && previousRevision !== undefined && result.revision !== previousRevision) setComparison(true);
      return true;
    } catch { setFresh(false); setError("최신 번역 목록을 불러오지 못했습니다."); return false; }
    finally { setChecking(false); }
  }, []);
  useEffect(() => { void Promise.resolve().then(() => load()); }, [load]);

  async function login(event: FormEvent) {
    event.preventDefault(); if (busy || !password) return;
    setBusy(true); setError(""); const candidate = password; setPassword("");
    try {
      const response = await fetch("/api/project-master/admin-sessions", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: candidate }) });
      if (!response.ok) { setError("관리자 인증에 실패했습니다."); return; }
      if (await load() && Object.keys(drafts).length) setComparison(true);
    } catch { setError("관리자 인증 서버에 연결할 수 없습니다."); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true);
    try {
      const response = await fetch("/api/project-master/admin-sessions", { method: "DELETE", credentials: "same-origin" });
      if (!response.ok && response.status !== 401) setError("로그아웃 결과를 확인하지 못했습니다.");
      else setError("");
    } catch { setError("로그아웃 결과를 확인하지 못했습니다."); }
    finally { setFresh(false); setAuthenticated(false); setBusy(false); }
  }
  const records = useMemo(() => new Map((catalog?.records ?? []).map(record => [record.id, record])), [catalog]);
  const entries = useMemo(() => {
    const registered = new Map(overrideManifest.map(entry => [entry.id, entry]));
    const otherIds = new Set([...proposalIds, ...(catalog?.records ?? []).map(record => record.id).filter(id => !registered.has(id))]);
    const unregistered: OverrideManifestEntry[] = [...otherIds].map(id => ({ id, key: id, namespace: id.startsWith("proposal:") ? "UNREGISTERED" : "ORPHAN", source: id, signature: records.get(id)?.signature ?? "", baseline: { ko: "", en: "", vi: "" }, missing: ["ko", "en", "vi"] }));
    return [...overrideManifest, ...unregistered];
  }, [catalog, proposalIds, records]);
  const namespaces = useMemo(() => [...new Set(entries.map(entry => entry.namespace))].sort(), [entries]);
  const filtered = useMemo(() => entries.filter(entry => {
    const record = records.get(entry.id);
    const haystack = searchable([entry.id, entry.key, entry.source, entry.namespace, entry.baseline, record?.draft, record?.published]).toLocaleLowerCase();
    if (!haystack.includes(search.toLocaleLowerCase()) || (namespace !== "all" && entry.namespace !== namespace)) return false;
    if (status === "missing") return entry.missing.length > 0;
    if (status === "override") return !!record && Object.keys(record.published).length > 0;
    if (status === "draft") return !!record && Object.keys(record.draft).length > 0;
    if (status === "published") return !!record && Object.keys(record.published).length > 0;
    if (status === "changed") return !!record && (record.signature !== entry.signature || SUPPORTED_LOCALES.some(locale => (record.draftSignatures?.[locale] && record.draftSignatures[locale] !== entry.signature) || (record.publishedSignatures?.[locale] && record.publishedSignatures[locale] !== entry.signature)));
    if (status === "unregistered") return entry.namespace === "UNREGISTERED" || entry.namespace === "ORPHAN";
    if (status === "invalid") return errorKeys.includes(entry.id) || !!record && Object.values(record.validationIssues ?? {}).some(errors => errors && errors.length > 0) || !!record && Object.entries(record.draft).some(([locale, value]) => validateOverride(entry, locale as AppLocale, value).length > 0);
    if (status === "unused") return !!entry.unused;
    return true;
  }).sort((a, b) => sort === "source" ? a.source.localeCompare(b.source) : sort === "namespace" ? a.namespace.localeCompare(b.namespace) || a.id.localeCompare(b.id) : a.id.localeCompare(b.id)), [entries, errorKeys, namespace, records, search, sort, status]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const entry = entries.find(item => item.id === selected);
  const record = selected ? records.get(selected) : undefined;
  const values: Values = selected && drafts[selected] ? drafts[selected] : record?.draft ?? {};
  const publishableDraft = !!entry && Object.keys(values).length > 0 && Object.entries(values).every(([locale, value]) => JSON.stringify(record?.draft[locale as AppLocale]) === JSON.stringify(value) && record?.draftSignatures?.[locale as AppLocale] === entry.signature);
  const changedSource = !!entry && !!record && (record.signature !== entry.signature || SUPPORTED_LOCALES.some(locale => (record.draftSignatures?.[locale] && record.draftSignatures[locale] !== entry.signature) || (record.publishedSignatures?.[locale] && record.publishedSignatures[locale] !== entry.signature)));

  async function refreshCatalog() {
    if (busy || !catalog) return;
    setBusy(true);
    try { await load(catalog.revision, Object.keys(drafts).length > 0); }
    finally { setBusy(false); }
  }
  function update(locale: AppLocale, value: OverrideText | null) {
    if (!selected || busy) return;
    setDrafts(previous => ({ ...previous, [selected]: { ...values, [locale]: value } }));
    setIssues({}); setConfirmed(false); setNotice("");
  }
  async function command(action: "save" | "validate" | "publish" | "withdraw", restoreRevision?: number) {
    if (!catalog || !entry || busy || comparison || !fresh) return;
    const payload: OverrideCommand = restoreRevision === undefined
      ? action === "withdraw" ? { action, id: entry.id, signature: entry.signature } : { action, id: entry.id, signature: entry.signature, values, ...(action === "publish" ? { confirmed } : {}) }
      : { action: "restore", publishedRevision: restoreRevision, confirmed };
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/i18n/admin/commands", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "If-Match": `"${catalog.revision}"` }, body: JSON.stringify(payload) });
      const body = await response.json().catch(() => null);
      if (response.status === 401) { setFresh(false); setAuthenticated(false); setError("관리자 세션이 만료되었습니다. 다시 로그인해 주세요."); return; }
      if (response.status === 412) { setFresh(false); await load(); setComparison(true); setError("다른 변경이 먼저 저장되었습니다. 최신 값과 초안을 비교해 주세요."); return; }
      if (!response.ok) {
        const details = Array.isArray(body?.error?.details) ? body.error.details as Array<{ path?: string; message?: string }> : [];
        const nextIssues: Partial<Record<AppLocale, string[]>> = {};
        for (const detail of details) {
          const locale = detail.path?.replace("values.", "") as AppLocale;
          if (SUPPORTED_LOCALES.includes(locale) && detail.message) (nextIssues[locale] ??= []).push(detail.message);
        }
        setIssues(nextIssues); if (Object.keys(nextIssues).length) setErrorKeys(previous => [...new Set([...previous, entry.id])]);
        setError("변경을 처리하지 못했습니다. 입력값과 서버 상태를 확인해 주세요."); return;
      }
      const result = unpack<{ revision: number; issues?: Partial<Record<AppLocale, string[]>> }>(body);
      setIssues(result?.issues ?? {});
      setErrorKeys(previous => Object.keys(result?.issues ?? {}).length ? [...new Set([...previous, entry.id])] : previous.filter(id => id !== entry.id));
      if (action === "save" && restoreRevision === undefined) setDrafts(previous => { const next = { ...previous }; delete next[entry.id]; return next; });
      if (action === "publish" || action === "withdraw" || restoreRevision !== undefined) requestOverrideRefresh();
      setConfirmed(false); setNotice(action === "validate" ? "검증 결과를 확인해 주세요." : "변경을 처리했습니다.");
      const pendingOtherDrafts = Object.keys(drafts).some(id => action !== "save" || id !== entry.id);
      await load(result.revision, pendingOtherDrafts);
    } catch { setFresh(false); setError("서버 응답을 확인하지 못했습니다. 최신 목록과 초안을 비교해 주세요."); setComparison(true); }
    finally { setBusy(false); }
  }
  function addProposal(event: FormEvent) {
    event.preventDefault(); const slug = proposal.trim();
    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(slug)) { setError("제안 키는 영문, 숫자, 밑줄, 하이픈으로 입력해 주세요."); return; }
    const id = `proposal:${slug}`; setProposalIds(previous => [...new Set([...previous, id])]); setSelected(id); setProposal(""); setError("");
  }
  return <div className={styles.panel}>
    {checking ? <p role="status">{t("관리자 인증 상태를 확인하는 중…")}</p> : null}
    {!checking && !authenticated ? <AdminAuth title={t("다국어 관리자 로그인")} titleId="i18n-admin-auth-title" description={t("프로젝트 기준정보 관리자 권한을 함께 사용합니다.")}><form className={adminAuthStyles.form} onSubmit={event => void login(event)}>
      {error ? <p role="alert" className={adminAuthStyles.error}>{t(error)}</p> : null}
      <div className={adminAuthStyles.controls}><label className={adminAuthStyles.field}>{t("관리자 비밀번호")}<input ref={loginInput} type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} /></label><button className={`primary-button ${adminAuthStyles.submit}`} disabled={busy || !password}>{t("로그인")}</button></div>
    </form></AdminAuth> : null}
    {authenticated && catalog ? <section className={styles.workspace} aria-label={t("다국어 관리")}>
      <div className={styles.actions}><button className="secondary-button" disabled={busy} onClick={() => void refreshCatalog()}>{t("새로고침")}</button><button className="secondary-button" disabled={busy} onClick={() => void logout()}>{t("로그아웃")}</button></div>
      {lastRefresh ? <p className={styles.muted}>{t("마지막 조회")} {lastRefresh}</p> : null}
      {error ? <p role="alert" className={styles.error}>{t(error)}</p> : null}{notice ? <p role="status" className={styles.notice}>{t(notice)}</p> : null}
      {comparison ? <div className={styles.detail}><p>{t("최신 서버 값과 보존된 초안을 비교한 후 계속하세요.")}</p>{Object.entries(drafts).map(([id, local]) => <div key={id}><IdentifierDetails identifiers={[{ label: "기술 키", value: id }]} /><p>{t("서버 초안")} {JSON.stringify(records.get(id)?.draft ?? {})}</p><p>{t("보존된 초안")} {JSON.stringify(local)}</p></div>)}<button className="secondary-button" disabled={!fresh} onClick={() => setComparison(false)}>{t("비교 확인 후 계속")}</button></div> : null}
      <div className={styles.toolbar}>
        <label className={`${styles.field} ${styles.search}`}>{t("문구 검색")}<input value={search} onChange={event => { setSearch(event.target.value); setPage(0); }} /></label>
        <label className={styles.field}>{t("출처")}<select value={namespace} onChange={event => { setNamespace(event.target.value); setPage(0); }}><option value="all">{t("전체")}</option>{namespaces.map(name => <option key={name}>{name}</option>)}</select></label>
        <label className={styles.field}>{t("상태")}<select value={status} onChange={event => { setStatus(event.target.value); setPage(0); }}><option value="all">{t("전체")}</option><option value="missing">{t("미번역")}</option><option value="override">{t("Override 있음")}</option><option value="draft">{t("초안")}</option><option value="published">{t("게시됨")}</option><option value="changed">{t("소스 변경 재검토")}</option><option value="unregistered">{t("미등록")}</option><option value="invalid">{t("검증 오류")}</option><option value="unused">{t("미사용 후보")}</option></select></label>
        <label className={styles.field}>{t("정렬")}<select value={sort} onChange={event => { setSort(event.target.value); setPage(0); }}><option value="source">{t("기본 문구")}</option><option value="key">{t("기술 키")}</option><option value="namespace">{t("출처")}</option></select></label>
      </div>
      <p className={styles.muted}>{t("검색 결과")} {filtered.length}</p>
      <div className={styles.tableScroll} role="region" tabIndex={0} aria-label={t("번역 목록")}><table className={styles.table}><thead><tr><th>{t("기본 문구")}</th><th>{t("출처")}</th><th>KO</th><th>EN</th><th>VI</th><th>{t("상태")}</th></tr></thead><tbody>{filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize).map(item => {
        const row = records.get(item.id); return <tr key={item.id}><td><button className="secondary-button" onClick={() => { setSelected(item.id); setIssues({}); setConfirmed(false); }}>{entryName(item) || t("이름 확인 필요")}</button></td><td>{item.namespace}</td>{SUPPORTED_LOCALES.map(locale => <td key={locale} className={styles.value}><span className={styles.muted}>{t("기본 문구")}</span><div>{textValue(item.baseline[locale])}</div><span className={styles.muted}>{t("현재 적용 문구")}</span><div>{textValue(publishedValue(item, row, locale) ?? item.baseline[locale])} ({publishedValue(item, row, locale) ? "Override" : t("기본")})</div></td>)}<td>{(item.namespace === "UNREGISTERED" || item.namespace === "ORPHAN") ? t("미등록") : item.unused ? t("미사용 후보") : row?.signature !== undefined && row.signature !== item.signature ? t("소스 변경 재검토") : row && Object.keys(row.published).length ? t("게시됨") : row && Object.keys(row.draft).length ? t("초안") : t("기본")}{row ? <><div className={styles.muted}>{row.updatedAt} · {row.actor}</div>{Object.values(row.validationIssues ?? {}).some(errors => errors && errors.length > 0) ? <div className={styles.error}>{t("검증 오류")}</div> : null}</> : null}</td></tr>;
      })}</tbody></table></div>
      <div className={styles.pagination}><button className="secondary-button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>{t("이전")}</button><span>{currentPage + 1} / {pageCount}</span><button className="secondary-button" disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}>{t("다음")}</button></div>
      <form className={styles.toolbar} onSubmit={addProposal}><label className={`${styles.field} ${styles.search}`}>{t("신규 키 제안")}<input value={proposal} onChange={event => setProposal(event.target.value)} /></label><button className="secondary-button">{t("제안 추가")}</button></form>
      {entry ? <section className={styles.detail} aria-label={t("번역 상세")}><h2>{entryName(entry) || t("이름 확인 필요")}</h2><p className={styles.muted}>{entry.namespace}</p>
        <IdentifierDetails key={entry.id} identifiers={[{ label: "기술 키", value: entry.id }, ...(record ? [{ label: "기준 Revision", value: String(record.revision) }] : [])]} />
        {changedSource ? <p role="alert" className={styles.error}>{t("원본 문구가 변경되었습니다. 이전 게시값은 재검토가 필요합니다.")}</p> : null}
        {record ? <p className={styles.muted}>{t("최근 변경")} {record.updatedAt} · {record.actor} · r{record.revision}</p> : null}
        {entry.namespace === "ORPHAN" ? <p>{t("소스에서 제거된 키입니다. 기존 게시를 철회할 수 있습니다.")}</p> : null}{entry.namespace === "UNREGISTERED" ? <p>{t("미등록 키는 게시할 수 없습니다.")}</p> : null}{entry.unused ? <p>{t("미사용 후보는 게시할 수 없습니다.")}</p> : null}
        <div className={styles.languages}>{SUPPORTED_LOCALES.map(locale => {
          const baseline = entry.baseline[locale], draft = values[locale], published = publishedValue(entry, record, locale);
          const plural = typeof baseline !== "string";
          return <div className={styles.language} data-locale={locale} key={locale}><h3>{languages[locale]}</h3><p className={styles.muted}>{t("기본 문구")}</p><p className={styles.value}>{textValue(baseline) || "—"}</p><p className={styles.muted}>{t("현재 적용 문구")}</p><p className={styles.value}>{textValue(published ?? baseline) || "—"} ({published ? "Override" : t("기본")})</p>
            <label className={styles.field}>{t("초안")}<textarea disabled={busy} value={textValue(draft)} onChange={event => update(locale, plural ? { base: event.target.value, one: typeof draft === "object" && draft ? draft.one : (baseline as Exclude<OverrideText, string>).one, other: typeof draft === "object" && draft ? draft.other : (baseline as Exclude<OverrideText, string>).other } : event.target.value)} /></label>
            {plural ? (["one", "other"] as const).map(branch => <label className={styles.field} key={branch}>{branch}<textarea disabled={busy} value={typeof draft === "object" && draft ? draft[branch] : ""} onChange={event => update(locale, { base: textValue(draft), one: typeof draft === "object" && draft ? draft.one : "", other: typeof draft === "object" && draft ? draft.other : "", [branch]: event.target.value })} /></label>) : null}
            <button className="secondary-button" type="button" disabled={busy} onClick={() => update(locale, null)}>{t("Override 제거")}</button>{textValue(draft).length > textValue(baseline).length * 2 && textValue(draft).length > 40 ? <p className={styles.muted}>{t("기본 문구보다 길어 화면에서 잘릴 수 있습니다.")}</p> : null}<p className={styles.muted}>{t("미리보기")}</p><p className={styles.value}>{previewOverride(draft === undefined ? published ?? baseline : draft ?? baseline, locale, 2, entry)}</p>{[...new Set([...(record?.validationIssues?.[locale] ?? []), ...(issues[locale] ?? (draft === undefined ? [] : validateOverride(entry, locale, draft)))] )].map((issue, index) => <p role="alert" className={styles.error} key={`${locale}-${index}`}>{issue}</p>)}
          </div>;
        })}</div>
        <div className={styles.actions}><button className="secondary-button" disabled={busy || comparison || !fresh || entry.namespace === "ORPHAN"} onClick={() => void command("save")}>{t("초안 저장")}</button><button className="secondary-button" disabled={busy || comparison || !fresh || entry.namespace === "ORPHAN"} onClick={() => void command("validate")}>{t("검증")}</button><button className="secondary-button" disabled={busy || comparison || !fresh || entry.namespace === "UNREGISTERED"} onClick={() => void command("withdraw")}>{t("게시 철회")}</button></div>
        <label className={styles.confirm}><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />{t("번역의 의미와 화면 표시를 확인했습니다.")}</label><div className={styles.actions}><button className="primary-button" disabled={busy || comparison || !fresh || !confirmed || (entry.namespace === "UNREGISTERED" || entry.namespace === "ORPHAN") || !!entry.unused || !publishableDraft} onClick={() => void command("publish")}>{t("게시")}</button></div>
        <h3>{t("변경 이력")}</h3><p className={styles.muted}>{t("복원은 선택한 게시 시점의 전체 번역에 적용됩니다.")}</p><div className={styles.history}>{catalog.history.filter(item => item.keyId === entry.id).map(item => <div key={item.id}><p>{item.at} · {item.actor} · {item.action} · r{item.revision}</p><p className={styles.muted}>{JSON.stringify(item.before)} → {JSON.stringify(item.after)}</p><button className="secondary-button" disabled={busy || comparison || !fresh || !confirmed} onClick={() => void command("publish", item.publishedRevision)}>{t("이 버전 복원")}</button></div>)}</div>
      </section> : null}
    </section> : null}
  </div>;
}
