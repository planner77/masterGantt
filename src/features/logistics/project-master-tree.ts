import type { EquipmentDto, ProcessDto, ProjectLogisticsDto } from "@/contracts/logistics";
import type { ProjectWorkAreaDto } from "@/contracts/process-catalog";
import { displayName } from "../../lib/i18n";
import type { AppLocale } from "@/lib/i18n/locales";

type EquipmentType = NonNullable<ProjectWorkAreaDto["equipmentTypes"]>[number];
type Kind = "root" | "process" | "area" | "unassignedProcess" | "unassignedArea" | "type" | "equipment";
export interface MasterNode {
  key: string;
  kind: Kind;
  label: string;
  search: string;
  parent: MasterNode | null;
  children: MasterNode[];
  process?: ProcessDto;
  area?: ProjectWorkAreaDto;
  type?: EquipmentType;
  typeCode?: string;
  typeUnavailable?: boolean;
  equipment?: EquipmentDto;
  inactive?: boolean;
}

const path = (parent: MasterNode, kind: Kind, id = "") => `${parent.key}/${kind}:${encodeURIComponent(id)}`;

export function masterNodeAncestry(node: MasterNode) {
  const items: MasterNode[] = [];
  for (let current: MasterNode | null = node; current; current = current.parent) items.unshift(current);
  return items;
}

export function masterPathLabel(node: MasterNode) {
  return masterNodeAncestry(node).slice(1).map(item => item.label).join(" / ");
}

export function placementWorkArea(node: MasterNode | undefined) {
  return node?.area ?? node?.parent?.area ?? node?.parent?.parent?.area;
}

export function buildMasterTree(
  logistics: ProjectLogisticsDto, areas: readonly ProjectWorkAreaDto[], catalog: readonly EquipmentType[],
  locale: AppLocale, labels: { root: string; unassignedProcess: string; unassignedArea: string; unavailableType: string },
) {
  const root: MasterNode = { key: "root", kind: "root", label: labels.root, search: labels.root, parent: null, children: [] };
  const nodes = new Map([[root.key, root]]);
  const byProcessId = new Map(logistics.processes.map(process => [process.id, process]));
  const processes = new Map<string, MasterNode>();
  const areaPaths = new Map<string, MasterNode>();
  const equipmentPaths = new Map<string, MasterNode[]>();
  const equipmentUsage = new Map<string, { paths: MasterNode[]; processCount: number; complete: boolean }>();
  const legacyLinks = new Map<string, NonNullable<EquipmentDto["workAreaLinks"]>>();
  for (const { equipmentId, processId, workAreaId } of logistics.equipmentWorkAreas ?? []) {
    const links = legacyLinks.get(equipmentId) ?? [];
    links.push({ processId, workAreaId });
    legacyLinks.set(equipmentId, links);
  }
  const types = new Map(catalog.map(type => [type.code, type]));
  for (const area of areas) for (const type of area.equipmentTypes ?? []) types.set(type.code, type);
  let invalid = false;

  function append(parent: MasterNode, kind: Kind, label: string, id?: string, search = label) {
    const node: MasterNode = { key: path(parent, kind, id), kind, label, search, parent, children: [] };
    parent.children.push(node);
    nodes.set(node.key, node);
    return node;
  }

  const orderedProcesses = [...logistics.processes].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, locale));
  const visiting = new Set<string>();
  function processNode(process: ProcessDto): MasterNode | undefined {
    const existing = processes.get(process.id);
    if (existing) return existing;
    if (visiting.has(process.id)) { invalid = true; return undefined; }
    visiting.add(process.id);
    const parentProcess = process.parentProcessId ? byProcessId.get(process.parentProcessId) : undefined;
    const parent = !process.parentProcessId ? root : parentProcess && processNode(parentProcess);
    visiting.delete(process.id);
    if (!parent) { invalid = true; return undefined; }
    const label = displayName(process, locale);
    const node = append(parent, "process", label, process.id, `${label} ${process.name} ${process.code} ${process.id}`);
    node.process = process;
    node.inactive = !process.active;
    processes.set(process.id, node);
    return node;
  }
  for (const process of orderedProcesses) processNode(process);

  function typeNode(parent: MasterNode, code: string) {
    const key = path(parent, "type", code);
    const existing = nodes.get(key);
    if (existing) return existing;
    const type = types.get(code);
    const label = type ? displayName(type, locale) : labels.unavailableType;
    const node = append(parent, "type", label, code, `${label} ${type?.name ?? ""} ${code}`);
    node.type = type ?? { code, name: labels.unavailableType, active: false };
    node.typeCode = code;
    node.typeUnavailable = !type;
    node.inactive = !!type && !type.active;
    return node;
  }
  for (const area of areas) {
    const parent = processes.get(area.processId);
    if (!parent) { invalid = true; continue; }
    const label = displayName(area, locale);
    const node = append(parent, "area", label, area.id, `${label} ${area.name} ${area.code} ${area.id}`);
    node.area = area;
    node.inactive = !area.active || parent.inactive;
    areaPaths.set(JSON.stringify([area.processId, area.id]), node);
    for (const type of area.equipmentTypes ?? []) typeNode(node, type.code);
  }

  function appendEquipment(parent: MasterNode, equipment: EquipmentDto) {
    const type = typeNode(parent, equipment.equipmentType);
    const label = displayName(equipment, locale);
    const node = append(type, "equipment", label, equipment.id, `${label} ${equipment.name} ${equipment.code} ${equipment.id} ${equipment.model}`);
    node.equipment = equipment;
    node.inactive = !equipment.active;
    const paths = equipmentPaths.get(equipment.id) ?? [];
    paths.push(node);
    equipmentPaths.set(equipment.id, paths);
    return node;
  }

  const noProcess = append(root, "unassignedProcess", labels.unassignedProcess);
  for (const process of processes.values()) append(process, "unassignedArea", labels.unassignedArea);
  for (const equipment of logistics.equipment) {
    const links = equipment.workAreaLinks ?? legacyLinks.get(equipment.id) ?? [];
    const usagePaths: MasterNode[] = [];
    const processIds = new Set<string>();
    const seenAreas = new Set<string>();
    let complete = equipment.workAreaLinks !== undefined || logistics.equipmentWorkAreas !== undefined;
    for (const link of links) {
      const area = areaPaths.get(JSON.stringify([link.processId, link.workAreaId]));
      if (!area || area.area?.diagnostics?.includes("classification_mismatch")) {
        invalid = true;
        complete = false;
      }
      if (!area || seenAreas.has(area.key)) continue;
      seenAreas.add(area.key);
      const path = appendEquipment(area, equipment);
      if (!area.area?.diagnostics?.includes("classification_mismatch")) {
        usagePaths.push(path);
        processIds.add(link.processId);
      }
    }
    equipmentUsage.set(equipment.id, { paths: usagePaths, processCount: processIds.size, complete });
    if (equipment.processId === null) appendEquipment(noProcess, equipment);
    else if (!links.length) {
      const process = processes.get(equipment.processId);
      const noArea = process && nodes.get(path(process, "unassignedArea"));
      if (noArea) appendEquipment(noArea, equipment);
      else invalid = true;
    }
  }

  return { root, nodes, processes, areaPaths, equipmentPaths, equipmentUsage, invalid };
}

export function masterNodeScope(node: MasterNode) {
  const equipment = new Map<string, MasterNode>();
  const types = new Map<string, MasterNode>();
  const areas = new Map<string, MasterNode>();
  let processes = 0;
  const pending = [node];
  while (pending.length) {
    const current = pending.pop()!;
    if (current.equipment && !equipment.has(current.equipment.id)) equipment.set(current.equipment.id, current);
    if (current.typeCode && !types.has(current.typeCode)) types.set(current.typeCode, current);
    if (current.area) areas.set(current.area.id, current);
    if (current !== node && current.process) processes += 1;
    for (let index = current.children.length - 1; index >= 0; index--) pending.push(current.children[index]);
  }
  const typeTotals = new Map([...types].map(([code, node]) => [code, { node, count: 0, quantity: 0 }]));
  let quantity = 0;
  for (const { equipment: item } of equipment.values()) {
    const type = typeTotals.get(item!.equipmentType);
    if (type) { type.count += 1; type.quantity += item!.quantity; }
    quantity += item!.quantity;
  }
  return { processes, equipment: [...equipment.values()], types: [...typeTotals.values()], areas: [...areas.values()], quantity };
}

export function projectMasterOverview(
  tree: ReturnType<typeof buildMasterTree>, logistics: ProjectLogisticsDto, contextReady: boolean, catalogReady: boolean,
) {
  const rootScope = masterNodeScope(tree.root);
  const originals = new Map(logistics.equipment.map(item => [item.id, item]));
  const uniqueOriginals = originals.size === logistics.equipment.length;
  const equipment = [...originals.values()];
  const quantity = equipment.reduce((total, item) => total + item.quantity, 0);
  const validQuantity = Number.isSafeInteger(quantity) && equipment.every(item => Number.isSafeInteger(item.quantity) && item.quantity > 0);
  const processCount = new Set(logistics.processes.map(process => process.id)).size;
  const completePaths = contextReady && !tree.invalid && processCount === tree.processes.size &&
    rootScope.equipment.length === originals.size && equipment.every(item => tree.equipmentUsage.get(item.id)?.complete);
  const typesReady = completePaths && catalogReady && rootScope.types.every(({ node }) => !node.typeUnavailable);
  const check = (matches: (item: (typeof equipment)[number]) => boolean) => equipment.filter(matches).length;

  return {
    processes: processCount === logistics.processes.length && processCount === tree.processes.size ? processCount : null,
    areas: completePaths ? rootScope.areas.length : null,
    types: typesReady ? rootScope.types.length : null,
    equipment: uniqueOriginals ? originals.size : null,
    quantity: uniqueOriginals && validQuantity ? quantity : null,
    processRows: tree.root.children.map(node => {
      const scope = masterNodeScope(node);
      return {
        node,
        processes: completePaths && node.kind === "process" ? scope.processes : null,
        areas: completePaths && node.kind === "process" ? scope.areas.length : null,
        equipment: completePaths && uniqueOriginals ? scope.equipment.length : null,
        quantity: completePaths && uniqueOriginals && validQuantity ? scope.quantity : null,
      };
    }),
    typeRows: typesReady && uniqueOriginals ? rootScope.types.map(row => ({
      ...row, quantity: validQuantity ? row.quantity : null,
    })) : null,
    noPrimary: uniqueOriginals ? check(item => item.processId === null) : null,
    noArea: completePaths && uniqueOriginals ? check(item => tree.equipmentUsage.get(item.id)?.paths.length === 0) : null,
    shared: completePaths && uniqueOriginals ? check(item => (tree.equipmentUsage.get(item.id)?.processCount ?? 0) >= 2) : null,
    inactive: uniqueOriginals ? check(item => !item.active) : null,
    active: uniqueOriginals ? check(item => item.active) : null,
  };
}
