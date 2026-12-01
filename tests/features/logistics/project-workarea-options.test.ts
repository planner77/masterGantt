import { describe, expect, it } from "vitest";
import { projectWorkareaOptions, validProjectWorkareas } from "../../../src/features/logistics/project-workarea-options";
import type { ProcessContextResponse } from "../../../src/contracts/process-catalog";
import type { ProcessDto } from "../../../src/contracts/logistics";

const processes=[{id:"p1",name:"첫 공정",active:true},{id:"p2",name:"다른 공정",active:false}] as ProcessDto[];
describe("project WorkArea consumer ownership",()=>{
  const item = {id:"wa",processId:"p1",occurrenceId:null,source:"project" as const,editable:true,active:true,name:"구역",code:"A",sortOrder:0,usageCount:0};
  it("rejects malformed and retired aliases and duplicate owner pairs",()=>{
    expect(validProjectWorkareas([item])).toBe(true);
    for(const invalid of [null,[item,item],[{...item,occurrenceId:"o"}],[{...item,source:"legacy"}],[{...item,active:"true"}],[{...item,sortOrder:NaN}]])expect(validProjectWorkareas(invalid)).toBe(false);
  });
  it("keeps explicit area ownership and requires its process to be active",()=>{
    const context: ProcessContextResponse["data"] = {
      projectWorkAreas:[item,{...item,id:"wa2",processId:"p2"}],projectRevision:2,processCatalogRevision:1,permission:"edit",
    };
    expect(projectWorkareaOptions(context,processes).map(a=>[a.processId,a.workAreaId,a.active])).toEqual([["p1","wa",true],["p2","wa2",false]]);
  });
  it("localizes owner display without changing shared owner or WorkArea IDs",()=>{
    const context={projectWorkAreas:[{id:"wa",processId:"p1",name:"원본 구역",code:"A",source:"project",occurrenceId:null,editable:true,active:true}],mappings:[],workAreas:[],occurrences:[]} as unknown as ProcessContextResponse["data"];
    const translated=[{...processes[0],translations:{en:"Receiving"}}];
    expect(projectWorkareaOptions(context,translated,"en")[0]).toMatchObject({id:"wa",workAreaId:"wa",processId:"p1",owner:"Receiving",name:"원본 구역"});
    expect(projectWorkareaOptions(context,translated,"vi")[0].owner).toBe("첫 공정");
  });

});
