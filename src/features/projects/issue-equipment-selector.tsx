"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { IssueEquipmentOptionsResponse, IssueEquipmentSelection } from "@/contracts/project-issues";
import { resolveIssueEquipmentIds } from "@/contracts/issue-equipment-selection";
import { displayName } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { IssueRelationSearch } from "./issue-relation-search";
import styles from "./project-issue-workspace.module.css";

type Props = {
  publicId: string; revision: number; initialTaskId: string | null;
  value: IssueEquipmentSelection; disabled: boolean;
  onChange: (value: IssueEquipmentSelection) => void;
  onReady: (ready: boolean) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};
const pageSize = 50;
const empty: IssueEquipmentSelection = { equipmentScope: "none", equipmentIds: [], equipmentTypeCodes: [] };

export function IssueEquipmentSelector({ publicId, revision, initialTaskId, value, disabled, onChange, onReady, open, onOpenChange }: Props) {
  const { t, locale } = useI18n();
  const [source, setSource] = useState<IssueEquipmentOptionsResponse["data"] | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const [review, setReview] = useState(false);
  const [page, setPage] = useState(0);
  const [snapshot, setSnapshot] = useState(false);
  const initialized = useRef(!initialTaskId);
  const callbacks = useRef({ onChange, onReady });
  useEffect(() => { callbacks.current = { onChange, onReady }; }, [onChange, onReady]);

  useEffect(() => {
    const controller = new AbortController();
    let live = true;
    void Promise.resolve().then(() => {
      if (live) { setLoading(true); setError(false); callbacks.current.onReady(false); }
    });
    const params = initialTaskId && !initialized.current ? "?taskId=" + encodeURIComponent(initialTaskId) : "";
    fetch(`/api/projects/${encodeURIComponent(publicId)}/issues/equipment-options${params}`,
      { cache: "no-store", credentials: "same-origin", signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("equipment source");
        const result = await response.json() as IssueEquipmentOptionsResponse;
        if (!result.data || result.data.projectRevision !== revision || !Array.isArray(result.data.equipment) ||
          !Array.isArray(result.data.equipmentTypes) || !Array.isArray(result.data.initialEquipmentIds)) throw new Error("stale source");
        if (!live) return;
        setSource(result.data);
        if (!initialized.current) {
          initialized.current = true;
          const ids = [...new Set(result.data.initialEquipmentIds)];
          callbacks.current.onChange({ equipmentScope: ids.length ? "selected" : "none", equipmentIds: ids, equipmentTypeCodes: [] });
        }
        callbacks.current.onReady(true);
      })
      .catch(() => { if (live && !controller.signal.aborted) setError(true); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; controller.abort(); };
  }, [publicId, revision, initialTaskId, reload]);

  function change(next: IssueEquipmentSelection) {
    initialized.current = true;
    onChange(next);
  }
  function toggle(kind: "equipmentIds" | "equipmentTypeCodes", id: string) {
    const current = value[kind];
    const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
    const selection = { ...value, [kind]: next };
    change({ ...selection, equipmentScope: selection.equipmentIds.length + selection.equipmentTypeCodes.length ? "selected" : "none" });
  }
  const options = useMemo(() => {
    const equipment = source?.equipment ?? [];
    const byType = new Map<string, Map<string, (typeof equipment)[number]>>();
    const byId = new Map<string, (typeof equipment)[number]>();
    for (const item of equipment) {
      let children = byType.get(item.equipmentType);
      if (!children) { children = new Map(); byType.set(item.equipmentType, children); }
      children.set(item.id, item);
      byId.set(item.id, item);
    }
    const types = source?.equipmentTypes ?? [];
    return { byType, byId, types, typesByCode: new Map(types.map(type => [type.code, type])) };
  }, [source]);
  const resolved = new Set(resolveIssueEquipmentIds(value, source?.equipment ?? []));
  const selectedTypes = new Set(value.equipmentTypeCodes);
  const selectedIds = new Set(value.equipmentIds);
  const needle = query.trim().toLocaleLowerCase();
  const selectable = open && source && !loading && !error && value.equipmentScope !== "all";
  const groups = selectable && !review ? options.types.flatMap(type => {
    const typeMatches = [displayName(type, locale), type.name, type.code].some(text => text.toLocaleLowerCase().includes(needle));
    const members = Array.from(options.byType.get(type.code)?.values() ?? []);
    const children = typeMatches ? members : members.filter(item =>
      [displayName(item, locale), item.name, item.code, item.model].some(text => text.toLocaleLowerCase().includes(needle)));
    const expandedGroup = expanded[type.code] ?? Boolean(needle);
    return typeMatches || children.length ? [{ type, children, total: members.length, expanded: expandedGroup }] : [];
  }) : [];
  // A page can resume a long type with its heading so each checkbox keeps its context.
  const count = review ? selectedTypes.size + selectedIds.size :
    groups.reduce((total, group) => total + 1 + (group.expanded ? group.children.length : 0), 0);
  const currentPage = Math.min(page, Math.max(0, Math.ceil(count / pageSize) - 1));
  const start = currentPage * pageSize;
  let offset = 0;
  type Group = (typeof groups)[number];
  const pageGroups: (Group & { visibleChildren: Group["children"] })[] = [];
  for (const group of groups) {
    const groupStart = offset;
    offset += 1 + (group.expanded ? group.children.length : 0);
    if (groupStart >= start + pageSize) break;
    if (offset <= start) continue;
    const children = group.expanded ? group.children.slice(Math.max(0, start - groupStart - 1), start + pageSize - groupStart - 1) : [];
    pageGroups.push({ ...group, visibleChildren: children });
  }

  function search(next: string) {
    if (query.trim().toLocaleLowerCase() !== next.trim().toLocaleLowerCase()) setExpanded({});
    setQuery(next);
    setReview(false);
    setPage(0);
    onOpenChange(true);
  }
  function reloadSource() {
    if (!loading) setReload(count => count + 1);
  }

  return <fieldset data-testid="issue-equipment-selector" className={styles.equipmentSelector} disabled={disabled} aria-busy={loading}>
    <legend className={styles.visuallyHidden}>{t("관련 설비/설비군")}</legend>
    <IssueRelationSearch id="issue-equipment-search" label="관련 설비/설비군" browseLabel="설비 유형 및 개별 설비 선택"
      disabled={disabled} open={open} value={open ? query : ""} maxLength={200}
      onSearch={search} onBrowse={() => { setExpanded({}); search(""); }} onClose={() => onOpenChange(false)}
      summary={<span className={styles.relationStatus} role="status" data-testid="issue-equipment-count">{t(loading || error || !source
        ? "선택 유형 {types}개 · 명시 설비 {explicit}개 · 현재 대상 미확인"
        : "선택 유형 {types}개 · 명시 설비 {explicit}개 · 현재 대상 {resolved}개", {
        types: selectedTypes.size, explicit: selectedIds.size, resolved: resolved.size,
      })}{value.equipmentScope === "all" ? " · " + t("전체 설비") : value.equipmentScope === "none" ? " · " + t("미지정") : ""}</span>}>
      {close => <>
        <div className={styles.equipmentActions}>
          <button type="button" className="secondary-button" disabled={loading || error} aria-pressed={value.equipmentScope === "all"}
            onClick={() => { change({ ...empty, equipmentScope: "all" }); setSnapshot(false); setReview(false); }}>{t("전체 설비")}</button>
          <button type="button" className="secondary-button" disabled={loading || error} aria-pressed={value.equipmentScope === "none"}
            onClick={() => { change(empty); setSnapshot(false); setReview(false); }}>{t("미지정/초기화")}</button>
          {!error ? <button type="button" className="secondary-button" aria-disabled={loading} onClick={reloadSource}>{t("설비 다시 조회")}</button> : null}
          {value.equipmentScope === "all" ? <button type="button" className="secondary-button" disabled={loading || error}
            onClick={() => {
              const ids = [...options.byId.keys()];
              change({ equipmentScope: ids.length ? "selected" : "none", equipmentIds: ids, equipmentTypeCodes: [] });
              setSnapshot(true);
            }}>{t("현재 전체를 개별 선택으로 전환")}</button> : null}
          {selectedTypes.size + selectedIds.size || review ? <button type="button" className="secondary-button" aria-pressed={review} data-equipment-review
            onClick={() => { setReview(current => !current); setPage(0); }}>{t("선택한 설비 보기")}</button> : null}
          <button type="button" className="secondary-button" onClick={close}>{t("닫기")}</button>
        </div>
        <p className={styles.relationStatus}>{t("전체와 유형은 추가 설비도 포함합니다.")}</p>
        {snapshot ? <p role="status" className={styles.relationStatus}>{t("전환 시점의 개별 설비를 선택했습니다. 이후 추가 설비는 자동 포함하지 않습니다.")}</p> : null}
        {review ? <ul className={styles.equipmentChoices} aria-label={t("선택한 설비 보기")}>
          {[...value.equipmentTypeCodes.map(id => ({ kind: "equipmentTypeCodes" as const, id, item: options.typesByCode.get(id) })),
            ...value.equipmentIds.map(id => ({ kind: "equipmentIds" as const, id, item: options.byId.get(id) }))]
            .slice(start, start + pageSize).map(({ kind, id, item }) => <li key={kind + id}><label>
              <input type="checkbox" checked disabled={loading || error} onChange={event => {
                event.currentTarget.closest('[data-issue-relation-search]')
                  ?.querySelector<HTMLButtonElement>('[data-equipment-review]')?.focus();
                toggle(kind, id);
              }} />
              <span>{item ? displayName(item, locale) : t("현재 조회할 수 없는 선택 항목")}
                {item?.code ? <small> · {item.code}</small> : null}</span>
            </label></li>)}
          {!count ? <li className={styles.relationStatus}>{t("미지정")}</li> : null}
        </ul> : selectable ? <>
          <ul className={styles.equipmentChoices} aria-label={t("설비 유형(설비군) 복수 선택")}>
            {pageGroups.map(({ type, children, total, expanded: groupOpen, visibleChildren }) => {
              const name = displayName(type, locale);
              return <li key={type.code}>
                <div className={styles.equipmentTypeRow}>
                  {children.length || !needle ? <button type="button" className={styles.equipmentDisclosure} aria-expanded={groupOpen}
                    aria-label={t("{name} 설비 펼침/접힘", {name})}
                    onClick={() => setExpanded(previous => ({ ...previous, [type.code]: !groupOpen }))}>
                    <span aria-hidden="true">{groupOpen ? "▾" : "▸"}</span>
                  </button> : <span className={styles.disclosureSpacer} aria-hidden="true" />}
                  <label><input type="checkbox" checked={selectedTypes.has(type.code)} disabled={!type.active && !selectedTypes.has(type.code)}
                    onChange={() => toggle("equipmentTypeCodes", type.code)} />
                    <span>{name} <small>· {type.code} · {t(type.active ? "활성" : "비활성")} · {total}</small></span>
                  </label>
                </div>
                {visibleChildren.length ? <ul className={styles.equipmentChildren} aria-label={t("개별 설비 복수 선택")}>
                  {visibleChildren.map(item => <li key={item.id}><label>
                    <input type="checkbox" checked={selectedIds.has(item.id)} disabled={!item.active && !selectedIds.has(item.id)}
                      onChange={() => toggle("equipmentIds", item.id)} />
                    <span>{displayName(item, locale)} <small>· {item.code} · {item.model || t("모델 미지정")}
                      {" · " + t(item.active ? "활성" : "비활성")}{!selectedIds.has(item.id) && resolved.has(item.id) ? " · " + t("유형으로 포함") : ""}</small></span>
                  </label></li>)}
                </ul> : null}
              </li>;
            })}
          </ul>
          {!groups.length ? <p role="status">{t("검색 결과가 없습니다.")}</p> : null}
        </> : null}
        {count > pageSize ? <div className={styles.equipmentActions}>
          <button type="button" className="secondary-button" aria-disabled={currentPage === 0}
            onClick={() => setPage(Math.max(0, currentPage - 1))}>{t("이전")}</button>
          <span role="status">{t("{page} / {pages} 페이지", { page: currentPage + 1, pages: Math.ceil(count / pageSize) })}</span>
          <button type="button" className="secondary-button" aria-disabled={start + pageSize >= count}
            onClick={() => { if (start + pageSize < count) setPage(currentPage + 1); }}>{t("다음")}</button>
        </div> : null}
      </>}
    </IssueRelationSearch>
    {loading ? <p role="status" className={styles.relationStatus}>{t("설비 선택 정보 조회 중…")}</p> : null}
    {error ? <div role="alert"><p>{t("설비 정보를 확인하지 못했습니다. 최신 프로젝트를 확인하고 다시 조회하거나 미지정을 명시적으로 확인해 주세요.")}</p>
      <button type="button" className="secondary-button" onClick={reloadSource}>{t("다시 조회")}</button>
      <button type="button" className="secondary-button" onClick={() => { change(empty); setSnapshot(false); onReady(true); }}>{t("미지정으로 진행 확인")}</button>
    </div> : null}
  </fieldset>;
}
