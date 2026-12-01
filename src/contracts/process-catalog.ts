import type { DisplayNameTranslations } from "./display-name-translations";
interface WorkAreaIdentity {
  translations?: DisplayNameTranslations;
  id: string;
  code: string;
  name: string;
  active: boolean;
  sortOrder: number;
  usageCount: number;
}
export interface ProjectWorkAreaDto extends WorkAreaIdentity {
  processId: string;
  occurrenceId: null;
  source: "project";
  editable: boolean;
  equipmentTypes?: Array<{ code: string; name: string; active: boolean; translations?: DisplayNameTranslations }>;
}
export interface ProcessContextResponse {
  data: {
    projectWorkAreas: ProjectWorkAreaDto[];
    permission: "readonly" | "edit";
    projectRevision: number;
    processCatalogRevision: number;
  };
}
