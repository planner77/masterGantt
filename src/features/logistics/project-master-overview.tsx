"use client";

import { useI18n } from "@/lib/i18n/provider";
import { type projectMasterOverview, type MasterNode } from "./project-master-tree";
import styles from "./project-master-management.module.css";

export function ProjectMasterOverview({ overview, onReveal }: {
  overview: ReturnType<typeof projectMasterOverview>; onReveal: (node: MasterNode) => void;
}) {
  const { t, formatNumber } = useI18n();
  const number = (value: number | null) => value === null ? "—" : formatNumber(value);
  const totals = [["전체 공정", overview.processes], ["실제 작업 구역", overview.areas], ["배치·사용 설비 유형", overview.types],
    ["설비 원본 수", overview.equipment], ["물리 수량", overview.quantity]] as const;
  const checks = [["주 관리 공정 미지정", overview.noPrimary], ["실제 작업 구역 미연결", overview.noArea],
    ["비활성 설비", overview.inactive], ["공유 설비", overview.shared]] as const;
  return <>
    <p className={styles.overviewNote}>{t("전체 기준정보 · 비활성 포함 · 검색과 무관")}</p>
    <dl className={`${styles.summary} ${styles.overviewKpis}`} aria-label={t("전체 기준정보 요약")}>
      {totals.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{number(value)}</dd></div>)}
    </dl>
    <p className={styles.overviewNote}>{t("고유 공정·구역·유형·설비 원본을 집계합니다. 물리 수량은 원본 수량의 합입니다.")}</p>
    <p className={styles.overviewNote}>{t("설비 등록 현황 · 활성 {active} · 비활성 {inactive}", { active: number(overview.active), inactive: number(overview.inactive) })}</p>
    <section className={`${styles.children} ${styles.overviewSection}`}>
      <h3>{t("공정별 구성")}</h3>
      <p className={styles.overviewNote}>{t("실제 사용 경로와 주 관리 공정 미지정 그룹을 표시합니다. 공유 설비가 여러 소계에 포함될 수 있습니다.")}</p>
      <table>
        <thead><tr>{["공정", "하위 공정", "작업 구역", "설비 원본 수", "물리 수량"].map(label => <th key={label} scope="col">{t(label)}</th>)}</tr></thead>
        <tbody>{overview.processRows.map(row => <tr key={row.node.key}>
          <th scope="row"><button type="button" className={styles.itemLink} onClick={() => onReveal(row.node)}>{row.node.label}</button></th>
          <td>{number(row.processes)}</td><td>{number(row.areas)}</td><td>{number(row.equipment)}</td><td>{number(row.quantity)}</td>
        </tr>)}</tbody>
      </table>
    </section>
    <div className={styles.overviewColumns}>
      <section className={`${styles.children} ${styles.overviewSection}`}>
        <h3>{t("유형별 설비 현황")}</h3>
        {overview.typeRows?.length ? <table>
          <thead><tr>{["설비 유형", "설비 원본 수", "물리 수량"].map(label => <th key={label} scope="col">{t(label)}</th>)}</tr></thead>
          <tbody>{overview.typeRows.map(({ node, count, quantity }) => <tr key={node.typeCode}>
            <th scope="row">{node.label}</th><td>{number(count)}</td><td>{number(quantity)}</td>
          </tr>)}</tbody>
        </table> : <p>{overview.typeRows === null ? t("설비 유형 확인 필요") : t("등록된 하위 항목이 없습니다.")}</p>}
      </section>
      <section className={styles.overviewSection}>
        <h3>{t("기준정보 점검")}</h3>
        <p className={styles.overviewNote}>{t("미지정은 허용됩니다. 한 설비가 여러 항목에 포함될 수 있습니다.")}</p>
        <dl className={styles.overviewChecks}>
          {checks.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{number(value)}</dd></div>)}
        </dl>
      </section>
    </div>
  </>;
}
