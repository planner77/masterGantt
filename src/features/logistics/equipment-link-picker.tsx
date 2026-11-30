import { useId, useMemo, useState } from "react";
import type { EquipmentDto } from "@/contracts/logistics";
import { displayName } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { logisticsMatchesQuery } from "./logistics-identity";
import { type buildMasterTree, masterPathLabel, type MasterNode } from "./project-master-tree";
import styles from "./project-logistics-management.module.css";

export function EquipmentLinkPicker({ tree, candidates, connected, value, onSelect, disabled }: {
  tree: ReturnType<typeof buildMasterTree>;
  candidates: readonly EquipmentDto[];
  connected: readonly EquipmentDto[];
  value: string;
  onSelect: (id: string) => void;
  disabled: boolean;
}) {
  const { t, locale } = useI18n();
  const searchId = useId();
  const radioName = useId();
  const [query, setQuery] = useState("");
  const search = query.trim();
  const options = useMemo(() => candidates.map(equipment => {
    const owner = equipment.processId ? tree.processes.get(equipment.processId) : undefined;
    const usage = tree.equipmentUsage.get(equipment.id);
    return {
      equipment,
      name: displayName(equipment, locale),
      owner: owner ? masterPathLabel(owner) : t(equipment.processId ? "공정 참조 확인 필요" : "미지정"),
      usage: !usage?.complete ? t("설비 사용처를 확인할 수 없습니다.") :
        usage.paths.map(item => masterPathLabel(item.parent!.parent!)).join(", ") || t("미연결"),
    };
  }).sort((a, b) => a.name.localeCompare(b.name, locale)), [candidates, locale, t, tree]);
  const duplicateNames = new Map<string, number>();
  for (const { name } of options) duplicateNames.set(name, (duplicateNames.get(name) ?? 0) + 1);
  const visible = options.filter(({ equipment, owner, usage }) => !search || logisticsMatchesQuery(equipment, search, locale) ||
    [equipment.model, owner, usage].some(text => text.toLocaleLowerCase(locale).includes(search.toLocaleLowerCase(locale))));
  const selected = options.find(({ equipment }) => equipment.id === value);
  const alreadyConnected = connected.some(equipment => !search || logisticsMatchesQuery(equipment, search, locale));

  return <>
    <fieldset className={styles.linkPicker} disabled={disabled}>
      <legend>{t("설비 선택")}</legend>
      <label className={styles.fieldLabel} htmlFor={searchId}>{t("이름, 코드 또는 ID 검색")}</label>
      <input id={searchId} type="search" className={styles.searchInput} autoFocus value={query}
        onChange={event => setQuery(event.target.value)} />
      {visible.length ? <ul className={styles.linkCandidates}>
        {visible.map(({ equipment, name, owner, usage }) => <li key={equipment.id}>
          <label>
            <input type="radio" name={radioName} value={equipment.id} checked={value === equipment.id}
              onChange={() => onSelect(equipment.id)} />
            <span>
              <strong>{name}</strong>
              <small>{[equipment.model, (duplicateNames.get(name) ?? 0) > 1 ? equipment.code : ""].filter(Boolean).join(" / ")}</small>
              <small>{t("주 관리 공정")} · {owner}</small>
              <small>{t("설비 사용처")} · {usage}</small>
            </span>
          </label>
        </li>)}
      </ul> : <p role="status">{alreadyConnected ? t("이 구역에 이미 연결된 설비입니다.") :
        search && candidates.length ? t("검색 결과가 없습니다.") : t("연결할 수 있는 설비가 없습니다.")}</p>}
    </fieldset>
    {selected ? <p><strong>{t("연결할 설비")}</strong> {selected.name}</p> : null}
    <p>{t("설비 원본과 수량을 추가하지 않고 사용처만 연결합니다.")}</p>
  </>;
}

export function placementWorkArea(node: MasterNode | undefined) {
  return node?.area ?? node?.parent?.area ?? node?.parent?.parent?.area;
}
