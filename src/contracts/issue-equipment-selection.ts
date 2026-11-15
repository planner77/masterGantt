import type { IssueEquipmentSelection } from "./project-issues";

/** Current projection only. The stored rules remain UUIDs and Catalog codes. */
export function resolveIssueEquipmentIds(selection: IssueEquipmentSelection,
  equipment: readonly { id: string; equipmentType: string }[]): string[] {
  if (selection.equipmentScope === "none") return [];
  const ids = new Set(selection.equipmentIds), types = new Set(selection.equipmentTypeCodes);
  return [...new Set(equipment.filter(item => selection.equipmentScope === "all" ||
    ids.has(item.id) || types.has(item.equipmentType)).map(item => item.id))].sort();
}
