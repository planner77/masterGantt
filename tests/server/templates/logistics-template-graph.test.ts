import type { ProjectTemplateSnapshot } from "../../../src/contracts/project-templates";
import { snapshotLogisticsTemplateGraph, restoreLogisticsTemplateGraph } from "../../../src/server/templates/logistics-template-graph-core";
import { ResourceDashboardService } from "../../../src/server/resources/resource-dashboard-service-core";
import { TaskHierarchyService } from "../../../src/server/projects/task-hierarchy-service-core";
import { ProjectCopyService } from "../../../src/server/projects/project-copy-service-core";
import { ProcessContextRepository } from "../../../src/server/repositories/process-context-repository-core";
import { snapshotProjectContexts } from "../../../src/server/logistics/project-context-transfer-core";
import { ProjectJsonExportService } from "../../../src/server/exports/project-json-export-core";
import { ProjectExportSnapshotService } from "../../../src/server/exports/project-export-snapshot-service-core";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { openDatabase } from "../../../src/server/db/core";
import { ProjectService } from "../../../src/server/projects/project-service-core";
import { ProjectTemplateService } from "../../../src/server/templates/project-template-service-core";
import { LogisticsTargetService } from "../../../src/server/logistics/logistics-targets-service-core";
import { LogisticsRepository } from "../../../src/server/repositories/logistics-repository-core";
import { ProjectMasterRepository } from "../../../src/server/repositories/project-master-repository-core";
import { ProjectRepository } from "../../../src/server/repositories/project-repository-core";
import { hashSessionToken } from "../../../src/server/security/session-core";

const migrationsDirectory=join(process.cwd(),"db/migrations");
const now=new Date("2026-10-12T01:00:00.000Z");
const stamp=now.toISOString();
const password=async()=>({
  algorithm:"scrypt" as const,salt:Buffer.alloc(16,1),hash:Buffer.alloc(32,2),
  n:32768,r:8,p:3,keyLength:32,
});

async function fixture(filename = ":memory:") {
  const {database:db}=openDatabase({filename,migrationsDirectory});
  const projectService=new ProjectService(db,{
    clock:()=>now,hashPassword:password,
    generateSessionToken:()=>({rawToken:"src-token",tokenHash:hashSessionToken("src-token")}),
  });
  const created=await projectService.create({name:"Target source",description:"",editPassword:"password123"});
  const sourceId=created.response.data.project.publicId;
  const project=(db.prepare("SELECT id FROM projects WHERE public_id=?").get(sourceId) as {id:number}).id;
  const authorization=projectService.authorize(sourceId,"src-token");
  if(authorization.kind!=="authorized")throw Error("Source authorization failed");

  const masters=new ProjectMasterRepository(db);
  const item=(category:"BUSINESS_UNIT"|"PRODUCT"|"SITE_ENTITY",code:string)=>
    masters.insertItem({publicId:randomUUID(),category,code,name:code,active:true,sortOrder:0,now:stamp});
  const bu=item("BUSINESS_UNIT","BU");
  const product=item("PRODUCT","PRODUCT");
  const site=item("SITE_ENTITY","SITE");
  db.prepare("INSERT INTO business_unit_products(business_unit_id,product_id) VALUES(?,?)")
    .run(bu.id,product.id);
  db.prepare("INSERT INTO business_unit_product_sites(business_unit_id,product_id,site_entity_id) VALUES(?,?,?)")
    .run(bu.id,product.id,site.id);
  db.prepare("UPDATE projects SET business_unit_id=?,product_id=?,site_entity_id=? WHERE id=?")
    .run(bu.id,product.id,site.id,project);

  const logistics=new LogisticsRepository(db);
  const pA=logistics.insertProcess({publicId:randomUUID(),projectId:project,
    code:"PROC-A",name:"Assembly",parentId:null,active:1,now:stamp});
  const pB=logistics.insertProcess({publicId:randomUUID(),projectId:project,
    code:"PROC-B",name:"Inspection",parentId:null,active:1,now:stamp});
  const areaPublicId=randomUUID();
  db.prepare("INSERT INTO project_work_areas(public_id,project_id,process_id,code,name,created_at,updated_at) VALUES(?,?,?,?,?,?,?)")
    .run(areaPublicId,project,pA.id,"WA-A","Area A",stamp,stamp);
  const eqA=logistics.insertEquipment({publicId:randomUUID(),projectId:project,processId:pA.id,
    code:"AMR-A",name:"Fork AMR A",equipmentType:"amr",managementUnit:"fleet",quantity:10,now:stamp});
  const eqB=logistics.insertEquipment({publicId:randomUUID(),projectId:project,processId:pB.id,
    code:"AMR-B",name:"Fork AMR B",equipmentType:"amr",managementUnit:"fleet",quantity:5,now:stamp});
  const system=(code:string,type:"acs"|"mcs",scope:"processes"|"project")=>
    logistics.insertSystem({publicId:randomUUID(),projectId:project,code,name:code,
      systemType:type,scope,now:stamp});
  const acsA=system("ACS-A","acs","processes");
  const acsB=system("ACS-B","acs","processes");
  const mcs=system("MCS1","mcs","project");
  logistics.setSystemProcesses(project,acsA.id,[pA.id],stamp);
  logistics.setSystemProcesses(project,acsB.id,[pB.id],stamp);

  const targetService=new LogisticsTargetService(db,{clock:()=>now});
  const projectRevision=()=>new ProjectRepository(db).findByPublicId(sourceId)!.revision;
  const make=(code:string,processId:string|null,workAreaId:string|null,members:Array<{kind:"system"|"equipment";entityId:string}>)=>
    targetService.create(authorization.authorization,projectRevision(),{
      code,name:code,scope:processId===null?"project_common":"process",
      projectProcessId:processId,workAreaId,members,
    }).data.target!;
  const a=make("TARGET-A",pA.publicId,areaPublicId,[
    {kind:"equipment",entityId:eqA.publicId},{kind:"system",entityId:acsA.publicId},{kind:"system",entityId:mcs.publicId}]);
  const b=make("TARGET-B",pB.publicId,null,[
    {kind:"equipment",entityId:eqB.publicId},{kind:"system",entityId:acsB.publicId},{kind:"system",entityId:mcs.publicId}]);
  const common=make("TARGET-COMMON",null,null,[{kind:"system",entityId:mcs.publicId}]);
  const templates=new ProjectTemplateService(db,{
    clock:()=>now,hashPassword:password,
    generateSessionToken:()=>({rawToken:"template-token",tokenHash:hashSessionToken("template-token")}),
  });
  return {db,project,sourceId,authorization:authorization.authorization,
    projectRevision,templates,targets:[a,b,common],areaPublicId,
    mcs,pA,pB,eqA,eqB,projectService};
}

/** Compare copied explicit links by their stable snapshot-local owner/code keys. */
function contextIdentity(db: Awaited<ReturnType<typeof fixture>>["db"], projectId: number) {
  const areas = db.prepare("SELECT public_id,code FROM project_work_areas WHERE project_id=?").all(projectId) as {public_id:string;code:string}[];
  const codes = new Map(areas.map(area=>[area.public_id,area.code]));
  const graph = snapshotProjectContexts(db,projectId);
  for (const row of [...graph.equipmentWorkAreas,...graph.taskContexts]) {
    for (const link of row.workAreaLinks ?? []) link.workAreaId = codes.get(link.workAreaId)!;
    row.workAreaLinks?.sort((a,b)=>a.processCode.localeCompare(b.processCode)||a.workAreaId.localeCompare(b.workAreaId));
  }
  return graph;
}

describe("Issue #616 versioned Template Target/member graph",()=>{
  it.each([2,3,4,5,6,7,8,9])("#925 version %i restores only supported business data and never revives retired relationships",async version=>{
    const f=await fixture();
    try {
      const template=f.templates.createTemplateFromProject(f.authorization,f.projectRevision(),{name:"Version compatibility"});
      const original=JSON.parse((f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?").get(template.id) as {content_json:string}).content_json);
      const saved=structuredClone(original);saved.logistics.schemaVersion=version;
      if(version<9) {
        saved.logistics.processMappings=[];
        saved.logistics.targets=saved.logistics.targets.filter((target:{scope:string})=>target.scope==="project_common");
      }
      if(version<5) delete saved.logistics.projectWorkAreas;
      if(version<4){delete saved.logistics.equipmentWorkAreas;delete saved.logistics.taskContexts;}
      if(version<3) delete saved.logistics.taskTargetBindings;
      if(version<8){
        for(const equipment of saved.logistics.equipment) equipment.controlSystems=[{systemCode:"RETIRED-NOT-RESOLVED",controlRole:"primary"}];
        for(const system of saved.logistics.systems){system.layer="coordinator";system.coordinatedSystemCodes=["RETIRED-NOT-RESOLVED"];}
      }
      f.db.prepare("UPDATE project_templates SET content_json=? WHERE public_id=?").run(JSON.stringify(saved),template.id);
      const duplicate=f.templates.duplicateTemplate(template.id,{name:"Compatibility duplicate"});
      const duplicateBytes=JSON.parse((f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?").get(duplicate.id) as {content_json:string}).content_json);
      expect(duplicateBytes.logistics.equipment.every((row:object)=>!Object.hasOwn(row,"controlSystems"))).toBe(true);
      expect(duplicateBytes.logistics.systems.every((row:object)=>!Object.hasOwn(row,"layer")&&!Object.hasOwn(row,"coordinatedSystemCodes"))).toBe(true);
      const {response}=await f.templates.instantiateProject(template.id,{name:"Version "+version,ownerName:"Owner",editPassword:"password123",projectStartDate:"2026-10-12"});
      const projectId=(f.db.prepare("SELECT id FROM projects WHERE public_id=?").get(response.data.project.publicId) as {id:number}).id;
      const repository=new LogisticsRepository(f.db);
      expect(repository.listEquipment(projectId).map(row=>[row.code,row.quantity,row.managementUnit]).sort()).toEqual(repository.listEquipment(f.project).map(row=>[row.code,row.quantity,row.managementUnit]).sort());
      expect(repository.listSystems(projectId).map(row=>[row.code,row.systemType,row.scope]).sort()).toEqual(repository.listSystems(f.project).map(row=>[row.code,row.systemType,row.scope]).sort());
      expect(new Set(repository.listEquipment(projectId).map(row=>row.publicId))).not.toEqual(new Set(repository.listEquipment(f.project).map(row=>row.publicId)));
      expect(f.db.prepare("SELECT name FROM sqlite_schema WHERE name IN ('project_equipment_systems','project_system_links')").all()).toEqual([]);
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    } finally {f.db.close();}
  });
  it("roundtrips two process Targets and common MCS while preserving distinct local IDs",async()=>{
    const f=await fixture();
    try {
      const template=f.templates.createTemplateFromProject(
        f.authorization,f.projectRevision(),{name:"F2 template"});
      const saved=(f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?")
        .get(template.id) as {content_json:string});
      const payload=JSON.parse(saved.content_json);
      expect(payload.logistics.schemaVersion).toBe(9);
      expect(payload.logistics).not.toHaveProperty("processMappings");
      expect(payload.logistics.targets).toHaveLength(3);
      expect(payload.logistics.targets.find((t:{code:string})=>t.code==="TARGET-A").workAreaId)
        .toBe(f.areaPublicId);
      const {response}=await f.templates.instantiateProject(template.id,{
        name:"Installed from Template",ownerName:"Owner",editPassword:"password123",
        projectStartDate:"2026-10-12",
      });
      const projectId=response.data.project.publicId;
      const copied=(f.db.prepare("SELECT id FROM projects WHERE public_id=?")
        .get(projectId) as {id:number}).id;
      const targets=new LogisticsTargetService(f.db).list(projectId,{limit:20}).targets;
      expect(targets).toHaveLength(3);
      expect(response.data.operation.counts).not.toHaveProperty("targets");
      expect(response.data.operation.counts.processMappings).toBe(0);
      const A=targets.find(t=>t.code==="TARGET-A")!;
      const B=targets.find(t=>t.code==="TARGET-B")!;
      const C=targets.find(t=>t.code==="TARGET-COMMON")!;
      expect(A.workAreaId).not.toBe(f.areaPublicId);
      expect(f.db.prepare("SELECT project_id,code FROM project_work_areas WHERE public_id=?").get(A.workAreaId)).toEqual({project_id:copied,code:"WA-A"});
      expect(B.workAreaId).toBeNull();
      expect(C.scope).toBe("project_common");
      const shared=targets.flatMap(t=>t.members).filter(m=>m.code==="MCS1");
      expect(shared).toHaveLength(3);
      expect(new Set(shared.map(m=>m.entityId)).size).toBe(1);
      expect(shared[0].entityId).not.toBe(f.mcs.publicId);
      expect(new Set(shared.map(m=>m.id)).size).toBe(3);
      expect(targets.flatMap(t=>t.members).filter(m=>m.kind==="equipment")
        .reduce((sum,m)=>sum+m.quantity,0)).toBe(15);
      expect(f.db.prepare("SELECT COUNT(*) count FROM project_logistics_systems WHERE project_id=?")
        .get(copied)).toEqual({count:3});
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    }finally{f.db.close();}
  });

  it("rejects missing, duplicate and cross-occurrence members without creating a partial Project",async()=>{
    const f=await fixture();
    try{
      const template=f.templates.createTemplateFromProject(
        f.authorization,f.projectRevision(),{name:"Tamper-protected"});
      const content=(f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?")
        .get(template.id) as {content_json:string}).content_json;
      const original=JSON.parse(content);
      const before=(f.db.prepare("SELECT COUNT(*) count FROM projects").get() as {count:number}).count;
      const verify=async(p:unknown)=>{
        f.db.prepare("UPDATE project_templates SET content_json=? WHERE public_id=?")
          .run(JSON.stringify(p),template.id);
        await expect(f.templates.instantiateProject(template.id,{
          name:"Must rollback",ownerName:"Owner",editPassword:"password123",
          projectStartDate:"2026-10-12",
        })).rejects.toThrow();
        expect(f.db.prepare("SELECT COUNT(*) count FROM projects").get()).toEqual({count:before});
        expect(f.db.pragma("foreign_key_check")).toEqual([]);
      };
      const missing=structuredClone(original);
      missing.logistics.targets[0].members[0].instanceCode="NON-EXISTENT";
      await verify(missing);
      const duplicate=structuredClone(original);
      duplicate.logistics.targets[0].members.push({...duplicate.logistics.targets[0].members[0]});
      await verify(duplicate);
      const wrongArea=structuredClone(original);
      wrongArea.logistics.targets[1].workAreaId=f.areaPublicId;
      await verify(wrongArea);
      const unsupported=structuredClone(original);
      unsupported.logistics.schemaVersion=3;
      await verify(unsupported);
    }finally{f.db.close();}
  });

  it("supports old Template logistics snapshots that did not carry the F2 graph",async()=>{
    const f=await fixture();
    try {
      const template=f.templates.createTemplateFromProject(
        f.authorization,f.projectRevision(),{name:"Legacy"});
      const saved=(f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?")
        .get(template.id) as {content_json:string}).content_json;
      const legacy=JSON.parse(saved);
      delete legacy.logistics.schemaVersion;
      delete legacy.logistics.processMappings;
      delete legacy.logistics.targets;
      delete legacy.logistics.projectWorkAreas; delete legacy.logistics.equipmentWorkAreas; delete legacy.logistics.taskContexts; delete legacy.logistics.taskTargetBindings;
      f.db.prepare("UPDATE project_templates SET content_json=? WHERE public_id=?")
        .run(JSON.stringify(legacy),template.id);
      const {response}=await f.templates.instantiateProject(template.id,{
        name:"Legacy clone",ownerName:"Owner",editPassword:"password123",
        projectStartDate:"2026-10-12",
      });
      const targetRows=new LogisticsTargetService(f.db).list(response.data.project.publicId).targets;
      expect(targetRows).toEqual([]);
      expect(response.data.operation.counts).not.toHaveProperty("targets");
    }finally{f.db.close();}
  });
});


describe("Issue #725 Copy/Template process context preservation",()=>{
  async function contextFixture() {
    const f=await fixture();
    const add=(name:string,type:"summary"|"task"="task")=>f.projectService.createTask(f.authorization,f.projectRevision(),
      type==="summary"?{name,externalId:name,type}:{name,externalId:name,type,start:"2026-10-12",duration:1,progress:0}).data.tasks.find(t=>t.externalId===name)!;
    const root=add("Root","summary"),empty=add("Explicit-empty"),legacy=add("Legacy-null");
    const repository=new ProcessContextRepository(f.db);
    repository.replaceEquipment(f.project,f.eqB.id,repository.validateEquipmentWorkAreas(f.project,[{processId:f.pA.publicId,workAreaId:f.areaPublicId}]));
    const id=(publicId:string)=>(f.db.prepare("SELECT id FROM tasks WHERE public_id=?").get(publicId) as {id:number}).id;
    repository.replaceTask(f.project,id(root.taskId),repository.validateTaskContext(f.project,id(root.taskId),{
      processLinks:[{processId:f.pA.publicId,scope:"subtree"},{processId:f.pB.publicId,scope:"self"}],
      workAreaLinks:[{processId:f.pA.publicId,workAreaId:f.areaPublicId,scope:"subtree"}],
    }));
    repository.replaceTask(f.project,id(empty.taskId),{processLinks:[],workAreaLinks:[]});
    return {...f,root,empty,legacy,repository};
  }
  it.each(["copy","template"])("preserves W1 cross-process locations, scoped W2 context and null/empty with %s",async(method)=>{
    const f=await contextFixture();
    try {
      const before=contextIdentity(f.db,f.project);
      let targetPublicId:string;
      if(method==="copy") {
        const copied=await new ProjectCopyService(f.db,{hashPassword:password,clock:()=>now}).copy(f.authorization,f.projectRevision(),{name:"Copy",description:"",editPassword:"password123",resetProgress:false});
        targetPublicId=copied.response.data.project.publicId;
      }else{
        const saved=f.templates.createTemplateFromProject(f.authorization,f.projectRevision(),{name:"Context v4"});
        const payload=JSON.parse((f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?").get(saved.id) as {content_json:string}).content_json);
        expect(payload.logistics.schemaVersion).toBe(9);
        expect(payload.logistics.taskTargetBindings).toEqual([]);
        expect(payload.logistics.equipmentWorkAreas).toEqual([{equipmentCode:"AMR-B",workAreaLinks:[{processCode:"PROC-A",workAreaId:f.areaPublicId}]}]);
        expect(payload.logistics.taskContexts.find((t:{taskExternalId:string})=>t.taskExternalId==="Explicit-empty")).toMatchObject({processLinks:[],workAreaLinks:[]});
        targetPublicId=(await f.templates.instantiateProject(saved.id,{name:"Installed",ownerName:"Owner",editPassword:"password123",projectStartDate:"2026-10-12"})).response.data.project.publicId;
      }
      const projectId=(f.db.prepare("SELECT id FROM projects WHERE public_id=?").get(targetPublicId) as {id:number}).id;
      expect(contextIdentity(f.db,projectId)).toEqual(before);
      const targetContexts=f.repository.taskContexts(projectId);
      const byExternal=new Map((f.db.prepare("SELECT public_id,external_id FROM tasks WHERE project_id=?").all(projectId) as {public_id:string;external_id:string}[]).map(t=>[t.external_id,t.public_id]));
      expect(targetContexts.find(t=>t.taskId===byExternal.get("Legacy-null"))).toMatchObject({processLinks:null,workAreaLinks:null});
      expect(targetContexts.find(t=>t.taskId===byExternal.get("Explicit-empty"))).toMatchObject({processLinks:[],workAreaLinks:[]});
      expect(byExternal.get("Root")).not.toBe(f.root.taskId);
      expect(contextIdentity(f.db,f.project)).toEqual(before);
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    }finally{f.db.close();}
  });
  it.each(["copy","template"])("preserves one quantity-10 fleet serving two process-owned WorkAreas through %s and SQLite reopen",async(method)=>{
    const directory=mkdtempSync(join(tmpdir(),"mastergantt-725-w1-"));
    const filename=join(directory,"project.sqlite3");
    const f=await fixture(filename);
    try {
      const areaB=randomUUID();
      f.db.prepare("INSERT INTO project_work_areas(public_id,project_id,process_id,code,name,created_at,updated_at) VALUES(?,?,?,?,?,?,?)")
        .run(areaB,f.project,f.pB.id,"WA-B","Inspection area B",stamp,stamp);
      const repository=new ProcessContextRepository(f.db);
      repository.replaceEquipment(f.project,f.eqA.id,repository.validateEquipmentWorkAreas(f.project,[
        {processId:f.pA.publicId,workAreaId:f.areaPublicId},
        {processId:f.pB.publicId,workAreaId:areaB},
      ]));
      const before=contextIdentity(f.db,f.project);
      expect(before.equipmentWorkAreas).toEqual([{equipmentCode:"AMR-A",workAreaLinks:[
        {processCode:"PROC-A",workAreaId:"WA-A"},
        {processCode:"PROC-B",workAreaId:"WA-B"},
      ]}]);
      const target=method==="copy"
        ? (await new ProjectCopyService(f.db,{hashPassword:password,clock:()=>now}).copy(f.authorization,f.projectRevision(),{name:"Two-area copy",description:"",editPassword:"password123",resetProgress:false})).response.data.project.publicId
        : (await f.templates.instantiateProject(f.templates.createTemplateFromProject(f.authorization,f.projectRevision(),{name:"Two-area template"}).id,{name:"Two-area installed",ownerName:"Owner",editPassword:"password123",projectStartDate:"2026-10-12"})).response.data.project.publicId;
      const targetId=(f.db.prepare("SELECT id FROM projects WHERE public_id=?").get(target) as {id:number}).id;
      const check=(db:typeof f.db)=>{
        for(const projectId of [f.project,targetId]){
          const fleet=db.prepare("SELECT id,public_id,quantity,management_unit FROM project_equipment WHERE project_id=? AND code='AMR-A'").all(projectId) as {id:number;public_id:string;quantity:number;management_unit:string}[];
          expect(fleet).toHaveLength(1);
          expect(fleet[0]).toMatchObject({quantity:10,management_unit:"fleet"});
          const links=new ProcessContextRepository(db).equipmentLinks(projectId).filter(link=>link.equipmentId===fleet[0].public_id);
          expect(links).toHaveLength(2);
          const expectedIds=db.prepare("SELECT public_id FROM project_work_areas WHERE project_id=? AND code IN ('WA-A','WA-B')").pluck().all(projectId);
          expect(new Set(links.map(link=>link.workAreaId))).toEqual(new Set(expectedIds));
          expect(contextIdentity(db,projectId)).toEqual(before);
          if(projectId===targetId) expect(fleet[0].public_id).not.toBe(f.eqA.publicId);
        }
        expect(db.pragma("foreign_key_check")).toEqual([]);
      };
      check(f.db);
      f.db.close();
      const reopened=openDatabase({filename,migrationsDirectory}).database;
      try{check(reopened);}finally{reopened.close();}
    }finally{if(f.db.open)f.db.close();rmSync(directory,{recursive:true,force:true});}
  });
  it.each(["copy","template"])("retains inactive original references with %s",async(method)=>{
    const f=await contextFixture();
    try {
      const before=contextIdentity(f.db,f.project);
      f.db.prepare("UPDATE project_processes SET active=0 WHERE id=?").run(f.pA.id);
      f.db.prepare("UPDATE project_work_areas SET active=0 WHERE public_id=?").run(f.areaPublicId);
      const target=method==="copy"
        ? (await new ProjectCopyService(f.db,{hashPassword:password,clock:()=>now}).copy(f.authorization,f.projectRevision(),{name:"Inactive copy",description:"",editPassword:"password123",resetProgress:false})).response.data.project.publicId
        : (await f.templates.instantiateProject(f.templates.createTemplateFromProject(f.authorization,f.projectRevision(),{name:"Inactive v4"}).id,{name:"Inactive installed",ownerName:"Owner",editPassword:"password123",projectStartDate:"2026-10-12"})).response.data.project.publicId;
      const targetId=(f.db.prepare("SELECT id FROM projects WHERE public_id=?").get(target) as {id:number}).id;
      expect(contextIdentity(f.db,targetId)).toEqual(before);
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    }finally{f.db.close();}
  });
  it("copies subtree explicit contexts while preserving inherited child legacy null",async()=>{
    const f=await contextFixture();
    try {
      const child=f.projectService.createTask(f.authorization,f.projectRevision(),{name:"Inherited-child",externalId:"Inherited-child",type:"task",parentTaskId:f.root.taskId,start:"2026-10-12",duration:1,progress:0}).data.tasks.find(t=>t.externalId==="Inherited-child")!;
      const destination=f.projectService.createTask(f.authorization,f.projectRevision(),{name:"Destination",externalId:"Destination",type:"summary"}).data.tasks.find(t=>t.externalId==="Destination")!;
      const originals=f.repository.taskContexts(f.project);
      const result=new TaskHierarchyService(f.db,{clock:()=>now}).execute(f.authorization,f.projectRevision(),{kind:"copy",taskIds:[f.root.taskId,f.empty.taskId,f.legacy.taskId],anchorTaskId:destination.taskId,placement:"child"});
      const oldIds=new Set(originals.map(t=>t.taskId));
      const copied=result.data.tasks.filter(t=>!oldIds.has(t.taskId));
      const contexts=f.repository.taskContexts(f.project);
      const copiedContext=(name:string)=>contexts.find(t=>t.taskId===copied.find(c=>c.name===name)!.taskId)!;
      expect(copiedContext("Root").processLinks).toEqual(originals.find(t=>t.taskId===f.root.taskId)!.processLinks);
      expect(copiedContext("Root").workAreaLinks).toEqual(originals.find(t=>t.taskId===f.root.taskId)!.workAreaLinks);
      expect(copiedContext("Explicit-empty")).toMatchObject({processLinks:[],workAreaLinks:[]});
      expect(copiedContext("Legacy-null")).toMatchObject({processLinks:null,workAreaLinks:null});
      expect(copiedContext("Inherited-child")).toMatchObject({processLinks:null,workAreaLinks:null});
      expect(copied.find(t=>t.name==="Inherited-child")!.taskId).not.toBe(child.taskId);
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    }finally{f.db.close();}
  });
  it("rejects damaged v4 references, mixed null and downgraded fields atomically",async()=>{
    const f=await contextFixture();
    try {
      const saved=f.templates.createTemplateFromProject(f.authorization,f.projectRevision(),{name:"Strict v4"});
      const original=JSON.parse((f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?").get(saved.id) as {content_json:string}).content_json);
      const before=f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get();
      const cases=[
        (p:typeof original)=>{delete p.logistics.taskContexts;},
        (p:typeof original)=>{p.logistics.schemaVersion=3;},
        (p:typeof original)=>{p.logistics.equipmentWorkAreas[0].workAreaLinks[0].processCode="PROC-B";},
        (p:typeof original)=>{p.logistics.equipmentWorkAreas[0].workAreaLinks[0].workAreaId=randomUUID();},
        (p:typeof original)=>{p.logistics.taskContexts[0].processLinks=null;},
        (p:typeof original)=>{p.logistics.taskContexts.push(p.logistics.taskContexts[0]);},
        (p:typeof original)=>{p.logistics.taskContexts.find((t:{taskExternalId:string})=>t.taskExternalId==="Root").workAreaLinks[0].processCode="PROC-B";},
      ];
      for(const mutate of cases){
        const payload=structuredClone(original);mutate(payload);
        f.db.prepare("UPDATE project_templates SET content_json=? WHERE public_id=?").run(JSON.stringify(payload),saved.id);
        await expect(f.templates.instantiateProject(saved.id,{name:"Rejected",ownerName:"Owner",editPassword:"password123",projectStartDate:"2026-10-12"})).rejects.toThrow();
        expect(f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get()).toBe(before);
        expect(f.db.pragma("foreign_key_check")).toEqual([]);
      }
    }finally{f.db.close();}
  });
  it("guards schedule JSON/Excel even for explicit empty context",async()=>{
    const f=await contextFixture();
    try {
      expect(()=>new ProjectJsonExportService(f.db).get(f.sourceId,f.projectRevision())).toThrow(expect.objectContaining({code:"PROCESS_CONTEXT_EXPORT_UNSUPPORTED"}));
      expect(()=>new ProjectExportSnapshotService(f.db).get(f.sourceId)).toThrow(expect.objectContaining({code:"PROCESS_CONTEXT_EXPORT_UNSUPPORTED"}));
      const report=new ResourceDashboardService(f.db,{clock:()=>now}).getDashboard(f.sourceId,{})!;
      expect(()=>new ProjectExportSnapshotService(f.db,{clock:()=>now}).get(f.sourceId,false,{basis:"current",expectedReport:{context:report.resourceScopeContext!,snapshotId:report.snapshotId,filters:{}},granularities:["month"]})).not.toThrow();
      f.db.prepare("DELETE FROM equipment_project_work_areas WHERE project_id=?").run(f.project);
      f.db.prepare("DELETE FROM task_process_links WHERE project_id=?").run(f.project);
      expect(()=>new ProjectJsonExportService(f.db).get(f.sourceId,f.projectRevision())).toThrow(expect.objectContaining({code:"PROCESS_CONTEXT_EXPORT_UNSUPPORTED"}));
      expect(()=>new ProjectExportSnapshotService(f.db).get(f.sourceId)).toThrow(expect.objectContaining({code:"PROCESS_CONTEXT_EXPORT_UNSUPPORTED"}));
    }finally{f.db.close();}
  });
});

describe("Issue #762 project-owned WorkArea exchange",()=>{
  function directArea(f:Awaited<ReturnType<typeof fixture>>,processId:number,code:string,active=true) {
    const publicId=randomUUID();
    f.db.prepare("INSERT INTO project_work_areas(public_id,project_id,process_id,code,name,active,sort_order,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)")
      .run(publicId,f.project,processId,code,"Same area name",active?1:0,7,stamp,stamp);
    return publicId;
  }
  async function directFixture(filename=":memory:") {
    const f=await fixture(filename);
    const areaA=directArea(f,f.pA.id,"DUPLICATE"),areaB=directArea(f,f.pB.id,"DUPLICATE");
    const unused=directArea(f,f.pA.id,"UNUSED",false);
    const add=(name:string,type:"task"|"summary"="task",parentTaskId?:string)=>f.projectService.createTask(f.authorization,f.projectRevision(),
      type==="summary"?{name,externalId:name,type}:{name,externalId:name,type,parentTaskId,start:"2026-10-12",duration:1,progress:0}).data.tasks.find(t=>t.externalId===name)!;
    const root=add("Direct-root","summary"),child=add("Inherited","task",root.taskId),empty=add("Empty"),legacy=add("Unset");
    const repository=new ProcessContextRepository(f.db);
    const taskId=(publicId:string)=>(f.db.prepare("SELECT id FROM tasks WHERE public_id=?").get(publicId) as {id:number}).id;
    repository.replaceEquipment(f.project,f.eqA.id,repository.validateEquipmentWorkAreas(f.project,[
      {processId:f.pB.publicId,workAreaId:areaB},{processId:f.pA.publicId,workAreaId:f.areaPublicId},
    ]));
    repository.replaceTask(f.project,taskId(root.taskId),repository.validateTaskContext(f.project,taskId(root.taskId),{
      processLinks:[{processId:f.pA.publicId,scope:"subtree"},{processId:f.pB.publicId,scope:"self"}],
      workAreaLinks:[{processId:f.pA.publicId,workAreaId:areaA,scope:"subtree"},{processId:f.pA.publicId,workAreaId:f.areaPublicId,scope:"self"}],
    }));
    repository.replaceTask(f.project,taskId(empty.taskId),{processLinks:[],workAreaLinks:[]});
    return {...f,areaA,areaB,unused,root,child,empty,legacy,repository};
  }
  it.each(["copy","template"])("remaps local owners and links, preserves null/empty/scope and survives reopen via %s",async(method)=>{
    const directory=mkdtempSync(join(tmpdir(),"mastergantt-762-exchange-")),filename=join(directory,"exchange.sqlite3");
    const f=await directFixture(filename);
    try {
      const before=snapshotProjectContexts(f.db,f.project);
      const revision=f.projectRevision();
      // Existing inactive references are retained by a transfer, never offered as new choices.
      f.db.prepare("UPDATE project_work_areas SET active=0 WHERE public_id IN(?,?)").run(f.areaA,f.areaB);
      let target:string;
      if(method==="copy") target=(await new ProjectCopyService(f.db,{hashPassword:password,clock:()=>now}).copy(f.authorization,revision,{name:"Direct copy",description:"",editPassword:"password123",resetProgress:false})).response.data.project.publicId;
      else {
        const saved=f.templates.createTemplateFromProject(f.authorization,revision,{name:"Direct v5"});
        const payload=JSON.parse((f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?").get(saved.id) as {content_json:string}).content_json);
        expect(payload.logistics.schemaVersion).toBe(9);
        expect(payload.logistics.projectWorkAreas).toHaveLength(4);
        expect(payload.logistics.projectWorkAreas.map((row:{workAreaId:string})=>row.workAreaId).sort()).toEqual([f.areaA,f.areaB,f.unused,f.areaPublicId].sort());
        target=(await f.templates.instantiateProject(saved.id,{name:"Direct installed",ownerName:"Owner",editPassword:"password123",projectStartDate:"2026-10-12"})).response.data.project.publicId;
      }
      const targetId=f.db.prepare("SELECT id FROM projects WHERE public_id=?").pluck().get(target) as number;
      const check=(db:typeof f.db)=>{
        const areas=db.prepare("SELECT w.public_id,w.project_id,p.project_id owner_project_id,p.code process_code,w.code,w.name,w.active,w.sort_order FROM project_work_areas w JOIN project_processes p ON p.id=w.process_id WHERE w.project_id=? ORDER BY p.code,w.code").all(targetId) as {public_id:string;project_id:number;owner_project_id:number;process_code:string;code:string;name:string;active:number;sort_order:number}[];
        expect(areas).toHaveLength(4);
        expect(new Set(areas.map(w=>w.public_id)).size).toBe(4);
        expect(areas.every(w=>w.project_id===targetId&&w.owner_project_id===targetId)).toBe(true);
        expect(areas.filter(w=>w.code!=="WA-A").every(w=>w.name==="Same area name"&&w.active===0&&w.sort_order===7)).toBe(true);
        expect(areas.every(w=>!new Set<string>([f.areaA,f.areaB,f.unused,f.areaPublicId]).has(w.public_id))).toBe(true);
        const sourceToTarget=new Map<string,string>([[f.areaA,areas.find(w=>w.process_code==="PROC-A"&&w.code==="DUPLICATE")!.public_id],[f.areaB,areas.find(w=>w.process_code==="PROC-B")!.public_id],[f.areaPublicId,areas.find(w=>w.code==="WA-A")!.public_id]]);
        const expected=structuredClone(before);
        for(const item of [...expected.equipmentWorkAreas,...expected.taskContexts]) {
          for(const link of item.workAreaLinks??[]) link.workAreaId=sourceToTarget.get(link.workAreaId)??link.workAreaId;
          item.workAreaLinks?.sort((a,b)=>a.processCode.localeCompare(b.processCode)||a.workAreaId.localeCompare(b.workAreaId));
        }
        expect(snapshotProjectContexts(db,targetId)).toEqual(expected);
        const contexts=new ProcessContextRepository(db).taskContexts(targetId);
        const byExternal=new Map((db.prepare("SELECT public_id,external_id FROM tasks WHERE project_id=?").all(targetId) as {public_id:string;external_id:string}[]).map(t=>[t.external_id,t.public_id]));
        for(const name of ["Unset","Inherited"]) expect(contexts.find(c=>c.taskId===byExternal.get(name))).toMatchObject({processLinks:null,workAreaLinks:null});
        expect(contexts.find(c=>c.taskId===byExternal.get("Empty"))).toMatchObject({processLinks:[],workAreaLinks:[]});
        expect(db.prepare("SELECT quantity FROM project_equipment WHERE project_id=? AND code='AMR-A'").pluck().get(targetId)).toBe(10);
        expect(snapshotProjectContexts(db,f.project)).toEqual(before);
        expect(new ProjectRepository(db).findByPublicId(f.sourceId)!.revision).toBe(revision);
        expect(db.pragma("foreign_key_check")).toEqual([]);
      };
      check(f.db);f.db.close();
      const reopened=openDatabase({filename,migrationsDirectory}).database;
      try{check(reopened);}finally{reopened.close();}
    } finally {if(f.db.open)f.db.close();rmSync(directory,{recursive:true,force:true});}
  });
  it("keeps local WorkArea IDs during subtree copy without flattening inherited children",async()=>{
    const f=await directFixture();
    try {
      const destination=f.projectService.createTask(f.authorization,f.projectRevision(),{name:"Destination",externalId:"Destination",type:"summary"}).data.tasks.find(t=>t.externalId==="Destination")!;
      const before=f.repository.taskContexts(f.project),oldIds=new Set(before.map(t=>t.taskId));
      const result=new TaskHierarchyService(f.db,{clock:()=>now}).execute(f.authorization,f.projectRevision(),{kind:"copy",taskIds:[f.root.taskId,f.empty.taskId,f.legacy.taskId],anchorTaskId:destination.taskId,placement:"child"});
      const copied=result.data.tasks.filter(t=>!oldIds.has(t.taskId)),contexts=f.repository.taskContexts(f.project);
      const context=(name:string)=>contexts.find(c=>c.taskId===copied.find(t=>t.name===name)!.taskId)!;
      expect(context("Direct-root").workAreaLinks).toEqual(before.find(c=>c.taskId===f.root.taskId)!.workAreaLinks);
      expect(context("Empty")).toMatchObject({processLinks:[],workAreaLinks:[]});
      for(const name of ["Unset","Inherited"]) expect(context(name)).toMatchObject({processLinks:null,workAreaLinks:null});
      expect(f.db.prepare("SELECT COUNT(*) FROM project_work_areas WHERE project_id=?").pluck().get(f.project)).toBe(4);
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    }finally{f.db.close();}
  });
  it("rejects damaged v5 owners/IDs/schema and rolls back the entire new Project",async()=>{
    const f=await directFixture();
    try {
      const saved=f.templates.createTemplateFromProject(f.authorization,f.projectRevision(),{name:"Strict v5"});
      const original=JSON.parse((f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?").get(saved.id) as {content_json:string}).content_json);
      const before=f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get(),areasBefore=f.db.prepare("SELECT COUNT(*) FROM project_work_areas").pluck().get();
      const cases=[
        (p:typeof original)=>{delete p.logistics.projectWorkAreas;},
        (p:typeof original)=>{p.logistics.schemaVersion=4;},
        (p:typeof original)=>{p.logistics.projectWorkAreas[0].processCode="MISSING";},
        (p:typeof original)=>{p.logistics.projectWorkAreas.push(p.logistics.projectWorkAreas[0]);},
        (p:typeof original)=>{p.logistics.projectWorkAreas[0].sortOrder=-1;},
        (p:typeof original)=>{p.logistics.projectWorkAreas[0].active=1;},
        (p:typeof original)=>{p.logistics.projectWorkAreas[0].unexpected="data";},
        (p:typeof original)=>{p.logistics.projectWorkAreas=p.logistics.projectWorkAreas.filter((w:{workAreaId:string})=>w.workAreaId!==f.areaB);},
        (p:typeof original)=>{p.logistics.projectWorkAreas.find((w:{workAreaId:string})=>w.workAreaId===f.areaB).processCode="PROC-A";},
      ];
      for(const mutate of cases){
        const payload=structuredClone(original);mutate(payload);
        f.db.prepare("UPDATE project_templates SET content_json=? WHERE public_id=?").run(JSON.stringify(payload),saved.id);
        await expect(f.templates.instantiateProject(saved.id,{name:"Rejected",ownerName:"Owner",editPassword:"password123",projectStartDate:"2026-10-12"})).rejects.toThrow();
        expect(f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get()).toBe(before);
        expect(f.db.prepare("SELECT COUNT(*) FROM project_work_areas").pluck().get()).toBe(areasBefore);
        expect(f.db.pragma("foreign_key_check")).toEqual([]);
      }
    }finally{f.db.close();}
  });
  it("restores 200 direct areas but rejects a 201st Template area atomically",async()=>{
    const f=await directFixture();
    try {
      for(let i=0;i<196;i++) directArea(f,f.pA.id,`EXTRA-${i}`);
      const saved=f.templates.createTemplateFromProject(f.authorization,f.projectRevision(),{name:"Direct limit"});
      const original=JSON.parse((f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?").get(saved.id) as {content_json:string}).content_json);
      expect(original.logistics.projectWorkAreas).toHaveLength(200);
      const installed=await f.templates.instantiateProject(saved.id,{name:"Exactly 200",ownerName:"Owner",editPassword:"password123",projectStartDate:"2026-10-12"});
      expect(f.db.prepare("SELECT COUNT(*) FROM project_work_areas w JOIN projects p ON p.id=w.project_id WHERE p.public_id=?").pluck().get(installed.response.data.project.publicId)).toBe(200);
      const projects=f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get(),areas=f.db.prepare("SELECT COUNT(*) FROM project_work_areas").pluck().get();
      original.logistics.projectWorkAreas.push({...original.logistics.projectWorkAreas[0],workAreaId:randomUUID(),code:"OVERFLOW"});
      f.db.prepare("UPDATE project_templates SET content_json=? WHERE public_id=?").run(JSON.stringify(original),saved.id);
      await expect(f.templates.instantiateProject(saved.id,{name:"Rejected 201",ownerName:"Owner",editPassword:"password123",projectStartDate:"2026-10-12"})).rejects.toThrow(expect.objectContaining({status:422,code:"PROCESS_CATALOG_LIMIT_EXCEEDED"}));
      expect(f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get()).toBe(projects);
      expect(f.db.prepare("SELECT COUNT(*) FROM project_work_areas").pluck().get()).toBe(areas);
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    }finally{f.db.close();}
  });
  it("rejects copying more than 200 direct areas without a partial destination",async()=>{
    const f=await directFixture();
    try {
      for(let i=0;i<198;i++) directArea(f,f.pA.id,`OVERFLOW-${i}`);
      const before=snapshotProjectContexts(f.db,f.project);
      const projects=f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get(),areas=f.db.prepare("SELECT COUNT(*) FROM project_work_areas").pluck().get();
      await expect(new ProjectCopyService(f.db,{hashPassword:password,clock:()=>now}).copy(f.authorization,f.projectRevision(),{name:"Rejected copy",description:"",editPassword:"password123",resetProgress:false})).rejects.toThrow(expect.objectContaining({status:422,code:"PROCESS_CATALOG_LIMIT_EXCEEDED"}));
      expect(f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get()).toBe(projects);
      expect(f.db.prepare("SELECT COUNT(*) FROM project_work_areas").pluck().get()).toBe(areas);
      expect(snapshotProjectContexts(f.db,f.project)).toEqual(before);
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    }finally{f.db.close();}
  });
  it("rolls back Project Copy when restoring a local area link fails",async()=>{
    const f=await directFixture();
    try {
      const before=snapshotProjectContexts(f.db,f.project);
      const projects=f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get();
      const areas=f.db.prepare("SELECT COUNT(*) FROM project_work_areas").pluck().get();
      f.db.exec(`CREATE TRIGGER fail_direct_area_copy BEFORE INSERT ON equipment_project_work_areas WHEN NEW.project_id<>${f.project} BEGIN SELECT RAISE(ABORT,'forced copy write failure'); END`);
      await expect(new ProjectCopyService(f.db,{hashPassword:password,clock:()=>now}).copy(f.authorization,f.projectRevision(),{name:"Must rollback",description:"",editPassword:"password123",resetProgress:false})).rejects.toThrow("forced copy write failure");
      expect(f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get()).toBe(projects);
      expect(f.db.prepare("SELECT COUNT(*) FROM project_work_areas").pluck().get()).toBe(areas);
      expect(snapshotProjectContexts(f.db,f.project)).toEqual(before);
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    }finally{f.db.close();}
  });
  it("preserves unused direct-only areas with v5 and blocks lossy schedule exports while allowing reports",async()=>{
    const base=await fixture();
    const projectService=new ProjectService(base.db,{clock:()=>now,hashPassword:password,generateSessionToken:()=>({rawToken:"fresh-token",tokenHash:hashSessionToken("fresh-token")})});
    const created=await projectService.create({name:"Unclassified",description:"",editPassword:"password123"});
    const sourceId=created.response.data.project.publicId;
    const project=base.db.prepare("SELECT id FROM projects WHERE public_id=?").pluck().get(sourceId) as number;
    const authorization=projectService.authorize(sourceId,"fresh-token");
    if(authorization.kind!=="authorized") throw Error("Source authorization failed");
    const pA=new LogisticsRepository(base.db).insertProcess({publicId:randomUUID(),projectId:project,code:"PROC-A",name:"Assembly",parentId:null,active:1,now:stamp});
    const f={...base,project,sourceId,pA,authorization:authorization.authorization,projectRevision:()=>new ProjectRepository(base.db).findByPublicId(sourceId)!.revision};
    try {
      expect(f.db.prepare("SELECT business_unit_id,product_id,site_entity_id FROM projects WHERE id=?").get(project)).toEqual({business_unit_id:null,product_id:null,site_entity_id:null});
      expect(f.db.prepare("SELECT COUNT(*) FROM project_equipment WHERE project_id=?").pluck().get(project)).toBe(0);
      const direct=directArea(f,f.pA.id,"ONLY",false);
      expect(snapshotProjectContexts(f.db,f.project)).toEqual({equipmentWorkAreas:[],taskContexts:[]});
      const saved=f.templates.createTemplateFromProject(f.authorization,f.projectRevision(),{name:"Unused direct"});
      const payload=JSON.parse((f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?").get(saved.id) as {content_json:string}).content_json);
      expect(payload.logistics).toMatchObject({schemaVersion:9,equipmentWorkAreas:[],taskContexts:[],taskTargetBindings:[],projectWorkAreas:[{workAreaId:direct,processCode:"PROC-A",active:false}]});
      const installed=(await f.templates.instantiateProject(saved.id,{name:"Only areas",ownerName:"Owner",editPassword:"password123",projectStartDate:"2026-10-12"})).response.data.project.publicId;
      expect(f.db.prepare("SELECT COUNT(*) FROM project_work_areas w JOIN projects p ON p.id=w.project_id WHERE p.public_id=?").pluck().get(installed)).toBe(1);
      expect(()=>new ProjectJsonExportService(f.db).get(f.sourceId,f.projectRevision())).toThrow(expect.objectContaining({code:"PROCESS_CONTEXT_EXPORT_UNSUPPORTED"}));
      expect(()=>new ProjectExportSnapshotService(f.db).get(f.sourceId)).toThrow(expect.objectContaining({code:"PROCESS_CONTEXT_EXPORT_UNSUPPORTED"}));
      const report=new ResourceDashboardService(f.db,{clock:()=>now}).getDashboard(f.sourceId,{})!;
      expect(()=>new ProjectExportSnapshotService(f.db,{clock:()=>now}).get(f.sourceId,false,{basis:"current",expectedReport:{context:report.resourceScopeContext!,snapshotId:report.snapshotId,filters:{}},granularities:["month"]})).not.toThrow();
    }finally{f.db.close();}
  });
});

describe("Issue #917 Template nullable primary process", () => {
  it("directly serializes and restores a v7 WorkArea graph for Equipment with no primary process", async () => {
    const { database: db } = openDatabase({ filename: ":memory:", migrationsDirectory });
    try {
      const projects = new ProjectService(db, { clock: () => now, hashPassword: password });
      const logistics = new LogisticsRepository(db);
      const create = async (name: string) => {
        const { response } = await projects.create({ name, description: "", editPassword: "password123" });
        const projectId = db.prepare("SELECT id FROM projects WHERE public_id=?").pluck().get(response.data.project.publicId) as number;
        const process = logistics.insertProcess({ publicId: randomUUID(), projectId, code: "AREA-OWNER", name: "Area owner", parentId: null, now: stamp });
        const equipment = logistics.insertEquipment({ publicId: randomUUID(), projectId, processId: null, code: "INDEPENDENT", name: "Independent fleet", equipmentType: "amr", managementUnit: "fleet", quantity: 4, now: stamp });
        return { projectId, process, equipment };
      };
      const source = await create("Graph source"), destination = await create("Graph destination");
      const sourceAreaId = randomUUID();
      db.prepare("INSERT INTO project_work_areas(public_id,project_id,process_id,code,name,active,sort_order,created_at,updated_at) VALUES(?,?,?,?,?,1,0,?,?)").run(sourceAreaId, source.projectId, source.process.id, "AREA", "Independent location", stamp, stamp);
      const contexts = new ProcessContextRepository(db);
      contexts.replaceEquipment(source.projectId, source.equipment.id, contexts.validateEquipmentWorkAreas(source.projectId, [{ processId: source.process.publicId, workAreaId: sourceAreaId }]));
      const graph = snapshotLogisticsTemplateGraph(db, source.projectId);
      expect(graph.schemaVersion).toBe(9);
      expect(graph.equipmentWorkAreas).toEqual([{ equipmentCode: "INDEPENDENT", workAreaLinks: [{ processCode: "AREA-OWNER", workAreaId: sourceAreaId }] }]);
      expect(graph.projectWorkAreas).toEqual([expect.objectContaining({ workAreaId: sourceAreaId, processCode: "AREA-OWNER" })]);
      expect(graph.taskContexts).toEqual([]); expect(graph.taskTargetBindings).toEqual([]);
      const snapshot: NonNullable<ProjectTemplateSnapshot["logistics"]> = {
        processes: [{ code: source.process.code, name: source.process.name, parentCode: null, sortOrder: 0, active: true }],
        equipment: [{ code: source.equipment.code, name: source.equipment.name, processCode: null, equipmentType: "amr", managementUnit: "fleet", quantity: 4, active: true, resourceRoles: [] }],
        systems: [], taskEquipmentLinks: [], taskSystemLinks: [], ...graph,
      };
      const result = db.transaction(() => restoreLogisticsTemplateGraph(db, destination.projectId, JSON.parse(JSON.stringify(snapshot)), {
        processes: new Map([[destination.process.code, destination.process]]),
        equipment: new Map([[destination.equipment.code, destination.equipment]]), systems: new Map(),
      }, stamp)).immediate();
      expect(result).toEqual({ processMappings: 0, targets: 0, warnings: [] });
      const restoredAreaId = db.prepare("SELECT public_id FROM project_work_areas WHERE project_id=?").pluck().get(destination.projectId) as string;
      expect(restoredAreaId).not.toBe(sourceAreaId);
      expect(contexts.equipmentLinks(destination.projectId)).toEqual([expect.objectContaining({ equipmentId: destination.equipment.publicId, processId: destination.process.publicId, workAreaId: restoredAreaId })]);
      expect(logistics.listEquipment(destination.projectId)).toEqual([expect.objectContaining({ processId: null, quantity: 4 })]);
      expect(snapshotLogisticsTemplateGraph(db, destination.projectId)).toMatchObject({ schemaVersion: 9, equipmentWorkAreas: [{ equipmentCode: "INDEPENDENT", workAreaLinks: [{ processCode: "AREA-OWNER", workAreaId: restoredAreaId }] }] });
      expect(db.pragma("foreign_key_check")).toEqual([]);
    } finally { db.close(); }
  });

  it.each(["copy", "template"] as const)("roundtrips unassigned Equipment and independent relations alongside assigned legacy graph via %s", async (method) => {
    const f = await fixture();
    try {
      const repository = new LogisticsRepository(f.db);
      const eq = repository.insertEquipment({ publicId: randomUUID(), projectId: f.project, processId: null, code: "UNASSIGNED", name: "Unassigned", equipmentType: "amr", managementUnit: "fleet", quantity: 7, now: stamp });
      const contexts = new ProcessContextRepository(f.db);
      const directAreaId = randomUUID();
      f.db.prepare("INSERT INTO project_work_areas(public_id,project_id,process_id,code,name,active,sort_order,created_at,updated_at) VALUES(?,?,?,?,?,1,0,?,?)").run(directAreaId, f.project, f.pB.id, "DIRECT-B", "Independent area", stamp, stamp);
      contexts.replaceEquipment(f.project, eq.id, contexts.validateEquipmentWorkAreas(f.project, [{ processId: f.pA.publicId, workAreaId: f.areaPublicId }, { processId: f.pB.publicId, workAreaId: directAreaId }]));
      f.db.prepare("INSERT INTO project_equipment_translations(owner_id,locale,name) VALUES(?,'en','Unassigned fleet')").run(eq.id);
      const task = f.projectService.createTask(f.authorization, f.projectRevision(), { name: "Direct", externalId: "DIRECT", type: "task", start: "2026-10-12", duration: 1, progress: 0 }).data.tasks[0];
      const taskId = (f.db.prepare("SELECT id FROM tasks WHERE public_id=?").get(task.taskId) as { id: number }).id;
      repository.replaceTaskEquipmentLinks(f.project, taskId, [{ equipmentId: eq.id, scope: "self" }], stamp);
      const template = f.templates.createTemplateFromProject(f.authorization, f.projectRevision(), { name: "Nullable graph" });
      const content = JSON.parse((f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?").get(template.id) as { content_json: string }).content_json);
      expect(content.logistics.schemaVersion).toBe(9);
      expect(content.logistics.equipment.find((e: { code: string }) => e.code === "UNASSIGNED").processCode).toBeNull();
      const { response } = method === "template"
        ? await f.templates.instantiateProject(template.id, { name: "Nullable clone", ownerName: "Owner", editPassword: "password123", projectStartDate: "2026-10-12" })
        : await new ProjectCopyService(f.db, { clock: () => now, hashPassword: password }).copy(f.authorization, f.projectRevision(), { name: "Nullable clone", description: "", editPassword: "password123" });
      const projectId = (f.db.prepare("SELECT id FROM projects WHERE public_id=?").get(response.data.project.publicId) as { id: number }).id;
      const restored = repository.listEquipment(projectId).find(row => row.code === "UNASSIGNED")!;
      expect(restored.processId).toBeNull(); expect(restored.quantity).toBe(7); expect(restored.publicId).not.toBe(eq.publicId);
      expect(repository.listEquipment(projectId)).toHaveLength(3);
      expect(repository).not.toHaveProperty("listEquipmentSystems");
      expect(repository.listAllTaskEquipmentLinks(projectId)).toEqual([expect.objectContaining({ equipmentId: restored.id, scope: "self" })]);
      const restoredLinks = contexts.equipmentLinks(projectId).filter(link => link.equipmentId === restored.publicId);
      expect(restoredLinks).toHaveLength(2);
      const copiedFirstArea = f.db.prepare("SELECT public_id FROM project_work_areas WHERE project_id=? AND code='WA-A'").pluck().get(projectId);
      expect(copiedFirstArea).not.toBe(f.areaPublicId);
      expect(restoredLinks).toContainEqual(expect.objectContaining({ workAreaId: copiedFirstArea }));
      const copiedArea = f.db.prepare("SELECT public_id FROM project_work_areas WHERE project_id=? AND code='DIRECT-B'").pluck().get(projectId);
      expect(copiedArea).not.toBe(directAreaId);
      expect(restoredLinks).toContainEqual(expect.objectContaining({ workAreaId: copiedArea }));
      expect(f.db.prepare("SELECT name FROM project_equipment_translations WHERE owner_id=? AND locale='en'").pluck().get(restored.id)).toBe("Unassigned fleet");
      expect(new LogisticsTargetService(f.db).list(response.data.project.publicId).targets).toHaveLength(3);
      expect(f.db.pragma("foreign_key_check")).toEqual([]);
    } finally { f.db.close(); }
  });

  it("rejects null in legacy versions and corrupt nonnull process/control/Task references atomically", async () => {
    const f = await fixture();
    try {
      const template = f.templates.createTemplateFromProject(f.authorization, f.projectRevision(), { name: "Strict refs" });
      const original = JSON.parse((f.db.prepare("SELECT content_json FROM project_templates WHERE public_id=?").get(template.id) as { content_json: string }).content_json);
      const before = f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get();
      const cases: Array<{ change: (value: typeof original) => void; code: string }> = [
        { change: p => { p.logistics.schemaVersion=6; p.logistics.equipment[0].processCode = null; }, code: "TEMPLATE_LOGISTICS_VERSION_UNSUPPORTED" },
        ...["MISSING", "", undefined].map(processCode => ({ change: (p: typeof original) => { p.logistics.equipment[0].processCode = processCode; }, code: "TEMPLATE_LOGISTICS_REFERENCE_INVALID" })),
        { change: p => { p.logistics.processes[0].parentCode = "MISSING"; }, code: "TEMPLATE_LOGISTICS_REFERENCE_INVALID" },
        { change: p => { p.logistics.equipment[0].controlSystems = [{systemCode:"MISSING",controlRole:"primary"}]; }, code: "TEMPLATE_LOGISTICS_REFERENCE_INVALID" },
        { change: p => { p.logistics.taskEquipmentLinks = [{ taskExternalId: "MISSING", equipmentCode: "AMR-A", scope: "self" }]; }, code: "TEMPLATE_LOGISTICS_REFERENCE_INVALID" },
      ];
      for (const test of cases) {
        const corrupted = structuredClone(original); test.change(corrupted);
        f.db.prepare("UPDATE project_templates SET content_json=? WHERE public_id=?").run(JSON.stringify(corrupted), template.id);
        await expect(f.templates.instantiateProject(template.id, { name: "Must rollback", ownerName: "Owner", editPassword: "password123", projectStartDate: "2026-10-12" })).rejects.toMatchObject({ status: 409, code: test.code });
        expect(f.db.prepare("SELECT COUNT(*) FROM projects").pluck().get()).toBe(before);
        expect(f.db.pragma("foreign_key_check")).toEqual([]);
      }
    } finally { f.db.close(); }
  });
});
