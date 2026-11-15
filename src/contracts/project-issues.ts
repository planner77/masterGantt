import type { DescriptionFormat } from "./description-format";
import type { EquipmentDto, LogisticsTypeCatalogItemDto } from "./logistics";

export interface IssueEquipmentSelection {
  equipmentScope: "none" | "selected" | "all";
  equipmentIds: string[];
  equipmentTypeCodes: string[];
}
/** Safe project-read projection: no global usage counts or admin credentials. */
export interface IssueEquipmentOptionsResponse {
  data: {
    projectRevision: number;
    catalogRevision: number;
    equipment: Pick<EquipmentDto, "id" | "code" | "name" | "model" | "equipmentType" | "active" | "translations">[];
    equipmentTypes: Omit<LogisticsTypeCatalogItemDto, "usageCount">[];
    initialEquipmentIds: string[];
  };
}

/** Project Issues are separate from WBS Tasks and GitHub development issues (#838-#840). */
export type ProjectIssueStatus = "registered" | "in_progress" | "completed";
export type IssueStatusFilter = "all" | "open" | ProjectIssueStatus;
export type IssuePageSize = 10 | 20 | 50 | 100;

export type IssueCredentialState = "unconfigured" | "protected";

export interface ProjectIssueDto extends IssueEquipmentSelection {
  credentialState: IssueCredentialState;
  status: ProjectIssueStatus;
  issueId: string;
  title: string;
  description: string;
  /** Optional for historical fixtures; API responses include format. */
  descriptionFormat?: DescriptionFormat;
  createdAt: string;
  updatedAt: string;
  reporterName: string;
  reporterResourceId: string | null;
  assigneeName: string;
  assigneeResourceId: string | null;
  occurredOn: string;
  completed: boolean;
  completedOn: string | null;
  relatedTaskId: string | null;
  relatedTaskText: string;
}

export interface ProjectIssueInput {
  /** All three may be omitted by legacy callers. PATCH then preserves selection. */
  equipmentScope?: IssueEquipmentSelection["equipmentScope"];
  equipmentIds?: string[];
  equipmentTypeCodes?: string[];
  /** Optional only for legacy callers of the completed boolean API. */
  status?: ProjectIssueStatus;
  title: string;
  description: string;
  /** Omitted by old clients; absence does not downgrade unchanged Markdown on PATCH. */
  descriptionFormat?: DescriptionFormat;
  reporterName: string;
  reporterResourceId: string | null;
  assigneeName: string;
  assigneeResourceId: string | null;
  occurredOn: string;
  completed: boolean;
  completedOn: string | null;
  relatedTaskId: string | null;
  relatedTaskText: string;
}

export interface ProjectIssueQuery {
  q: string;
  status: IssueStatusFilter;
  page: number;
  limit: IssuePageSize;
}

export interface ProjectIssueListResponse {
  data: {
    projectRevision: number;
    summary: { total: number; completed: number; inProgress: number; registered: number };
    total: number;
    page: number;
    limit: IssuePageSize;
    issues: ProjectIssueDto[];
  };
}
export interface ProjectIssueMutationResponse {
  data: { projectRevision: number; issue: ProjectIssueDto };
}
