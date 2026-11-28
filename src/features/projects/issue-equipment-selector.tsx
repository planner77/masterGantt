"use client";

import { useEffect, useRef, useState } from "react";
import type { IssueEquipmentOptionsResponse, IssueEquipmentSelection } from "@/contracts/project-issues";
import { resolveIssueEquipmentIds } from "@/contracts/issue-equipment-selection";
import { displayName } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { ContextHelp } from "@/components/ui/context-help";
import styles from "./project-issue-workspace.module.css";

type Props = {
  publicId: string; revision: number; initialTaskId: string | null;
  value: IssueEquipmentSelection; disabled: boolean;
  onChange: (value: IssueEquipmentSelection) => void;
  onReady: (ready: boolean) => void;
};
const empty: IssueEquipmentSelection = { equipmentScope: "none", equipmentIds: [], equipmentTypeCodes: [] };

export function IssueEquipmentSelector({ publicId, revision, initialTaskId, value, disabled, onChange, onReady }: Props) {
  const { t, locale } = useI18n();
  const [source, setSource] = useState<IssueEquipmentOptionsResponse["data"] | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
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
  const equipment = source?.equipment ?? [];
  const types = source?.equipmentTypes ?? [];
  const resolved = resolveIssueEquipmentIds(value, equipment);
  const needle = query.trim().toLocaleLowerCase();
  const groups = types.filter(type => !typeFilter || type.code === typeFilter).map(type => {
    const typeMatches = [displayName(type, locale), type.name, type.code].join(" ").toLocaleLowerCase().includes(needle);
    const children = equipment.filter(item => item.equipmentType === type.code && (typeMatches ||
      [displayName(item, locale), item.name, item.code, item.model].join(" ").toLocaleLowerCase().includes(needle)));
    return { type, children, visible: typeMatches || children.length > 0 };
  }).filter(group => group.visible);

  return <fieldset className={styles.equipmentSelector} disabled={disabled} aria-busy={loading} aria-describedby="issue-equipment-help" onKeyDown={event => {
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) event.preventDefault();
    if (event.key === "Enter" || event.key === " ") event.stopPropagation();
  }}>
    <legend>{t("관련 설비/설비군")}</legend>
    <div id="issue-equipment-help" className={styles.equipmentHelp}>
      <span>{t("전체와 유형은 추가 설비도 포함합니다.")}</span>
      <ContextHelp label="관련 설비/설비군">
        <p>{t("설비군은 물류 유형의 설비 유형입니다. 전체와 유형은 앞으로 추가되는 설비도 포함합니다.")}</p>
        <p>{t("유형 내 일부만 선택하려면 유형을 해제한 뒤 개별 설비를 선택하세요.")}</p>
      </ContextHelp>
    </div>
    {loading ? <p role="status">{t("설비 선택 정보 조회 중…")}</p> : null}
    {error ? <div role="alert"><p>{t("설비 정보를 확인하지 못했습니다. 최신 프로젝트를 확인하고 다시 조회하거나 미지정을 명시적으로 확인해 주세요.")}</p>
      <button type="button" className="secondary-button" onClick={() => setReload(count => count + 1)}>{t("다시 조회")}</button>
      <button type="button" className="secondary-button" onClick={() => { change(empty); onReady(true); }}>{t("미지정으로 진행 확인")}</button>
    </div> : null}
    <div className={styles.equipmentActions}>
      <button type="button" className="secondary-button" disabled={loading || error} aria-pressed={value.equipmentScope === "all"}
        onClick={() => { change({ ...empty, equipmentScope: "all" }); setSnapshot(false); }}>{t("전체 설비")}</button>
      <button type="button" className="secondary-button" disabled={loading || error} aria-pressed={value.equipmentScope === "none"}
        onClick={() => { change(empty); setSnapshot(false); }}>{t("미지정/초기화")}</button>
      <button type="button" className="secondary-button" disabled={loading} onClick={() => setReload(count => count + 1)}>{t("설비 다시 조회")}</button>
      {value.equipmentScope === "all" ? <button type="button" className="secondary-button" disabled={loading || error}
        onClick={() => { change({ equipmentScope: equipment.length ? "selected" : "none", equipmentIds: equipment.map(item => item.id), equipmentTypeCodes: [] }); setSnapshot(true); }}>{t("현재 전체를 개별 선택으로 전환")}</button> : null}
      <span role="status" data-testid="issue-equipment-count">{t(loading || error || !source
        ? "선택 유형 {types}개 · 명시 설비 {explicit}개 · 현재 대상 미확인"
        : "선택 유형 {types}개 · 명시 설비 {explicit}개 · 현재 대상 {resolved}개", {
        types: value.equipmentTypeCodes.length, explicit: value.equipmentIds.length, resolved: resolved.length,
      })}{value.equipmentScope === "all" ? " · " + t("전체 설비") : value.equipmentScope === "none" ? " · " + t("미지정") : ""}</span>
    </div>
    {snapshot ? <p role="status">{t("전환 시점의 개별 설비를 선택했습니다. 이후 추가 설비는 자동 포함하지 않습니다.")}</p> : null}
    {source ? <fieldset className={styles.equipmentOptions} disabled={loading || error} hidden={value.equipmentScope === "all"}>
      <details className={styles.equipmentTree}>
        <summary>{t("설비 유형 및 개별 설비 선택")}</summary>
        <div className={styles.equipmentFilters}>
          <div className={styles.field}><label htmlFor="issue-equipment-search">{t("설비 검색")}</label>
            <input id="issue-equipment-search" type="search" value={query} onChange={event => setQuery(event.target.value)} /></div>
          <div className={styles.field}><label htmlFor="issue-equipment-type-filter">{t("설비 유형 필터")}</label>
            <select id="issue-equipment-type-filter" value={typeFilter} onChange={event => setTypeFilter(event.target.value)}>
              <option value="">{t("전체")}</option>{types.map(type => <option key={type.code} value={type.code}>{displayName(type,locale)} · {type.code}</option>)}
            </select></div>
        </div>
        <ul className={styles.equipmentChoices} aria-label={t("설비 유형(설비군) 복수 선택")}>{groups.map(({ type, children }) => {
          const open = expanded[type.code] ?? !!needle;
          return <li key={type.code}>
            <div className={styles.equipmentTypeRow}>
              <button type="button" className={styles.equipmentDisclosure} aria-expanded={open}
                aria-label={t("{name} 설비 펼침/접힘", {name: displayName(type,locale)})}
                onClick={() => setExpanded(previous => ({ ...previous, [type.code]: !open }))}>
                <span aria-hidden="true">{open ? "▾" : "▸"}</span>
              </button>
              <label><input type="checkbox" checked={value.equipmentTypeCodes.includes(type.code)} disabled={!type.active && !value.equipmentTypeCodes.includes(type.code)}
                onChange={() => toggle("equipmentTypeCodes", type.code)} />
                <span>{displayName(type,locale)} <small>· {type.code} · {t(type.active ? "활성" : "비활성")} · {equipment.filter(item => item.equipmentType === type.code).length}</small></span>
              </label>
            </div>
            <ul hidden={!open} className={styles.equipmentChildren} aria-label={t("개별 설비 복수 선택")}>{children.map(item => <li key={item.id}><label>
              <input type="checkbox" checked={value.equipmentIds.includes(item.id)} disabled={!item.active && !value.equipmentIds.includes(item.id)}
                onChange={() => toggle("equipmentIds", item.id)} />
              <span>{displayName(item,locale)} <small>· {item.code} · {item.model || t("모델 미지정")}
                {" · " + t(item.active ? "활성" : "비활성")}{!value.equipmentIds.includes(item.id) && resolved.includes(item.id) ? " · " + t("유형으로 포함") : ""}</small></span>
            </label></li>)}
              {needle && !children.length ? <li className={styles.hint}>{t("검색 결과가 없습니다.")}</li> : null}
            </ul>
          </li>;
        })}</ul>
        {!groups.length ? <p>{t("검색 결과가 없습니다.")}</p> : null}
      </details>
    </fieldset> : null}
  </fieldset>;
}
