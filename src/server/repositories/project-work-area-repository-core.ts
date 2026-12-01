import { displayNameTranslationFieldMap } from "./display-name-translations-repository-core";
import type Database from "better-sqlite3";
import type { ProjectWorkAreaDto } from "../../contracts/process-catalog";
import { PublicApiError } from "../http/api-error-core";

export const PROJECT_WORK_AREA_LIMITS = Object.freeze({local:200});
export interface ProjectWorkAreaRecord {
  id: number; public_id: string; project_id: number; process_id: number;
  code: string; name: string; active: number; sort_order: number; created_at: string; updated_at: string;
}
const usage = `(SELECT COUNT(*) FROM equipment_project_work_areas WHERE project_id=w.project_id AND work_area_id=w.id)+(SELECT COUNT(*) FROM task_project_work_area_links WHERE project_id=w.project_id AND work_area_id=w.id)+(SELECT COUNT(*) FROM logistics_targets WHERE project_id=w.project_id AND project_process_id=w.process_id AND work_area_id=w.id)`;
export class ProjectWorkAreaRepository {
  constructor(private readonly db: Database.Database) {}
  find(projectId: number, publicId: string): ProjectWorkAreaRecord | undefined {
    return this.db.prepare("SELECT * FROM project_work_areas WHERE project_id=? AND public_id=?").get(projectId, publicId) as ProjectWorkAreaRecord | undefined;
  }
  list(projectId: number): ProjectWorkAreaDto[] {
    const local = this.db.prepare(`SELECT w.id translationOwnerId,w.public_id id,p.public_id processId,NULL occurrenceId,'project' source,w.code,w.name,w.active,w.sort_order sortOrder,${usage} usageCount,1 editable FROM project_work_areas w JOIN project_processes p ON p.project_id=w.project_id AND p.id=w.process_id WHERE w.project_id=? ORDER BY w.sort_order,w.name,w.public_id LIMIT 201`).all(projectId);
    if (local.length > PROJECT_WORK_AREA_LIMITS.local) throw new PublicApiError(422,"PROCESS_CATALOG_LIMIT_EXCEEDED","프로젝트 WorkArea 조회 한도를 초과했습니다.");
    const localFields = displayNameTranslationFieldMap(this.db,"project_work_areas",local.map(row => (row as {translationOwnerId:number}).translationOwnerId));
    const types = new Map<number, NonNullable<ProjectWorkAreaDto["equipmentTypes"]>>();
    const placements = this.db.prepare(`
      SELECT placement.work_area_id areaId, type.code, type.name, type.active
      FROM work_area_equipment_types placement
      JOIN logistics_equipment_types type ON type.code = placement.equipment_type
      WHERE placement.project_id = ?
      ORDER BY type.sort_order, type.name, type.code
    `).all(projectId) as Array<{ areaId: number; code: string; name: string; active: number }>;
    const typeFields = displayNameTranslationFieldMap(this.db, "logistics_equipment_types", [...new Set(placements.map(row => row.code))]);
    for (const { areaId, code, name, active } of placements) {
      const entries = types.get(areaId) ?? [];
      entries.push({ code, name, active: active === 1, ...typeFields.get(code) });
      types.set(areaId, entries);
    }
    return local.map(raw => {
      const { translationOwnerId, active, editable, ...dto } = raw as Omit<ProjectWorkAreaDto,"active"|"editable"> & { active: number; editable: number; translationOwnerId: number };
      return { ...dto, ...localFields.get(String(translationOwnerId)), active: active === 1, editable: editable === 1, equipmentTypes: types.get(translationOwnerId) ?? [] };
    });
  }
  usage(projectId: number, id: number): number {
    return this.db.prepare(`SELECT ${usage} FROM project_work_areas w WHERE w.project_id=? AND w.id=?`).pluck().get(projectId,id) as number;
  }
  insert(row: {publicId:string;projectId:number;processId:number;code:string;name:string;active:boolean;sortOrder:number;now:string}): void {
    this.db.prepare("INSERT INTO project_work_areas(public_id,project_id,process_id,code,name,active,sort_order,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)").run(row.publicId,row.projectId,row.processId,row.code,row.name,row.active?1:0,row.sortOrder,row.now,row.now);
  }
  update(projectId:number,id:number,input:{code?:string;name?:string;active?:boolean;sortOrder?:number},now:string):void {
    this.db.prepare("UPDATE project_work_areas SET code=COALESCE(?,code),name=COALESCE(?,name),active=COALESCE(?,active),sort_order=COALESCE(?,sort_order),updated_at=? WHERE project_id=? AND id=?").run(input.code??null,input.name??null,input.active===undefined?null:input.active?1:0,input.sortOrder??null,now,projectId,id);
  }
  remove(projectId:number,id:number):void {this.db.prepare("DELETE FROM project_work_areas WHERE project_id=? AND id=?").run(projectId,id);}
}
