export type RouteSecurityPolicy =
  | "origin-public-query-read"
  | "public-read"
  | "origin-and-create-limit"
  | "origin-and-password-limit"
  | "optional-session-read"
  | "origin-and-target-logout"
  | "origin-session"
  | "origin-session-if-match"
  | "origin-issue-password-if-match"
  | "origin-manager-recovery-if-match"
  | "origin-if-match-read"
  | "resource-admin-read"
  | "origin-resource-admin-auth"
  | "origin-resource-admin-logout"
  | "origin-resource-admin-password"
  | "origin-resource-admin-if-match"
  | "project-edit-session-read"
  | "logistics-catalog-read"
  | "logistics-admin-read"
  | "origin-logistics-admin-auth"
  | "origin-logistics-admin-logout"
  | "origin-logistics-admin-password"
  | "origin-logistics-admin-if-match"
  | "i18n-admin-read"
  | "origin-i18n-admin-if-match"
  | "country-calendar-admin-read"
  | "origin-country-calendar-admin-if-match"
  | "project-master-catalog-read"
  | "project-master-admin-read"
  // Process catalog uses Project Master admin sessions and its own catalog revision.
  | "process-catalog-admin-read"
  | "origin-process-catalog-admin-if-match"
  | "origin-project-master-admin-auth"
  | "origin-project-master-admin-logout"
  | "origin-project-master-admin-password"
  | "origin-project-master-admin-if-match";

export interface RouteSecurityInventoryEntry {
  template: string;
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  policy: RouteSecurityPolicy;
  mutatesState: boolean;
}

export const ROUTE_SECURITY_INVENTORY = Object.freeze([
  { template: "/api/health/live", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/health/ready", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects", method: "POST", policy: "origin-and-create-limit", mutatesState: true },
  { template: "/api/project-master/catalog", method: "GET", policy: "project-master-catalog-read", mutatesState: false },
  { template: "/api/project-master/admin/items", method: "GET", policy: "project-master-admin-read", mutatesState: false },
  { template: "/api/project-master/admin/items", method: "POST", policy: "origin-project-master-admin-if-match", mutatesState: true },
  { template: "/api/project-master/admin/items/{itemId}", method: "PATCH", policy: "origin-project-master-admin-if-match", mutatesState: true },
  { template: "/api/project-master/admin/relations", method: "POST", policy: "origin-project-master-admin-if-match", mutatesState: true },
  { template: "/api/project-master/admin/relations", method: "DELETE", policy: "origin-project-master-admin-if-match", mutatesState: true },
  { template: "/api/project-master/admin-sessions", method: "POST", policy: "origin-project-master-admin-auth", mutatesState: true },
  { template: "/api/project-master/admin-sessions", method: "DELETE", policy: "origin-project-master-admin-logout", mutatesState: true },
  { template: "/api/project-master/admin-password", method: "PUT", policy: "origin-project-master-admin-password", mutatesState: true },
  { template: "/api/process-catalog/admin", method: "GET", policy: "process-catalog-admin-read", mutatesState: false },
  { template: "/api/process-catalog/admin/standard-diff", method: "GET", policy: "process-catalog-admin-read", mutatesState: false },
  { template: "/api/process-catalog/admin/types", method: "POST", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/types/{id}", method: "PATCH", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/types/{id}", method: "DELETE", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/standards", method: "POST", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/standards/{id}", method: "PATCH", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/standards/{id}", method: "DELETE", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/occurrences", method: "POST", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/occurrences/{id}", method: "PATCH", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/occurrences/{id}", method: "DELETE", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/work-areas", method: "POST", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/work-areas/{id}", method: "PATCH", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/work-areas/{id}", method: "DELETE", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/process-catalog/admin/occurrences/apply-standard", method: "POST", policy: "origin-process-catalog-admin-if-match", mutatesState: true },
  { template: "/api/project-templates", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/project-templates", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/project-templates/{templateId}", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/project-templates/{templateId}", method: "PATCH", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/project-templates/{templateId}", method: "DELETE", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/project-templates/{templateId}/duplicate", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/project-templates/{templateId}/instantiate", method: "POST", policy: "origin-and-create-limit", mutatesState: true },
  { template: "/api/projects/{publicId}", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}", method: "PATCH", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}", method: "DELETE", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/issues", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/issues/equipment-options", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/issues", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/issues/{issueId}", method: "PATCH", policy: "origin-issue-password-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/issues/{issueId}", method: "DELETE", policy: "origin-issue-password-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/issues/{issueId}/credential", method: "PATCH", policy: "origin-manager-recovery-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/resource-memberships", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-memberships", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/resource-memberships/{resourceId}", method: "DELETE", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/copy", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/exports/json", method: "POST", policy: "origin-if-match-read", mutatesState: false },
  { template: "/api/projects/{publicId}/exports/excel", method: "POST", policy: "origin-if-match-read", mutatesState: false },
  { template: "/api/projects/{publicId}/exports/gantt-svg", method: "POST", policy: "origin-if-match-read", mutatesState: false },
  { template: "/api/projects/{publicId}/imports/preview", method: "POST", policy: "origin-session", mutatesState: false },
  { template: "/api/projects/{publicId}/imports", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/edit-sessions", method: "POST", policy: "origin-and-password-limit", mutatesState: true },
  { template: "/api/projects/{publicId}/edit-sessions/current", method: "GET", policy: "optional-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/edit-sessions/current", method: "DELETE", policy: "origin-and-target-logout", mutatesState: true },
  { template: "/api/projects/{publicId}/edit-password", method: "PUT", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/milestone-memberships", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/milestone-dashboard", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/tasks", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/links", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/links/{linkId}", method: "PATCH", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/links/{linkId}", method: "DELETE", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/task-commands", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/tasks/{taskId}", method: "PATCH", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/tasks/{taskId}", method: "DELETE", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/resource-catalog/admin-sessions", method: "POST", policy: "origin-resource-admin-auth", mutatesState: true },
  { template: "/api/resource-catalog/admin-sessions", method: "DELETE", policy: "origin-resource-admin-logout", mutatesState: true },
  { template: "/api/resource-catalog/admin-password", method: "PUT", policy: "origin-resource-admin-password", mutatesState: true },
  { template: "/api/resources", method: "GET", policy: "resource-admin-read", mutatesState: false },
  { template: "/api/resources", method: "POST", policy: "origin-resource-admin-if-match", mutatesState: true },
  { template: "/api/resources/{resourceId}", method: "PATCH", policy: "origin-resource-admin-if-match", mutatesState: true },
  { template: "/api/resources/{resourceId}", method: "DELETE", policy: "origin-resource-admin-if-match", mutatesState: true },
  { template: "/api/resource-groups", method: "GET", policy: "resource-admin-read", mutatesState: false },
  { template: "/api/resource-groups", method: "POST", policy: "origin-resource-admin-if-match", mutatesState: true },
  { template: "/api/resource-groups/{groupId}", method: "PATCH", policy: "origin-resource-admin-if-match", mutatesState: true },
  { template: "/api/resource-groups/{groupId}", method: "DELETE", policy: "origin-resource-admin-if-match", mutatesState: true },
  { template: "/api/resource-groups/{groupId}/members", method: "PUT", policy: "origin-resource-admin-if-match", mutatesState: true },
  { template: "/api/logistics-catalog/types", method: "GET", policy: "logistics-catalog-read", mutatesState: false },
  { template: "/api/logistics-catalog/admin-sessions", method: "POST", policy: "origin-logistics-admin-auth", mutatesState: true },
  { template: "/api/logistics-catalog/admin-sessions", method: "DELETE", policy: "origin-logistics-admin-logout", mutatesState: true },
  { template: "/api/logistics-catalog/admin-password", method: "PUT", policy: "origin-logistics-admin-password", mutatesState: true },
  { template: "/api/logistics-catalog/admin/equipment-types", method: "GET", policy: "logistics-admin-read", mutatesState: false },
  { template: "/api/logistics-catalog/admin/equipment-types", method: "POST", policy: "origin-logistics-admin-if-match", mutatesState: true },
  { template: "/api/logistics-catalog/admin/equipment-types/{code}", method: "PATCH", policy: "origin-logistics-admin-if-match", mutatesState: true },
  { template: "/api/logistics-catalog/admin/system-types", method: "GET", policy: "logistics-admin-read", mutatesState: false },
  { template: "/api/logistics-catalog/admin/system-types", method: "POST", policy: "origin-logistics-admin-if-match", mutatesState: true },
  { template: "/api/logistics-catalog/admin/system-types/{code}", method: "PATCH", policy: "origin-logistics-admin-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/assignment-targets", method: "GET", policy: "project-edit-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/assigned-targets", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/schedule-view-source", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-dashboard/scope", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-dashboard/query", method: "POST", policy: "origin-public-query-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-dashboard/views", method: "POST", policy: "origin-public-query-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-dashboard", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-dashboard/details", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-dashboard/group-children", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-dashboard/plan/daily", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-dashboard/plan/day-resources", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-dashboard/plan/day-assignments", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/resource-workload", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/admin/work-calendars/countries/{countryCode}/years/{year}", method: "GET", policy: "country-calendar-admin-read", mutatesState: false },
  { template: "/api/admin/work-calendars/countries/{countryCode}/years/{year}", method: "PATCH", policy: "origin-country-calendar-admin-if-match", mutatesState: true },
  { template: "/api/admin/work-calendars/countries/{countryCode}/years/{year}/dates", method: "POST", policy: "origin-country-calendar-admin-if-match", mutatesState: true },
  { template: "/api/admin/work-calendars/countries/{countryCode}/years/{year}/dates/{date}", method: "PATCH", policy: "origin-country-calendar-admin-if-match", mutatesState: true },
  { template: "/api/admin/work-calendars/countries/{countryCode}/years/{year}/dates/{date}", method: "DELETE", policy: "origin-country-calendar-admin-if-match", mutatesState: true },
  { template: "/api/admin/work-calendars/import/preview", method: "POST", policy: "origin-country-calendar-admin-if-match", mutatesState: false },
  { template: "/api/admin/work-calendars/import/apply", method: "POST", policy: "origin-country-calendar-admin-if-match", mutatesState: true },
  { template: "/api/work-calendars/countries", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/work-calendar", method: "GET", policy: "project-edit-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/work-calendar/preview", method: "POST", policy: "origin-session-if-match", mutatesState: false },
  { template: "/api/projects/{publicId}/work-calendar", method: "PUT", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/tasks/{taskId}/assignments", method: "PUT", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/process-context", method: "GET", policy: "optional-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/process-mappings/{processId}", method: "PUT", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/tasks/{taskId}/process-context", method: "GET", policy: "optional-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/tasks/{taskId}/process-context", method: "PUT", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/equipment/{equipmentId}/usage", method: "GET", policy: "optional-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/systems/{systemId}/usage", method: "GET", policy: "optional-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/targets", method: "GET", policy: "optional-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/targets", method: "POST", policy: "origin-session-if-match", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/targets/{targetId}", method: "GET", policy: "optional-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/targets/{targetId}", method: "PATCH", policy: "origin-session-if-match", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/targets/{targetId}", method: "DELETE", policy: "origin-session-if-match", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/targets/{targetId}/impact", method: "POST", policy: "origin-session-if-match", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/targets/{targetId}/usage", method: "GET", policy: "optional-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/processes/{processId}/work-areas", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/work-areas/{workAreaId}", method: "PATCH", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/work-areas/{workAreaId}", method: "DELETE", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/work-areas/{workAreaId}/equipment-types", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/work-areas/{workAreaId}/equipment-types", method: "DELETE", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/processes", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/processes/{processId}", method: "PATCH", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/processes/{processId}", method: "DELETE", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/equipment", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/equipment/{equipmentId}", method: "PATCH", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/equipment/{equipmentId}", method: "DELETE", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/systems", method: "POST", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/systems/{systemId}", method: "PATCH", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/systems/{systemId}", method: "DELETE", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/systems/{systemId}/processes", method: "PUT", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/equipment/{equipmentId}/resource-roles", method: "PUT", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/systems/{systemId}/resource-roles", method: "PUT", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/tasks/{taskId}/legacy-binding-sources", method: "GET", policy: "optional-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/tasks/{taskId}/legacy-binding-sources", method: "POST", policy: "origin-session-if-match", mutatesState: false },
  { template: "/api/projects/{publicId}/tasks/{taskId}/legacy-binding-sources", method: "PATCH", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/tasks/{taskId}/target-bindings", method: "GET", policy: "optional-session-read", mutatesState: false },
  { template: "/api/projects/{publicId}/tasks/{taskId}/target-bindings", method: "PUT", policy: "origin-session-if-match", mutatesState: false },
  { template: "/api/projects/{publicId}/tasks/{taskId}/logistics-links", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/tasks/{taskId}/logistics-links", method: "PUT", policy: "origin-session-if-match", mutatesState: true },
  { template: "/api/projects/{publicId}/logistics/dashboard", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/projects/{publicId}/logistics/kpi", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/i18n/runtime", method: "GET", policy: "public-read", mutatesState: false },
  { template: "/api/i18n/admin", method: "GET", policy: "i18n-admin-read", mutatesState: false },
  { template: "/api/i18n/admin/commands", method: "POST", policy: "origin-i18n-admin-if-match", mutatesState: true },
] satisfies readonly RouteSecurityInventoryEntry[]);

export const NEXT_AUTOMATIC_METHOD_SECURITY = Object.freeze({
  HEAD: "Framework-generated only for GET semantics; it must remain stateless.",
  OPTIONS: "Framework-generated Allow discovery only; no credentialed CORS headers are emitted.",
});
