import type { ProjectTaskDto } from "@/contracts/projects";
import { canonicalTaskOrder } from "@/features/gantt/task-selection-model";

export function buildIssueTaskIndex(tasks: readonly ProjectTaskDto[]) {
  const ordered = canonicalTaskOrder(tasks);
  const nameCounts = new Map<string, number>();
  const byExternal = new Map<string, { task: ProjectTaskDto; depth: number }>();
  const rows = ordered.map(task => {
    const parent = task.parentExternalId === null ? undefined : byExternal.get(task.parentExternalId);
    const row = { task, depth: parent ? parent.depth + 1 : 0 };
    byExternal.set(task.externalId, row);
    const name = task.name.trim().toLocaleLowerCase();
    nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
    return row;
  });
  return {
    rows,
    path(task: ProjectTaskDto): string {
      if ((nameCounts.get(task.name.trim().toLocaleLowerCase()) ?? 0) < 2) return "";
      const ancestors: string[] = [];
      let parent = task.parentExternalId;
      while (parent !== null) {
        const row = byExternal.get(parent);
        if (!row) break;
        ancestors.push(row.task.name);
        parent = row.task.parentExternalId;
      }
      return ancestors.reverse().join(" / ");
    },
  };
}

export function projectIssueTaskResults(index: ReturnType<typeof buildIssueTaskIndex>, query: string) {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return index.rows;

  const included = new Set<string>();
  const completeSubtrees = new Set<string>();
  for (const { task } of index.rows) {
    const inherited = task.parentExternalId !== null && completeSubtrees.has(task.parentExternalId);
    const matches = task.name.toLocaleLowerCase().includes(needle);
    if (matches || inherited) included.add(task.externalId);
    if (inherited || (matches && task.type === "summary")) completeSubtrees.add(task.externalId);
  }
  // One reverse pass retains the full path of each included descendant.
  for (let i = index.rows.length - 1; i >= 0; i--) {
    const { task } = index.rows[i];
    if (task.parentExternalId !== null && included.has(task.externalId)) included.add(task.parentExternalId);
  }
  return index.rows.filter(({ task }) => included.has(task.externalId));
}
