import { toResourcePublicV2 } from "../../../src/contracts/resource-public-v2";
import {describe,it,expect,vi,afterEach} from "vitest";
import {wbsDashboardViewsFixture} from "../../fixtures/wbs-dashboard-views";
import {defaultWbsViewSpec} from "../../../src/features/resources/wbs-view-model";
import {readWbsViewResponse,fetchWbsView,wbsViewErrorMessage,WbsViewTransportError,type WbsViewFetchOptions} from "../../../src/features/resources/wbs-view-transport";
import type {WbsViewQueryInput} from "../../../src/contracts/wbs-dashboard-views";
afterEach(()=>vi.unstubAllGlobals());
describe("WBS transport production contract",()=>{
 it("accepts real reports all roots and exact details/scope, rejects mismatched origins/page",()=>{
  const f=wbsDashboardViewsFixture();
  try {
   for(const root of ["process","equipment","system","resource","milestone"] as const){
    const input:WbsViewQueryInput={spec:{...defaultWbsViewSpec(root),levels:root==="equipment"?["process"]:[]},filters:{from:"2026-10-05",to:"2026-10-09",mdPerMm:20}};
    const data=f.service.queryWbsView(f.project.publicId,input)!;
    const options:WbsViewFetchOptions={projectPublicId:f.project.publicId,projectRevision:data.projectRevision,input};
    expect(readWbsViewResponse({data},options)).toBe(data);
    expect(()=>readWbsViewResponse({data},{...options,input:{...input,filters:{...input.filters,taskSearch:"old"}}})).toThrow();
    expect(()=>readWbsViewResponse({data:{...data,sourceContext:{...data.sourceContext,mdPerMmProvided:false}}},options)).toThrow();
    if(data.projection==="report") expect(()=>readWbsViewResponse({data:{...data,totals:{...data.totals,assignments:{}}}},options)).toThrow();
    expect(()=>readWbsViewResponse({data},{...options,projectRevision:data.projectRevision+1})).toThrow();
    if(data.projection!=="report")throw Error("report");
    expect(()=>readWbsViewResponse({data:{...data,configurationCatalog:undefined}},options)).toThrow();
    expect(()=>readWbsViewResponse({data:{...data,configurationCatalog:{...data.configurationCatalog,workAreas:[{...data.configurationCatalog.workAreas[0],processIds:null}]}}},options)).toThrow();
    for(const kind of ["details","scope"] as const){
     const projection=kind==="details"?{kind,snapshotId:data.snapshotId,path:data.children[0].path,view:"tasks" as const,offset:0,limit:2}:{kind,snapshotId:data.snapshotId,path:data.children[0].path};
     const next={...options,input:{...input,projection}};
     const selected=f.service.queryWbsView(f.project.publicId,next.input)!;
     expect(readWbsViewResponse({data:selected},next)).toBe(selected);
     expect(()=>readWbsViewResponse({data:{...selected,snapshotId:"0".repeat(64)}},next)).toThrow();
     expect(()=>readWbsViewResponse({data:{...selected,path:[]}},next)).toThrow();
    }
    const duplicated={...data,children:[data.children[0],data.children[0]]};expect(()=>readWbsViewResponse({data:duplicated},options)).toThrow();
    expect(()=>readWbsViewResponse({data:{...data,sourceContext:{...data.sourceContext,scope:{kind:"scheduleSelection",nodeIds:[]}}}},options)).toThrow();
   }
  }finally{f.database.close();}
 });
 it("validates explicit raw scopes, assignment detail paging and nullable conversion provenance",()=>{
  const f=wbsDashboardViewsFixture();
  try {
   const all=f.service.queryWbsView(f.project.publicId,{spec:defaultWbsViewSpec("process")})!;
   if(all.projection!=="report")throw Error("report");
   for(const scope of [{kind:"scheduleSelection" as const,nodeIds:all.taskIds.slice(0,3).reverse()},{kind:"exactAssignments" as const,assignmentIds:all.assignmentIds.slice(0,2).reverse()}]) {
    const input:WbsViewQueryInput={spec:defaultWbsViewSpec("process"),filters:{mdPerMm:null,taskSearch:"  "},scope};
    const data=f.service.queryWbsView(f.project.publicId,input)!;
    const options={projectPublicId:f.project.publicId,projectRevision:data.projectRevision,input};
    expect(readWbsViewResponse({data},options)).toBe(data);
    const next={...options,input:{...input,projection:{kind:"details" as const,snapshotId:data.snapshotId,path:[],view:"assignments" as const,offset:0,limit:1}}};
    const detail=f.service.queryWbsView(f.project.publicId,next.input)!;
    expect(readWbsViewResponse({data:detail},next)).toBe(detail);
    if(detail.projection!=="details")throw Error("details");
    expect(()=>readWbsViewResponse({data:{...detail,offset:1}},next)).toThrow();
    expect(()=>readWbsViewResponse({data:{...detail,nextOffset:999}},next)).toThrow();
   }
  } finally {f.database.close();}
 });
 it("requires complete equipment metadata and rejects malformed consumer arrays before rendering",()=>{
  const f=wbsDashboardViewsFixture();
  try {
   const input={spec:defaultWbsViewSpec("equipment")},data=f.service.queryWbsView(f.project.publicId,input)!;
   if(data.projection!=="report")throw Error("report");
   const options={projectPublicId:f.project.publicId,projectRevision:data.projectRevision,input};
   const equipment=data.configurationCatalog.equipment[0];
   expect(readWbsViewResponse({data},options)).toBe(data);
   expect(readWbsViewResponse({data},options).projection).toBe("report");
   expect(equipment.primaryProcessId).not.toBeNull();
   const processId = equipment.primaryProcessId!;
   const unassigned={...data,configurationCatalog:{...data.configurationCatalog,equipment:[{...equipment,primaryProcessId:null}]}};
   expect(readWbsViewResponse({data:unassigned},options)).toBe(unassigned);
   const direct={...data,configurationCatalog:{...data.configurationCatalog,workAreas:[{id:"direct-area",name:"프로젝트 구역",occurrenceId:null,processIds:[processId]}],equipment:[{...equipment,workAreaLinks:[{processId:processId,workAreaId:"direct-area",occurrenceId:null}]}]}};
   expect(readWbsViewResponse({data:direct},options)).toBe(direct);
   const malformed={...direct,configurationCatalog:{...direct.configurationCatalog,workAreas:[{...direct.configurationCatalog.workAreas[0],occurrenceId:42}]}};
   expect(()=>readWbsViewResponse({data:malformed},options)).toThrow();
   for(const invalid of [undefined,null,{},[null],[{...equipment,name:undefined}],[{...equipment,active:"true"}],[{...equipment,managementUnit:"batch"}],[{...equipment,quantity:-1}],[{...equipment,quantity:1.5}],[{...equipment,equipmentTypeName:undefined}],[{...equipment,primaryProcessId:""}],[{...equipment,primaryProcessId:undefined}],[{...equipment,workAreaLinks:undefined}],[{...equipment,workAreaLinks:[null]}],[{...equipment,workAreaLinks:[{processId:"p",occurrenceId:"o",workAreaId:null}]}],[{...equipment,resourceRoles:null}],[{...equipment,resourceRoles:[{resourceId:"r",resourceName:"담당",role:"owner",isPrimary:true,active:"true"}]}],[{...equipment,resourceRoles:[{resourceId:null,resourceName:"R",role:"owner",isPrimary:false,active:true}]}],[{...equipment,resourceRoles:[{resourceId:"R",resourceName:"R",role:"invalid",isPrimary:false,active:true}]}]]){
    expect(()=>readWbsViewResponse({data:{...data,configurationCatalog:{...data.configurationCatalog,equipment:invalid}}},options)).toThrow("조회 응답의 출처가 일치하지 않습니다");
   }
   // Validation must not replace the original metadata or strip extra source fields.
   const enriched={...data,configurationCatalog:{...data.configurationCatalog,equipment:[{...equipment,sourceAudit:{revision:42}}]}};
   const parsed=readWbsViewResponse({data:enriched},options);
   expect(parsed).toBe(enriched);
   if(parsed.projection!=="report")throw Error("report");
   expect(parsed.configurationCatalog.equipment).toBe(enriched.configurationCatalog.equipment);
  }finally{f.database.close();}
 });
 it("POST is same-origin/no-store and never uses legacy transport",async()=>{
  const f=wbsDashboardViewsFixture();
  try{
   const input={spec:defaultWbsViewSpec("process")},data=f.service.queryWbsView(f.project.publicId,input)!;
   const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify(toResourcePublicV2({data})),{status:200}));vi.stubGlobal("fetch",fetcher);
   await fetchWbsView({projectPublicId:f.project.publicId,projectRevision:data.projectRevision,input});
   expect(fetcher).toHaveBeenCalledWith(`/api/projects/${f.project.publicId}/resource-dashboard/views`,expect.objectContaining({method:"POST",credentials:"same-origin",cache:"no-store",body:JSON.stringify(input)}));
  }finally{f.database.close();}
 });
});

describe("#809 chart analysis transport binding",()=>{
 it("accepts the same transaction raw and public-v2 model, and rejects mixed query/source/generation/IDs/selector keys",()=>{
  const f=wbsDashboardViewsFixture("direct");
  try{
   const input:WbsViewQueryInput={spec:defaultWbsViewSpec("resource"),filters:{from:"2026-10-05",to:"2026-10-09",granularity:"week",mdPerMm:20},analysis:{query:{pivot:["resource","milestone"],granularity:"week",unit:"M/D"},fetchGeneration:7}};
   const data=f.service.queryWbsView(f.project.publicId,input)!;
   if(data.projection!=="report"||!data.analysis)throw Error("analysis report");
   const options={projectPublicId:f.project.publicId,projectRevision:data.projectRevision,input};
   expect(readWbsViewResponse({data},options)).toBe(data);
   expect(readWbsViewResponse({data:toResourcePublicV2(data)},options).snapshotId).toBe(data.snapshotId);
   for(const mutate of [
    (a:NonNullable<typeof data.analysis>)=>{a.scope.source.fetchGeneration=6;},
    (a:NonNullable<typeof data.analysis>)=>{a.scope.source.sourceContext.snapshotId="0".repeat(64);},
    (a:NonNullable<typeof data.analysis>)=>{a.scope.unit="M/M";},
    (a:NonNullable<typeof data.analysis>)=>{a.scope.source.filters.taskSearch="different";},
    (a:NonNullable<typeof data.analysis>)=>{a.scope.sourceScope!.taskRows[0].equipmentIds=["foreign"];},
    (a:NonNullable<typeof data.analysis>)=>{a.scope.pivot=["group"];},
    (a:NonNullable<typeof data.analysis>)=>{a.scope.granularity="month";},
    (a:NonNullable<typeof data.analysis>)=>{a.scope.conditions={resource:["another"]};},
    (a:NonNullable<typeof data.analysis>)=>{a.scope.scopeKey="{}";},
    (a:NonNullable<typeof data.analysis>)=>{a.total.taskIds.push("foreign");},
    (a:NonNullable<typeof data.analysis>)=>{a.cells[0].selector.scopeKey="old";},
    (a:NonNullable<typeof data.analysis>)=>{a.plan.resources[0].cells[0].selected.knownMd=NaN;},
   ]){const corrupted=structuredClone(data);mutate(corrupted.analysis!);expect(()=>readWbsViewResponse({data:corrupted},options)).toThrow("출처");}
   expect(()=>readWbsViewResponse({data:{...data,analysis:undefined}},options)).toThrow();
  }finally{f.database.close();}
 });
 it("accepts the WBS configuration-only equipment type predicate without narrowing analysis effort or rewriting selector keys",()=>{
  const f=wbsDashboardViewsFixture("direct");
  try{
   const input:WbsViewQueryInput={spec:defaultWbsViewSpec("resource"),filters:{from:"2026-10-05",to:"2026-10-09",equipmentTypeCodes:["amr"]},analysis:{query:{pivot:["resource","equipment"]},fetchGeneration:5}};
   const data=f.service.queryWbsView(f.project.publicId,input)!;if(data.projection!=="report"||!data.analysis)throw Error("analysis");
   const options={projectPublicId:f.project.publicId,projectRevision:data.projectRevision,input};
   expect(data.analysis.scope.source.filters).not.toHaveProperty("physicalEquipmentTypeCodes");
   const wire=toResourcePublicV2(data);const accepted=readWbsViewResponse({data:wire},{...options,input:{...input,filters:{from:"2026-10-05",to:"2026-10-09",equipmentTypeCodes:["amr"]}}});
   if(accepted.projection!=="report")throw Error("report");expect(accepted.analysis!.scope.scopeKey).toBe(data.analysis.scope.scopeKey);expect(accepted.analysis!.total.assignmentIds).toEqual(data.analysis.total.assignmentIds);
  }finally{f.database.close();}
 });
 it("does not accept a later analysis generation or a different same-outer-response chart query",()=>{
  const f=wbsDashboardViewsFixture("mixed");
  try{
   const input:WbsViewQueryInput={spec:defaultWbsViewSpec("resource"),filters:{from:"2026-10-05",to:"2026-10-09"},analysis:{query:{pivot:["group"]},fetchGeneration:2}};
   const data=f.service.queryWbsView(f.project.publicId,input)!;
   const options={projectPublicId:f.project.publicId,projectRevision:data.projectRevision,input};
   expect(()=>readWbsViewResponse({data},{...options,input:{...input,analysis:{query:{pivot:["resource"]},fetchGeneration:2}}})).toThrow();
   expect(()=>readWbsViewResponse({data},{...options,input:{...input,analysis:{query:{pivot:["group"]},fetchGeneration:1}}})).toThrow();
   expect(readWbsViewResponse({data},options)).toBe(data);
  }finally{f.database.close();}
 });
});


describe("WBS localized-error provenance", () => {
  it.each(Object.getOwnPropertyNames(Object.prototype))("rejects inherited error-code entry %s", code => {
    const fallback = "상세 조회에 실패했습니다.";
    expect(wbsViewErrorMessage(new WbsViewTransportError(code, "저장", 500), fallback)).toBe(fallback);
  });
  it.each([
    [401, "인증이 필요합니다."],
    [403, "이 작업을 수행할 권한이 없습니다."],
    [409, "데이터가 변경되었습니다. 새로고침한 뒤 상세를 다시 열어 주세요."],
    [412, "다른 변경사항이 있습니다. 최신 정보를 확인해 주세요."],
  ] as const)("keeps HTTP %s precedence over an inherited error code", (status, expected) => {
    expect(wbsViewErrorMessage(new WbsViewTransportError("__proto__", "저장", status), "상세 조회에 실패했습니다.")).toBe(expected);
  });
  it("maps trusted error status/code and rejects opaque message-as-key", () => {
    const fallback = "상세 조회에 실패했습니다.";
    expect(wbsViewErrorMessage(new WbsViewTransportError("SQLITE_ERROR", "저장", 500), fallback)).toBe(fallback);
    expect(wbsViewErrorMessage(new WbsViewTransportError("REVISION_CONFLICT", "저장", 409), fallback)).toBe("데이터가 변경되었습니다. 새로고침한 뒤 상세를 다시 열어 주세요.");
    expect(wbsViewErrorMessage(new WbsViewTransportError("INVALID_RESPONSE", "저장"), fallback)).toBe("조회 응답의 출처가 일치하지 않습니다. 다시 조회해 주세요.");
    expect(wbsViewErrorMessage(new WbsViewTransportError("UNAUTHORIZED", "저장", 401), fallback)).toBe("인증이 필요합니다.");
    expect(wbsViewErrorMessage(new Error("저장"), fallback)).toBe(fallback);
  });
});
