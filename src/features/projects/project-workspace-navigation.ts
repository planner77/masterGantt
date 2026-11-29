import { DEFAULT_PROJECT_WORKSPACE_TABS, type ProjectWorkspaceTabs } from "../../contracts/projects";

/** Navigation only: canonical scope, filters and viewport remain owned by the project host. */
export const DASHBOARD_SCREENS = [
  { key: "dashboard.kpi", label: "KPI" },
  { key: "dashboard.milestones", label: "Milestone" },
  { key: "dashboard.process", label: "공정&WorkArea" },
  { key: "dashboard.equipment", label: "설비" },
  { key: "dashboard.system", label: "물류 시스템" },
  { key: "dashboard.resources", label: "리소스" },
] as const;
export const MASTER_SCREENS = [
  { key: "master.logistics", label: "공정·설비 관리" },
  { key: "master.systems", label: "물류 시스템" },
  { key: "master.resources", label: "리소스" },
] as const;
export type WorkspaceScreen = "schedule" | "issue" | typeof DASHBOARD_SCREENS[number]["key"] | typeof MASTER_SCREENS[number]["key"];
export type WorkspaceView = "schedule" | "issue" | "milestones" | "resources" | "logistics" | "resource-master";
export type WorkspaceSection = "schedule" | "issue" | "dashboard" | "master";
export function workspaceSection(screen: WorkspaceScreen): WorkspaceSection {
  return screen === "schedule" || screen === "issue" ? screen : screen.startsWith("dashboard.") ? "dashboard" : "master";
}
export function workspaceView(screen: WorkspaceScreen): WorkspaceView {
  if (screen === "schedule" || screen === "issue") return screen;
  if (screen === "dashboard.milestones") return "milestones";
  if (screen === "dashboard.resources") return "resources";
  if (screen === "master.resources") return "resource-master";
  return "logistics";
}
export function legacyWorkspaceScreen(view: WorkspaceView): WorkspaceScreen {
  return view === "schedule" || view === "issue" ? view : view === "milestones" ? "dashboard.milestones" : view === "resources" ? "dashboard.resources" : view === "resource-master" ? "master.resources" : "dashboard.kpi";
}
export function logisticsSubview(screen: WorkspaceScreen) {
  if (screen === "dashboard.kpi") return "dashboard" as const;
  if (screen.startsWith("dashboard.")) return "unified" as const;
  if (screen === "master.logistics") return "management" as const;
  if (screen === "master.systems") return "systems" as const;
  return "processes" as const;
}

export function normalizeWorkspaceScreen(value: unknown): WorkspaceScreen | null {
  if (typeof value !== "string") return null;
  if (value === "schedule" || value === "issue" || [...DASHBOARD_SCREENS, ...MASTER_SCREENS].some(screen => screen.key === value)) return value as WorkspaceScreen;
  if (value === "master.relations") return "master.systems";
  if (value === "dashboard.target") return "dashboard.process";
  if (["master.targets", "master.processes", "master.equipment"].includes(value)) return "master.logistics";
  if (value === "dashboard") return "dashboard.kpi";
  if (value === "master") return "master.logistics";
  if (["issue", "milestones", "resources", "logistics", "resource-master"].includes(value)) return legacyWorkspaceScreen(value as WorkspaceView);
  return null;
}

/** Reused by tabs, URL restore, keyboard navigation and internal drill destinations. */
export function isWorkspaceSectionVisible(section: WorkspaceSection, tabs: Readonly<ProjectWorkspaceTabs> = DEFAULT_PROJECT_WORKSPACE_TABS): boolean {
  return section === "schedule" || (section === "issue" ? tabs.issue : section === "dashboard" ? tabs.dashboard : tabs.master);
}
export function availableWorkspaceScreen(screen: WorkspaceScreen, tabs: Readonly<ProjectWorkspaceTabs>): WorkspaceScreen {
  return isWorkspaceSectionVisible(workspaceSection(screen), tabs) ? screen : "schedule";
}
