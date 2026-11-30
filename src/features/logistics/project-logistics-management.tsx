"use client";
import { useI18n } from "../../lib/i18n/provider";
import { displayNameTranslationWriteField } from "@/lib/i18n/translation-write-field";
import { displayName } from "../../lib/i18n";

import { TranslationFields, type DisplayNameTranslations } from "@/components/translation-fields";
import { ContextHelp } from "@/components/ui/context-help";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type {
  CreateEquipmentRequest,
  CreateLogisticsSystemRequest,
  CreateProcessRequest,
  EquipmentDto,
  EquipmentRole,
  EquipmentType,
  LogisticsMutationResponse,
  LogisticsActiveTypeCatalogResponse,
  LogisticsSystemDto,
  LogisticsSystemType,
  ManagementUnit,
  ProcessDto,
  ProjectLogisticsDto,
  SystemRole,
  SystemScope,
  UpdateEquipmentRequest,
  UpdateLogisticsSystemRequest,
  UpdateProcessRequest,
} from "@/contracts/logistics";
import type { ProcessContextResponse } from "@/contracts/process-catalog";
import { ProjectMasterManagement, type MasterAction } from "./project-master-management";
import { buildMasterTree, masterPathLabel, placementWorkArea, type MasterNode } from "./project-master-tree";
import { EquipmentLinkPicker } from "./equipment-link-picker";
import { ProjectWorkareaManagement, type WorkareaCommand } from "./project-workarea-management";
import { projectWorkareaOptions, validProjectWorkareas } from "./project-workarea-options";
import { LogisticsTypeField } from "./logistics-type-field";
import { taskContextLabels } from "./task-context-label";
import type { ProjectDto } from "@/contracts/projects";
import type { ResourceCatalogResponse, ResourceDto } from "@/contracts/resources";
import { IdentifierDetails } from "@/components/identifier-details";
import { logisticsName } from "./logistics-identity";
import { WorkspaceDialog } from "@/components/workspace-dialog";
import type { KpiMasterKind } from "./logistics-kpi-configuration";
import { ProjectLogisticsDashboard } from "./project-logistics-dashboard";
import { ProjectLogisticsUnified } from "./project-logistics-unified";
import type { WbsViewDimension } from "@/contracts/wbs-dashboard-views";
import type { WbsViewScheduleRequest, ResourceScheduleRequest } from "@/features/resources/resource-drill-context";
import styles from "./project-logistics-management.module.css";
import { useLogisticsViewState } from "./use-logistics-view-state";
import { isVisibleFocusTarget } from "@/features/milestones/milestone-management-model";

function developerGradeLabel(grade: ResourceDto["developerGrade"] | undefined): string {
  switch (grade) {
    case "BEGINNER": return "초급";
    case "INTERMEDIATE": return "중급";
    case "ADVANCED": return "고급";
    case "EXPERT": return "특급";
    default: return "등급 미지정";
  }
}

function isTypeCatalog(value: unknown): value is LogisticsActiveTypeCatalogResponse {
  if (!value || typeof value !== "object" || !("data" in value)) return false;
  const data = value.data;
  return !!data && typeof data === "object" &&
    "equipmentTypes" in data && Array.isArray(data.equipmentTypes) &&
    "systemTypes" in data && Array.isArray(data.systemTypes) &&
    [...data.equipmentTypes, ...data.systemTypes].every((item) =>
      !!item && typeof item === "object" && typeof item.code === "string" && typeof item.name === "string");
}

import type { ProjectTaskDto } from "@/contracts/projects";

export interface ProjectLogisticsManagementProps {
  kpiSourceRefreshKey?: number;
  subview?: SubTab;
  onSubviewChange?: (view: SubTab) => void;
  onSubviewFocusUnavailable?: () => void;
  hideSubviewNavigation?: boolean;
  perspective?: import("./logistics-unified-model").LogisticsPerspective;
  onPerspectiveChange?: (view: import("./logistics-unified-model").LogisticsPerspective) => void;
  tasks?: readonly ProjectTaskDto[];
  active?: boolean;
  busy?: boolean;
  onStageOpen?: (taskId: string, tab?: "task" | "memberships") => void;
  onLogisticsTaskOpen?: (taskId: string, trigger?: HTMLElement) => void;
  onKpiResourceOpen?: (resourceId: string, trigger: HTMLElement, resource?: { name: string; code: string | null }) => void;
  onStageSchedule?: (taskIds: string[]) => void;
  onWbsSchedule?: (request: WbsViewScheduleRequest) => void;
  onWbsOpenEntity?: (dimension: WbsViewDimension, id: string, trigger: HTMLElement) => void;
  onLegacyWorkAreaRequest?: (sequence:number)=>void;
  workAreaOpenRequest?: {id:string;sequence:number;trigger:HTMLElement}|null;
  wbsEntityOpenRequest?: { dimension: WbsViewDimension; id: string; sequence: number; trigger: HTMLElement } | null;
  onWbsEntityRequestHandled?: () => void;
  onResourceSchedule?: (request: ResourceScheduleRequest) => void;
  onOpenAssignment?: (taskId: string, assignmentId: string, resourceId: string, trigger: HTMLElement) => void;
  projectContext?: Pick<ProjectDto, "businessUnit" | "product" | "siteEntity">;
  publicId: string;
  revision: number;
  editable: boolean;
  logistics?: ProjectLogisticsDto;
  onLogisticsMutated: (logistics: ProjectLogisticsDto, project: ProjectDto) => void;
  onRequireRefresh: () => void;
  onNavigateToSchedule?: (filter: {
    taskIds?: string[];
    processIds?: string[];
    equipmentIds?: string[];
    systemIds?: string[];
  }, source?: { snapshotId: string; filters: import("@/contracts/logistics-dashboard").LogisticsDashboardFilterInput }) => void;
  onUnauthorized: () => void;
}

const emptyEquipmentTypes: LogisticsActiveTypeCatalogResponse["data"]["equipmentTypes"] = [];
const emptyAreas: NonNullable<ProcessContextResponse["data"]["projectWorkAreas"]> = [];

export type SubTab = "dashboard" | "unified" | "management" | "processes" | "equipment" | "systems";
type FocusableMasterKind = "process" | "equipment" | "system";

export function ProjectLogisticsManagement({
  kpiSourceRefreshKey = 0, subview, onSubviewChange, onSubviewFocusUnavailable, hideSubviewNavigation = false, perspective, onPerspectiveChange,
  onLegacyWorkAreaRequest, workAreaOpenRequest, wbsEntityOpenRequest, onWbsEntityRequestHandled, onWbsSchedule, onWbsOpenEntity,
  tasks = [], active = true, busy = false, onStageOpen, onStageSchedule, onLogisticsTaskOpen, onResourceSchedule, onOpenAssignment, onKpiResourceOpen,
  publicId,
  revision,
  editable,
  logistics = { processes: [], equipment: [], systems: [] },
  onLogisticsMutated,
  onRequireRefresh,
  onNavigateToSchedule,
  onUnauthorized,
}: ProjectLogisticsManagementProps) {
  const { t, locale, formatNumber } = useI18n();
  const [workareaContext,setWorkareaContext] = useState<ProcessContextResponse["data"]|null>(null);
  const [selectedProcessId, setSelectedProcessId] = useState<string | null>(null);
  const [areaCommand, setAreaCommand] = useState<WorkareaCommand | null>(null);
  const [areaStatus, setAreaStatus] = useState<"loading" | "error" | "ready">("loading");
  const retryAreas = useRef<() => void>(() => {});
  const reportAreaStatus = useCallback((state: typeof areaStatus, retry: () => void) => {
    setAreaStatus(state);
    retryAreas.current = retry;
  }, []);
  const [masterDrill, setMasterDrill] = useState<Parameters<typeof ProjectMasterManagement>[0]["drill"]>(null);
  const drillNumber = useRef(0);
  const [workareaLocked,setWorkareaLocked] = useState(false);
  const [localSubTab, setLocalSubTab] = useState<SubTab>("dashboard");
  const activeSubTab = subview ?? localSubTab;
  const handledAreaDrill = useRef<number | null>(null);
  useEffect(() => {
    if (!workAreaOpenRequest || handledAreaDrill.current === workAreaOpenRequest.sequence) return;
    handledAreaDrill.current = workAreaOpenRequest.sequence;
    const frame = requestAnimationFrame(() => setMasterDrill({
      kind: "workArea", id: workAreaOpenRequest.id, token: ++drillNumber.current, trigger: workAreaOpenRequest.trigger,
    }));
    return () => cancelAnimationFrame(frame);
  }, [workAreaOpenRequest]);
  const unifiedMaster = activeSubTab === "management";
  const embeddedDashboard = hideSubviewNavigation && (activeSubTab === "dashboard" || activeSubTab === "unified");
  const embeddedMaster = hideSubviewNavigation && !embeddedDashboard;
  function setActiveSubTab(view: SubTab) { setLocalSubTab(view); onSubviewChange?.(view); }
  const [kpiOrigin, setKpiOrigin] = useState<{ trigger: HTMLElement; revision: number; kind: KpiMasterKind; id: string } | null>(null);
  const pendingMasterFocus = useRef<{ kind: FocusableMasterKind; id: string; revision: number } | null>(null);
  function returnToKpi() {
    const origin = kpiOrigin;
    pendingMasterFocus.current = null;
    setKpiOrigin(null);
    setActiveSubTab("dashboard");
    requestAnimationFrame(() => {
      if (origin?.revision === revision && isVisibleFocusTarget(origin.trigger)) origin.trigger.focus({ preventScroll: true });
      else {
        const fallback = document.querySelector<HTMLElement>('[data-testid="logistics-kpi-configuration"] summary');
        if (isVisibleFocusTarget(fallback)) fallback.focus({ preventScroll: true });
        else onSubviewFocusUnavailable?.();
      }
    });
  }
  function openKpiMaster(kind: KpiMasterKind, id: string, trigger: HTMLElement, resource?: { name: string; code: string | null }) {
    if (busy || isSubmitting) return;
    if (kind === "resource") { onKpiResourceOpen?.(id, trigger, resource); return; }
    if (kind === "workArea") {
      // Keep the exact Project process selected when opening its WorkArea pane.
      const processId = trigger.dataset.processId;
      if (!processId || !logistics.processes.some(row => row.id === processId)) return;
      setSelectedProcessId(processId);
      pendingMasterFocus.current = { kind: "process", id: processId, revision };
      setKpiOrigin({ trigger, revision, kind: "process", id: processId });
      if (hideSubviewNavigation) {
        setMasterDrill({ kind: "workArea", id, processId, token: ++drillNumber.current, trigger });
        setActiveSubTab("management");
      } else setActiveSubTab("processes");
      return;
    }
    const candidates = kind === "process" ? logistics.processes : kind === "equipment" ? logistics.equipment : kind === "system" ? logistics.systems : null;
    if (!candidates?.some(row => row.id === id)) return;
    setKpiOrigin({ trigger, revision, kind, id });
    const view = kind === "process" ? "processes" : kind === "equipment" ? "equipment" : "systems";
    pendingMasterFocus.current = { kind: kind as FocusableMasterKind, id, revision };
    if (hideSubviewNavigation && (kind === "process" || kind === "equipment")) {
      setMasterDrill({ kind, id, token: ++drillNumber.current, trigger });
      setActiveSubTab("management");
    } else setActiveSubTab(view);
  }

  const [searchQuery, setSearchQuery] = useLogisticsViewState(activeSubTab, "");
  const [processFilter, setProcessFilter] = useLogisticsViewState<string>(activeSubTab, "all");
  const [includeInactive, setIncludeInactive] = useLogisticsViewState(activeSubTab, false);
  const [typeCatalog, setTypeCatalog] = useState<LogisticsActiveTypeCatalogResponse["data"] | null>(null);
  const [typeCatalogState, setTypeCatalogState] = useState<"loading" | "ready" | "error">("loading");
  const masterContextReady = areaStatus === "ready" && workareaContext?.projectRevision === revision;
  const masterTree = useMemo(() => hideSubviewNavigation && unifiedMaster ? buildMasterTree(
    logistics, workareaContext?.projectWorkAreas ?? emptyAreas,
    (typeCatalog?.equipmentTypes ?? emptyEquipmentTypes).map(type => ({ ...type, active: true })), locale, {
      root: t("프로젝트 전체"), unassignedProcess: t("공정 미지정 설비"),
      unassignedArea: t("WorkArea 미지정"), unavailableType: t("설비 유형 확인 필요"),
    },
  ) : null, [hideSubviewNavigation, unifiedMaster, logistics, workareaContext?.projectWorkAreas, typeCatalog, locale, t]);
  const typeCatalogRequest = useRef<AbortController | null>(null);
  const requestTypeCatalog = useCallback(async (controller: AbortController) => {
    const response = await fetch("/api/logistics-catalog/types", { credentials: "same-origin", cache: "no-store", signal: controller.signal });
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok || !isTypeCatalog(body)) throw new Error("invalid catalog");
    return body.data;
  }, []);
  const retryTypeCatalog = useCallback(async () => {
    typeCatalogRequest.current?.abort();
    const controller = new AbortController();
    typeCatalogRequest.current = controller;
    setTypeCatalogState("loading");
    try {
      const data = await requestTypeCatalog(controller);
      if (controller.signal.aborted) return;
      setTypeCatalog(data);
      setTypeCatalogState("ready");
    } catch {
      if (!controller.signal.aborted) setTypeCatalogState("error");
    }
  }, [requestTypeCatalog]);
  useEffect(() => {
    const controller = new AbortController();
    typeCatalogRequest.current = controller;
    void requestTypeCatalog(controller)
      .then((data) => {
        if (controller.signal.aborted) return;
        setTypeCatalog(data);
        setTypeCatalogState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setTypeCatalogState("error");
      });
    return () => controller.abort();
  }, [requestTypeCatalog]);

  const equipmentTypeLabels = useMemo(() => new Map(typeCatalog?.equipmentTypes.map((item) => [item.code, displayName(item, locale)]) ?? []), [typeCatalog, locale]);
  const systemTypeLabels = useMemo(() => new Map(typeCatalog?.systemTypes.map((item) => [item.code, displayName(item, locale)]) ?? []), [typeCatalog, locale]);

  // Catalog resources for assignment picker
  const [catalogResources, setCatalogResources] = useState<ResourceDto[]>([]);
  const [catalogState, setCatalogState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const catalogRequest = useRef<AbortController | null>(null);
  const [catalogKey, setCatalogKey] = useState<string | null>(null);
  const currentCatalogKey = `${publicId}:${revision}`;
  useEffect(() => () => { catalogRequest.current?.abort(); }, [currentCatalogKey, setCatalogResources, setCatalogKey, setCatalogState]);

  // Dialog states
  const [processModal, setProcessModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    target?: ProcessDto;
    parent?: ProcessDto;
  }>({ open: false, mode: "create" });

  const [equipmentModal, setEquipmentModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    target?: EquipmentDto;
    seed?: EquipmentSeed;
  }>({ open: false, mode: "create" });

  const [placement, setPlacement] = useState<{
    action: "addType" | "deleteType" | "linkEquipment" | "unlinkEquipment";
    node: MasterNode; revision: number; catalogRevision: number | undefined;
    trigger: { current: HTMLElement }; value: string;
  } | null>(null);
  const placementPending = useRef(false);
  const [equipmentRolesModal, setEquipmentRolesModal] = useState<{
    open: boolean;
    equipment?: EquipmentDto;
    revision?: number;
  }>({ open: false });

  const [systemModal, setSystemModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    target?: LogisticsSystemDto;
  }>({ open: false, mode: "create" });

  const [systemProcessesModal, setSystemProcessesModal] = useState<{
    open: boolean;
    system?: LogisticsSystemDto;
  }>({ open: false });

  const [systemRolesModal, setSystemRolesModal] = useState<{
    open: boolean;
    system?: LogisticsSystemDto;
    revision?: number;
  }>({ open: false });

  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    open: boolean;
    entityKind: "process" | "equipment" | "system";
    id: string;
    name: string;
  }>({ open: false, entityKind: "process", id: "", name: "" });

  const [sourceImpact, setSourceImpact] = useState<{ revision:number; kind:"equipment"|"system"; id:string; name:string; taskIds:string[]; directTaskCount:number; compatibilityTaskCount:number; apply:()=>Promise<void> }|null>(null);
  const sourcePreviewRequest = useRef<AbortController|null>(null);
  useEffect(() => () => { sourcePreviewRequest.current?.abort(); }, [publicId,revision]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<{ message: string | null; owned: boolean }>({ message: null, owned: true });
  // Only app-owned messages are catalog keys. Server details remain opaque text.
  const setErrorMessage = (message: string | null) => setErrorState({ message, owned: true });
  const errorMessage = errorState.owned ? t(errorState.message) : errorState.message;

  // Fetch catalog resources when needed
  const fetchResourceCatalog = useCallback(async () => {
    catalogRequest.current?.abort();
    const controller = new AbortController();
    catalogRequest.current = controller;

    setCatalogState("loading");
    try {
      const res = await fetch("/api/resources", { credentials: "same-origin", cache: "no-store", signal: controller.signal });
      const body: ResourceCatalogResponse = await res.json();
      if (!res.ok || !Array.isArray(body?.data?.resources) || !body.data.resources.every((resource) => resource && typeof resource.id === "string" && typeof resource.name === "string" && typeof resource.active === "boolean" && (resource.code === null || typeof resource.code === "string"))) throw new Error("catalog");
      if (controller.signal.aborted) return;
      setCatalogResources(body.data.resources);
      setCatalogKey(currentCatalogKey);
      setCatalogState("ready");
    } catch {
      if (!controller.signal.aborted) setCatalogState("error");
    }
  }, [currentCatalogKey, setCatalogResources, setCatalogKey, setCatalogState]);
  const catalogReady = catalogState === "ready" && catalogKey === currentCatalogKey;

  // Lookup maps
  const processById = useMemo(() => {
    const map = new Map<string, ProcessDto>();
    for (const p of logistics.processes) {
      map.set(p.id, p);
    }
    return map;
  }, [logistics.processes]);

  // Filtered collections
  const filteredProcesses = useMemo(() => {
    return logistics.processes.filter((p) => {
      if (kpiOrigin?.revision === revision && kpiOrigin.kind === "process" && kpiOrigin.id === p.id) return true;
      if (!includeInactive && !p.active) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (p.name.toLowerCase().includes(q) || displayName(p, locale).toLowerCase().includes(q)) || p.code.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    });
  }, [logistics.processes, includeInactive, searchQuery, kpiOrigin, revision, locale]);

  const filteredEquipment = useMemo(() => {
    return logistics.equipment.filter((e) => {
      if (kpiOrigin?.revision === revision && kpiOrigin.kind === "equipment" && kpiOrigin.id === e.id) return true;
      if (!includeInactive && !e.active) return false;
      if (processFilter !== "all" && (processFilter === "unassigned" ? e.processId !== null : e.processId !== processFilter)) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
  return (
        (e.name.toLowerCase().includes(q) || displayName(e, locale).toLowerCase().includes(q)) ||
        e.code.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.model.toLowerCase().includes(q) ||
        e.manufacturer.toLowerCase().includes(q)
      );
    });
  }, [logistics.equipment, includeInactive, processFilter, searchQuery, kpiOrigin, revision, locale]);

  const filteredSystems = useMemo(() => {
    return logistics.systems.filter((s) => {
      if (kpiOrigin?.revision === revision && kpiOrigin.kind === "system" && kpiOrigin.id === s.id) return true;
      if (!includeInactive && !s.active) return false;
      if (processFilter !== "all") {
        if (s.scope === "processes" && !s.processIds.includes(processFilter)) return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (s.name.toLowerCase().includes(q) || displayName(s, locale).toLowerCase().includes(q)) || s.code.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
    });
  }, [logistics.systems, includeInactive, processFilter, searchQuery, kpiOrigin, revision, locale]);

  // Navigation changes the visible panel in a parent component. The click-time
  // rAF can fire before that parent's commit, and focus() on a hidden row is a
  // no-op. Hand off only after React commits the exact canonical master row.
  useLayoutEffect(() => {
    const pending = pendingMasterFocus.current;
    if (!pending || !active || !kpiOrigin || pending.revision !== revision ||
        pending.kind !== kpiOrigin.kind || pending.id !== kpiOrigin.id) return;
    const view = pending.kind === "process" ? "processes" : pending.kind === "equipment" ? "equipment" : "systems";
    if (activeSubTab !== view) {
      pendingMasterFocus.current = null; // A newer tab navigation supersedes this handoff.
      return;
    }
    let frame = 0;
    const focusAfterCommit = (attempt: number) => {
      if (pendingMasterFocus.current !== pending || !active) return;
      const target = document.getElementById(`logistics-master-${pending.kind}-${pending.id}`);
      const focused = document.activeElement;
      // A later deliberate focus within the active master panel takes priority.
      if (focused instanceof HTMLElement && focused !== document.body && focused !== kpiOrigin.trigger &&
          isVisibleFocusTarget(focused) && focused !== target) {
        pendingMasterFocus.current = null;
        return;
      }
      if (isVisibleFocusTarget(target)) {
        target.focus({ preventScroll: false });
        if (document.activeElement === target) {
          pendingMasterFocus.current = null;
          return;
        }
      }
      if (attempt < 8) frame = requestAnimationFrame(() => focusAfterCommit(attempt + 1));
      else pendingMasterFocus.current = null;
    };
    frame = requestAnimationFrame(() => focusAfterCommit(0));
    return () => cancelAnimationFrame(frame);
  }, [active, activeSubTab, kpiOrigin, revision, filteredProcesses, filteredEquipment, filteredSystems]);

  // Generic mutation executor
  const executeMutation = async (
    endpoint: string,
    method: "POST" | "PATCH" | "PUT" | "DELETE",
    body?: unknown,
    onUncertain?: () => void,
  ): Promise<boolean> => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await fetch(endpoint, {
        method,
        credentials: "same-origin",
        headers: {
          Origin: window.location.origin,
          "If-Match": `"${revision}"`,
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (res.status === 204) {
        onRequireRefresh();
        return true;
      }

      const json: unknown = await res.json().catch(() => null);

      if (res.ok) {
        const mutation = json as LogisticsMutationResponse;
        if (mutation?.data?.logistics && mutation?.data?.project) {
          onLogisticsMutated(mutation.data.logistics, mutation.data.project);
        } else {
          onRequireRefresh();
          if(onUncertain){onUncertain();return false;}
        }
        return true;
      }

      if (res.status === 401 || res.status === 403) {
        onUnauthorized();
        setErrorMessage("편집 권한이 만료되었습니다. 상단의 편집 잠금 해제를 다시 진행해 주세요.");
      } else if (res.status === 412) {
        const err = json as { error?: { code?: string } };
        if (err?.error?.code === "PROCESS_CATALOG_REVISION_MISMATCH") retryAreas.current();
        setErrorMessage(err?.error?.code === "PROCESS_CATALOG_REVISION_MISMATCH"
          ? "공정 기준정보가 변경되었습니다. WorkArea 목록을 다시 조회하고 연결을 확인한 뒤 저장해 주세요."
          : "다른 사용자에 의해 프로젝트가 갱신되었습니다. 최신 정보를 불러온 뒤 다시 시도해 주세요.");
        onRequireRefresh();
      } else if (res.status === 409) {
        const err = json as { error?: { code?: string; message?: string } };
        const code = err?.error?.code;
        if (code === "PROCESS_CODE_ALREADY_EXISTS") {
          setErrorMessage("이미 동일한 공정 코드가 존재합니다. 다른 코드를 사용해 주세요.");
        } else if (code === "PROCESS_IN_USE") {
          setErrorMessage("하위 공정, 소속 설비 또는 시스템이 매핑되어 있어 삭제할 수 없습니다. 대신 비활성화를 사용해 주세요.");
        } else if (code === "PROCESS_INACTIVE") {
          setErrorMessage("비활성 공정은 새로 지정할 수 없습니다. 다른 공정을 선택해 주세요. 입력한 초안은 유지됩니다.");
        } else if (code === "TARGET_EQUIPMENT_PROCESS_MISMATCH") {
          setErrorMessage("기존 Target 연결로 주 관리 공정을 변경하거나 해제할 수 없습니다. 기존 연결과 입력한 초안은 유지됩니다.");
        } else if (code === "EQUIPMENT_CODE_ALREADY_EXISTS") {
          setErrorMessage("이미 동일한 설비 코드가 존재합니다. 다른 코드를 사용해 주세요.");
        } else if (code === "EQUIPMENT_WORK_AREA_IN_USE") {
          setErrorMessage("기존 Target에서 참조 중인 설비의 WorkArea 연결은 변경할 수 없습니다. 기존 연결과 입력한 초안은 유지됩니다.");
        } else if (code === "EQUIPMENT_IN_USE") {
          setErrorMessage("작업, Issue, 기존 연결 또는 담당 역할에서 사용 중인 설비는 영구 삭제할 수 없습니다.");
        } else if (code === "SYSTEM_CODE_ALREADY_EXISTS") {
          setErrorMessage("이미 동일한 시스템 코드가 존재합니다. 다른 코드를 사용해 주세요.");
        } else if (code === "SYSTEM_IN_USE") {
          setErrorMessage("작업, 기존 연결 또는 담당 역할에서 사용 중인 시스템은 영구 삭제할 수 없습니다.");
        } else if (code === "RESOURCE_INACTIVE") {
          setErrorMessage("비활성화된 리소스는 새로 배정할 수 없습니다.");
        } else if (code === "DEVELOPER_GRADE_REQUIRED") {
          setErrorMessage("개발자 역할을 배정하려면 리소스 관리에서 개발자 등급을 먼저 지정해야 합니다.");

        } else {
          setErrorState({ message: err?.error?.message ?? "요청을 처리할 수 없습니다 (충돌 발생).", owned: !err?.error?.message });
        }
      } else {
        if(res.status>=500)onUncertain?.();
        const err = json as { error?: { message?: string } };
        setErrorState({ message: err?.error?.message ?? "서버 처리 중 오류가 발생했습니다.", owned: !err?.error?.message });
      }
      return false;
    } catch {
      onUncertain?.();
      setErrorMessage("네트워크 연결을 확인한 뒤 다시 시도해 주세요.");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Sub-tab button keyboard navigation
  async function previewInstanceEdit(kind:"equipment"|"system", id:string, name:string, apply:()=>Promise<void>) {
    if (!editable || isSubmitting || busy) return;
    sourcePreviewRequest.current?.abort();
    const controller = new AbortController(); sourcePreviewRequest.current=controller;
    setIsSubmitting(true); setErrorMessage(null);
    try {
      const endpoint = kind === "equipment" ? "equipment" : "systems";
      const response = await fetch(`/api/projects/${encodeURIComponent(publicId)}/logistics/${endpoint}/${encodeURIComponent(id)}/usage`, {credentials:"same-origin",cache:"no-store",signal:controller.signal});
      const body = await response.json();
      const data = body?.data;
      if (!response.ok || data?.projectRevision !== revision || data.kind !== kind || data.entityId !== id || !Array.isArray(data.relatedTasks) || !data.relatedTasks.every((row: {taskId?:unknown}) => typeof row.taskId === "string") || !Number.isSafeInteger(data.directTaskCount) || !Number.isSafeInteger(data.compatibilityTaskCount)) throw new Error();
      if (!controller.signal.aborted) setSourceImpact({revision,kind,id,name,taskIds:data.relatedTasks.map((row:{taskId:string})=>row.taskId),directTaskCount:data.directTaskCount,compatibilityTaskCount:data.compatibilityTaskCount,apply});
    } catch { if (!controller.signal.aborted) {setErrorMessage("원본의 관련 작업을 확인하지 못해 저장을 차단했습니다. 초안은 유지됩니다. 최신 정보를 다시 조회해 주세요.");setSourceImpact(null);} }

    finally{if(sourcePreviewRequest.current===controller)setIsSubmitting(false);}
  }

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, tab: SubTab) => {
    const tabs: SubTab[] = ["dashboard", "unified", "processes", "equipment", "systems"];
    const idx = tabs.indexOf(tab);
    let nextTab: SubTab | null = null;
    if (e.key === "ArrowRight") {
      nextTab = tabs[(idx + 1) % tabs.length];
    } else if (e.key === "ArrowLeft") {
      nextTab = tabs[(idx - 1 + tabs.length) % tabs.length];
    } else if (e.key === "Home") {
      nextTab = tabs[0];
    } else if (e.key === "End") {
      nextTab = tabs[tabs.length - 1];
    }
    if (nextTab) {
      e.preventDefault();
      setActiveSubTab(nextTab);
      const btn = document.getElementById(`subtab-${nextTab}`);
      btn?.focus();
      btn?.scrollIntoView({ inline: "nearest", block: "nearest" });
    }
  };

  const wbsEntityTrigger = useRef<HTMLElement | null>(null);
  const handledWbsRequest = useRef<number | null>(null);
  const wbsCrossRequest = useRef(false);
  const wbsModalObservedOpen = useRef(false);
  const openWbsEntity = useCallback((dimension: WbsViewDimension, id: string, trigger: HTMLElement) => {
    if (!editable || busy || isSubmitting) return;
    wbsEntityTrigger.current = trigger;
    if (dimension === "equipment") { const target = logistics.equipment.find(row => row.id === id); if (target) setEquipmentModal({open:true,mode:"edit",target}); }
    if (dimension === "system") { const target = logistics.systems.find(row => row.id === id); if (target) setSystemModal({open:true,mode:"edit",target}); }
    if (dimension === "process") { const target = logistics.processes.find(row => row.id === id); if (target) setProcessModal({open:true,mode:"edit",target}); }
  }, [editable,busy,isSubmitting,logistics,setEquipmentModal,setSystemModal,setProcessModal]);
  useEffect(() => {
    if (!wbsEntityOpenRequest || handledWbsRequest.current === wbsEntityOpenRequest.sequence || busy || !editable || isSubmitting) return;
    handledWbsRequest.current = wbsEntityOpenRequest.sequence;
    wbsCrossRequest.current = true;
    const { dimension, id } = wbsEntityOpenRequest;
    if (dimension === "process" || dimension === "equipment") setMasterDrill({ kind: dimension, id, token: ++drillNumber.current, trigger: wbsEntityOpenRequest.trigger });
    openWbsEntity(dimension, id, wbsEntityOpenRequest.trigger);
  }, [wbsEntityOpenRequest,busy,editable,isSubmitting,openWbsEntity]);
  useEffect(() => {
    if (processModal.open || equipmentModal.open || systemModal.open) {if(wbsEntityTrigger.current)wbsModalObservedOpen.current=true; return;}
    if (!wbsEntityTrigger.current || !wbsModalObservedOpen.current) return;
    wbsModalObservedOpen.current=false;
    const trigger=wbsEntityTrigger.current; wbsEntityTrigger.current=null;
    if (wbsCrossRequest.current) {wbsCrossRequest.current=false;onWbsEntityRequestHandled?.();}
    else requestAnimationFrame(() => {if (isVisibleFocusTarget(trigger)) trigger.focus({preventScroll:true});});
  }, [processModal.open,equipmentModal.open,systemModal.open,onWbsEntityRequestHandled]);
  function handleMasterAction(action: MasterAction, node: MasterNode, trigger: HTMLElement) {
    if (!editable || busy || isSubmitting || workareaLocked) return;
    setErrorMessage(null);
    const area = placementWorkArea(node);
    const process = node.process ?? logistics.processes.find(item => item.id === area?.processId) ??
      (node.kind === "unassignedArea" ? node.parent?.process : node.parent?.parent?.process);
    switch (action) {
      case "addProcess":
        wbsEntityTrigger.current = trigger;
        setProcessModal({ open: true, mode: "create", parent: node.process });
        break;
      case "editProcess":
      case "editEquipment":
        if (node.process) openWbsEntity("process", node.process.id, trigger);
        if (node.equipment) openWbsEntity("equipment", node.equipment.id, trigger);
        break;
      case "deleteProcess":
      case "deleteEquipment": {
        const subject = node.process ?? node.equipment;
        if (subject) setDeleteConfirmModal({ open: true, entityKind: node.process ? "process" : "equipment", id: subject.id, name: node.label });
        break;
      }
      case "addArea":
      case "editArea":
      case "deleteArea":
        if (process) {
          setSelectedProcessId(process.id);
          setAreaCommand({ action, area, trigger });
        }
        break;
      case "addEquipment":
        wbsEntityTrigger.current = trigger;
        setEquipmentModal({ open: true, mode: "create", seed: {
          processId: process?.id, type: node.type?.code,
          workAreaLinks: area ? [{ processId: area.processId, workAreaId: area.id }] : [],
          path: [process && displayName(process, locale), area && displayName(area, locale), node.type && displayName(node.type, locale)].filter(Boolean).join(" / "),
        } });
        break;
      case "roles":
        if (node.equipment) {
          setEquipmentRolesModal({ open: true, equipment: node.equipment, revision });
          void fetchResourceCatalog();
        }
        break;
      case "addType":
      case "deleteType":
      case "linkEquipment":
      case "unlinkEquipment":
        setPlacement({ action, node, revision, catalogRevision: workareaContext?.processCatalogRevision,
          trigger: { current: trigger }, value: action === "deleteType" ? node.type?.code ?? "" : "" });
        break;
    }
  }

  const placementNode = masterTree?.nodes.get(placement?.node.key ?? "");
  const placementArea = placementWorkArea(placementNode);
  const placementTypeCode = placementNode?.type?.code;
  const placementStale = !!placement && (placement.revision !== revision ||
    placement.catalogRevision !== workareaContext?.processCatalogRevision);
  const sharing = placement?.action === "linkEquipment";
  const placementReady = masterContextReady && workareaContext?.permission === "edit" &&
    !!placementArea?.editable && placementArea.source === "project" && !placementStale &&
    (!sharing || (typeCatalogState === "ready" && !placementNode?.parent?.inactive &&
      !!placementNode?.type?.active && placementArea.equipmentTypes?.some(type =>
        type.active && type.code === placementTypeCode)));
  const [linkCandidates, connectedEquipment] = useMemo(() => {
    const candidates: EquipmentDto[] = [];
    const connected: EquipmentDto[] = [];
    if (sharing && placementArea && placementTypeCode) {
      for (const equipment of logistics.equipment) {
        if (!equipment.active || equipment.equipmentType !== placementTypeCode) continue;
        const usage = masterTree?.equipmentUsage.get(equipment.id);
        if (usage?.paths.some(path => placementWorkArea(path)?.id === placementArea.id)) connected.push(equipment);
        else if (usage?.complete && usage.paths.length < 200) candidates.push(equipment);
      }
    }
    return [candidates, connected];
  }, [logistics.equipment, masterTree, placementArea, placementTypeCode, sharing]);
  const canSavePlacement = !!placement && placementReady && editable && !busy && !isSubmitting && !workareaLocked &&
    (sharing ? linkCandidates.some(item => item.id === placement.value) : placement.action !== "addType" || !!placement.value);

  async function savePlacement(event: FormEvent) {
    event.preventDefault();
    if (!placement || !placementArea || !canSavePlacement || placementPending.current) return;
    const { action, value } = placement;
    const area = placementArea;
    const base = `/api/projects/${encodeURIComponent(publicId)}/logistics`;
    placementPending.current = true;
    try {
      if (action === "addType" || action === "deleteType") {
        const endpoint = `${base}/work-areas/${encodeURIComponent(area.id)}/equipment-types`;
        if (await executeMutation(endpoint, action === "addType" ? "POST" : "DELETE", { code: value })) setPlacement(null);
        return;
      }
      const equipment = action === "unlinkEquipment" ? placementNode?.equipment : linkCandidates.find(item => item.id === value);
      if (!equipment || placement.catalogRevision === undefined) return;
      const existing = equipment.workAreaLinks ?? logistics.equipmentWorkAreas?.filter(link => link.equipmentId === equipment.id)
        .map(({ processId, workAreaId }) => ({ processId, workAreaId }));
      if (!existing) return;
      const matches = (link: { processId: string; workAreaId: string }) =>
        link.processId === area.processId && link.workAreaId === area.id;
      if (existing.some(matches) !== (action === "unlinkEquipment")) return;
      const workAreaLinks = action === "unlinkEquipment" ? existing.filter(link => !matches(link))
        : [...existing, { processId: area.processId, workAreaId: area.id }];
      const ok = await executeMutation(`${base}/equipment/${encodeURIComponent(equipment.id)}`, "PATCH", {
        workAreaLinks, processCatalogRevision: placement.catalogRevision,
      });
      if (ok) {
        setPlacement(null);
        if (action === "unlinkEquipment") {
          setMasterDrill({ kind: "equipment", id: equipment.id, token: ++drillNumber.current, waitForUsage: true });
        }
      }
    } finally {
      placementPending.current = false;
    }
  }

  return (
    <div className={`${styles.logisticsContainer}${embeddedDashboard ? ` ${styles.embeddedDashboard}` : embeddedMaster ? ` ${styles.embeddedMaster}` : ""}`}>
      {!embeddedDashboard && !embeddedMaster ? <div className={styles.headerSection}>
        <div className={styles.headerTitleGroup}>
          <div className={styles.headingRow}>
            <h2 className={styles.headerTitle}>{t("물류 구성")}</h2><span className={styles.wbsNotice}>{t("Gantt WBS와 독립")}</span>
            <ContextHelp label={t("물류 구성 도움말")}>
              <p>{t("프로젝트 내 공정, 설비, 물류 시스템과 담당자를 관리합니다.")}</p>
              <p>{t("물류 공정은 물리적/운영 단위의 물류 흐름이며 Gantt WBS와 독립적으로 관리됩니다.")}</p>
            </ContextHelp>
          </div>
        </div>
        {!editable ? (
          <div className={styles.readonlyNotice}>
            {t("조회 전용 모드입니다. 편집을 수행하려면 작업공간 상단의 '편집 잠금 해제'를 진행해 주세요.")}</div>
        ) : null}
      </div> : null}

      {/* Sub Navigation */}
      <div style={hideSubviewNavigation ? { display: "none" } : undefined} hidden={hideSubviewNavigation} className={styles.subTabList} role="tablist" aria-label={t("물류 구성 세부 영역")}>
        <button
          id="subtab-dashboard"
          className={styles.subTabButton}
          role="tab"
          type="button"
          aria-selected={activeSubTab === "dashboard"}
          aria-controls="panel-dashboard"
          tabIndex={activeSubTab === "dashboard" ? 0 : -1}
          onClick={() => setActiveSubTab("dashboard")}
          onKeyDown={(e) => handleTabKeyDown(e, "dashboard")}
        >
          {t("KPI 대시보드")}</button>
        <button id="subtab-unified" className={styles.subTabButton} role="tab" type="button"
          aria-selected={activeSubTab === "unified"} aria-controls="panel-unified" tabIndex={activeSubTab === "unified" ? 0 : -1}
          onClick={() => setActiveSubTab("unified")} onKeyDown={e => handleTabKeyDown(e, "unified")}>
          {t("통합 조회")}</button>
        <button
          id="subtab-processes"
          className={styles.subTabButton}
          role="tab"
          type="button"
          aria-selected={activeSubTab === "processes"}
          aria-controls="panel-processes"
          tabIndex={activeSubTab === "processes" ? 0 : -1}
          onClick={() => setActiveSubTab("processes")}
          onKeyDown={(e) => handleTabKeyDown(e, "processes")}
        >
          {t("공정 관리")}<span className={styles.countBadge}>{formatNumber(logistics.processes.length)}</span>
        </button>
        <button
          id="subtab-equipment"
          className={styles.subTabButton}
          role="tab"
          type="button"
          aria-selected={activeSubTab === "equipment"}
          aria-controls="panel-equipment"
          tabIndex={activeSubTab === "equipment" ? 0 : -1}
          onClick={() => setActiveSubTab("equipment")}
          onKeyDown={(e) => handleTabKeyDown(e, "equipment")}
        >
          {t("설비 관리")}<span className={styles.countBadge}>{formatNumber(logistics.equipment.length)}</span>
        </button>
        <button
          id="subtab-systems"
          className={styles.subTabButton}
          role="tab"
          type="button"
          aria-selected={activeSubTab === "systems"}
          aria-controls="panel-systems"
          tabIndex={activeSubTab === "systems" ? 0 : -1}
          onClick={() => setActiveSubTab("systems")}
          onKeyDown={(e) => handleTabKeyDown(e, "systems")}
        >
          {t("물류 시스템")}<span className={styles.countBadge}>{formatNumber(logistics.systems.length)}</span>
        </button>

      </div>

      {activeSubTab === "processes" ? <h2>{t("공정 & 작업 구역 관리")}</h2> : null}
      {/* Toolbar (Filters & Actions) - Only for management subtabs */}
      {embeddedMaster && !editable ? <p className={styles.readonlyNotice}>{t("조회 전용 모드입니다. 편집을 수행하려면 작업공간 상단의 '편집 잠금 해제'를 진행해 주세요.")}</p> : null}
      {!unifiedMaster && activeSubTab !== "dashboard" && activeSubTab !== "unified" ? (
        <div className={styles.toolbar} role="toolbar" aria-label={t("물류 필터 및 도구")}>
          <div className={styles.filtersGroup}>
            <label className={styles.masterSearch}><span>{t("검색")}</span><input
              className={styles.searchInput}
              type="search"
              placeholder={t("이름, 코드 또는 ID 검색")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={t("물류 항목 검색")}
            /></label>
            {activeSubTab === "equipment" || activeSubTab === "systems" ? (
              <select
                className={styles.selectInput}
                value={processFilter}
                onChange={(e) => setProcessFilter(e.target.value)}
                aria-label={t("공정 필터")}
              >
                <option value="all">{t("전체 공정")}</option>
                {activeSubTab === "equipment" ? <option value="unassigned">{t("공정 미지정")}</option> : null}
                {logistics.processes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {logisticsName(p, logistics.processes, locale)}
                  </option>
                ))}
              </select>
            ) : null}
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={includeInactive}
                onChange={(e) => setIncludeInactive(e.target.checked)}
              />
              {t("비활성 항목 포함")}</label>
          </div>

          <div className={styles.actionsGroup}>
            {embeddedMaster ? <ContextHelp label={t("물류 구성 도움말")}><p>{t("프로젝트 내 공정, 설비, 물류 시스템과 담당자를 관리합니다.")}</p><p>{t("물류 공정은 물리적/운영 단위의 물류 흐름이며 Gantt WBS와 독립적으로 관리됩니다.")}</p></ContextHelp> : null}
            {activeSubTab === "processes" ? <button type="button" className="secondary-button" disabled={busy || isSubmitting || workareaLocked} onClick={onRequireRefresh}>{t("공정 새로고침")}</button> : null}
            {editable && activeSubTab === "processes" ? (
              <button
                className="primary-button"
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setProcessModal({ open: true, mode: "create" });
                }}
              >
                {t("+ 공정 추가")}</button>
            ) : null}
            {editable && activeSubTab === "equipment" ? (
              <button
                className="primary-button"
                type="button"
                disabled={busy || isSubmitting}
                onClick={() => {
                  setErrorMessage(null);
                  setEquipmentModal({ open: true, mode: "create" });
                }}
              >
                {t("+ 설비 추가")}</button>
            ) : null}
            {editable && activeSubTab === "systems" ? (
              <button
                className="primary-button"
                type="button"
                disabled={busy || isSubmitting}
                onClick={() => {
                  setErrorMessage(null);
                  setSystemModal({ open: true, mode: "create" });
                }}
              >
                {t("+ 시스템 추가")}</button>
            ) : null}
          </div>
        </div>
      ) : null}

      {typeCatalogState === "error" ? (
        <div className={styles.errorBanner} role="alert">
          {t("물류 유형 목록을 불러오지 못했습니다. 유형을 확인하기 전에는 설비/시스템 유형을 저장할 수 없습니다.")}<button className="secondary-button" type="button" onClick={() => void retryTypeCatalog()}>{t("유형 목록 다시 시도")}</button>
        </div>
      ) : null}

      {/* Error Message banner if any */}
      {errorMessage ? (
        <div className={styles.errorBanner} role="alert">
          {errorMessage}
        </div>
      ) : null}

      {kpiOrigin && activeSubTab !== "dashboard" ? <button type="button" className={styles.subTabButton} onClick={returnToKpi}>{t("KPI로 돌아가기")}</button> : null}

      {active && masterTree ? <ProjectMasterManagement publicId={publicId} active editable={editable}
        busy={busy || isSubmitting || workareaLocked || !!placement} logistics={logistics} tree={masterTree}
        catalogReady={typeCatalogState === "ready"}
        drill={masterDrill}
        contextReady={masterContextReady}
        contextError={areaStatus === "error"} onRetry={() => retryAreas.current()}
        onAction={handleMasterAction} /> : null}
      {unifiedMaster && workAreaOpenRequest && !editable ? <button type="button" className="secondary-button" onClick={onWbsEntityRequestHandled}>{t("원래 계층 조회로 돌아가기")}</button> : null}
      {hideSubviewNavigation ? <ProjectWorkareaManagement headless publicId={publicId} revision={revision}
        editable={editable} active={active && unifiedMaster} busy={busy || isSubmitting}
        process={logistics.processes.find(process => process.id === selectedProcessId)}
        onMutated={onLogisticsMutated} onUnauthorized={onUnauthorized} onRequireRefresh={onRequireRefresh}
        onInteractionLocked={setWorkareaLocked} onContextLoaded={setWorkareaContext} onSelectProcess={setSelectedProcessId}
        onLegacyRequest={onLegacyWorkAreaRequest} openRequest={workAreaOpenRequest} onRequestHandled={onWbsEntityRequestHandled}
        command={areaCommand} onCommandHandled={() => setAreaCommand(null)} onContextStatus={reportAreaStatus} /> : null}
      {/* Sub-panel 0: Dashboard */}
      <div
        id="panel-dashboard"
        role="tabpanel"
        aria-labelledby={hideSubviewNavigation ? undefined : "subtab-dashboard"}
        hidden={activeSubTab !== "dashboard"}
      >
        <ProjectLogisticsDashboard
          sourceRefreshKey={kpiSourceRefreshKey}
          busy={busy || isSubmitting}
          logistics={logistics} onOpenTask={onLogisticsTaskOpen} onOpenAssignment={editable ? onOpenAssignment : undefined} onOpenMaster={openKpiMaster}
          tasks={tasks} active={active && activeSubTab === "dashboard"} onStageOpen={onStageOpen} onStageSchedule={onStageSchedule}
          publicId={publicId}
          revision={revision}
          onNavigateToSchedule={onNavigateToSchedule}
        />
      </div>

      <div id="panel-unified" role="tabpanel" aria-labelledby={hideSubviewNavigation ? undefined : "subtab-unified"} hidden={activeSubTab !== "unified"}>
        <ProjectLogisticsUnified perspective={perspective} onPerspectiveChange={onPerspectiveChange} publicId={publicId} revision={revision}
          active={active && activeSubTab === "unified"} busy={busy || isSubmitting} editable={editable}
          logistics={logistics} systemTypeLabels={systemTypeLabels} onWbsSchedule={onWbsSchedule} onWbsOpenEntity={onWbsOpenEntity ?? ((dimension,id,trigger) => { if (["equipment","system","process"].includes(dimension)) openWbsEntity(dimension,id,trigger); })} onOpenTask={onLogisticsTaskOpen} onOpenAssignment={onOpenAssignment}
          onOpenMilestone={taskId => onStageOpen?.(taskId)} onResourceSchedule={onResourceSchedule}
 />
      </div>

      {!hideSubviewNavigation ? <>
      {/* Sub-panel 1: Processes */}
      <div
        id="panel-processes"
        role="tabpanel"
        aria-labelledby={hideSubviewNavigation ? undefined : "subtab-processes"}
        hidden={activeSubTab !== "processes"}
      >
        <div className={styles.tableContainer}>
          <table className={`${styles.dataTable} ${styles.processTable}`}>
            <thead>
              <tr>
                <th>{t("공정명")}</th>
                <th>{t("작업 구역")}</th>
                <th>{t("상위 공정")}</th>
                <th>{t("정렬 순서")}</th>
                <th>{t("상태")}</th>
                {editable ? <th>{t("관리")}</th> : null}
              </tr>
            </thead>
            <tbody>
              {filteredProcesses.length === 0 ? (
                <tr>
                  <td colSpan={editable ? 6 : 5} className={styles.emptyState}>
                    <div className={styles.emptyStateTitle}>{logistics.processes.length ? t("조건에 맞는 공정이 없습니다.") : t("등록된 공정이 없습니다.")}<ContextHelp label={t("공정 등록 도움말")}>{t("공정을 등록하여 물류 설비 및 시스템을 체계적으로 분류하세요.")}</ContextHelp></div>
                  </td>
                </tr>
              ) : (
                filteredProcesses.map((p) => {
                  const parent = p.parentProcessId ? processById.get(p.parentProcessId) : undefined;
                  return (
                    <tr key={p.id} id={`logistics-master-process-${p.id}`} tabIndex={-1} className={!p.active ? styles.inactiveRow : undefined}>
                      <td>
                        <span className={parent ? styles.treeItemLevel1 : styles.treeItemLevel0}>
                          {parent ? "└ " : ""}
                          <strong>{displayName(p, locale).trim() || t("이름 확인 필요")}</strong>
                        </span>
                        <IdentifierDetails identifiers={[{ label: "공정 코드", value: p.code }, { label: "공정 ID", value: p.id }]} />
                      </td>
                      <td><button type="button" className="secondary-button" aria-pressed={selectedProcessId === p.id} disabled={busy || isSubmitting || workareaLocked} onClick={()=>setSelectedProcessId(p.id)}>{t("작업 구역")}{" "}{workareaContext?.projectRevision === revision ? workareaContext.projectWorkAreas?.filter(a=>a.processId===p.id).length ?? "—" : "—"}<span className={styles.srOnly}> {displayName(p, locale)}</span></button></td>
                      <td>{parent ? logisticsName(parent, logistics.processes, locale) : "-"}</td>
                      <td>{formatNumber(p.sortOrder)}</td>
                      <td>
                        <span
                          className={`${styles.badge} ${
                            p.active ? styles.badgeSuccess : styles.badgeInactive
                          }`}
                        >
                          {p.active ? t("활성") : t("비활성")}
                        </span>
                      </td>
                      {editable ? (
                        <td>
                          <div className={styles.actionsGroup}>
                            <button
                              className="secondary-button"
                              type="button"
                              onClick={() => {
                                setErrorMessage(null);
                                setProcessModal({ open: true, mode: "edit", target: p });
                              }}
                            >
                              {t("수정")}</button>
                            <button
                              className="secondary-button"
                              type="button"
                              onClick={() => {
                                setErrorMessage(null);
                                setDeleteConfirmModal({
                                  open: true,
                                  entityKind: "process",
                                  id: p.id,
                                  name: `${displayName(p, locale)} (${p.code})`,
                                });
                              }}
                            >
                              {t("삭제")}</button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {selectedProcessId && !logistics.processes.some(p=>p.id===selectedProcessId)?<p role="status">{t("선택한 공정이 최신 목록에 없습니다. 다른 공정을 선택해 주세요.")}</p>:null}
        <ProjectWorkareaManagement publicId={publicId} revision={revision} editable={editable} active={active && activeSubTab === "processes"} busy={busy || isSubmitting}
          process={logistics.processes.find(p=>p.id===selectedProcessId)} onMutated={onLogisticsMutated} onUnauthorized={onUnauthorized} onRequireRefresh={onRequireRefresh} onInteractionLocked={setWorkareaLocked} onContextLoaded={setWorkareaContext} onSelectProcess={setSelectedProcessId} onLegacyRequest={onLegacyWorkAreaRequest} openRequest={workAreaOpenRequest} onRequestHandled={onWbsEntityRequestHandled}/>
      </div>

      {/* Sub-panel 2: Equipment */}
      <div
        id="panel-equipment"
        role="tabpanel"
        aria-labelledby={hideSubviewNavigation ? undefined : "subtab-equipment"}
        hidden={activeSubTab !== "equipment"}
      >
        <div className={styles.tableContainer}>
          <table className={`${styles.dataTable} ${styles.equipmentTable}`}>
            <thead>
              <tr>
                <th>{t("주 관리 공정")}</th>
                <th>{t("연결 WorkArea")}</th>
                <th>{t("설비명")}</th>
                <th>{t("유형")}</th>
                <th>{t("단위/수량")}</th>
                <th>{t("주 담당자 / 공동 담당자")}</th>

                <th>{t("상태")}</th>
                {editable ? <th>{t("관리")}</th> : null}
              </tr>
            </thead>
            <tbody>
              {filteredEquipment.length === 0 ? (
                <tr>
                  <td colSpan={editable ? 8 : 7} className={styles.emptyState}>
                    <div className={styles.emptyStateTitle}>{t("등록된 설비가 없습니다.")}<ContextHelp label={t("설비 등록 도움말")}>{t("물류 설비를 등록하고 필요에 따라 공정과 담당자를 연결하세요.")}</ContextHelp></div>
                  </td>
                </tr>
              ) : (
                filteredEquipment.map((eq) => {
                  const proc = eq.processId === null ? undefined : processById.get(eq.processId);
                  const primaryRole = eq.resourceRoles.find((r) => r.isPrimary);
                  const otherRoles = eq.resourceRoles.filter((r) => !r.isPrimary);

                  return (
                    <tr key={eq.id} id={`logistics-master-equipment-${eq.id}`} tabIndex={-1} className={!eq.active ? styles.inactiveRow : undefined}>
                      <td>{proc ? logisticsName(proc, logistics.processes, locale) : t(eq.processId === null ? "공정 미지정" : "공정 참조 확인 필요")}</td>
                      <td>{eq.workAreaLinks?.length ? t("{value0}개", {value0: eq.workAreaLinks.length}) : t("미연결")}</td>
                      <td><strong>{displayName(eq, locale).trim() || t("이름 확인 필요")}</strong><IdentifierDetails identifiers={[{ label: "설비 코드", value: eq.code }, { label: "설비 ID", value: eq.id }]} /></td>
                      <td>
                        <span className={`${styles.badge} ${styles.badgeNeutral}`}>
                          {equipmentTypeLabels.get(eq.equipmentType) || t("유형 확인 필요")}
                        </span>
                      </td>
                      <td>
                        {eq.managementUnit === "fleet" ? "Fleet" : "Unit"} ({formatNumber(eq.quantity)}{t("대)")}</td>
                      <td>
                        {primaryRole ? (
                          <span className={`${styles.roleTag} ${styles.roleTagPrimary}`}>
                            ★ {primaryRole.resourceName} ({primaryRole.role})
                            {!primaryRole.active ? t(" · 비활성") : ""}
                          </span>
                        ) : null}
                        {otherRoles.map((r) => (
                          <span key={r.resourceId} className={styles.roleTag}>
                            {r.resourceName} ({r.role})
                            {!r.active ? t(" · 비활성") : ""}
                          </span>
                        ))}
                        {eq.resourceRoles.length === 0 ? (
                          <span style={{ color: "var(--text-muted)" }}>{t("미지정")}</span>
                        ) : null}
                      </td>

                      <td>
                        <span
                          className={`${styles.badge} ${
                            eq.active ? styles.badgeSuccess : styles.badgeInactive
                          }`}
                        >
                          {eq.active ? t("활성") : t("비활성")}
                        </span>
                      </td>
                      {editable ? (
                        <td>
                          <div className={styles.actionsGroup}>
                            <button
                              className="secondary-button"
                              type="button"
                              onClick={() => {
                                setErrorMessage(null);
                                setEquipmentModal({ open: true, mode: "edit", target: eq });
                              }}
                            >
                              {t("수정")}</button>

                            <button
                              className="secondary-button"
                              type="button"
                              onClick={() => {
                                setErrorMessage(null);
                                void fetchResourceCatalog();
                                setEquipmentRolesModal({ open: true, equipment: eq, revision });
                              }}
                            >
                              {t("담당자")}</button>
                            <button
                              className="secondary-button"
                              type="button"
                              onClick={() => {
                                setErrorMessage(null);
                                setDeleteConfirmModal({
                                  open: true,
                                  entityKind: "equipment",
                                  id: eq.id,
                                  name: `${displayName(eq, locale)} (${eq.code})`,
                                });
                              }}
                            >
                              {t("삭제")}</button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      </> : null}
      {/* Sub-panel 3: Systems */}
      <div
        id="panel-systems"
        role="tabpanel"
        aria-labelledby={hideSubviewNavigation ? undefined : "subtab-systems"}
        hidden={activeSubTab !== "systems"}
      >
        <div className={styles.tableContainer}>
          <table className={`${styles.dataTable} ${styles.systemTable}`}>
            <thead>
              <tr>
                <th>{t("시스템명")}</th>
                <th>{t("유형")}</th>

                <th>{t("적용 범위")}</th>
                <th>{t("주 책임자(PI) / 개발자")}</th>

                <th>{t("상태")}</th>
                {editable ? <th>{t("관리")}</th> : null}
              </tr>
            </thead>
            <tbody>
              {filteredSystems.length === 0 ? (
                <tr>
                  <td colSpan={editable ? 6 : 5} className={styles.emptyState}>
                    <div className={styles.emptyStateTitle}>{t("등록된 물류 시스템이 없습니다.")}<ContextHelp label={t("시스템 등록 도움말")}>{t("물류 시스템을 등록하고 공정 범위와 담당자를 관리하세요.")}</ContextHelp></div>
                  </td>
                </tr>
              ) : (
                filteredSystems.map((sys) => {
                  const primaryRole = sys.resourceRoles.find((r) => r.isPrimary);
                  const otherRoles = sys.resourceRoles.filter((r) => !r.isPrimary);

                  return (
                    <tr key={sys.id} id={`logistics-master-system-${sys.id}`} tabIndex={-1} className={!sys.active ? styles.inactiveRow : undefined}>
                      <td><strong>{displayName(sys, locale).trim() || t("이름 확인 필요")}</strong><IdentifierDetails identifiers={[{ label: "시스템 코드", value: sys.code }, { label: "시스템 ID", value: sys.id }, { label: "시스템 유형 코드", value: sys.systemType }]} /></td>
                      <td>
                        <span className={`${styles.badge} ${styles.badgeNeutral}`}>
                          {systemTypeLabels.get(sys.systemType) || t("유형 확인 필요")}
                        </span>
                      </td>

                      <td>
                        {sys.scope === "project" ? (
                          <span className={`${styles.badge} ${styles.badgeSuccess}`}>{t("프로젝트 공통")}</span>
                        ) : (
                          <span>
                            {sys.processIds.map((pid) => {
                              const p = processById.get(pid);
                              return (
                                <span key={pid} className={styles.roleTag}>
                                  {p ? logisticsName(p, logistics.processes, locale) : t("공정 참조 확인 필요")}
                                </span>
                              );
                            })}
                            {sys.processIds.length === 0 ? (
                              <span style={{ color: "var(--text-muted)" }}>{t("미지정")}</span>
                            ) : null}
                          </span>
                        )}
                      </td>
                      <td>
                        {primaryRole ? (
                          <span className={`${styles.roleTag} ${styles.roleTagPrimary}`}>
                            ★ {primaryRole.resourceName} ({primaryRole.role})
                            {!primaryRole.active ? t(" · 비활성") : ""}
                          </span>
                        ) : null}
                        {otherRoles.map((r) => (
                          <span key={r.resourceId} className={styles.roleTag}>
                            {r.resourceName} ({r.role})
                            {!r.active ? t(" · 비활성") : ""}
                          </span>
                        ))}
                        {sys.resourceRoles.length === 0 ? (
                          <span style={{ color: "var(--text-muted)" }}>{t("미지정")}</span>
                        ) : null}
                      </td>

                      <td>
                        <span
                          className={`${styles.badge} ${
                            sys.active ? styles.badgeSuccess : styles.badgeInactive
                          }`}
                        >
                          {sys.active ? t("활성") : t("비활성")}
                        </span>
                      </td>
                      {editable ? (
                        <td>
                          <div className={styles.actionsGroup}>
                            <button
                              className="secondary-button"
                              type="button"
                              onClick={() => {
                                setErrorMessage(null);
                                setSystemModal({ open: true, mode: "edit", target: sys });
                              }}
                            >
                              {t("수정")}</button>
                            {sys.scope === "processes" ? (
                              <button
                                className="secondary-button"
                                type="button"
                                onClick={() => {
                                  setErrorMessage(null);
                                  setSystemProcessesModal({ open: true, system: sys });
                                }}
                              >
                                {t("공정매핑")}</button>
                            ) : null}

                            <button
                              className="secondary-button"
                              type="button"
                              onClick={() => {
                                setErrorMessage(null);
                                void fetchResourceCatalog();
                                setSystemRolesModal({ open: true, system: sys, revision });
                              }}
                            >
                              {t("PI/개발자")}</button>
                            <button
                              className="secondary-button"
                              type="button"
                              onClick={() => {
                                setErrorMessage(null);
                                setDeleteConfirmModal({
                                  open: true,
                                  entityKind: "system",
                                  id: sys.id,
                                  name: `${displayName(sys, locale).trim() || t("이름 확인 필요")} (${sys.code})`,
                                });
                              }}
                            >
                              {t("삭제")}</button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>



      {placement ? <WorkspaceDialog title={t({
        addType: "설비 유형 추가", deleteType: "유형 배치 제거",
        linkEquipment: "기존 설비 공유 연결", unlinkEquipment: "이 구역 연결 해제",
      }[placement.action])} busy={isSubmitting} restoreFocusRef={placement.trigger} controlledEscape
        onClose={() => { if (!isSubmitting) setPlacement(null); }}>
        <form className={`${styles.dialogForm} ${styles.masterPlacement}`} onSubmit={savePlacement}>
          <p className={styles.placementPath}>{sharing ? <strong>{t("연결 대상")} </strong> : null}
            {masterPathLabel(placementNode ?? placement.node)}</p>
          {placement.action === "addType" ? <label className={styles.fieldLabel}>{t("설비 유형")}
            <select className={styles.fieldSelect} value={placement.value} required
              onChange={event => setPlacement({ ...placement, value: event.target.value })}>
              <option value="">{t("선택")}</option>
              {typeCatalog?.equipmentTypes.filter(type => !placement.node.children.some(node => node.type?.code === type.code)).map(type =>
                <option key={type.code} value={type.code}>{displayName(type, locale)}</option>)}
            </select></label> : null}
          {sharing && masterTree ? <EquipmentLinkPicker tree={masterTree} candidates={linkCandidates} connected={connectedEquipment}
            value={placement.value} onSelect={value => setPlacement({ ...placement, value })}
            disabled={!editable || !placementReady || busy || isSubmitting} /> : null}
          {placement.action === "unlinkEquipment" ? <p>{t("연결 해제는 설비 원본이나 수량을 삭제하지 않습니다.")}</p> : null}
          {placementStale ? <p role="alert">{t("기준 정보가 변경되었습니다. 취소 후 사용처를 다시 확인하세요.")}</p> :
            !editable || workareaContext?.permission === "readonly" ? <p role="alert">{t("읽기 전용")}</p> :
            areaStatus === "error" || (sharing && typeCatalogState === "error") ? <p role="alert">{t("설비 사용처를 확인할 수 없습니다.")}</p> :
            !masterContextReady || (sharing && typeCatalogState === "loading") ?
              <p role="status">{t("작업 구역 목록을 확인하는 중이거나 사용할 수 없습니다.")}</p> :
              !placementReady ? <p role="alert">{t("이 구역에는 연결을 변경할 수 없습니다.")}</p> : null}
          {errorMessage ? <p role="alert">{errorMessage}</p> : null}
          <div className={styles.dialogActions}>
            <button className="secondary-button" type="button" disabled={isSubmitting} onClick={() => setPlacement(null)}>{t("취소")}</button>
            <button className="primary-button" type="submit" disabled={!canSavePlacement}>
              {t(isSubmitting ? "저장 중…" : sharing ? "공유 연결" : "확인")}</button>
          </div>
        </form>
      </WorkspaceDialog> : null}
      {/* --- DIALOGS --- */}

      {/* 1. Process Create/Edit Dialog */}
      {processModal.open ? (
        <ProcessDialog
          mode={processModal.mode}
          process={processModal.target}
          parent={processModal.parent}
          manageIdentity={unifiedMaster}
          allProcesses={logistics.processes}
          busy={isSubmitting || busy}
          revision={revision} editable={editable} errorMessage={errorMessage}
          onClose={() => setProcessModal({ open: false, mode: "create" })}
          onSubmit={async (data, markUncertain) => {
            const ok =
              processModal.mode === "create"
                ? await executeMutation(`/api/projects/${encodeURIComponent(publicId)}/logistics/processes`, "POST", data, markUncertain)
                : await executeMutation(
                    `/api/projects/${encodeURIComponent(publicId)}/logistics/processes/${encodeURIComponent(
                      processModal.target!.id,
                    )}`,
                    "PATCH",
                    data, markUncertain,
                  );
            if (ok) setProcessModal({ open: false, mode: "create" });
          }}
        />
      ) : null}

      {/* 2. Equipment Create/Edit Dialog */}
      {equipmentModal.open ? (
        <EquipmentDialog
          mode={equipmentModal.mode}
          equipment={equipmentModal.target}
          seed={equipmentModal.seed}
          manageIdentity={unifiedMaster}
          allProcesses={logistics.processes}
          publicId={publicId}
          revision={revision}
          editable={editable && !busy}
          errorMessage={errorMessage}
          onUnauthorized={onUnauthorized}
          typeOptions={typeCatalog?.equipmentTypes ?? []}
          catalogState={typeCatalogState}
          onRetryTypes={() => void retryTypeCatalog()}
          busy={isSubmitting}
          onClose={() => setEquipmentModal({ open: false, mode: "create" })}
          onSubmit={async (data) => {
            if(equipmentModal.mode === "edit" && equipmentModal.target){
              const entity=equipmentModal.target;
              await previewInstanceEdit("equipment",entity.id,displayName(entity, locale),async()=>{if(await executeMutation(`/api/projects/${encodeURIComponent(publicId)}/logistics/equipment/${encodeURIComponent(entity.id)}`,"PATCH",data)){setSourceImpact(null);setEquipmentModal({open:false,mode:"create"});}});
              return;
            }
            if(await executeMutation(`/api/projects/${encodeURIComponent(publicId)}/logistics/equipment`,"POST",data))setEquipmentModal({open:false,mode:"create"});
          }}
        />
      ) : null}

      {/* 3. Equipment Systems Dialog */}


      {/* 4. Equipment Roles Dialog */}
      {equipmentRolesModal.open && equipmentRolesModal.equipment ? (
        <EquipmentRolesDialog
          equipment={equipmentRolesModal.equipment}
          catalogResources={catalogResources}
          catalogReady={catalogReady && equipmentRolesModal.revision === revision}
          catalogState={equipmentRolesModal.revision !== revision ? "stale" : catalogState}
          onRetry={() => void fetchResourceCatalog()}
          busy={isSubmitting}
          onClose={() => setEquipmentRolesModal({ open: false })}
          onSubmit={async (roles) => {
            if (!editable || !catalogReady || isSubmitting || equipmentRolesModal.revision !== revision) return;
            const ok = await executeMutation(
              `/api/projects/${encodeURIComponent(publicId)}/logistics/equipment/${encodeURIComponent(
                equipmentRolesModal.equipment!.id,
              )}/resource-roles`,
              "PUT",
              { roles },
            );
            if (ok) setEquipmentRolesModal({ open: false });
          }}
        />
      ) : null}

      {/* 5. System Create/Edit Dialog */}
      {systemModal.open ? (
        <SystemDialog
          mode={systemModal.mode}
          system={systemModal.target}
          allProcesses={logistics.processes}
          revision={revision}
          editable={editable && !busy}
          errorMessage={errorMessage}
          typeOptions={typeCatalog?.systemTypes ?? []}
          catalogState={typeCatalogState}
          onRetryTypes={() => void retryTypeCatalog()}
          busy={isSubmitting}
          onClose={() => setSystemModal({ open: false, mode: "create" })}
          onSubmit={async (data) => {
            if(systemModal.mode === "edit" && systemModal.target){
              const entity=systemModal.target;
              await previewInstanceEdit("system",entity.id,displayName(entity, locale),async()=>{if(await executeMutation(`/api/projects/${encodeURIComponent(publicId)}/logistics/systems/${encodeURIComponent(entity.id)}`,"PATCH",data)){setSourceImpact(null);setSystemModal({open:false,mode:"create"});}});
              return;
            }
            if(await executeMutation(`/api/projects/${encodeURIComponent(publicId)}/logistics/systems`,"POST",data))setSystemModal({open:false,mode:"create"});
          }}
        />
      ) : null}

      {/* 6. System Processes Mapping Dialog */}
      {systemProcessesModal.open && systemProcessesModal.system ? (
        <SystemProcessesDialog
          system={systemProcessesModal.system}
          allProcesses={logistics.processes}
          busy={isSubmitting}
          onClose={() => setSystemProcessesModal({ open: false })}
          onSubmit={async (processIds) => {
            const ok = await executeMutation(
              `/api/projects/${encodeURIComponent(publicId)}/logistics/systems/${encodeURIComponent(
                systemProcessesModal.system!.id,
              )}/processes`,
              "PUT",
              { processIds },
            );
            if (ok) setSystemProcessesModal({ open: false });
          }}
        />
      ) : null}

      {/* 7. System Children Coordinated Dialog */}


      {/* 8. System Roles Dialog */}
      {systemRolesModal.open && systemRolesModal.system ? (
        <SystemRolesDialog
          system={systemRolesModal.system}
          catalogResources={catalogResources}
          catalogReady={catalogReady && systemRolesModal.revision === revision}
          catalogState={systemRolesModal.revision !== revision ? "stale" : catalogState}
          onRetry={() => void fetchResourceCatalog()}
          busy={isSubmitting}
          onClose={() => setSystemRolesModal({ open: false })}
          onSubmit={async (roles) => {
            if (!editable || !catalogReady || isSubmitting || systemRolesModal.revision !== revision) return;
            const ok = await executeMutation(
              `/api/projects/${encodeURIComponent(publicId)}/logistics/systems/${encodeURIComponent(
                systemRolesModal.system!.id,
              )}/resource-roles`,
              "PUT",
              { roles },
            );
            if (ok) setSystemRolesModal({ open: false });
          }}
        />
      ) : null}

      {sourceImpact?<WorkspaceDialog title={t("공유 인스턴스 변경 확인")} onClose={()=>{if(!isSubmitting)setSourceImpact(null);}} busy={isSubmitting}>
        <div className={styles.dialogForm}><p>{sourceImpact.name} {t("· 원본 인스턴스를 변경하면 아래 관련 작업에서 같은 변경을 읽습니다. 작업 연결 해제와 원본 수정은 별개입니다.")}</p>
        <IdentifierDetails label={t("변경 대상 식별 정보")} identifiers={[{label:sourceImpact.kind==="equipment"?"설비 원본 ID":"물류 시스템 원본 ID",value:sourceImpact.id}]}/>
        <p>{t("관련 작업")}{" "}{formatNumber(sourceImpact.taskIds.length)}{t("개 · 직접 연결 작업")}{" "}{formatNumber(sourceImpact.directTaskCount)}{t("개 · 기존 연결 작업")}{" "}{formatNumber(sourceImpact.compatibilityTaskCount)}{t("개")}</p>
        <ul>{sourceImpact.taskIds.map(id=><li key={id}>{taskContextLabels(tasks, locale)[id]??t("작업 이름 확인 필요")}<IdentifierDetails identifiers={[{label:"작업 ID",value:id}]}/></li>)}</ul>
        {sourceImpact.revision!==revision?<p role="alert">{t("기준 정보가 변경되었습니다. 취소 후 사용처를 다시 확인하세요.")}</p>:null}
        {errorMessage?<p role="alert">{errorMessage}</p>:null}
        <div className={styles.dialogActions}><button type="button" className="secondary-button" disabled={isSubmitting} onClick={()=>setSourceImpact(null)}>{t("원본 변경 취소")}</button><button type="button" className="primary-button" disabled={isSubmitting||!editable||busy||sourceImpact.revision!==revision} onClick={()=>void sourceImpact.apply()}>{t("공유 사용처 확인 후 원본 저장")}</button></div></div>
      </WorkspaceDialog>:null}
      {/* 9. Delete Confirmation Dialog */}
      {deleteConfirmModal.open ? (
        <WorkspaceDialog
          title={t(deleteConfirmModal.entityKind === "equipment" ? "설비 원본 삭제" : "삭제 확인")}
          busy={isSubmitting}
          onClose={() => setDeleteConfirmModal({ open: false, entityKind: "process", id: "", name: "" })}
        >
          <div className={styles.dialogForm}>
            <p>
              {t("다음 항목을 삭제하시겠습니까?")}<br />
              <strong>{deleteConfirmModal.name}</strong>
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              {t("이 작업은 원본 항목을 삭제합니다. 작업 연결 해제와는 다릅니다. 다른 항목과 연계되어 있거나 사용 중이면 삭제할 수 없으며, 대신 비활성화를 사용해 주세요.")}</p>
            {deleteConfirmModal.entityKind === "equipment" ? <p>{t("원본을 삭제하면 모든 구역에서 이 설비를 사용할 수 없게 됩니다.")}</p> : null}
            {errorMessage ? <p role="alert">{errorMessage}</p> : null}
            <div className={styles.dialogActions}>
              <button
                className="secondary-button"
                type="button"
                disabled={isSubmitting}
                onClick={() => setDeleteConfirmModal({ open: false, entityKind: "process", id: "", name: "" })}
              >
                {t("취소")}</button>
              <button
                className="primary-button"
                type="button"
                style={{ backgroundColor: "var(--status-error)" }}
                disabled={isSubmitting}
                onClick={async () => {
                  let path = "";
                  if (deleteConfirmModal.entityKind === "process") {
                    path = `/api/projects/${encodeURIComponent(publicId)}/logistics/processes/${encodeURIComponent(
                      deleteConfirmModal.id,
                    )}`;
                  } else if (deleteConfirmModal.entityKind === "equipment") {
                    path = `/api/projects/${encodeURIComponent(publicId)}/logistics/equipment/${encodeURIComponent(
                      deleteConfirmModal.id,
                    )}`;
                  } else if (deleteConfirmModal.entityKind === "system") {
                    path = `/api/projects/${encodeURIComponent(publicId)}/logistics/systems/${encodeURIComponent(
                      deleteConfirmModal.id,
                    )}`;
                  }
                  const ok = await executeMutation(path, "DELETE");
                  if (ok) {
                    setDeleteConfirmModal({ open: false, entityKind: "process", id: "", name: "" });
                  }
                }}
              >
                {isSubmitting ? t("삭제 중…") : t("삭제")}
              </button>
            </div>
          </div>
        </WorkspaceDialog>
      ) : null}
    </div>
  );
}

// -------------------------------------------------------------
// Dialog Component Sub-definitions
// -------------------------------------------------------------

function ProcessDialog({
  mode,
  process,
  parent,
  manageIdentity,
  allProcesses,
  busy: pending,
  revision, editable, errorMessage,
  onClose,
  onSubmit,
}: {
  mode: "create" | "edit";
  process?: ProcessDto;
  parent?: ProcessDto;
  manageIdentity?: boolean;
  allProcesses: ProcessDto[];
  busy: boolean;
  revision: number; editable:boolean; errorMessage:string|null;
  onClose: () => void;
  onSubmit: (data: CreateProcessRequest | UpdateProcessRequest, markUncertain:()=>void) => Promise<void>;
}) {
  const { t, locale } = useI18n();
  const [code, setCode] = useState(process?.code ?? "");
  const [name, setName] = useState(process?.name ?? "");
  const [translations, setTranslations] = useState<DisplayNameTranslations>({...process?.translations});
  const [parentProcessId, setParentProcessId] = useState<string>(process?.parentProcessId ?? parent?.id ?? "");
  const [sortOrder, setSortOrder] = useState<number>(process?.sortOrder ?? 0);
  const [active, setActive] = useState<boolean>(process ? process.active : true);
  const [uncertain,setUncertain] = useState(false);
  const [draftRevision] = useState(revision);
  const [discardPrompt,setDiscardPrompt] = useState(false);
  const [initialDraft] = useState(()=>JSON.stringify([code,name,parentProcessId,sortOrder,active,translations]));
  const busy = pending || uncertain || !editable || revision!==draftRevision;
  function requestClose(){if(pending)return;if(JSON.stringify([code,name,parentProcessId,sortOrder,active,translations])!==initialDraft)setDiscardPrompt(true);else onClose();}
  const codeInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const target = mode === "create" || manageIdentity ? nameInputRef.current : codeInputRef.current;
    target?.focus({ preventScroll: true });
  }, [mode, manageIdentity]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy || !name.trim() || (mode === "edit" && !code.trim())) return;

    const common = {
      name: name.trim(),
      ...displayNameTranslationWriteField(process?.translations, translations),
      parentProcessId: parentProcessId || null,
      sortOrder,
      active,
    };
    void onSubmit(mode === "create" ? common : { code: code.trim(), ...common },()=>setUncertain(true));
  };

  const eligibleParents = allProcesses.filter((p) => p.id !== process?.id);

  return (
    <>
    <WorkspaceDialog
      title={mode === "create" ? t("공정 추가") : t("공정 수정")}
      busy={pending}
      onClose={requestClose}
    >
      <form className={styles.dialogForm} onSubmit={handleSubmit}>
        {parent ? <p>{displayName(parent, locale)}</p> : null}
        <div className={styles.formGrid}>
          <TranslationFields value={translations} onChange={setTranslations} disabled={busy} />
          {mode === "edit" && manageIdentity ? <details className={styles.formFieldFull}>
            <summary>{t("식별 정보")}</summary>
            <label className={styles.fieldLabel}>
              {t("공정 코드 *")}<input
                ref={codeInputRef}
                className={styles.fieldInput}
                required
                disabled={busy}
                placeholder={t("예: PROC-01")}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
          </details> : null}
          {mode === "edit" && !manageIdentity ? (
            <label className={styles.fieldLabel}>
              {t("공정 코드 *")}<input
                ref={codeInputRef}
                className={styles.fieldInput}
                required
                disabled={busy}
                placeholder={t("예: PROC-01")}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
          ) : null}
          <label className={styles.fieldLabel}>
            {t("공정명 *")}<input
              ref={nameInputRef}
              className={styles.fieldInput}
              required
              disabled={busy}
              placeholder={t("예: 입고 공정")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className={styles.fieldLabel}>
            {t("상위 공정")}<select
              className={styles.fieldSelect}
              disabled={busy}
              value={parentProcessId}
              onChange={(e) => setParentProcessId(e.target.value)}
            >
              <option value="">{t("(최상위 공정)")}</option>
              {eligibleParents.map((p) => (
                <option key={p.id} value={p.id}>
                  {logisticsName(p, allProcesses, locale)}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.fieldLabel}>
            {t("정렬 순서")}<input
              className={styles.fieldInput}
              type="number"
              disabled={busy}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </label>
          <label className={`${styles.fieldLabel} ${styles.formFieldFull}`}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <input
                type="checkbox"
                disabled={busy}
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              {t("활성 상태 (체크 해제 시 비활성화)")}</span>
          </label>
        </div>
        {errorMessage ? <p role="alert">{errorMessage}</p>:null}
        {revision!==draftRevision || !editable || uncertain ? <p role="alert">{t("최신 정보 또는 편집 권한을 확인해야 합니다. 초안을 보존했으며 저장을 잠갔습니다. 취소한 뒤 다시 열어 주세요.")}</p>:null}
        <div className={styles.dialogActions}>
          <button className="secondary-button" type="button" disabled={pending} onClick={requestClose}>
            {t("취소")}</button>
          <button
            className="primary-button"
            type="submit"
            disabled={busy || !name.trim() || (mode === "edit" && !code.trim())}
          >
            {busy ? t("저장 중…") : t("저장")}
          </button>
        </div>
      </form>
    </WorkspaceDialog>
    {discardPrompt?<WorkspaceDialog title={t("공정 변경 내용 버리기")} onClose={()=>setDiscardPrompt(false)}><p>{t("저장하지 않은 변경 내용이 있습니다.")}</p><div className={styles.dialogActions}><button type="button" className="secondary-button" onClick={()=>setDiscardPrompt(false)}>{t("계속 편집")}</button><button type="button" className="danger-button" onClick={onClose}>{t("변경 내용 버리기")}</button></div></WorkspaceDialog>:null}
    </>
  );
}

type EquipmentSeed = {
  processId?: string; type?: string; path: string;
  workAreaLinks: NonNullable<EquipmentDto["workAreaLinks"]>;
};
function EquipmentDialog({
  mode,
  equipment,
  seed,
  manageIdentity,
  allProcesses,
  typeOptions,
  catalogState,
  onRetryTypes,
  busy: pending,
  publicId, revision, editable, errorMessage, onUnauthorized,
  onClose,
  onSubmit,
}: {
  mode: "create" | "edit";
  equipment?: EquipmentDto;
  seed?: EquipmentSeed;
  manageIdentity?: boolean;
  allProcesses: ProcessDto[];
  typeOptions: { code: string; name: string }[];
  catalogState: "loading" | "ready" | "error";
  onRetryTypes: () => void;
  busy: boolean;
  publicId: string;
  revision: number;
  editable: boolean;
  errorMessage: string | null;
  onUnauthorized: () => void;
  onClose: () => void;
  onSubmit: (data: CreateEquipmentRequest | UpdateEquipmentRequest) => Promise<void>;
}) {
  const { t, locale, formatNumber } = useI18n();
  const [processId, setProcessId] = useState(equipment?.processId ?? seed?.processId ?? "");
  const [code, setCode] = useState(equipment?.code ?? "");
  const [name, setName] = useState(equipment?.name ?? "");
  const [translations, setTranslations] = useState<DisplayNameTranslations>({...equipment?.translations});
  const [equipmentType, setEquipmentType] = useState<EquipmentType>(equipment?.equipmentType ?? seed?.type ?? typeOptions[0]?.code ?? "");
  const [managementUnit, setManagementUnit] = useState<ManagementUnit>(equipment?.managementUnit ?? "unit");
  const [quantity, setQuantity] = useState(equipment?.quantity ?? 1);
  const [manufacturer, setManufacturer] = useState(equipment?.manufacturer ?? "");
  const [model, setModel] = useState(equipment?.model ?? "");
  const [description, setDescription] = useState(equipment?.description ?? "");
  const [active, setActive] = useState(equipment ? equipment.active : true);

  const [draftRevision] = useState(revision);
  const [workAreaLinks, setWorkAreaLinks] = useState<Array<{ processId: string; workAreaId: string }>>(equipment?.workAreaLinks ?? seed?.workAreaLinks ?? []);
  const linkKey = (link: { processId: string; workAreaId: string }) => `${link.processId}:${link.workAreaId}`;
  const selectedLinkKeys = workAreaLinks.map(linkKey);
  const requiredLinkKeys = seed?.workAreaLinks.map(linkKey) ?? [];
  const [context, setContext] = useState<ProcessContextResponse["data"] | null>(null);
  const [contextState, setContextState] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const [discardPrompt, setDiscardPrompt] = useState(false);
  const [initialDraft] = useState(() => JSON.stringify({ processId, code, name, translations, equipmentType, managementUnit, quantity, manufacturer, model, description, active, workAreaLinks: [...selectedLinkKeys].sort() }));
  const dirty = initialDraft !== JSON.stringify({ processId, code, name, translations, equipmentType, managementUnit, quantity, manufacturer, model, description, active, workAreaLinks: [...selectedLinkKeys].sort() });
  const stale = draftRevision !== revision;
  const busy = pending || !editable || stale;
  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch(`/api/projects/${encodeURIComponent(publicId)}/logistics/process-context`, { credentials: "same-origin", cache: "no-store", signal: controller.signal });
        if (response.status === 401 || response.status === 403) onUnauthorized();
        if (!response.ok) throw new Error();
        const result = await response.json() as ProcessContextResponse;
        if (result.data.projectRevision !== draftRevision || (result.data.projectWorkAreas !== undefined && !validProjectWorkareas(result.data.projectWorkAreas)) || !Array.isArray(result.data.workAreas) || !Array.isArray(result.data.occurrences) || !Array.isArray(result.data.mappings)) throw new Error();
        if (!controller.signal.aborted) { setContext(result.data); setContextState("ready"); }
      } catch { if (!controller.signal.aborted) setContextState("error"); }
    })();
    return () => controller.abort();
  }, [publicId, draftRevision, retry, onUnauthorized]);
  function requestClose() {
    if (pending) return;
    if (dirty) setDiscardPrompt(true);
    else onClose();
  }
  const workAreaOptions = context ? projectWorkareaOptions(context, allProcesses, locale) : [];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy || contextState !== "ready" || catalogState !== "ready" || !equipmentType || !context || !code.trim() || !name.trim()) return;
    void onSubmit({
      processId: processId || null,
      workAreaLinks,
      processCatalogRevision: context.processCatalogRevision,
      code: code.trim(),
      name: name.trim(),
      ...displayNameTranslationWriteField(equipment?.translations, translations),
      equipmentType,
      managementUnit,
      quantity,
      manufacturer: manufacturer.trim(),
      model: model.trim(),
      description: description.trim(),
      active,
    });
  };

  return (
    <WorkspaceDialog
      title={mode === "create" ? t(seed?.type ? "신규 설비 등록" : "설비 추가") : t("설비 수정")}
      controlledEscape
      busy={pending}
      onClose={requestClose}
      onEscape={() => discardPrompt ? setDiscardPrompt(false) : requestClose()}
    >
      <form className={`${styles.dialogForm} ${styles.equipmentForm}`} onSubmit={handleSubmit}>
        {seed?.path ? <p>{seed.path}</p> : null}
        {errorMessage ? <p role="alert">{errorMessage}</p> : null}
        {stale ? <p role="alert">{t("프로젝트 정보가 변경되었습니다. 초안을 보존하고 있습니다. 취소 후 다시 열어 최신 정보를 확인해 주세요.")}</p> : !editable ? <p role="alert">{t("편집 권한을 확인해 주세요. 입력한 초안은 유지됩니다.")}</p> : null}
        {discardPrompt ? <div role="alert" className={styles.errorBanner}><p>{t("저장하지 않은 설비 변경을 폐기할까요?")}</p><button className="secondary-button" type="button" autoFocus disabled={pending} onClick={() => setDiscardPrompt(false)}>{t("계속 편집")}</button><button className="secondary-button" type="button" disabled={pending} onClick={onClose}>{t("변경 폐기")}</button></div> : null}
        <div className={styles.formGrid}>
          <TranslationFields value={translations} onChange={setTranslations} disabled={busy} />
          <label className={styles.fieldLabel}>
            {t("주 관리 공정 (선택)")}<select
              className={styles.fieldSelect}
              disabled={busy}
              value={processId}
              onChange={(e) => setProcessId(e.target.value)}
            >
              <option value="">{t("공정 미지정")}</option>
              {allProcesses.filter(p => p.active || p.id === equipment?.processId).map((p) => (
                <option key={p.id} value={p.id}>
                  {logisticsName(p, allProcesses, locale)}
                </option>
              ))}
            </select>
          </label>
          <fieldset className={`${styles.workAreaPicker} ${styles.formFieldFull}`} disabled={busy || contextState !== "ready"}>
            <legend>{t("연결 WorkArea (선택)")}</legend>
            <p className={styles.workAreaHint}>{t("선택")}{" "}{formatNumber(workAreaLinks.length)}{t("개 · 미연결도 정상입니다. 주 관리 공정과 다른 공정의 구역도 연결할 수 있습니다.")}</p>
            <p className={styles.workAreaHint}>{t("연결 해제는 설비 원본이나 수량을 삭제하지 않습니다.")}</p>
            {contextState === "loading" ? <p role="status">{t("WorkArea 목록을 불러오는 중…")}</p> : null}
            {contextState === "error" ? <p role="alert">{t("WorkArea 목록을 확인할 수 없어 저장할 수 없습니다. 초안은 유지됩니다.")}</p> : null}
            {contextState === "ready" ? <>
              <button type="button" className="secondary-button" disabled={busy || workAreaLinks.length <= requiredLinkKeys.length} onClick={() => setWorkAreaLinks(links => links.filter(link => requiredLinkKeys.includes(linkKey(link))))}>{t("전체 연결 해제")}</button>
              <div className={styles.workAreaOptions}>
                {workAreaOptions.filter(area => area.active || selectedLinkKeys.includes(linkKey(area))).map(area => <label key={linkKey(area)} className={styles.workAreaOption}>
                  <input type="checkbox" checked={selectedLinkKeys.includes(linkKey(area))} disabled={busy || requiredLinkKeys.includes(linkKey(area)) || (!area.active && !selectedLinkKeys.includes(linkKey(area)))} onChange={event => setWorkAreaLinks(links => event.target.checked ? [...links.filter(link => link.workAreaId !== area.workAreaId), { processId: area.processId, workAreaId: area.workAreaId }] : links.filter(link => linkKey(link) !== linkKey(area)))} />
                  <span>{displayName(area, locale)} — {area.owner} {manageIdentity ? "" : `· ${area.code}`}{area.active ? "" : t(" (비활성)")}</span>
                </label>)}
                {workAreaLinks.filter(link => !workAreaOptions.some(area => linkKey(area) === linkKey(link))).map(link => <label key={linkKey(link)} className={styles.workAreaOption}><input type="checkbox" checked disabled={busy} onChange={() => setWorkAreaLinks(links => links.filter(value => linkKey(value) !== linkKey(link)))} /><span>{t("확인할 수 없는 WorkArea ·")} {manageIdentity ? "" : `${link.workAreaId} · ${link.processId}`}</span></label>)}
              </div>
              {!workAreaOptions.length && !workAreaLinks.length ? <p>{t("등록된 WorkArea가 없습니다. 미연결 상태로 저장할 수 있습니다.")}</p> : null}
            </> : null}
          </fieldset>
          <button type="button" className="secondary-button" disabled={busy || contextState === "loading"} onClick={() => { setContextState("loading"); setRetry(value => value + 1); }}>{t("WorkArea 목록 다시 조회")}</button>
          <LogisticsTypeField kind="설비" value={equipmentType} existingValue={equipment?.equipmentType} options={typeOptions} state={catalogState} busy={busy} lockSelection={!!seed?.type} maskInactiveCode={manageIdentity} onChange={setEquipmentType} onRetry={onRetryTypes} />
          <label className={styles.fieldLabel}>
            {t("설비 코드 *")}<input
              className={styles.fieldInput}
              required
              autoFocus
              ref={input => { input?.setAttribute("autofocus", ""); }}
              disabled={busy}
              placeholder={t("예: STK-01, AGV-F1")}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
          <label className={styles.fieldLabel}>
            {t("설비명 *")}<input
              className={styles.fieldInput}
              required
              disabled={busy}
              placeholder={t("예: 1번 스토커")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className={styles.fieldLabel}>
            {t("관리 단위")}<select
              className={styles.fieldSelect}
              disabled={busy}
              value={managementUnit}
              onChange={(e) => { const unit = e.target.value as ManagementUnit; setManagementUnit(unit); if (unit === "unit") setQuantity(1); }}
            >
              <option value="unit">{t("단품 (Unit)")}</option>
              <option value="fleet">{t("군집 (Fleet)")}</option>
            </select>
          </label>
          <label className={styles.fieldLabel}>
            {t("수량 (대) · 단품은 1대")}<input
              className={styles.fieldInput}
              type="number"
              min={1}
              step={1}
              required
              disabled={busy || managementUnit === "unit"}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
            />
          </label>
          <label className={styles.fieldLabel}>
            {t("제조사")}<input
              className={styles.fieldInput}
              disabled={busy}
              placeholder={t("제조사명")}
              value={manufacturer}
              onChange={(e) => setManufacturer(e.target.value)}
            />
          </label>
          <label className={styles.fieldLabel}>
            {t("모델명")}<input
              className={styles.fieldInput}
              disabled={busy}
              placeholder={t("모델명")}
              value={model}
              onChange={(e) => setModel(e.target.value)}
            />
          </label>
          <label className={`${styles.fieldLabel} ${styles.formFieldFull}`}>
            {t("설명")}<textarea
              className={styles.fieldTextarea}
              disabled={busy}
              placeholder={t("설비 상세 설명")}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <label className={`${styles.fieldLabel} ${styles.formFieldFull}`}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <input
                type="checkbox"
                disabled={busy}
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              {t("활성 상태 (체크 해제 시 비활성화)")}</span>
          </label>
        </div>
        {!code.trim() || !name.trim() ? <p className={styles.workAreaHint}>{t("저장하려면 설비 코드와 설비명을 입력해 주세요.")}</p> : null}
        <div className={styles.dialogActions}>
          <button className="secondary-button" type="button" disabled={pending} onClick={requestClose}>
            {t("취소")}</button>
          <button className="primary-button" type="submit" disabled={busy || contextState !== "ready" || catalogState !== "ready" || !equipmentType || !code.trim() || !name.trim()}>
            {pending ? t("저장 중…") : catalogState === "error" ? t("유형 조회 실패") : t("저장")}
          </button>
        </div>
      </form>
    </WorkspaceDialog>
  );
}

function EquipmentRolesDialog({
  equipment,
  catalogResources,
  catalogReady,
  catalogState,
  onRetry,
  busy,
  onClose,
  onSubmit,
}: {
  equipment: EquipmentDto;
  catalogResources: ResourceDto[];
  catalogReady: boolean;
  catalogState: "idle" | "loading" | "ready" | "error" | "stale";
  onRetry: () => void;
  busy: boolean;
  onClose: () => void;
  onSubmit: (roles: { resourceId: string; role: EquipmentRole; isPrimary?: boolean }[]) => Promise<void>;
}) {
  const { t, locale } = useI18n();
  const [selectedRoles, setSelectedRoles] = useState<
    Array<{
      resourceId: string;
      role: EquipmentRole;
      isPrimary: boolean;
    }>
  >(() => {
    return equipment.resourceRoles.map((r) => ({
      resourceId: r.resourceId,
      role: r.role,
      isPrimary: r.isPrimary,
    }));
  });

  const [addResourceId, setAddResourceId] = useState("");
  const [addRole, setAddRole] = useState<EquipmentRole>("owner");
  const [addIsPrimary, setAddIsPrimary] = useState(false);

  const resourceById = useMemo(() => {
    const map = new Map<string, ResourceDto>();
    for (const r of catalogResources) {
      map.set(r.id, r);
    }
    return map;
  }, [catalogResources]);

  function selectedIdentity(resourceId: string) {
    const res = resourceById.get(resourceId);
    const canonical = equipment.resourceRoles.find(role => role.resourceId === resourceId);
    const name = catalogReady && res ? res.name : canonical?.resourceName ?? t("등록 정보를 확인할 수 없는 인력");
    const code = catalogReady && res ? res.code : canonical?.resourceCode;
    const duplicateName = catalogReady && res
      ? catalogResources.some(other => other.id !== resourceId && other.name === res.name)
      : canonical && equipment.resourceRoles.some(other => other.resourceId !== resourceId && other.resourceName === canonical.resourceName && selectedRoles.some(selected => selected.resourceId === other.resourceId));
    return { name: duplicateName ? `${name} (${code || resourceId})` : name, code };
  }

  const handleAdd = () => {
    if (busy || !catalogReady) return;
    if (!addResourceId) return;
    const exists = selectedRoles.some((r) => r.resourceId === addResourceId && r.role === addRole);
    if (exists) {
      alert(t("이미 동일한 리소스와 역할 조합이 추가되어 있습니다."));
      return;
    }
    const res = resourceById.get(addResourceId);
    if (res && !res.active) {
      alert(t("비활성화된 리소스는 새로 배정할 수 없습니다."));
      return;
    }

    let next = [...selectedRoles];
    if (addIsPrimary) {
      // primary is only 1
      next = next.map((r) => ({ ...r, isPrimary: false }));
    }
    next.push({
      resourceId: addResourceId,
      role: addRole,
      isPrimary: addIsPrimary,
    });
    setSelectedRoles(next);
    setAddResourceId("");
    setAddIsPrimary(false);
  };

  const handleRemove = (index: number) => {
    if (busy || !catalogReady) return;
    setSelectedRoles(selectedRoles.filter((_, i) => i !== index));
  };

  const handleSetPrimary = (index: number) => {
    if (busy || !catalogReady) return;
    const target = selectedRoles[index];
    if (target.role !== "owner") {
      alert(t("주 담당자(Primary)는 '설비 담당(owner)' 역할에만 지정 가능합니다."));
      return;
    }
    setSelectedRoles(
      selectedRoles.map((r, i) => ({
        ...r,
        isPrimary: i === index ? !r.isPrimary : false,
      })),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy || !catalogReady) return;
    void onSubmit(selectedRoles);
  };

  return (
    <WorkspaceDialog
      title={t("설비 담당자 배정 - {value0}", {value0: displayName(equipment, locale)})}
      busy={busy}
      onClose={onClose}
    >
      <form className={styles.dialogForm} onSubmit={handleSubmit}>
        {!catalogReady ? <div>
          <p role={catalogState === "error" || catalogState === "stale" ? "alert" : "status"}>
            {catalogState === "stale" ? t("프로젝트 정보가 변경되어 이전 배정을 저장할 수 없습니다. 취소 후 담당자 배정을 다시 열어 최신 정보를 확인해 주세요.") : catalogState === "error" ? t("리소스 목록을 불러오지 못했습니다. 기존 배정은 유지되며 최신 목록 확인 전에는 저장할 수 없습니다.") : t("리소스 목록을 불러오는 중…")}
          </p>
          {catalogState === "error" ? <button type="button" className="secondary-button" onClick={onRetry}>{t("리소스 목록 다시 시도")}</button> : null}
        </div> : null}
        <fieldset disabled={busy || !catalogReady} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)" }}>
          {t("리소스 카탈로그에서 인력을 선택하여 설비 담당자(Owner) 또는 참여자(Contributor)로 배정합니다.")}<br />
          {t("주 담당자(★ Primary)는 최대 1명의 Owner에만 지정 가능합니다.")}</p>

        {/* Existing assigned roles */}
        <div style={{ display: "grid", gap: "0.4rem", maxHeight: "200px", overflowY: "auto" }}>
          {selectedRoles.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{t("배정된 담당자가 없습니다.")}</p>
          ) : (
            selectedRoles.map((item, idx) => {
              const res = resourceById.get(item.resourceId);
              const { name: displayName } = selectedIdentity(item.resourceId);
              const isInactive = catalogReady && res ? !res.active : false;

              return (
                <div
                  key={`${item.resourceId}-${item.role}`}
                  data-role-resource-id={item.resourceId}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.45rem 0.65rem",
                    border: "1px solid var(--border-default)",
                    borderRadius: "var(--radius)",
                    background: item.isPrimary ? "var(--action-selected-subtle)" : "var(--surface-panel)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span>
                      {item.isPrimary ? "★ " : ""}
                      <strong>{displayName}</strong> - {item.role === "owner" ? t("설비 담당(Owner)") : t("참여(Contributor)")}
                    </span>
                    {isInactive ? (
                      <span className={`${styles.badge} ${styles.badgeInactive}`}>{t("비활성")}</span>
                    ) : null}
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    {item.role === "owner" ? (
                      <button
                        className="secondary-button"
                        type="button"
                        style={{ fontSize: "0.75rem", padding: "0.2rem 0.5rem" }}
                        onClick={() => handleSetPrimary(idx)}
                      >
                        {item.isPrimary ? t("주 담당 해제") : t("주 담당 지정")}
                      </button>
                    ) : null}
                    <button
                      className="secondary-button"
                      type="button"
                      style={{ fontSize: "0.75rem", padding: "0.2rem 0.5rem", color: "var(--status-error)" }}
                      onClick={() => handleRemove(idx)}
                    >
                      {t("삭제")}</button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add new role section */}
        <div
          style={{
            borderTop: "1px solid var(--border-default)",
            paddingTop: "0.75rem",
            display: "grid",
            gap: "0.5rem",
          }}
        >
          <strong style={{ fontSize: "0.85rem" }}>{t("새 담당자 추가")}</strong>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
            <select
              className={styles.fieldSelect}
              style={{ minWidth: "200px" }}
              value={addResourceId}
              onChange={(e) => setAddResourceId(e.target.value)}
            >
              <option value="">{t("(리소스 선택)")}</option>
              {catalogResources.map((r) => (
                <option key={r.id} value={r.id} disabled={!r.active}>
                  {catalogResources.filter(item => item.name === r.name).length > 1 ? `${r.name} (${r.code ?? r.id})` : r.name} · {t(developerGradeLabel(r.developerGrade))} {!r.active ? t(" · 비활성") : ""}
                </option>
              ))}
            </select>
            <select
              className={styles.fieldSelect}
              value={addRole}
              onChange={(e) => {
                const r = e.target.value as EquipmentRole;
                setAddRole(r);
                if (r !== "owner") setAddIsPrimary(false);
              }}
            >
              <option value="owner">{t("설비 담당 (Owner)")}</option>
              <option value="contributor">{t("참여 (Contributor)")}</option>
            </select>
            {addRole === "owner" ? (
              <label style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "0.85rem" }}>
                <input
                  type="checkbox"
                  checked={addIsPrimary}
                  onChange={(e) => setAddIsPrimary(e.target.checked)}
                />
                {t("주 담당자 (Primary)")}</label>
            ) : null}
            <button
              className="secondary-button"
              type="button"
              disabled={!addResourceId}
              onClick={handleAdd}
            >
              {t("추가")}</button>
          </div>
          <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
            {t("※ 카탈로그에 없는 인력은 리소스 관리 메뉴에서 먼저 등록해야 합니다. Developer는 개발자 등급이 지정된 리소스만 새로 배정할 수 있습니다.")}</span>
        </div>

        </fieldset>
        <section aria-label={t("배정된 인력 식별 정보")} style={{ display: "grid", gap: "0.4rem", minWidth: 0 }}>
          {selectedRoles.map(item => {
            const { name, code } = selectedIdentity(item.resourceId);
            return <IdentifierDetails key={`${item.resourceId}-${item.role}`} label={t("{value0} 식별 정보", {value0: name})} identifiers={[
              { label: "리소스 ID", value: item.resourceId },
              ...(code ? [{ label: "리소스 코드", value: code }] : []),
            ]} />;
          })}
        </section>
        <div className={styles.dialogActions}>
          <button className="secondary-button" type="button" disabled={busy} onClick={onClose}>
            {t("취소")}</button>
          <button className="primary-button" type="submit" disabled={busy || !catalogReady}>
            {busy ? t("저장 중…") : t("저장")}
          </button>
        </div>
      </form>
    </WorkspaceDialog>
  );
}

function SystemDialog({
  mode,
  system,
  allProcesses,
  typeOptions,
  catalogState,
  onRetryTypes,
  revision, editable, errorMessage,
  busy: pending,
  onClose,
  onSubmit,
}: {
  mode: "create" | "edit";
  system?: LogisticsSystemDto;
  allProcesses: ProcessDto[];
  typeOptions: { code: string; name: string }[];
  catalogState: "loading" | "ready" | "error";
  onRetryTypes: () => void;
  revision: number;
  editable: boolean;
  errorMessage: string | null;
  busy: boolean;
  onClose: () => void;
  onSubmit: (data: CreateLogisticsSystemRequest | UpdateLogisticsSystemRequest) => Promise<void>;
}) {
  const { t, locale } = useI18n();
  const [code, setCode] = useState(system?.code ?? "");
  const [name, setName] = useState(system?.name ?? "");
  const [translations, setTranslations] = useState<DisplayNameTranslations>({...system?.translations});
  const [systemType, setSystemType] = useState<LogisticsSystemType>(system?.systemType ?? typeOptions[0]?.code ?? "");
  const [scope, setScope] = useState<SystemScope>(system?.scope ?? "project");
  const [processIds, setProcessIds] = useState<string[]>(system?.processIds ?? []);
  const [vendor, setVendor] = useState(system?.vendor ?? "");
  const [description, setDescription] = useState(system?.description ?? "");
  const [active, setActive] = useState(system ? system.active : true);

  const [draftRevision] = useState(revision);
  const [discardPrompt, setDiscardPrompt] = useState(false);
  const discardTrigger = useRef<HTMLElement | null>(null);
  function continueEditing() {
    setDiscardPrompt(false);
    requestAnimationFrame(() => {
      if (isVisibleFocusTarget(discardTrigger.current)) discardTrigger.current.focus({ preventScroll: true });
    });
  }
  const [initialDraft] = useState(() => JSON.stringify({ code, name, translations, systemType, scope, processIds: [...processIds].sort(), vendor, description, active }));
  const dirty = initialDraft !== JSON.stringify({ code, name, translations, systemType, scope, processIds: [...processIds].sort(), vendor, description, active });
  const stale = draftRevision !== revision;
  const busy = pending || !editable || stale;
  const needsProcesses = scope === "processes" && processIds.length === 0;
  function requestClose() {
    if (pending) return;
    if (dirty) {
      discardTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setDiscardPrompt(true);
    }
    else onClose();
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy || catalogState !== "ready" || !systemType || !code.trim() || !name.trim() || needsProcesses) return;
    void onSubmit({
      code: code.trim(),
      name: name.trim(),
      ...displayNameTranslationWriteField(system?.translations, translations),
      systemType,
      scope,
      processIds: scope === "processes" ? processIds : [],
      vendor: vendor.trim(),
      description: description.trim(),
      active,
    });
  };

  return (
    <WorkspaceDialog
      title={mode === "create" ? t("시스템 추가") : t("시스템 수정")}
      controlledEscape
      busy={pending}
      onClose={requestClose}
      onEscape={() => discardPrompt ? continueEditing() : requestClose()}
    >
      <form className={styles.dialogForm} onSubmit={handleSubmit}>
        {errorMessage ? <p role="alert">{errorMessage}</p> : null}
        {stale ? <p role="alert">{t("프로젝트 정보가 변경되었습니다. 초안을 보존하고 있습니다. 취소 후 다시 열어 최신 정보를 확인해 주세요.")}</p> : !editable ? <p role="alert">{t("편집 권한을 확인해 주세요. 입력한 초안은 유지됩니다.")}</p> : null}
        {discardPrompt ? <div role="alert" className={styles.errorBanner}><p>{t("저장하지 않은 시스템 변경을 폐기할까요?")}</p><button className="secondary-button" type="button" autoFocus ref={button => { button?.focus({ preventScroll: true }); }} disabled={pending} onClick={continueEditing}>{t("계속 편집")}</button><button className="secondary-button" type="button" disabled={pending} onClick={onClose}>{t("변경 폐기")}</button></div> : null}
        <div className={styles.formGrid}>
          <TranslationFields value={translations} onChange={setTranslations} disabled={busy} />
          <label className={styles.fieldLabel}>
            {t("시스템 코드 *")}<input
              className={styles.fieldInput}
              required
              autoFocus
              disabled={busy}
              placeholder={t("예: MCS-01, ACS-01")}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
          <label className={styles.fieldLabel}>
            {t("시스템명 *")}<input
              className={styles.fieldInput}
              required
              disabled={busy}
              placeholder={t("예: 통합 반송 시스템")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <LogisticsTypeField maskInactiveCode kind="시스템" value={systemType} existingValue={system?.systemType} options={typeOptions} state={catalogState} busy={busy} onChange={setSystemType} onRetry={onRetryTypes} />

          <label className={styles.fieldLabel}>
            {t("적용 범위 (Scope) *")}<select
              className={styles.fieldSelect}
              required
              disabled={busy}
              value={scope}
              onChange={(e) => setScope(e.target.value as SystemScope)}
            >
              <option value="project">{t("프로젝트 공통 (Project)")}</option>
              <option value="processes">{t("복수 공정 한정 (Processes)")}</option>
            </select>
          </label>
          {scope === "processes" ? <fieldset className={`${styles.workAreaPicker} ${styles.formFieldFull}`} disabled={busy} aria-describedby="system-process-selection-status">
            <legend>{t("담당 공정 (1개 이상 필수)")}</legend>
            <p id="system-process-selection-status" className={styles.workAreaHint}>{allProcesses.length ? t("선택 {value0}개 · 시스템 관할 범위만 설정하며 Task의 공정은 변경하지 않습니다.", {value0: processIds.length}) : t("등록된 공정이 없습니다. 주 관리 공정을 먼저 등록하거나 프로젝트 공통 범위를 선택해 주세요.")}</p>
            <div className={styles.workAreaOptions}>
              {allProcesses.filter(process => process.active || processIds.includes(process.id)).map(process => <label key={process.id} className={styles.workAreaOption}>
                <input type="checkbox" checked={processIds.includes(process.id)} onChange={event => setProcessIds(ids => event.target.checked ? [...ids, process.id] : ids.filter(id => id !== process.id))} />
                <span>{logisticsName(process, allProcesses, locale)}{process.active ? "" : t(" (비활성 기존 공정)")}</span>
              </label>)}
            </div>
            {needsProcesses && allProcesses.length > 0 ? <p className={styles.workAreaHint}>{t("복수 공정 한정 범위로 저장하려면 담당 공정을 1개 이상 선택해 주세요.")}</p> : null}
          </fieldset> : null}
          <label className={styles.fieldLabel}>
            {t("벤더사")}<input
              className={styles.fieldInput}
              disabled={busy}
              placeholder={t("공급/개발 벤더사")}
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
            />
          </label>
          <label className={`${styles.fieldLabel} ${styles.formFieldFull}`}>
            {t("설명")}<textarea
              className={styles.fieldTextarea}
              disabled={busy}
              placeholder={t("시스템 상세 설명")}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <label className={`${styles.fieldLabel} ${styles.formFieldFull}`}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <input
                type="checkbox"
                disabled={busy}
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              {t("활성 상태 (체크 해제 시 비활성화)")}</span>
          </label>
        </div>
        {!code.trim() || !name.trim() ? <p className={styles.workAreaHint}>{t("저장하려면 시스템 코드와 시스템명을 입력해 주세요.")}</p> : null}
        <div className={styles.dialogActions}>
          <button className="secondary-button" type="button" disabled={pending} onClick={requestClose}>
            {t("취소")}</button>
          <button className="primary-button" type="submit" disabled={busy || catalogState !== "ready" || !systemType || !code.trim() || !name.trim() || needsProcesses}>
            {pending ? t("저장 중…") : catalogState === "error" ? t("유형 조회 실패") : t("저장")}
          </button>
        </div>
      </form>
    </WorkspaceDialog>
  );
}

function SystemProcessesDialog({
  system,
  allProcesses,
  busy,
  onClose,
  onSubmit,
}: {
  system: LogisticsSystemDto;
  allProcesses: ProcessDto[];
  busy: boolean;
  onClose: () => void;
  onSubmit: (processIds: string[]) => Promise<void>;
}) {
  const { t, locale } = useI18n();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set(system.processIds));

  const toggle = (id: string, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedIds(next);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void onSubmit(Array.from(selectedIds));
  };

  return (
    <WorkspaceDialog
      title={t("담당 공정 설정 - {value0}", {value0: displayName(system, locale)})}
      busy={busy}
      onClose={onClose}
    >
      <form className={styles.dialogForm} onSubmit={handleSubmit}>
        <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--text-muted)" }}>
          {t("이 시스템이 관할하는 공정을 다중 선택합니다.")}</p>
        <div style={{ display: "grid", gap: "0.5rem", maxHeight: "280px", overflowY: "auto" }}>
          {allProcesses.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>{t("등록된 공정이 없습니다.")}</p>
          ) : (
            allProcesses.map((p) => (
              <label
                key={p.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.5rem",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius)",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  disabled={busy}
                  checked={selectedIds.has(p.id)}
                  onChange={(e) => toggle(p.id, e.target.checked)}
                />
                <span>
                  <strong>{logisticsName(p, allProcesses, locale)}</strong>
                </span>
              </label>
            ))
          )}
        </div>
        <div className={styles.dialogActions}>
          <button className="secondary-button" type="button" disabled={busy} onClick={onClose}>
            {t("취소")}</button>
          <button className="primary-button" type="submit" disabled={busy}>
            {busy ? t("저장 중…") : t("저장")}
          </button>
        </div>
      </form>
    </WorkspaceDialog>
  );
}

function SystemRolesDialog({
  system,
  catalogResources,
  catalogReady,
  catalogState,
  onRetry,
  busy,
  onClose,
  onSubmit,
}: {
  system: LogisticsSystemDto;
  catalogResources: ResourceDto[];
  catalogReady: boolean;
  catalogState: "idle" | "loading" | "ready" | "error" | "stale";
  onRetry: () => void;
  busy: boolean;
  onClose: () => void;
  onSubmit: (roles: { resourceId: string; role: SystemRole; isPrimary?: boolean }[]) => Promise<void>;
}) {
  const { t, locale } = useI18n();
  const [selectedRoles, setSelectedRoles] = useState<
    Array<{
      resourceId: string;
      role: SystemRole;
      isPrimary: boolean;
    }>
  >(() => {
    return system.resourceRoles.map((r) => ({
      resourceId: r.resourceId,
      role: r.role,
      isPrimary: r.isPrimary,
    }));
  });

  const [addResourceId, setAddResourceId] = useState("");
  const [addRole, setAddRole] = useState<SystemRole>("pi");
  const [addIsPrimary, setAddIsPrimary] = useState(false);

  const resourceById = useMemo(() => {
    const map = new Map<string, ResourceDto>();
    for (const r of catalogResources) {
      map.set(r.id, r);
    }
    return map;
  }, [catalogResources]);

  function selectedIdentity(resourceId: string) {
    const res = resourceById.get(resourceId);
    const canonical = system.resourceRoles.find(role => role.resourceId === resourceId);
    const name = catalogReady && res ? res.name : canonical?.resourceName ?? t("등록 정보를 확인할 수 없는 인력");
    const code = catalogReady && res ? res.code : canonical?.resourceCode;
    const duplicateName = catalogReady && res
      ? catalogResources.some(other => other.id !== resourceId && other.name === res.name)
      : canonical && system.resourceRoles.some(other => other.resourceId !== resourceId && other.resourceName === canonical.resourceName && selectedRoles.some(selected => selected.resourceId === other.resourceId));
    return { name: duplicateName ? `${name} (${code || resourceId})` : name, code };
  }

  const handleAdd = () => {
    if (busy || !catalogReady) return;
    if (!addResourceId) return;
    const exists = selectedRoles.some((r) => r.resourceId === addResourceId && r.role === addRole);
    if (exists) {
      alert(t("이미 동일한 리소스와 역할 조합이 추가되어 있습니다."));
      return;
    }
    const res = resourceById.get(addResourceId);
    if (res && !res.active) {
      alert(t("비활성화된 리소스는 새로 배정할 수 없습니다."));
      return;
    }
    if (addRole === "developer" && !res?.developerGrade) {
      alert(t("개발자 역할을 배정하려면 리소스 관리에서 개발자 등급을 먼저 지정해 주세요."));
      return;
    }

    let next = [...selectedRoles];
    if (addIsPrimary) {
      next = next.map((r) => ({ ...r, isPrimary: false }));
    }
    next.push({
      resourceId: addResourceId,
      role: addRole,
      isPrimary: addIsPrimary,
    });
    setSelectedRoles(next);
    setAddResourceId("");
    setAddIsPrimary(false);
  };

  const handleRemove = (index: number) => {
    if (busy || !catalogReady) return;
    setSelectedRoles(selectedRoles.filter((_, i) => i !== index));
  };

  const handleSetPrimary = (index: number) => {
    if (busy || !catalogReady) return;
    const target = selectedRoles[index];
    if (target.role !== "pi") {
      alert(t("주 책임자(Primary)는 'PI(책임자)' 역할에만 지정 가능합니다."));
      return;
    }
    setSelectedRoles(
      selectedRoles.map((r, i) => ({
        ...r,
        isPrimary: i === index ? !r.isPrimary : false,
      })),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy || !catalogReady) return;
    void onSubmit(selectedRoles);
  };

  return (
    <WorkspaceDialog
      title={t("시스템 PI/개발자 배정 - {value0}", {value0: displayName(system, locale)})}
      busy={busy}
      onClose={onClose}
    >
      <form className={styles.dialogForm} onSubmit={handleSubmit}>
        {!catalogReady ? <div>
          <p role={catalogState === "error" || catalogState === "stale" ? "alert" : "status"}>
            {catalogState === "stale" ? t("프로젝트 정보가 변경되어 이전 배정을 저장할 수 없습니다. 취소 후 담당자 배정을 다시 열어 최신 정보를 확인해 주세요.") : catalogState === "error" ? t("리소스 목록을 불러오지 못했습니다. 기존 배정은 유지되며 최신 목록 확인 전에는 저장할 수 없습니다.") : t("리소스 목록을 불러오는 중…")}
          </p>
          {catalogState === "error" ? <button type="button" className="secondary-button" onClick={onRetry}>{t("리소스 목록 다시 시도")}</button> : null}
        </div> : null}
        <fieldset disabled={busy || !catalogReady} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)" }}>
          {t("리소스 카탈로그에서 인력을 선택하여 시스템 책임자(PI) 또는 개발자(Developer)로 배정합니다.")}<br />
          {t("주 책임자(★ Primary)는 최대 1명의 PI에만 지정 가능합니다.")}</p>

        {/* Existing roles */}
        <div style={{ display: "grid", gap: "0.4rem", maxHeight: "200px", overflowY: "auto" }}>
          {selectedRoles.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{t("배정된 인력이 없습니다.")}</p>
          ) : (
            selectedRoles.map((item, idx) => {
              const res = resourceById.get(item.resourceId);
              const { name: displayName } = selectedIdentity(item.resourceId);
              const gradeText = t(developerGradeLabel(res?.developerGrade));
              const isInactive = catalogReady && res ? !res.active : false;

              return (
                <div
                  key={`${item.resourceId}-${item.role}`}
                  data-role-resource-id={item.resourceId}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.45rem 0.65rem",
                    border: "1px solid var(--border-default)",
                    borderRadius: "var(--radius)",
                    background: item.isPrimary ? "var(--action-selected-subtle)" : "var(--surface-panel)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span>
                      {item.isPrimary ? "★ " : ""}
                      <strong>{displayName}</strong> - {item.role === "pi" ? t("책임자 (PI)") : t("개발자 (Developer) · {value0}", {value0: gradeText})}
                    </span>
                    {isInactive ? (
                      <span className={`${styles.badge} ${styles.badgeInactive}`}>{t("비활성")}</span>
                    ) : null}
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    {item.role === "pi" ? (
                      <button
                        className="secondary-button"
                        type="button"
                        style={{ fontSize: "0.75rem", padding: "0.2rem 0.5rem" }}
                        onClick={() => handleSetPrimary(idx)}
                      >
                        {item.isPrimary ? t("주 책임 해제") : t("주 책임 지정")}
                      </button>
                    ) : null}
                    <button
                      className="secondary-button"
                      type="button"
                      style={{ fontSize: "0.75rem", padding: "0.2rem 0.5rem", color: "var(--status-error)" }}
                      onClick={() => handleRemove(idx)}
                    >
                      {t("삭제")}</button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add role */}
        <div
          style={{
            borderTop: "1px solid var(--border-default)",
            paddingTop: "0.75rem",
            display: "grid",
            gap: "0.5rem",
          }}
        >
          <strong style={{ fontSize: "0.85rem" }}>{t("새 인력 추가")}</strong>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
            <select
              className={styles.fieldSelect}
              style={{ minWidth: "200px" }}
              value={addResourceId}
              onChange={(e) => setAddResourceId(e.target.value)}
            >
              <option value="">{t("(리소스 선택)")}</option>
              {catalogResources.map((r) => (
                <option key={r.id} value={r.id} disabled={!r.active}>
                  {catalogResources.filter(item => item.name === r.name).length > 1 ? `${r.name} (${r.code ?? r.id})` : r.name} {!r.active ? t(" · 비활성") : ""}
                </option>
              ))}
            </select>
            <select
              className={styles.fieldSelect}
              value={addRole}
              onChange={(e) => {
                const r = e.target.value as SystemRole;
                setAddRole(r);
                if (r !== "pi") setAddIsPrimary(false);
              }}
            >
              <option value="pi">{t("책임자 (PI)")}</option>
              <option value="developer">{t("개발자 (Developer)")}</option>
            </select>
            {addRole === "pi" ? (
              <label style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "0.85rem" }}>
                <input
                  type="checkbox"
                  checked={addIsPrimary}
                  onChange={(e) => setAddIsPrimary(e.target.checked)}
                />
                {t("주 책임자 (Primary)")}</label>
            ) : null}
            <button
              className="secondary-button"
              type="button"
              disabled={!addResourceId}
              onClick={handleAdd}
            >
              {t("추가")}</button>
          </div>
          <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
            {t("※ 카탈로그에 없는 인력은 리소스 관리 메뉴에서 먼저 등록해야 합니다.")}</span>
        </div>

        </fieldset>
        <section aria-label={t("배정된 인력 식별 정보")} style={{ display: "grid", gap: "0.4rem", minWidth: 0 }}>
          {selectedRoles.map(item => {
            const { name, code } = selectedIdentity(item.resourceId);
            return <IdentifierDetails key={`${item.resourceId}-${item.role}`} label={t("{value0} 식별 정보", {value0: name})} identifiers={[
              { label: "리소스 ID", value: item.resourceId },
              ...(code ? [{ label: "리소스 코드", value: code }] : []),
            ]} />;
          })}
        </section>
        <div className={styles.dialogActions}>
          <button className="secondary-button" type="button" disabled={busy} onClick={onClose}>
            {t("취소")}</button>
          <button className="primary-button" type="submit" disabled={busy || !catalogReady}>
            {busy ? t("저장 중…") : t("저장")}
          </button>
        </div>
      </form>
    </WorkspaceDialog>
  );
}
