"use client";

import { useMemo, useState } from "react";
import type { ProjectIssueInput } from "@/contracts/project-issues";
import type { ProjectTaskDto } from "@/contracts/projects";
import { useI18n } from "@/lib/i18n/provider";
import { IssueRelationSearch } from "./issue-relation-search";
import { buildIssueTaskIndex, projectIssueTaskResults } from "./issue-task-search-model";
import styles from "./project-issue-workspace.module.css";

type Selection = Pick<ProjectIssueInput, "relatedTaskId" | "relatedTaskText">;
type Props = {
  tasks: readonly ProjectTaskDto[];
  value: Selection;
  disabled: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (value: Selection) => void;
};
const pageSize = 50;

export function IssueTaskSelector({ tasks, value, disabled, open, onOpenChange, onChange }: Props) {
  const { t, formatNumber } = useI18n();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState(0);
  const [browsing, setBrowsing] = useState(false);
  const index = useMemo(() => buildIssueTaskIndex(tasks), [tasks]);
  const searching = Boolean(query.trim());
  const showTree = open && (searching || browsing);
  const rows = useMemo(() => showTree ? projectIssueTaskResults(index, query) : [], [showTree, index, query]);
  const visible: { row: (typeof rows)[number]; branch: boolean; expanded: boolean }[] = [];
  let hiddenBelow = Infinity;
  for (const [i, row] of rows.entries()) {
    if (row.depth > hiddenBelow) continue;
    const branch = (rows[i + 1]?.depth ?? 0) > row.depth;
    const isExpanded = expanded[row.task.taskId] ?? searching;
    visible.push({ row, branch, expanded: isExpanded });
    hiddenBelow = branch && !isExpanded ? row.depth : Infinity;
  }
  const currentPage = Math.min(page, Math.max(0, Math.ceil(visible.length / pageSize) - 1));
  const pageStart = currentPage * pageSize;

  function search(next: string) {
    if (query.trim().toLocaleLowerCase() !== next.trim().toLocaleLowerCase()) setExpanded({});
    setQuery(next);
    setBrowsing(false);
    setPage(0);
    onOpenChange(true);
  }
  function select(text: string, taskId: string | null) {
    onChange({ relatedTaskText: text, relatedTaskId: taskId });
  }

  return <IssueRelationSearch id="project-issue-task" label="관련 Task" browseLabel="관련 Task 검색 결과"
    disabled={disabled} open={open} value={open ? query : value.relatedTaskText}
    maxLength={200} onSearch={search} onBrowse={() => { setExpanded({}); search(""); setBrowsing(true); }}
    onClose={() => onOpenChange(false)}
    summary={value.relatedTaskText ? <span className={styles.relationStatus}>
      {t(value.relatedTaskId ? "연결된 Task: {name}" : "직접 입력한 Task: {name}", { name: value.relatedTaskText })}
    </span> : null}>
    {close => <>
      {!searching ? <p className={styles.relationStatus}>{t("Task 이름을 입력하거나 계층을 탐색하세요.")}</p> : null}
      {rows.length ? <>
        <p className={styles.relationStatus} role="status">{t("Task {start}–{end} / 현재 펼친 {total}개", {
          start: formatNumber(pageStart + 1), end: formatNumber(Math.min(pageStart + pageSize, visible.length)), total: formatNumber(visible.length),
        })}</p>
        <ul className={styles.taskChoices} aria-label={t("관련 Task 검색 결과")}>
          {visible.slice(pageStart, pageStart + pageSize).map(({ row: { task, depth }, branch, expanded: isExpanded }) => {
            const path = index.path(task);
            const name = task.name.trim() || t("이름 확인 필요");
            return <li key={task.taskId} style={{ paddingInlineStart: Math.min(depth, 6) * 12 }}>
              {branch ? <button type="button" className={styles.equipmentDisclosure} aria-expanded={isExpanded}
                aria-label={t("{name} Task 펼침/접힘", { name: path ? path + " / " + name : name })}
                onClick={() => setExpanded(previous => ({ ...previous, [task.taskId]: !isExpanded }))}>
                <span aria-hidden="true">{isExpanded ? "▾" : "▸"}</span>
              </button> : <span className={styles.disclosureSpacer} aria-hidden="true" />}
              <button type="button" className={styles.taskChoice} aria-pressed={value.relatedTaskId === task.taskId}
                onClick={event => { select(task.name, task.taskId); close(event); }}>
                <span>{name} <small>· {task.type === "milestone" ? "Milestone" : task.type === "summary" ? "Summary" : "Task"}</small></span>
                {path ? <small>{path}</small> : null}
              </button>
            </li>;
          })}
        </ul>
        {visible.length > pageSize ? <div className={styles.equipmentActions}>
          <button type="button" className="secondary-button" aria-disabled={currentPage === 0}
            onClick={() => setPage(Math.max(0, currentPage - 1))}>{t("이전")}</button>
          <button type="button" className="secondary-button" aria-disabled={pageStart + pageSize >= visible.length}
            onClick={() => { if (pageStart + pageSize < visible.length) setPage(currentPage + 1); }}>{t("다음")}</button>
        </div> : null}
      </> : showTree ? <p role="status">{t("일치하는 Task가 없습니다. 직접 입력할 수도 있습니다.")}</p> : null}
      <div className={styles.equipmentActions}>
        {searching ? <button type="button" className="secondary-button"
          onClick={event => { select(query.trim(), null); close(event); }}>{t("직접 입력 사용")}</button> : null}
        {value.relatedTaskId || value.relatedTaskText ? <button type="button" className="secondary-button"
          onClick={event => { select("", null); close(event); }}>{t("연결 해제")}</button> : null}
        <button type="button" className="secondary-button" onClick={close}>{t("검색 취소")}</button>
      </div>
    </>}
  </IssueRelationSearch>;
}
