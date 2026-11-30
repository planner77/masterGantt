import { describe, expect, it } from "vitest";
import type { EquipmentDto, ProcessDto } from "@/contracts/logistics";
import type { ProjectWorkAreaDto } from "@/contracts/process-catalog";
import { buildMasterTree, masterNodeScope } from "../../../src/features/logistics/project-master-tree";

const timestamps = { createdAt: "", updatedAt: "" };
const process = (id: string, parentProcessId: string | null = null): ProcessDto => ({
  id, name: id, code: id, parentProcessId, sortOrder: 0, active: true, ...timestamps,
});
const area = (id: string, processId: string): ProjectWorkAreaDto => ({
  id, name: id, code: id, processId, source: "project", active: true, editable: true,
  occurrenceId: null, sortOrder: 0, usageCount: 0, ...timestamps,
});
const fleet: EquipmentDto = {
  id: "fleet", processId: null, code: "F10", name: "Fleet", equipmentType: "amr",
  managementUnit: "fleet", quantity: 10, active: true, resourceRoles: [],
  manufacturer: "", model: "", description: "", ...timestamps,
};
const catalog = [{ code: "amr", name: "AMR", active: true }];
const labels = { root: "All", unassignedProcess: "No primary", unassignedArea: "No area", unavailableType: "Unknown type" };

describe("equipment usage in the master tree", () => {
  it("counts explicit owners, deduplicates paths and keeps physical quantity distinct from area totals", () => {
    const first = { processId: "a", workAreaId: "a1" };
    const second = { processId: "a", workAreaId: "a2" };
    const third = { processId: "b", workAreaId: "b1" };
    const unit: EquipmentDto = {
      ...fleet, id: "unit", code: "U1", processId: "parent", managementUnit: "unit", quantity: 1, workAreaLinks: [first, second],
    };
    const tree = buildMasterTree({
      processes: [process("parent"), process("a", "parent"), process("b")],
      equipment: [{ ...fleet, workAreaLinks: [first, second, third, first] }, unit], systems: [],
    }, [area("a1", "a"), area("a2", "a"), area("b1", "b")], catalog, "en", labels);

    const fleetUsage = tree.equipmentUsage.get("fleet")!;
    const unitUsage = tree.equipmentUsage.get("unit")!;
    expect(fleetUsage).toMatchObject({ processCount: 2, complete: true });
    expect(fleetUsage.paths).toHaveLength(3);
    expect(tree.equipmentPaths.get("fleet")).toHaveLength(4);
    expect(unitUsage).toMatchObject({ processCount: 1, complete: true });
    expect(unitUsage.paths).toHaveLength(2);
    expect(masterNodeScope(tree.root)).toMatchObject({ quantity: 11 });
    expect(masterNodeScope(tree.root).equipment).toHaveLength(2);
    expect(masterNodeScope(tree.areaPaths.get('["b","b1"]')!)).toMatchObject({ quantity: 10 });
  });

  it("keeps the explicit legacy owner and marks unresolved links rather than reporting zero usages", () => {
    const legacy = { ...area("alias", "a"), source: "legacy" as const, occurrenceId: "global", editable: false, diagnostics: ["shared" as const] };
    const tree = buildMasterTree({
      processes: [process("a"), process("b")],
      equipment: [fleet, { ...fleet, id: "invalid", workAreaLinks: [{ processId: "a", workAreaId: "unknown" }] }],
      equipmentWorkAreas: [{ equipmentId: fleet.id, processId: "a", workAreaId: "alias", occurrenceId: "global" }],
      systems: [],
    }, [legacy, { ...legacy, processId: "b" }], catalog, "en", labels);

    const usage = tree.equipmentUsage.get(fleet.id)!;
    expect(usage).toMatchObject({ processCount: 1, complete: true });
    expect(usage.paths.map(node => node.parent?.parent?.area?.processId)).toEqual(["a"]);
    expect(tree.equipmentUsage.get("invalid")).toEqual({ processCount: 0, paths: [], complete: false });
    expect(tree.invalid).toBe(true);
  });
});
