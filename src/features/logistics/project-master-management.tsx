"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ContextHelp } from "@/components/ui/context-help";
import { WorkspaceDialog } from "@/components/workspace-dialog";
import { IdentifierDetails } from "@/components/identifier-details";
import type { ProjectLogisticsDto } from "@/contracts/logistics";
import { useI18n } from "@/lib/i18n/provider";
import { isVisibleFocusTarget } from "@/features/milestones/milestone-management-model";
import { type buildMasterTree, masterNodeAncestry as ancestry, masterNodeScope, masterPathLabel, projectMasterOverview, type MasterNode } from "./project-master-tree";
import { ProjectMasterOverview } from "./project-master-overview";
import styles from "./project-master-management.module.css";

export type MasterAction = "addProcess" | "editProcess" | "deleteProcess" | "addArea" | "editArea" | "deleteArea" |
  "addType" | "deleteType" | "addEquipment" | "editEquipment" | "deleteEquipment" | "roles" | "linkEquipment" | "unlinkEquipment";

type Command = { action: MasterAction; label: string };
type Drill = { kind: "process" | "equipment" | "workArea"; id: string; processId?: string; waitForUsage?: boolean; token: number; trigger?: HTMLElement };

function masterCommands(node: MasterNode, editable: boolean, busy: boolean): Command[] {
  if (!editable || busy) return [];
  switch (node.kind) {
    case "root": return [{ action: "addProcess", label: "공정 추가" }];
    case "process": return [
      ...(node.inactive ? [] : [{ action: "addProcess", label: "하위 공정 추가" }, { action: "addArea", label: "작업 구역 추가" }] as const),
      { action: "editProcess", label: "수정" }, { action: "deleteProcess", label: "삭제" },
    ];
    case "area": return node.area?.editable ? [
      ...(node.inactive ? [] : [{ action: "addType", label: "설비 유형 추가" }, { action: "addEquipment", label: "신규 설비 등록" }] as const),
      { action: "editArea", label: "수정" },
      ...(node.area.usageCount ? [] : [{ action: "deleteArea", label: "삭제" }] as const),
    ] : [];
    case "type": {
      const area = node.parent?.area;
      return [
        ...(!node.type?.active || node.parent?.inactive || (area && !area.editable) ? [] : [{ action: "addEquipment", label: "신규 설비 등록" }] as const),
        ...(area?.editable && area.source === "project" && !node.parent?.inactive && node.type?.active ? [{ action: "linkEquipment", label: "기존 설비 공유 연결" }] as const : []),
        ...(area?.editable && !node.children.length && node.type ? [{ action: "deleteType", label: "유형 배치 제거" }] as const : []),
      ];
    }
    case "unassignedProcess":
    case "unassignedArea": return node.parent?.inactive ? [] : [{ action: "addEquipment", label: "설비 추가" }];
    case "equipment": return [
      { action: "editEquipment", label: "설비 수정" },
      { action: "roles", label: "담당 리소스" },
      ...(node.parent?.parent?.area?.editable ? [{ action: "unlinkEquipment", label: "이 구역 연결 해제" }] as const : []),
      { action: "deleteEquipment", label: "설비 원본 삭제" },
    ];
  }
}

function PlacementIcon({ action }: { action: "addEquipment" | "linkEquipment" }) {
  return <svg className={styles.placementIcon} viewBox="0 0 24 24" aria-hidden="true"
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {action === "addEquipment" ? <path d="M12 5v14M5 12h14" /> :
      <><path d="M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
        <path d="M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>}
  </svg>;
}

export function ProjectMasterManagement({ publicId, active, editable, busy, logistics, tree, catalogReady, drill, onAction, contextReady, contextError, onRetry }: {
  publicId: string; active: boolean; editable: boolean; busy: boolean; logistics: ProjectLogisticsDto;
  tree: ReturnType<typeof buildMasterTree>; catalogReady: boolean; drill: Drill | null; contextReady: boolean; contextError: boolean; onRetry: () => void;
  onAction: (action: MasterAction, node: MasterNode, trigger: HTMLElement) => void;
}) {
  const { t, locale, formatNumber } = useI18n();
  const [selection, setSelection] = useState("root");
  const [focusKey, setFocusKey] = useState("root");
  const [expanded, setExpanded] = useState(() => new Set(["root"]));
  const [query, setQuery] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [detail, setDetail] = useState(false);
  const [width, setWidth] = useState(350);
  const [menu, setMenu] = useState<{ node: MasterNode; trigger: HTMLElement; x: number; y: number } | null>(null);
  const [identifiers, setIdentifiers] = useState<{ name: string; values: { label: string; value: string }[]; trigger: HTMLElement } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const appliedDrill = useRef<number | null>(null);
  const treeScroll = useRef<HTMLDivElement>(null);
  const storageKey = `mastergantt:project:${publicId}:master-logistics`;
  const [restoredKey, setRestoredKey] = useState("");
  const [initialScroll, setInitialScroll] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const rowRefs = useRef(new Map<string, HTMLElement>());
  const navigationId = useId();
  const detailId = useId();
  const sharedDescriptionId = useId();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const stored = JSON.parse(localStorage.getItem(storageKey) ?? "null");
        if (typeof stored?.selection === "string") { setSelection(stored.selection); setFocusKey(stored.selection); }
        if (Array.isArray(stored?.expanded)) setExpanded(new Set(stored.expanded.filter((key: unknown) => typeof key === "string")));
        if (typeof stored?.query === "string") setQuery(stored.query);
        if (typeof stored?.includeInactive === "boolean") setIncludeInactive(stored.includeInactive);
        if (Number.isFinite(stored?.width)) setWidth(Math.max(240, Math.min(560, stored.width)));
        if (Number.isFinite(stored?.scroll)) setInitialScroll(stored.scroll);
      } catch { /* Browser history is optional. */ }
      setRestoredKey(storageKey);
    });
    return () => cancelAnimationFrame(frame);
  }, [storageKey]);

  useEffect(() => {
    if (active && contextReady && restoredKey === storageKey && treeScroll.current) treeScroll.current.scrollTop = initialScroll;
  }, [active, contextReady, restoredKey, storageKey, initialScroll]);

  useEffect(() => {
    if (!active || restoredKey !== storageKey) return;
    const pane = treeScroll.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          selection, expanded: [...expanded], query, includeInactive, width, scroll: pane?.scrollTop ?? initialScroll,
        }));
      } catch { /* Browser history is optional. */ }
    };
    const saveScroll = () => { clearTimeout(timer); timer = setTimeout(save, 120); };
    save();
    pane?.addEventListener("scroll", saveScroll, { passive: true });
    return () => { clearTimeout(timer); pane?.removeEventListener("scroll", saveScroll); };
  }, [active, restoredKey, storageKey, selection, expanded, query, includeInactive, width, initialScroll]);

  function resolveSelection() {
    let key = selection;
    while (key) {
      const node = tree.nodes.get(key);
      if (node) return node;
      key = key.slice(0, Math.max(0, key.lastIndexOf("/")));
    }
    return tree.root;
  }
  const selected = resolveSelection();
  const search = query.trim().toLocaleLowerCase(locale);
  const matches = useMemo(() => {
    const keys = new Set<string>();
    if (!search) return keys;
    for (const node of tree.nodes.values()) {
      if (!node.search.toLocaleLowerCase(locale).includes(search)) continue;
      for (const ancestor of ancestry(node)) keys.add(ancestor.key);
    }
    return keys;
  }, [tree, search, locale]);
  const rows: Array<{ node: MasterNode; depth: number }> = [];
  function visit(node: MasterNode, depth: number) {
    if (node.equipment && !includeInactive && !node.equipment.active) return;
    if (search && node.kind !== "root" && !matches.has(node.key)) return;
    rows.push({ node, depth });
    if (search || expanded.has(node.key)) for (const child of node.children) visit(child, depth + 1);
  }
  visit(tree.root, 1);
  const currentFocus = rows.some(row => row.node.key === focusKey) ? focusKey : rows[0]?.node.key;
  const scope = useMemo(() => masterNodeScope(selected), [selected]);
  const overview = useMemo(() => projectMasterOverview(tree, logistics, contextReady, catalogReady),
    [tree, logistics, contextReady, catalogReady]);

  function toggle(key: string) {
    if (expanded.has(key) && selected.key.startsWith(`${key}/`)) setSelection(key);
    setExpanded(previous => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }
  function focusNode(key: string) {
    setFocusKey(key);
    requestAnimationFrame(() => rowRefs.current.get(key)?.focus());
  }
  function choose(node: MasterNode, reveal = false, focusTree = false) {
    setSelection(node.key);
    setFocusKey(node.key);
    setDetail(true);
    if (reveal) {
      setQuery("");
      if (node.equipment) {
        if (!node.equipment.active) setIncludeInactive(true);
      }
      setExpanded(previous => new Set([...previous, ...ancestry(node).slice(0, -1).map(item => item.key)]));
      requestAnimationFrame(() => {
        const row = rowRefs.current.get(node.key);
        row?.scrollIntoView({ block: "nearest" });
        if (focusTree && isVisibleFocusTarget(row)) row.focus({ preventScroll: true });
      });
    }
    if (window.matchMedia("(max-width: 760px)").matches) requestAnimationFrame(() => heading.current?.focus());
  }

  useEffect(() => {
    if (!active || !drill || appliedDrill.current === drill.token || restoredKey !== storageKey ||
      (drill.waitForUsage && !contextReady)) return;
    const target = drill.kind === "process" ? tree.processes.get(drill.id)
      : drill.kind === "equipment" ? tree.equipmentUsage.get(drill.id)?.paths[0] ?? tree.equipmentPaths.get(drill.id)?.[0]
      : [...tree.areaPaths.values()].find(node => node.area?.id === drill.id && (!drill.processId || node.area?.processId === drill.processId));
    const origin = drill.trigger;
    if (!target) return;
    const frame = requestAnimationFrame(() => {
      appliedDrill.current = drill.token;
      const ancestors = ancestry(target).slice(0, -1).map(node => node.key);
      setSelection(target.key);
      setFocusKey(target.key);
      setDetail(true);
      setQuery("");
      if (target.equipment) {
        if (!target.equipment.active) setIncludeInactive(true);
      }
      setExpanded(previous => new Set([...previous, ...ancestors]));
      requestAnimationFrame(() => {
        const focused = document.activeElement;
        if (!drill.waitForUsage && focused instanceof HTMLElement && focused !== document.body && focused !== origin && isVisibleFocusTarget(focused)) return;
        const row = rowRefs.current.get(target.key);
        if (isVisibleFocusTarget(row)) row.focus();
        else if (isVisibleFocusTarget(heading.current)) heading.current.focus();
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [active, drill, tree, contextReady, restoredKey, storageKey]);

  useEffect(() => {
    if (!menu) return;
    menuRef.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus();
    const dismiss = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenu(null);
    };
    const resize = () => { setMenu(null); menu.trigger.focus({ preventScroll: true }); };
    document.addEventListener("pointerdown", dismiss, true);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      window.removeEventListener("resize", resize);
    };
  }, [menu]);

  function openMenu(node: MasterNode, trigger: HTMLElement, point?: { x: number; y: number }) {
    const bounds = trigger.getBoundingClientRect();
    if (node.kind !== "root") setSelection(node.key);
    setFocusKey(node.key);
    setMenu({ node, trigger, x: point?.x ?? bounds.left, y: point?.y ?? bounds.bottom });
  }
  function treeKey(event: KeyboardEvent<HTMLElement>, node: MasterNode) {
    const index = rows.findIndex(row => row.node === node);
    let next: MasterNode | null | undefined;
    switch (event.key) {
      case "ArrowDown": next = rows[index + 1]?.node; break;
      case "ArrowUp": next = rows[index - 1]?.node; break;
      case "Home": next = rows[0]?.node; break;
      case "End": next = rows.at(-1)?.node; break;
      case "ArrowRight":
        if (node.children.length && !expanded.has(node.key) && !search) toggle(node.key);
        else if (rows[index + 1]?.node.parent === node) next = rows[index + 1].node;
        break;
      case "ArrowLeft":
        if (node.children.length && expanded.has(node.key) && !search) toggle(node.key);
        else next = node.parent;
        break;
      case "Enter":
      case " ": choose(node); break;
      case "F10": if (!event.shiftKey) return;
        openMenu(node, event.currentTarget); break;
      case "ContextMenu": openMenu(node, event.currentTarget); break;
      default: return;
    }
    event.preventDefault();
    if (next) focusNode(next.key);
  }
  function widthKey(event: KeyboardEvent<HTMLElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    setWidth(current => event.key === "Home" ? 240 : event.key === "End" ? 560 :
      Math.max(240, Math.min(560, current + (event.key === "ArrowLeft" ? -16 : 16))));
  }

  const equipment = selected.equipment;
  const usage = equipment && contextReady ? tree.equipmentUsage.get(equipment.id) : undefined;
  const menuNode = menu && tree.nodes.get(menu.node.key);
  const menuCommands = menuNode ? masterCommands(menuNode, editable, busy).filter(({ action }) =>
    (contextReady || (!["addArea", "editArea", "deleteArea", "addType", "deleteType", "linkEquipment", "unlinkEquipment"].includes(action) &&
      (action !== "addEquipment" || (!menuNode.area && !menuNode.parent?.area)))) &&
    (catalogReady || !["addType", "linkEquipment"].includes(action))) : [];
  const subject = menuNode?.equipment ?? menuNode?.process ?? menuNode?.area ?? menuNode?.type;
  return <div className={styles.workspace} hidden={!active} data-detail={detail} style={{ "--tree-width": `${width}px` } as React.CSSProperties}>
    <aside className={styles.navigation} id={navigationId} aria-label={t("공정·설비 탐색")}>
      <span id={sharedDescriptionId} hidden>{t("공유 설비")}</span>
      <div className={styles.tools}>
        <div className={styles.searchTools}>
          <input type="search" aria-label={t("이름, 코드 또는 ID 검색")} placeholder={t("이름, 코드 또는 ID 검색")} value={query} onChange={event => setQuery(event.target.value)} />
          <ContextHelp label={t("물류 구성 도움말")}>
            <p>{t("물류 공정은 물리적/운영 단위의 물류 흐름이며 Gantt WBS와 독립적으로 관리됩니다.")}</p>
            <p>{t("다른 공정에서 같은 설비를 사용할 때는 대상 유형 메뉴에서 기존 설비 공유 연결을 선택하세요.")}</p>
          </ContextHelp>
        </div>
        <div className={styles.filters}>
          <label><input type="checkbox" checked={includeInactive} onChange={event => setIncludeInactive(event.target.checked)} />
            {t("비활성 항목 포함")}</label>
        </div>
      </div>
      <div ref={treeScroll} role="tree" aria-label={t("공정·설비 탐색")} className={styles.tree}>
        {rows.map(({ node, depth }) => {
          const branch = node.children.length > 0;
          const open = !!search || expanded.has(node.key);
          const usage = node.equipment && contextReady ? tree.equipmentUsage.get(node.equipment.id) : undefined;
          const shared = usage?.complete && usage.processCount >= 2 && usage.paths.includes(node);
          return <div key={node.key} className={styles.row} style={{ "--indent": `${Math.min(depth - 1, 10) * 13}px` } as React.CSSProperties}>
            <div role="treeitem" aria-level={depth} aria-selected={selected === node} aria-expanded={branch ? open : undefined}
              aria-describedby={shared ? sharedDescriptionId : undefined}
              tabIndex={currentFocus === node.key ? 0 : -1} className={styles.item}
              ref={element => { if (element) rowRefs.current.set(node.key, element); else rowRefs.current.delete(node.key); }}
              onKeyDown={event => treeKey(event, node)} onClick={() => choose(node)}
              onContextMenu={event => { event.preventDefault(); openMenu(node, event.currentTarget, { x: event.clientX, y: event.clientY }); }}>
              <span aria-hidden="true" className={styles.chevron} onPointerDown={event => event.preventDefault()}
                onClick={event => { if (!branch || search) return; event.stopPropagation(); toggle(node.key); focusNode(node.key); }}>
                {branch ? open ? "▾" : "▸" : ""}
              </span>
              <span className={styles.itemName} title={node.label}>{node.label}</span>
              {shared ? <span title={t("공유 설비")} aria-hidden="true"><PlacementIcon action="linkEquipment" /></span> : null}
              {node.inactive ? <span className={styles.tag}>{t("비활성")}</span> : null}
              {node.area?.source === "legacy" ? <span className={styles.tag}>{t("읽기 전용")}</span> : null}
            </div>
            <button type="button" className={styles.rowMenu} tabIndex={currentFocus === node.key ? 0 : -1} aria-haspopup="menu"
              aria-expanded={menuNode === node} aria-label={`${node.label} · ${t("항목 작업")}`} onClick={event => openMenu(node, event.currentTarget)}>⋯</button>
          </div>;
        })}
        {search && !matches.size ? <p role="status">{t("검색 결과가 없습니다.")}</p> : null}
      </div>
    </aside>
    <div role="separator" tabIndex={0} aria-orientation="vertical" aria-controls={navigationId} aria-label={t("탐색 창 너비")}
      aria-valuemin={240} aria-valuemax={560} aria-valuenow={width} className={styles.resize} onKeyDown={widthKey}
      onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}
      onPointerMove={event => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          const start = event.currentTarget.parentElement!.getBoundingClientRect().left;
          setWidth(Math.max(240, Math.min(560, Math.round(event.clientX - start))));
        }
      }} />
    <section className={styles.detail} id={detailId} aria-labelledby={`${detailId}-heading`}>
      <button type="button" className={`secondary-button ${styles.back}`} onClick={() => { setDetail(false); focusNode(selected.key); }}>{t("탐색으로 돌아가기")}</button>
      {selected.parent ? <nav aria-label={t("선택 경로")} className={styles.breadcrumb}>
        {ancestry(selected).map(node => node === selected ? <span key={node.key} aria-current="location">{node.label}</span> :
          <button type="button" key={node.key} onClick={() => choose(node, true)}>{node.label}</button>)}
      </nav> : null}
      <div className={styles.heading}>
        <h2 ref={heading} tabIndex={-1} id={`${detailId}-heading`}>{selected.kind === "root" ? t("프로젝트 전체 개요") : selected.label}</h2>
        <button type="button" className="secondary-button" aria-haspopup="menu" aria-expanded={menuNode === selected}
          aria-label={t("항목 작업")} onClick={event => openMenu(selected, event.currentTarget)}>⋯</button>
      </div>
      {contextError || tree.invalid ? <p role="alert">{t("공정 또는 작업 구역 참조를 확인할 수 없습니다.")} <button type="button" className="secondary-button" onClick={onRetry}>{t("다시 조회")}</button></p> :
        !contextReady ? <p role="status">{t("작업 구역 목록을 확인하는 중이거나 사용할 수 없습니다.")}</p> : null}
      {selected.kind === "root" ? <ProjectMasterOverview overview={overview} onReveal={node => choose(node, true, true)} /> : null}
      {selected.kind !== "root" && !equipment ? <dl className={styles.summary}>
        <div><dt>{t("하위 공정")}</dt><dd>{formatNumber(scope.processes)}</dd></div>
        <div><dt>{t("작업 구역")}</dt><dd>{contextReady ? formatNumber(scope.areas.length) : "—"}</dd></div>
        <div><dt>{t("설비 유형")}</dt><dd>{contextReady ? formatNumber(scope.types.length) : "—"}</dd></div>
        <div><dt>{t("설비 원본 수")}</dt><dd>{contextReady && !tree.invalid ? formatNumber(scope.equipment.length) : "—"}</dd></div>
        <div><dt>{t("물리 수량")}</dt><dd>{contextReady && !tree.invalid ? formatNumber(scope.quantity) : "—"}</dd></div>
      </dl> : null}
      {selected.kind !== "root" ? <dl className={styles.facts}>
        {selected.process || selected.area || equipment || selected.type ? <div><dt>{t("상태")}</dt><dd>{selected.inactive ? t("비활성") : t("활성")}</dd></div> : null}
        {selected.area ? <><div><dt>{t("공정")}</dt><dd>{selected.parent?.label}</dd></div>
          <div><dt>{t("사용 건수")}</dt><dd>{formatNumber(selected.area.usageCount)}</dd></div></> : null}
        {selected.area?.source === "legacy" ? <div><dt>{t("작업 구역")}</dt><dd>{t("기존 공유 구역 (읽기 전용)")}</dd></div> : null}
        {equipment ? <>
          <div><dt>{t("설비 유형")}</dt><dd>{selected.parent?.label}</dd></div>
          <div><dt>{t("모델")}</dt><dd>{equipment.model || "—"}</dd></div>
          <div><dt>{t("제조사")}</dt><dd>{equipment.manufacturer || "—"}</dd></div>
          <div><dt>{t("관리 단위")}</dt><dd>{equipment.managementUnit === "unit" ? t("개별") : t("Fleet")}</dd></div>
          <div><dt>{t("수량")}</dt><dd>{formatNumber(equipment.quantity)}</dd></div>
          <div><dt>{t("주 관리 공정")}</dt><dd>{equipment.processId ? tree.processes.get(equipment.processId)?.label ?? t("공정 참조 확인 필요") : t("미지정")}</dd></div>
          {usage?.complete && usage.processCount >= 2 ?
            <div><dt>{t("공정 사용 상태")}</dt><dd>{t("공유 설비 · {count}개 공정", { count: formatNumber(usage.processCount) })}</dd></div> : null}
          {usage?.complete && usage.processCount === 1 && usage.paths.length > 1 ?
            <div><dt>{t("공정 사용 상태")}</dt><dd>{t("한 공정 내 {count}개 구역", { count: formatNumber(usage.paths.length) })}</dd></div> : null}
          <div><dt>{t("담당 리소스")}</dt><dd>{equipment.resourceRoles.map(role => `${role.resourceName} (${role.role})`).join(", ") || "—"}</dd></div>
          <div><dt>{t("설명")}</dt><dd>{equipment.description || "—"}</dd></div>
          {logistics.taskEquipmentLinks ? <div><dt>{t("직접 연결 작업")}</dt>
            <dd>{formatNumber(new Set(logistics.taskEquipmentLinks.filter(link => link.equipmentId === equipment.id).map(link => link.taskId)).size)}</dd>
          </div> : null}
        </> : null}
      </dl> : null}
      {equipment ? <section className={styles.children}>
        <h3>{t("설비 사용처")}</h3>
        {!usage?.complete ? <p>{t("설비 사용처를 확인할 수 없습니다.")}</p> :
          !usage.paths.length ? <p>{t("미연결")}</p> : null}
        {usage?.paths.length ? <ul className={styles.usagePaths}>
          {usage.paths.map(item => <li key={item.key}>
            <button type="button" className={styles.itemLink} aria-current={selected === item ? "location" : undefined}
              onClick={() => choose(item, true, true)}>{masterPathLabel(item.parent!.parent!)}</button>
          </li>)}
        </ul> : null}
      </section> : null}
      {contextReady && (selected.kind === "process" || selected.kind === "area") && scope.types.length ?
        <details className={styles.children}>
          <summary>{t("유형별 설비 현황")}</summary>
          <table>
            <thead><tr>{["설비 유형", "설비 원본 수", "물리 수량"].map(label => <th key={label} scope="col">{t(label)}</th>)}</tr></thead>
            <tbody>{scope.types.map(({ node, count, quantity }) => <tr key={node.key}>
              <th scope="row">{node.label}</th><td>{formatNumber(count)}</td><td>{formatNumber(quantity)}</td>
            </tr>)}</tbody>
          </table>
        </details> : null}
      {selected.kind !== "root" && (selected.children.length ? <section className={styles.children}>
        <h3>{selected.kind === "type" ? t("설비") : selected.kind === "area" ? t("설비 유형") : t("직접 하위 항목")}</h3>
        {selected.children.map(node => <button type="button" className={styles.itemLink} key={node.key} onClick={() => choose(node, true)}>{node.label}</button>)}
      </section> : !equipment && contextReady ? <p>{t("등록된 하위 항목이 없습니다.")}</p> : null)}
      {contextReady && (selected.kind === "area" || selected.kind === "type" || selected.kind === "process") && scope.equipment.length ?
        <section className={styles.children}><h3>{t("범위 내 설비")}</h3><p>{t("여러 구역에 연결된 설비는 범위에서 한 번 집계됩니다.")} {t("구역별 소계에는 같은 설비가 포함될 수 있습니다.")}</p>
          <table><thead><tr>{["설비명", "설비 유형", "모델", "수량"].map(label => <th key={label} scope="col">{t(label)}</th>)}</tr></thead>
            <tbody>{scope.equipment.map(node => <tr key={node.key}>
              <th scope="row"><button type="button" className={styles.itemLink} onClick={() => choose(node, true)}>{node.label}</button></th>
              <td>{node.parent?.label}</td><td>{node.equipment?.model || "—"}</td><td>{formatNumber(node.equipment!.quantity)}</td>
            </tr>)}</tbody></table>
        </section> : null}
    </section>
    {active && menu && menuNode ? createPortal(<div className={styles.menu} ref={menuRef} role="menu" aria-label={t("항목 작업")}
      style={{ left: Math.max(8, Math.min(menu.x, window.innerWidth - 260)), top: Math.max(8, Math.min(menu.y, window.innerHeight - 270)) }}
      onKeyDown={event => {
        if (event.key === "Escape") { event.preventDefault(); setMenu(null); menu.trigger.focus(); return; }
        if (event.key === "Tab") { setMenu(null); menu.trigger.focus(); return; }
        if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
        const index = items.indexOf(document.activeElement as HTMLElement);
        items[event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 :
          (index + (event.key === "ArrowUp" ? -1 : 1) + items.length) % items.length]?.focus();
      }}>
      {menuCommands.map(({ action, label }) => <button role="menuitem" type="button" tabIndex={-1} key={action}
        onClick={() => { setMenu(null); menu.trigger.focus(); onAction(action, menuNode, menu.trigger); }}>
        {((action === "addEquipment" && menuNode.kind === "type") || action === "linkEquipment") ? <PlacementIcon action={action} /> : null}
        {t(label)}
      </button>)}
      {menuNode.kind === "root" ? <>
        {menuCommands.length ? <div role="separator" className={styles.menuDivider} /> : null}
        {(["모두 펼치기", "모두 접기"] as const).map((label, index) => <button type="button" role="menuitem" tabIndex={-1}
          key={label} aria-disabled={!!search} title={search ? t("검색 중에는 결과 경로가 자동으로 펼쳐집니다.") : undefined}
          onClick={() => {
            if (search) return;
            setExpanded(new Set(index === 0 ? tree.nodes.keys() : ["root"]));
            if (index === 1 && selected.parent?.kind !== "root") setSelection("root");
            setMenu(null);
            menu.trigger.focus();
          }}>{t(label)}</button>)}
        <button type="button" role="menuitemcheckbox" aria-checked={includeInactive} tabIndex={-1}
          onClick={() => { setIncludeInactive(!includeInactive); setMenu(null); menu.trigger.focus(); }}>
          {includeInactive ? <span aria-hidden="true">✓ </span> : null}{t("비활성 항목 포함")}
        </button>
      </> : null}
      {menuNode.kind !== "root" && menuNode.children.length && !search ? <button role="menuitem" type="button" tabIndex={-1}
        onClick={() => { toggle(menuNode.key); setMenu(null); menu.trigger.focus(); }}>{t(expanded.has(menuNode.key) ? "가지 접기" : "가지 펼치기")}</button> : null}
      {subject ? <button type="button" role="menuitem" tabIndex={-1} onClick={() => {
        setIdentifiers({
          name: menuNode.label, trigger: menu.trigger,
          values: [...("id" in subject && typeof subject.id === "string" ? [{ label: "ID", value: subject.id }] : []), { label: "코드", value: subject.code }],
        });
        setMenu(null);
      }}>{t("식별 정보")}</button> : null}
      {!subject && !menuCommands.length && !menuNode.children.length ? <button type="button" role="menuitem" tabIndex={-1}
        onClick={() => { setMenu(null); menu.trigger.focus(); }}>{t("닫기")}</button> : null}
    </div>, document.body) : null}
    {active && identifiers ? <WorkspaceDialog title={identifiers.name} restoreFocusRef={{ current: identifiers.trigger }} onClose={() => setIdentifiers(null)}>
      <IdentifierDetails identifiers={identifiers.values} initiallyOpen />
    </WorkspaceDialog> : null}
  </div>;
}
