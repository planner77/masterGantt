"use client";

import { flushSync } from "react-dom";
import { scheduleDateOrdinal } from "./schedule-view-scale";
import { useGanttToday } from "./use-gantt-today";
import { localDayOrdinal, MAX_TIMELINE_WIDTH, todayBand } from "./timeline-today";
import { ScheduleViewPanel } from "./schedule-view-panel";
import { ContextHelp } from "@/components/ui/context-help";

import { observeScaleDecoration } from "./scale-decoration-observer";

import { createDensityWheel, densityHeight, densityFontScale, nextDensityLevel, isDensityWheelTarget, densityWheelPointer } from "./gantt-density";

import { createInlineNameSession, type InlineNameSubmitCause } from "./inline-name-session";

import { createViewportCoordinator, type ViewportCoordinator, type ViewportController, type ViewportStamp, type ViewportContext } from "./viewport/viewport-coordinator";
import { copyViewportHandoffSource, createCopyViewportRevocation, type CanonicalMutationRequest } from "./viewport/copy-viewport-continuity";
import { canRestoreLocaleInitColumns, canonicalTaskSortValue, compareCanonicalTaskField, currentLocaleColumns, LOCALE_SORT_EVENT_SOURCE, restoreLocaleSort, type CanonicalSortField, type LocaleSort } from "./viewport/locale-presentation";
import { expectedPresentationOrder, mergePresentationSort, type PresentationSortClause } from "./state-consistency/presentation-sort";
import { createSvarViewportPort } from "./viewport/svar-viewport-port";

import { createCoreActionTrace, traceFingerprint, type TraceContext } from "./diagnostics/core-action-trace";
import { observeCoreTrace, readCoreTraceSample } from "./diagnostics/core-trace-observer";

import {
  Gantt,
  Willow,
  defaultTaskTypes,
  type IApi,
  type IColumnConfig,
  type ITask,
} from "@svar-ui/react-gantt";
import "@svar-ui/react-gantt/all.css";
import { Locale } from "@svar-ui/react-core";
import { weekCalendarInterval, weekCalendarScaleClass, weekCalendarIntervalFromClass, weekTimelineScaleClass } from "./week-calendar-interval";
import { weekTimelineTooltip, type WeekTimelineTooltipData } from "./week-timeline-tooltip";
import { getSvarOverrideWords } from "./svar-override-words";
import { SVAR_LOCALES } from "./svar-locales";
import { useI18n } from "@/lib/i18n/provider";
import { LocaleSelector } from "@/lib/i18n/locale-selector";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import { createTaskMoveGateway } from "./task-move-gateway";
import { filterMilestoneWbsRows, milestoneDateCoordinate, readMilestonePlotGeometry, type MilestonePlotGeometry } from "./milestone-timeline-adapter";
import { canonicalSubtreeImpact } from "../milestones/milestone-timeline-model";
import { MilestoneTimelineLane, type MilestoneTimelineCapability } from "./milestone-timeline-lane";
import type { MilestoneLanePoint } from "./milestone-timeline-lane-model";
import { localDateFromDateOnly, type DateOnly } from "./date-adapter";
import type { PeerViewportRestore, PublicGanttViewportReader } from "./peer-viewport-capture";
import {
  buildChartReorderCommand,
  resolveChartDragIntent,
  resolveChartVerticalDrop,
  type ChartVerticalDrop,
} from "./chart-vertical-dnd";
import {
  buildGanttDayHeaderTooltipDataForDateOnly,
  dateOnlyFromGanttDayScaleClassName,
  ganttDayScaleClassName,
  type GanttDayHeaderTooltipData,
} from "./day-header-tooltip";
import {
  dateOnlyFromGanttWeekScaleClassName,
  formatGanttWeekWorkingDaysLabel,
} from "./week-header-tooltip";
import {
  canEditGridStartDate,
  createGridStartDateCommand,
} from "./grid-start-date-editor";

import { copyTextWithLegacyCommand, writeTextWithCompatibility } from "@/components/clipboard-write";
import { WorkspaceDialog } from "@/components/workspace-dialog";
import feedbackStyles from "@/components/workspace-feedback.module.css";
import { useWorkspaceNotifications } from "@/components/workspace-notifications";
import type {
  ProjectCalendarDto,
  ProjectLinkDto,
  ProjectTaskDto,
  TaskHierarchyCommandRequest,
} from "@/contracts/projects";
import {
  browserLocales,
  formatLocaleDateOnly,
  todayLocalDateString,
} from "@/lib/date-display";
import { formatGanttDayOfMonth } from "@/lib/gantt-scale-format";
import { formatIsoWeek } from "@/lib/iso-week";
import {
  GANTT_CELL_WIDTH,
  minimumTimelineScaleWidthForEnd,
  nextTimelineScaleWidth,
  type GanttScaleMode,
} from "./timeline-range";
import {
  buildProjectTaskHoverTooltipData,
  type ProjectTaskHoverTooltipData,
} from "./task-hover-tooltip";

import {
  createTaskAddGateway,
  createTaskUpdateGateway,
  createLinkAddGateway,
  createLinkDeleteGateway,
  type LocalTaskAddCommand,
  type TaskUpdateEvent,
} from "./command-gateway";
import {
  projectLinksToSvarLinks,
  projectTasksToSvarTasks,
  refreshNativeLocaleInputs,
  translateProjectTaskUpdate,
  normalizeInlineTaskName,
  type ProjectTaskCreateCommand,
  type ProjectTaskUpdateCommand,
} from "./project-task-adapter";
import { createProductConsistency } from "./product-consistency";
import { buildProjection, diffProjection, type CanonicalProjection } from "./canonical-projection";
import { observeProjectionSettled, deliverProjectionReceipt, type ProjectionReceipt } from "./projection-settled";
import { createProjectionObservationScheduler } from "./projection-observation-scheduler";
import { observationAnimationFrame } from "./viewport/observation-animation-frame";
import { registerTaskUrlSnapshot, findTaskContextElement, resolveTaskContextTarget, taskIdFromElement, TASK_TARGET_SELECTOR } from "./task-context-target";
import type { TaskEditorSaveResult } from "./task-editor-model";
import { captureMenuScrollChange } from "./menu-scroll-guard";
import {
  extractCollapsedSummaryIds,
  loadSummaryTogglePreference,
  saveSummaryTogglePreference,
} from "./summary-toggle-preference";
import {
  createHierarchyCommand,
  createPasteCommand,
  taskContextCapabilities,
  type TaskClipboard,
} from "./task-context-menu-model";
import {
  taskHasDependencyLinks,
  taskSubtreeHasDependencyLinks,
  taskSubtreeHasExternalDependencyLinks,
} from "./task-link-scope";
import { wbsClipboardRootIds, normalizeCopySelection, selectTaskGesture, hiddenSelectedCount } from "./task-selection-model";
import { canOpenTaskAsSubtreeRoot, resolveTaskSubtreeScope, taskHierarchyCommandStaysInSubtree } from "./task-subtree-scope";
import { resolveNativeTaskAddIntent, type NativeTaskAddRejectReason, type NativeTaskAddSource } from "./native-task-add-intent";
import { taskStatusFromProgress } from "../../domain/task-status";
import { membershipProjection, membershipDescription } from "./milestone-membership-model";
import { canCreateSchedulingLink, MIXED_LINK_EXPLANATION, completedMilestoneEndpoint, COMPLETED_LINK_EXPLANATION } from "./relation-editor-model";
import { RelationContextMenu } from "./relation-context-menu";
import type { DependencyType } from "../../contracts/projects";
import "./task-context-menu.css";
import "./gantt-scale-toolbar.css";


interface CopySelectionContextValue {
  tasksById: ReadonlyMap<string, ProjectTaskDto>;
  selectedTaskIds: readonly string[];
  onStageOpen: (id: string) => void;
  stageLocked: boolean;
  stageMembership: ReturnType<typeof membershipProjection>["membership"];
  onGesture: (id: string, gesture: "single" | "toggle" | "range") => void;
}
const CopySelectionContext = createContext<CopySelectionContextValue | null>(null);

/** Stable public Grid renderer reads React context, never mutable refs. */
function ProjectTaskSelectionCell({ row }: { row: Record<string, unknown> }) {
  const { t } = useI18n();
    const context = useContext(CopySelectionContext);
    if (!context) return null;
    const id = String(row.id);
    // Keep Grid focus/selection handlers out of native label activation. In
    // particular, Grid's mousedown focus can scroll a touch target before click.
    return <label className="project-copy-selection-hitarea"
      onPointerDown={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}>
      <input type="checkbox" data-copy-selection={id}
        aria-label={t("{name} 복사 대상으로 선택", { name: context.tasksById.get(id)?.name ?? String(row.text ?? t("작업")) })}
        checked={context.selectedTaskIds.includes(id)}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => context.onGesture(id, (event.nativeEvent as MouseEvent).shiftKey ? "range" : "toggle")}
        onKeyDown={(event) => {
          if (!(event.ctrlKey || event.metaKey) && event.key !== "Escape" && event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) event.stopPropagation();
        }} />
    </label>;
}

function ProjectStageCell({ row }: { row: Record<string, unknown> }) {
  const { t } = useI18n();
  const context = useContext(CopySelectionContext);
  if (!context) return null;
  const task = context.tasksById.get(String(row.id));
  if (!task || task.type === "milestone") return <span>—</span>;
  const tasks = [...context.tasksById.values()];
  const membership = context.stageMembership.get(task.taskId);
  const target = tasks.find((candidate) => candidate.taskId === membership?.effectiveMilestoneTaskId);
  const source = tasks.find((candidate) => candidate.taskId === membership?.inheritedFromTaskId);
  const detail = `${membershipDescription(task, tasks, membership, t)}${target ? ` · ${target.externalId} · ${target.taskId}` : ""}${source ? ` · ${t("출처")} ${source.externalId} · ${source.taskId}` : ""}`;
  return <button type="button" className="project-stage-membership-cell" disabled={context.stageLocked} title={detail} aria-label={`${task.name} Milestone: ${detail}`} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); context.onStageOpen(task.taskId); }}>{target?.name ?? t("미지정")}{target ? membership?.inheritedFromTaskId ? t(" · 상속") : t(" · 직접") : ""}</button>;
}

export type ProjectGridDataColumnId =
  | "text"
  | "externalId"
  | "projectStart"
  | "projectDuration"
  | "baselineStart"
  | "baselineEnd"
  | "milestoneStage";

export type ProjectGridColumnVisibility = Record<ProjectGridDataColumnId, boolean>;
let nextApiInstanceId = 1;
const projectTaskTypes = [...defaultTaskTypes, { id: "summary-container", label: "요약 작업 (일정 미산정)" }];

type MenuPosition = Readonly<{ left: number; top: number }>;
type TaskMenuState = MenuPosition & Readonly<{ taskId: string }>;
type TaskSubmenuName = "Add" | "Convert to" | "Paste" | "Move";
type TaskSubmenuState = Readonly<{ name: TaskSubmenuName; placement: "right" | "left" | "drilldown"; left: number; top: number ;
}>;
type DayHeaderTooltipState = Readonly<{
  data: GanttDayHeaderTooltipData;
  left: number;
  top: number;
  anchorTop: number;
}>;
type WeekHeaderTooltipState = Readonly<{
  data: WeekTimelineTooltipData;
  left: number;
  top: number;
  anchorTop: number;
}>;
type TaskHoverTooltipState = Readonly<{
  taskId: string;
  data: ProjectTaskHoverTooltipData;
  left: number;
  top: number;
}>;

function TaskHoverTooltipLayer({
  rootReference,
  tasks,
  locales,
}: {
  readonly rootReference: Readonly<{ current: HTMLDivElement | null }>;
  readonly tasks: readonly ProjectTaskDto[];
  readonly locales: Intl.LocalesArgument;
}) {
  const { t } = useI18n();
  const [tooltip, setTooltip] = useState<TaskHoverTooltipState | null>(null);

  useEffect(() => {
    const root = rootReference.current;
    if (!root) return;
    const tasksById = new Map(tasks.map((task) => [task.taskId, task]));

    const close = () => setTooltip(null);
    const move = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) {
        close();
        return;
      }
      const target = event.target.closest<HTMLElement>(TASK_TARGET_SELECTOR);
      if (!target || !root.contains(target)) {
        close();
        return;
      }
      const taskId = taskIdFromElement(target);
      const canonicalTask = taskId ? tasksById.get(taskId) : undefined;
      if (!taskId || !canonicalTask) {
        close();
        return;
      }

      const rect = target.getBoundingClientRect();
      const width = Math.min(384, Math.max(0, window.innerWidth - 16));
      const halfWidth = width / 2;
      const left = Math.max(
        8 + halfWidth,
        Math.min(rect.left + rect.width / 2, window.innerWidth - 8 - halfWidth),
      );
      const estimatedHeight = 64;
      const below = rect.bottom + 8;
      const top = below + estimatedHeight <= window.innerHeight - 8
        ? below
        : Math.max(8, rect.top - estimatedHeight - 8);
      const data = buildProjectTaskHoverTooltipData(canonicalTask, locales);

      setTooltip((current) =>
        current?.taskId === taskId &&
        current.left === left &&
        current.top === top &&
        current.data.name === data.name &&
        current.data.start === data.start &&
        current.data.end === data.end
          ? current
          : { taskId, data, left, top },
      );
    };

    root.addEventListener("mousemove", move);
    root.addEventListener("mouseleave", close);
    root.addEventListener("focusin", close);
    root.addEventListener("scroll", close, true);
    return () => {
      root.removeEventListener("mousemove", move);
      root.removeEventListener("mouseleave", close);
      root.removeEventListener("focusin", close);
      root.removeEventListener("scroll", close, true);
    };
  }, [rootReference, tasks, locales]);

  if (!tooltip) return null;
  return (
    <div
      className="project-task-hover-tooltip"
      role="tooltip"
      style={{ left: tooltip.left, top: tooltip.top }}
    >
      <div className="project-task-hover-tooltip-content">
        <span className="project-task-hover-tooltip-name">{tooltip.data.name}</span>
        <span className="project-task-hover-tooltip-dates">{t("시작일: {start} · 종료일: {end}", { start: tooltip.data.start, end: tooltip.data.end })}</span>
      </div>
    </div>
  );
}
type StartDatePickerState = Readonly<{
  taskId: string;
  revision: number;
  value: string;
  left: number;
  top: number;
  width: number;
}>;

function fullscreenShortcutBlocked(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="menu"], dialog, [role="dialog"]'));
}



interface ProjectGanttProps {
  readonly operationNotice?: ReactNode;
  readonly milestoneTimeline?: MilestoneTimelineCapability;
  readonly onSelectionChange?: (ids: readonly string[]) => void;
  readonly selectionRestore?: {
    generation: number;
    ids: readonly string[];
  } | null;
  readonly viewVisible?: boolean;
  readonly viewportContinuityKey?: string;
  readonly peerViewportRestore?: PeerViewportRestore | null;
  /** Read SVAR's public viewport synchronously while the schedule is visible. */
  readonly onViewportController?: (controller: ViewportController | null) => void;
  readonly onPublicViewportReader?: (reader: PublicGanttViewportReader | null) => void;
  readonly calendar: ProjectCalendarDto;
  readonly editable: boolean;
  readonly mutationLocked: boolean;
  readonly mutationPending?: boolean;
  readonly mutationRequest?: CanonicalMutationRequest | null;
  readonly canonicalRecoveryBlocked?: boolean;
  readonly onCanonicalSyncFailure: () => void;
  readonly links: readonly ProjectLinkDto[];
  readonly onTaskAddRejected: (reason: NativeTaskAddRejectReason) => void;
  readonly onTaskCreate: (command: ProjectTaskCreateCommand) => void;
  readonly onTaskCommand: (command: ProjectTaskUpdateCommand, expectedRevision?: number, options?: { readonly successFeedback: "deferred" }) => Promise<TaskEditorSaveResult>;
  readonly onTaskHierarchyCommand: (command: TaskHierarchyCommandRequest, trigger?: HTMLElement) => void;
  readonly onTaskEditorOpen: (taskId: string, initialTab?: "task" | "memberships") => void;
  readonly onTaskOpenAsRoot: (taskId: string) => void;
  readonly onTaskDeleteRequest: (taskId: string, trigger: HTMLElement | null) => void;
  readonly onRelationEditorOpen?: (linkId: string) => void;
  readonly onLinkCreate: (sourceTaskId: string, targetTaskId: string) => void;
  readonly onLinkUpdate?: (linkId: string, patch: { type: DependencyType; lag: number }) => Promise<boolean>;
  readonly onLinkDelete: (linkId: string) => void;
  readonly columnVisibility: ProjectGridColumnVisibility;
  readonly onColumnVisibilityChange: (columnId: ProjectGridDataColumnId) => void;
  readonly tasks: readonly ProjectTaskDto[];
  readonly projectRevision: number;
  readonly visibleTaskIds?: readonly string[] | null;
  readonly filterActive?: boolean;
  readonly matchingTaskIds?: readonly string[] | null;
  readonly selectionBoundaryKey?: string;
  readonly viewRootTaskId?: string | null;
  readonly projectPublicId?: string;
}

const EMPTY_PRESENTATION_SORT: readonly PresentationSortClause[] = Object.freeze([]);
const baseProjectColumns: IColumnConfig[] = [
  { id: "text", header: "작업", width: 180, flexgrow: 1, sort: true },
  { id: "externalId", header: "외부 ID", width: 108, getter: (task) => task.externalId ?? "—" },
  // Do not use Core's `start`/`duration` IDs here: they install their own
  // calendar-day templates. These display-only IDs preserve the project's
  // localized local-date and canonical working-day duration contract.
  { id: "projectStart", header: "시작", width: 104, align: "center" },
  { id: "projectDuration", header: "기간", width: 56, align: "center" },
  { id: "baselineStart", header: "기준 시작", width: 104, align: "center", getter: (task) => typeof task.baselineStart === "string" ? formatLocaleDateOnly(task.baselineStart, browserLocales()) : "—" },
  { id: "milestoneStage", header: "Milestone", width: 180, cell: ProjectStageCell },
  { id: "baselineEnd", header: "기준 종료", width: 104, align: "center", getter: (task) => typeof task.baselineEnd === "string" ? formatLocaleDateOnly(task.baselineEnd, browserLocales()) : "—" },
  // The Core recognizes this documented ID and renders its native header/row
  // plus controls. Their `add-task` event is intercepted below.
  { id: "add-task", header: "작업 추가", width: 37, align: "center" },
];

const dataColumns: ReadonlyArray<Readonly<{ id: ProjectGridDataColumnId; label: string }>> = [
  { id: "text", label: "작업" },
  { id: "externalId", label: "외부 ID" },
  { id: "projectStart", label: "시작" },
  { id: "projectDuration", label: "기간" },
  { id: "baselineStart", label: "기준 시작" },
  { id: "milestoneStage", label: "Milestone" },
  { id: "baselineEnd", label: "기준 종료" },
];

function emptyWorkspaceRange(): { start: Date; end: Date } {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 14);
  return { start, end };
}

function todayDateOnly(): string {
  return todayLocalDateString();
}

function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function clampMenuPosition(left: number, top: number, width: number, height: number): MenuPosition {
  const inset = 8;
  return {
    left: Math.max(inset, Math.min(left, window.innerWidth - width - inset)),
    top: Math.max(inset, Math.min(top, window.innerHeight - height - inset)),
  };
}

/** Browser-only renderer; normal canonical snapshots keep this SVAR instance mounted. */
export function ProjectGantt({
  operationNotice,
  viewVisible: projectViewVisible = true, viewportContinuityKey = "", peerViewportRestore = null,
  onPublicViewportReader,
  milestoneTimeline,
  calendar,
  editable: projectEditable,
  onSelectionChange,
  selectionRestore,
  mutationLocked: projectMutationLocked, mutationPending = false, mutationRequest = null, canonicalRecoveryBlocked = false,
  onCanonicalSyncFailure,
  links,
  onTaskAddRejected,
  onTaskCreate,
  onTaskCommand,
  onTaskHierarchyCommand,
  onTaskEditorOpen,
  onTaskOpenAsRoot,
  onTaskDeleteRequest,
  onRelationEditorOpen,
  onLinkCreate,
  onLinkUpdate,
  onLinkDelete,
  columnVisibility,
  onColumnVisibilityChange,
  tasks,
  onViewportController,
  projectRevision,
  visibleTaskIds = null,
  filterActive = false,
  matchingTaskIds = null,
  selectionBoundaryKey = "",
  viewRootTaskId = null,
  projectPublicId,
}: ProjectGanttProps) {
  const { locale, overrides, t, formatLocale: locales } = useI18n();
  const [scheduleView, setScheduleView] = useState<"wbs" | "resource" | "equipment">("wbs");
  const [scheduleStatusContainer, setScheduleStatusContainer] = useState<HTMLDivElement | null>(null);
  const scheduleViewReference = useRef(scheduleView);
  const viewVisible = projectViewVisible && scheduleView === "wbs";
  const editable = projectEditable && scheduleView === "wbs";
  const mutationLocked = projectMutationLocked || scheduleView !== "wbs";
  useLayoutEffect(() => { scheduleViewReference.current = scheduleView; }, [scheduleView]);
  const ganttWords = useMemo(() => getSvarOverrideWords(locale, overrides), [locale, overrides]);
  const nativeLocaleReference = useRef({ locale, words: ganttWords });
  const localeSortIntentReference = useRef(0);
  const presentationSortReference = useRef<{ api: IApi | null; active: readonly PresentationSortClause[]; effective: readonly PresentationSortClause[] }>({ api: null, active: [], effective: [] });
  const { notify } = useWorkspaceNotifications();
  const [density, setDensity] = useState({ level: 0, coarse: false });
  const ganttCellHeight = densityHeight(density.level, density.coarse);
  const densityReference = useRef(density);
  const densityBlockedReference = useRef(false);
  useLayoutEffect(() => {
    densityBlockedReference.current = projectMutationLocked || mutationPending || canonicalRecoveryBlocked;
  }, [projectMutationLocked, mutationPending, canonicalRecoveryBlocked]);
  const pendingDensityAnchor = useRef<{ rowId: string; offset: number; left: number; source: ViewportStamp } | null>(null);
  const apiReference = useRef<IApi | null>(null);
  const readScheduleApi = useCallback(() => apiReference.current, []);
  const projectionReceiptGeneration = useRef(0);
  const projectionObservationAttempt = useRef(0);
  const requestProjectionObservationReference = useRef<(() => void) | null>(null);
  const projectionReceiptReference = useRef<ProjectionReceipt | null>(null);
  const currentMutationRequestReference = useRef(mutationRequest);
  const consumedCopyViewportReference = useRef<string | null>(null);
  const copyViewportRevocationReference = useRef<{ requestId: string; lease: ReturnType<typeof createCopyViewportRevocation> } | null>(null);
  const readCopyEnvironment = useCallback(() => ({ width: window.innerWidth, height: window.innerHeight, fullscreen: document.fullscreenElement !== null }), []);
  useLayoutEffect(() => { currentMutationRequestReference.current = mutationRequest; }, [mutationRequest]);
  useLayoutEffect(() => {
    // A visible-session receipt cannot prove rows/layout after a hidden peer
    // view. Revoke it before return commands can pin an older generation.
    projectionReceiptReference.current = null;
  }, [viewVisible]);
  const mutationTicketReference = useRef<import("./canonical-recovery").MutationTicket | null>(null);
  const consistencyReference = useRef<ReturnType<typeof createProductConsistency> | null>(null);
  const consistencyBlockedReference = useRef(false);
  useLayoutEffect(() => { consistencyBlockedReference.current = mutationPending || canonicalRecoveryBlocked; }, [mutationPending, canonicalRecoveryBlocked]);
  const viewportCoordinatorReference = useRef<ViewportCoordinator | null>(null);
  const viewportPortReference = useRef<ReturnType<typeof createSvarViewportPort> | null>(null);
  const [timelinePreview, setTimelinePreview] = useState(false);
  const [timelinePreviewDisplay, setTimelinePreviewDisplay] = useState<"all" | "grid" | "chart">("all");
  const timelineEnabled = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_GANTT_WBS_MODE !== "legacy" && Boolean(milestoneTimeline?.enabled || timelinePreview);
  // Emergency WBS rollback is independent from the optional marker capability.
  const wbsDisplayMode = process.env.NEXT_PUBLIC_GANTT_WBS_MODE === "legacy" ? "compatibility" : "separate-milestones";
  const timelineWidget = useRef<HTMLDivElement>(null);
  const [laneGeometry, setLaneGeometry] = useState<MilestonePlotGeometry | null>(null);
  const [lanePoints, setLanePoints] = useState<readonly MilestoneLanePoint[]>([]);
  const [laneSource, setLaneSource] = useState<{ model: MilestoneTimelineCapability["timelineModel"]; context: string; scale: string; api: string | null; display: string } | null>(null);
  const [laneGuide, setLaneGuide] = useState<number | null>(null);
  const laneMeasurement = useRef<{ count: number; coordinateCount: number; durationMs: number; sourceTasks: number; sourceMilestones: number; queueVersion: number } | null>(null);

  const onTaskCreateReference = useRef(onTaskCreate);
  const onTaskCommandReference = useRef(onTaskCommand);
  const linksReference = useRef(links);
  const projectRevisionReference = useRef(projectRevision);
  const onTaskAddRejectedReference = useRef(onTaskAddRejected);
  const onCanonicalSyncFailureReference = useRef(onCanonicalSyncFailure);
  const onTaskEditorOpenReference = useRef(onTaskEditorOpen);
  const onRelationEditorOpenReference = useRef(onRelationEditorOpen);
  const onTaskHierarchyCommandReference = useRef(onTaskHierarchyCommand);
  const onTaskDeleteRequestReference = useRef(onTaskDeleteRequest);
  const onLinkCreateReference = useRef(onLinkCreate);
  const onLinkUpdateReference = useRef(onLinkUpdate);
  const onLinkDeleteReference = useRef(onLinkDelete);
  const canCreateReference = useRef(editable && !mutationLocked);
  const mutationLockedReference = useRef(mutationLocked);
  const canonicalSyncDepthReference = useRef(0);
  const canonicalSyncVersionReference = useRef(0);
  const taskFilterAppliedReference = useRef(false);
  const summaryToggleStateReference = useRef(new Map<string, boolean>());
  const projectPublicIdReference = useRef(projectPublicId);
  const viewRootTaskIdReference = useRef(viewRootTaskId);
  const tasksReference = useRef(tasks);
  const initialPreferenceRestoredReference = useRef(false);
  const prevProjectPublicIdReference = useRef(projectPublicId);
  const chartDragReference = useRef<{
    taskId: string;
    sourceParentExternalId: string | null;
    startX: number;
    startY: number;
    originalTop: number | null;
    startScrollTop: number;
    intent: "pending" | "horizontal" | "vertical";
    drop: ChartVerticalDrop | null;
  } | null>(null);
  const chartDragTargetReference = useRef<HTMLElement | null>(null);
  const chartDragPointerYReference = useRef<number | null>(null);
  const chartEdgeScrollFrameReference = useRef<number | null>(null);
  const chartEdgeScrollPendingReference = useRef(false);

  useEffect(() => {
    if (prevProjectPublicIdReference.current === projectPublicId) return;
    prevProjectPublicIdReference.current = projectPublicId;
    initialPreferenceRestoredReference.current = false;
    summaryToggleStateReference.current.clear();
  }, [projectPublicId]);
  const inlineOpenTokenReference = useRef(0);
  const inlineNameStateReference = useRef(createInlineNameSession());
  const inlineNameCauseReference = useRef<InlineNameSubmitCause>("blur");
  const inlineNameVerificationReference = useRef<(() => void) | null>(null);
  const inlineNameIdentityReference = useRef("");
  const gridStartRevealReference = useRef<string | null>(null);
  const namePointerIntentReference = useRef<{ taskId: string; x: number; y: number } | null>(null);
  const startDatePointerIntentReference = useRef<{ taskId: string; x: number; y: number; cell: HTMLElement } | null>(null);
  const contextPointerTaskIdReference = useRef<string | null>(null);
  const inlineComposingReference = useRef(false);
  const inlineTableReference = useRef<Awaited<ReturnType<IApi["getTable"]>> | null>(null);
  const inlineSessionReference = useRef<{
    sessionId: number;
    taskId: string;
    revision: number;
    cell: HTMLElement;
    table: Awaited<ReturnType<IApi["getTable"]>>;
    committed: boolean;
  } | null>(null);
  const startDateTriggerReference = useRef<HTMLElement | null>(null);
  const startDateOpenTimerReference = useRef<number | null>(null);
  const startDatePickerClosingReference = useRef(false);
  const startDatePickerReference = useRef<HTMLDivElement>(null);
  const startDateInputReference = useRef<HTMLInputElement>(null);
  const instanceId = useState(() => `project-gantt-${Math.random().toString(36).slice(2)}`)[0];
  const canonicalSyncQueueReference = useRef<Promise<void>>(Promise.resolve());
  const tasksByIdReference = useRef(new Map<string, ProjectTaskDto>());
  const ganttScrollReference = useRef<HTMLDivElement>(null);
  const nativeAddTriggerReference = useRef<Readonly<{ source: NativeTaskAddSource; targetTaskId?: string }> | null>(null);
  const nativeAddContinuityReference = useRef<Readonly<{
    source: NativeTaskAddSource;
    coordinator: ViewportCoordinator;
    stamp: ViewportStamp;
    context: string;
    targetTaskId?: string;
    viewRootTaskId: string | null;
    windowScrollX: number;
    windowScrollY: number;
    rootScrollLeft: number;
    rootScrollTop: number;
    ganttScrollLeft: number;
    ganttScrollTop: number;
  }> | null>(null);
  const previousMutationLockedReference = useRef(mutationLocked);
  const fullscreenFrameReference = useRef<HTMLDivElement>(null);
  const fullscreenButtonReference = useRef<HTMLButtonElement>(null);
  const dayHeaderTooltipReference = useRef<HTMLDivElement>(null);
  const weekHeaderTooltipReference = useRef<HTMLDivElement>(null);
  const fullscreenPendingReference = useRef(false);
  const fullscreenWasActiveReference = useRef(false);
  const fullscreenUiStateReference = useRef<{
    columns: IColumnConfig[];
    summaries: Map<string, boolean>;
  } | null>(null);
  const columnMenuReference = useRef<HTMLDivElement>(null);
  const columnMenuTriggerReference = useRef<HTMLElement | null>(null);
  const taskMenuReference = useRef<HTMLDivElement>(null);
  const taskSubmenuReference = useRef<HTMLDivElement>(null);
  const taskSubmenuTriggers = useRef<Partial<Record<TaskSubmenuName, HTMLButtonElement | null>>>({});
  const suppressTaskSubmenuFocusOpenReference = useRef<TaskSubmenuName | null>(null);
  const focusTaskMenuOnOpenReference = useRef(false);
  const taskMenuTriggerReference = useRef<HTMLElement | null>(null);
  const taskMenuScrollChangedReference = useRef<() => boolean>(() => false);
  const taskMenuScrollSettleGenerationReference = useRef(0);
  const taskMenuScrollSettlingReference = useRef(false);
  const taskMenuScrollSurfaceReference = useRef<"grid" | "chart">("grid");
  const [columnMenuPosition, setColumnMenuPosition] = useState<MenuPosition | null>(null);
  const [taskMenu, setTaskMenu] = useState<TaskMenuState | null>(null);
  const [taskSubmenu, setTaskSubmenu] = useState<TaskSubmenuState | null>(null);
  const [relationMenu, setRelationMenu] = useState<{ linkId: string; left: number; top: number } | null>(null);
  const [taskClipboard, setTaskClipboard] = useState<TaskClipboard | null>(null);
  const taskClipboardReference = useRef<TaskClipboard | null>(null);
  useLayoutEffect(() => { taskClipboardReference.current = taskClipboard; }, [taskClipboard]);
  const [copyTaskIdFallback, setCopyTaskIdFallback] = useState<string | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<readonly string[]>([]);
  const selectedTaskIdsReference = useRef<readonly string[]>([]);
  const selectionAnchorReference = useRef<string | null>(null);
  const visibleTaskIdsReference = useRef(visibleTaskIds);
  const matchingTaskIdsReference = useRef(matchingTaskIds);
  const [selectionMessage, setSelectionMessage] = useState<string | { key: string; parameters: Record<string, string | number> }>("");
  const [selectionHiddenCount, setSelectionHiddenCount] = useState(0);
  const selectionProjectReference = useRef(projectPublicId);
  // Content equality prevents ordinary React renders from clearing clipboard.
  const selectionBoundary = JSON.stringify([viewRootTaskId, selectionBoundaryKey,
    visibleTaskIds === null ? null : [...visibleTaskIds].sort(),
    matchingTaskIds === null ? null : [...matchingTaskIds].sort()]);
  const selectionBoundaryReference = useRef(selectionBoundary);
  const [apiInstanceId, setApiInstanceId] = useState<string | null>(null);
  const [scaleMode, setScaleMode] = useState<GanttScaleMode>("day");
  const scaleModeReference = useRef<GanttScaleMode>("day");
  const [dayHeaderTooltip, setDayHeaderTooltip] = useState<DayHeaderTooltipState | null>(null);
  const [weekHeaderTooltip, setWeekHeaderTooltip] = useState<WeekHeaderTooltipState | null>(null);
  const pendingScaleColumnsReference = useRef<IColumnConfig[] | null>(null);
  const pendingScaleSummaryReference = useRef<Map<string, boolean> | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenPending, setFullscreenPending] = useState(false);
  const [fullscreenMessage, setFullscreenMessage] = useState("");
  const [inlineNameMessage, setInlineNameMessage] = useState("");
  const [inlineNameError, setInlineNameError] = useState(false);
  const [startDatePicker, setStartDatePicker] = useState<StartDatePickerState | null>(null);
  const [inlineStartMessage, setInlineStartMessage] = useState("");
  const [inlineStartError, setInlineStartError] = useState(false);
  const dayHeaderTooltipId = `${instanceId}-day-header-tooltip`;
  const weekHeaderTooltipId = `${instanceId}-week-header-tooltip`;
  const highlightWeekend = useCallback(
    (date: Date, unit: "day" | "hour") => unit === "day" && isWeekend(date) ? "wx-weekend" : "",
    [],
  );
  const tasksById = useMemo(
    () => new Map(tasks.map((task) => [task.taskId, task])),
    [tasks],
  );
  const inlineCanonicalReference = useRef({ revision: projectRevision, tasksById });
  useLayoutEffect(() => {
    inlineCanonicalReference.current = { revision: projectRevision, tasksById };
  }, [projectRevision, tasksById]);
  useLayoutEffect(() => {
    visibleTaskIdsReference.current = wbsDisplayMode === "compatibility" ? visibleTaskIds : wbsClipboardRootIds(tasks, visibleTaskIds ?? tasks.map(task => task.taskId));
    matchingTaskIdsReference.current = matchingTaskIds;
  }, [visibleTaskIds, matchingTaskIds, tasks, wbsDisplayMode]);

  const selectionCallback = useRef(onSelectionChange);
  useLayoutEffect(() => {
    selectionCallback.current = onSelectionChange;
  }, [onSelectionChange]);
  const updateSelection = useCallback((next: readonly string[]) => {
    const current = selectedTaskIdsReference.current;
    if (current.length === next.length && current.every((id, index) => id === next[index])) return;
    selectedTaskIdsReference.current = next;
    setSelectedTaskIds(next);
    selectionCallback.current?.(next);
    const api = apiReference.current;
    const state: unknown = api?.getState().selected;
    const primary = Array.isArray(state) ? state : typeof state === "string" || typeof state === "number" ? [state] : [];
    if (api && !next.length) {
      for (const id of primary) if (typeof id === "string" || typeof id === "number") void api.exec("select-task", { id, toggle: true, show: false, eventSource: "project-owned-selection" });
    }
  }, []);

  const applySelectionGesture = useCallback((id: string, gesture: "single" | "toggle" | "range", mirrorCore = true, reveal = true, preserveFeedback = false) => {
    const next = selectTaskGesture(tasksReference.current, selectedTaskIdsReference.current,
      selectionAnchorReference.current, id, gesture, visibleTaskIdsReference.current, matchingTaskIdsReference.current);
    if (gesture === "range" && next.length === 1 && selectionAnchorReference.current !== id) {
      setSelectionMessage("같은 부모의 보이는 작업 범위가 없어 한 작업만 선택했습니다.");
    } else if (!preserveFeedback) setSelectionMessage("");
    if (gesture !== "range") selectionAnchorReference.current = id;
    updateSelection(next);
    // Mirror a singular primary Task into Core: Cut/Move remain single target.
    if (mirrorCore && next.includes(id)) { void apiReference.current?.exec("select-task", { id, show: false, eventSource: "project-owned-selection" }); if (reveal) void viewportCoordinatorReference.current?.request({ kind: "TASK_REVEAL", taskId: id }); }
  }, [updateSelection, setSelectionMessage]);

  const stageMembership = useMemo(() => membershipProjection(tasks, links).membership, [tasks, links]);
  const selectionContext = useMemo(() => ({
    tasksById, selectedTaskIds, stageMembership, stageLocked: mutationLocked, onGesture: (id: string, gesture: "single" | "toggle" | "range") => applySelectionGesture(id, gesture, true, false), onStageOpen: (id: string) => { if (!mutationLockedReference.current) onTaskEditorOpenReference.current(id, "task"); },
  }), [tasksById, selectedTaskIds, applySelectionGesture, stageMembership, mutationLocked]);

  useEffect(() => {
    if (selectionProjectReference.current !== projectPublicId) {
      selectionProjectReference.current = projectPublicId;
      selectionBoundaryReference.current = selectionBoundary;
      selectionAnchorReference.current = null;
      updateSelection([]);
      setTaskClipboard(null);
      setSelectionMessage("");
      return;
    }
    const changed = selectionBoundaryReference.current !== selectionBoundary;
    selectionBoundaryReference.current = selectionBoundary;
    const known = new Set(tasks.filter(task => wbsDisplayMode === "compatibility" || task.type !== "milestone").map((task) => task.taskId));
    const api = apiReference.current;
    for (const id of api?.getState().selected ?? []) if (!known.has(String(id))) void api?.exec("select-task", { id, toggle: true, show: false, eventSource: "project-owned-selection" });
    setTaskClipboard(current => {
      if (!current) return current;
      if (current.mode === "cut") return known.has(current.taskId) ? current : null;
      const roots = current.taskIds.filter(id => known.has(id));
      return roots.length === current.taskIds.length ? current : roots.length ? { ...current, taskIds: roots } : null;
    });
    const matching = matchingTaskIds ?? visibleTaskIds;
    const allowed = changed && matching ? new Set(matching) : null;
    const current = selectedTaskIdsReference.current;
    const next = current.filter((id) => known.has(id) && (!allowed || allowed.has(id)));
    updateSelection(next);
    if (changed) {
      setTaskClipboard(null);
      setSelectionMessage(current.length > next.length
        ? { key: "표시 범위 밖의 선택 {count}개를 해제했습니다.", parameters: { count: current.length - next.length } }
        : "표시 범위가 변경되어 이전 클립보드를 비웠습니다.");
    }
  }, [projectPublicId, selectionBoundary, tasks, updateSelection, visibleTaskIds, matchingTaskIds, wbsDisplayMode]);

  const restoredSelectionGeneration = useRef<number | null>(null);
  useEffect(() => {
    const api = apiReference.current;
    if (
      !selectionRestore ||
      !api ||
      restoredSelectionGeneration.current === selectionRestore.generation
    )
      return;
    restoredSelectionGeneration.current = selectionRestore.generation;
    const known = new Set(tasks.filter(task => wbsDisplayMode === "compatibility" || task.type !== "milestone").map((task) => task.taskId)),
      allowed = matchingTaskIds ?? visibleTaskIds;
    const restored = selectionRestore.ids.filter(
      (id) => known.has(id) && (!allowed || allowed.includes(id)),
    );
    const selected: unknown = api.getState().selected,
      core = Array.isArray(selected)
        ? selected.map(String)
        : typeof selected === "string" || typeof selected === "number"
          ? [String(selected)]
          : [];
    updateSelection(restored);
    for (const id of core.filter((id) => !restored.includes(id)))
      void api.exec("select-task", {
        id,
        toggle: true,
        show: false,
        eventSource: "project-owned-selection",
      });
    for (const id of restored.filter((id) => !core.includes(id)))
      void api.exec("select-task", {
        id,
        toggle: true,
        show: false,
        eventSource: "project-owned-selection",
      });
  }, [
    selectionRestore,
    projectPublicId,
    updateSelection,
    apiInstanceId,
    tasks,
    matchingTaskIds,
    visibleTaskIds,
    wbsDisplayMode,
  ]);

  useEffect(() => {
    const root = ganttScrollReference.current;
    const api = apiReference.current;
    if (!root || !api || !apiInstanceId) return;
    const decorate = () => {
      const selected = new Set(selectedTaskIdsReference.current);
      root.querySelectorAll<HTMLElement>(TASK_TARGET_SELECTOR).forEach((element) => {
        const id = taskIdFromElement(element);
        const active = Boolean(id && selected.has(id));
        if (element.dataset.copySelected !== String(active)) element.dataset.copySelected = String(active);
        if (element.classList.contains("wx-row")) element.setAttribute("aria-selected", String(active));
        const checkbox = element.querySelector<HTMLInputElement>("input[data-copy-selection]");
        if (checkbox) checkbox.checked = active;
      });
      const count = hiddenSelectedCount(tasksReference.current, selectedTaskIdsReference.current, summaryToggleStateReference.current);
      setSelectionHiddenCount((current) => current === count ? current : count);
    };
    decorate();
    // Attribute decoration cannot retrigger this childList-only observer.
    const observer = new MutationObserver(decorate);
    observer.observe(root, { childList: true, subtree: true });
    const tag = "project-copy-selection-decoration";
    api.on("open-task", decorate, { tag });
    return () => { observer.disconnect(); api.detach(tag); };
  }, [selectedTaskIds, tasks, apiInstanceId]);
  // Keep DOM editability and the refs used by native/SVAR handlers in the same
  // commit phase so the first click after a mutation cannot observe stale guards.
  useLayoutEffect(() => {
    canCreateReference.current = editable && !mutationLocked;
    mutationLockedReference.current = mutationLocked;
    tasksByIdReference.current = tasksById;
    projectPublicIdReference.current = projectPublicId;
    tasksReference.current = tasks;
  }, [editable, mutationLocked, projectPublicId, tasks, tasksById]);

  const currentNativeAddContext = useCallback((): string => {
    const sample = viewportPortReference.current?.read(), context = sample?.context;
    return JSON.stringify([context?.apiInstance, context?.key, context?.scope, context?.filter, context?.scale,
      context?.columns, context?.visible, sample?.measurable, window.innerWidth, window.innerHeight,
      document.fullscreenElement === fullscreenFrameReference.current]);
  }, []);

  useLayoutEffect(() => {
    const wasLocked = previousMutationLockedReference.current;
    previousMutationLockedReference.current = mutationLocked;
    if (mutationLocked || !wasLocked) return;

    const continuity = nativeAddContinuityReference.current;
    if (!continuity) return;
    const coordinator = continuity.coordinator;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const latest = coordinator.stamp();
        if (nativeAddContinuityReference.current !== continuity || viewportCoordinatorReference.current !== coordinator ||
          currentNativeAddContext() !== continuity.context || latest.gesture !== continuity.stamp.gesture ||
          latest.intent !== continuity.stamp.intent || viewRootTaskIdReference.current !== continuity.viewRootTaskId) return;
        // Only this confirmed add may change canonical geometry. Original input
        // authority and non-data context must survive before rebasing that part.
        const stamp = { ...latest, gesture: continuity.stamp.gesture, intent: continuity.stamp.intent };
        nativeAddContinuityReference.current = null;
        const root = ganttScrollReference.current;
        if (!root) return;
        const ganttScroller = root.querySelector<HTMLElement>(".wx-gantt");
        void coordinator?.request({ kind: "NATIVE_ADD", positions: [
          { selector: ".project-gantt-scroll", left: continuity.rootScrollLeft, top: continuity.rootScrollTop, owner: root },
          ...(ganttScroller ? [{ selector: ".wx-gantt", left: continuity.ganttScrollLeft, top: continuity.ganttScrollTop, owner: ganttScroller }] : []),
        ] }, stamp);
        window.scrollTo(continuity.windowScrollX, continuity.windowScrollY);

        const action = continuity.source === "header"
          ? root.querySelector<HTMLElement>('.wx-header [data-action="add-task"]')
          : Array.from(root.querySelectorAll<HTMLElement>(".wx-row[data-id]"))
            .find((candidate) => taskIdFromElement(candidate) === continuity.targetTaskId)
            ?.querySelector<HTMLElement>('[data-action="add-task"]') ?? null;
        // React editability is the authority here. DOM aria-disabled may still
        // reflect the previous busy render until the passive decoration effect.
        if (editable && action) action.focus({ preventScroll: true });
        else root.focus({ preventScroll: true });
      });
    });
  }, [editable, mutationLocked, currentNativeAddContext]);

  useEffect(() => {
    onTaskCreateReference.current = onTaskCreate;
    onTaskCommandReference.current = onTaskCommand;
    linksReference.current = links;
    onTaskAddRejectedReference.current = onTaskAddRejected;
    onCanonicalSyncFailureReference.current = onCanonicalSyncFailure;
    onTaskEditorOpenReference.current = onTaskEditorOpen;
    onRelationEditorOpenReference.current = onRelationEditorOpen;
    onTaskHierarchyCommandReference.current = onTaskHierarchyCommand;
    onTaskDeleteRequestReference.current = onTaskDeleteRequest;
    onLinkCreateReference.current = onLinkCreate;
    onLinkUpdateReference.current = onLinkUpdate;
    onLinkDeleteReference.current = onLinkDelete;
    canCreateReference.current = editable && !mutationLocked;
    mutationLockedReference.current = mutationLocked;
    tasksByIdReference.current = tasksById;
    projectPublicIdReference.current = projectPublicId;
    viewRootTaskIdReference.current = viewRootTaskId;
    tasksReference.current = tasks;
    const summaries = new Set(
      Array.from(tasksById.values()).filter((task) => task.type === "summary").map((task) => task.taskId),
    );
    for (const taskId of summaries) {
      if (!summaryToggleStateReference.current.has(taskId)) summaryToggleStateReference.current.set(taskId, false);
    }
    let hasStale = false;
    for (const taskId of summaryToggleStateReference.current.keys()) {
      if (!summaries.has(taskId)) {
        summaryToggleStateReference.current.delete(taskId);
        hasStale = true;
      }
    }
    if (hasStale && projectPublicId && initialPreferenceRestoredReference.current) {
      const collapsedIds = extractCollapsedSummaryIds(summaryToggleStateReference.current, summaries);
      saveSummaryTogglePreference(projectPublicId, collapsedIds);
    }
  }, [editable, links, mutationLocked, onCanonicalSyncFailure, onTaskAddRejected, onTaskCreate, onTaskCommand, onTaskDeleteRequest, onTaskEditorOpen, onRelationEditorOpen, onTaskHierarchyCommand, onLinkCreate, onLinkUpdate, onLinkDelete, projectPublicId, tasks, tasksById, viewRootTaskId]);

  const clearChartEdgeScroll = useCallback(() => {
    if (chartEdgeScrollFrameReference.current !== null) {
      cancelAnimationFrame(chartEdgeScrollFrameReference.current);
      chartEdgeScrollFrameReference.current = null;
    }
    chartDragPointerYReference.current = null;
  }, []);

  const clearChartDragFeedback = useCallback(() => {
    const target = chartDragTargetReference.current;
    if (target) {
      delete target.dataset.chartDropPlacement;
      target.classList.remove("project-chart-drop-target");
    }
    chartDragTargetReference.current = null;

    const drag = chartDragReference.current;
    const api = apiReference.current;
    if (drag?.intent === "vertical" && api && drag.originalTop !== null) {
      void api.exec("drag-task", {
        id: drag.taskId,
        top: Math.max(0, drag.originalTop - 4),
        inProgress: false,
      });
    }
  }, []);

  const updateChartDropFeedback = useCallback((drop: ChartVerticalDrop | null) => {
    const current = chartDragTargetReference.current;
    if (current) {
      delete current.dataset.chartDropPlacement;
      current.classList.remove("project-chart-drop-target");
    }
    chartDragTargetReference.current = null;
    if (!drop) return;

    const root = ganttScrollReference.current;
    if (!root) return;
    const target = Array.from(root.querySelectorAll<HTMLElement>(".wx-chart .wx-bar[data-task-id]"))
      .find((element) => taskIdFromElement(element) === drop.anchorTaskId) ?? null;
    if (!target) return;
    target.dataset.chartDropPlacement = drop.placement;
    target.classList.add("project-chart-drop-target");
    chartDragTargetReference.current = target;
  }, []);

  const handleChartMouseDownCapture = useCallback((event: ReactMouseEvent<HTMLDivElement>) => {
    if (!editable || mutationLocked || event.button !== 0 || !(event.target instanceof Element)) return;
    if (event.target.closest(".wx-link, .wx-progress-marker, .wx-delete-button")) return;

    const bar = event.target.closest<HTMLElement>(".wx-chart .wx-bar[data-task-id]");
    const root = ganttScrollReference.current;
    const api = apiReference.current;
    if (!bar || !root || !api || !root.contains(bar)) return;

    const taskId = taskIdFromElement(bar);
    if (!taskId) return;
    const task = tasksByIdReference.current.get(taskId);
    if (!task || inlineSessionReference.current) return;

    const bounds = bar.getBoundingClientRect();
    const edge = bounds.width > 200 ? 40 : bounds.width * 0.2;
    if (task.type === "task" &&
      (event.clientX - bounds.left < edge || bounds.right - event.clientX < edge)) return;

    const verticalScroller = root.querySelector<HTMLElement>(".wx-gantt");
    const svarTask = api.getTask(taskId) as ITask & { $y?: number };
    chartDragReference.current = {
      taskId,
      sourceParentExternalId: task.parentExternalId,
      startX: event.clientX,
      startY: event.clientY,
      originalTop: typeof svarTask.$y === "number" ? svarTask.$y : null,
      startScrollTop: verticalScroller?.scrollTop ?? 0,
      intent: "pending",
      drop: null,
    };
  }, [editable, mutationLocked]);

  useEffect(() => {
    const renderVerticalDrag = (pointerY: number) => {
      const drag = chartDragReference.current;
      const root = ganttScrollReference.current;
      const api = apiReference.current;
      if (!drag || drag.intent !== "vertical" || !root || !api ||
        !canCreateReference.current || inlineSessionReference.current) return false;

      const verticalScroller = root.querySelector<HTMLElement>(".wx-gantt");
      const rows = Array.from(root.querySelectorAll<HTMLElement>(".wx-chart .wx-bar[data-task-id]"))
        .flatMap((element) => {
          if (element.getClientRects().length === 0) return [];
          const taskId = taskIdFromElement(element);
          if (!taskId) return [];
          const task = tasksByIdReference.current.get(taskId);
          if (!task) return [];
          const bounds = element.getBoundingClientRect();
          if (bounds.height <= 0) return [];
          return [{
            taskId: task.taskId,
            parentExternalId: task.parentExternalId,
            top: bounds.top,
            bottom: bounds.bottom,
          }];
        });

      const drop = resolveChartVerticalDrop(
        drag.taskId,
        drag.sourceParentExternalId,
        pointerY,
        rows,
      );
      drag.drop = drop;
      updateChartDropFeedback(drop);

      if (drag.originalTop !== null) {
        const dy = pointerY - drag.startY;
        const scrollDelta = (verticalScroller?.scrollTop ?? drag.startScrollTop) - drag.startScrollTop;
        void api.exec("drag-task", {
          id: drag.taskId,
          top: Math.max(0, drag.originalTop - 4 + dy + scrollDelta),
          inProgress: true,
        });
      }
      return true;
    };

    const scheduleEdgeScroll = () => {
      if (chartEdgeScrollFrameReference.current !== null || chartEdgeScrollPendingReference.current) return;
      const tick = () => {
        chartEdgeScrollFrameReference.current = null;
        const drag = chartDragReference.current;
        const pointerY = chartDragPointerYReference.current;
        const root = ganttScrollReference.current;
        const verticalScroller = root?.querySelector<HTMLElement>(".wx-gantt");
        if (!drag || drag.intent !== "vertical" || pointerY === null || !verticalScroller) return;

        const bounds = verticalScroller.getBoundingClientRect();
        const edge = 32;
        let delta = 0;
        if (pointerY < bounds.top + edge) {
          const ratio = Math.min(1, Math.max(0.2, (bounds.top + edge - pointerY) / edge));
          delta = -Math.ceil(20 * ratio);
        } else if (pointerY > bounds.bottom - edge) {
          const ratio = Math.min(1, Math.max(0.2, (pointerY - (bounds.bottom - edge)) / edge));
          delta = Math.ceil(20 * ratio);
        }
        if (delta === 0) return;

        const before = verticalScroller.scrollTop;
        const top = Math.max(0, Math.min(verticalScroller.scrollHeight - verticalScroller.clientHeight, before + delta));
        const coordinator = viewportCoordinatorReference.current;
        if (!coordinator || top === before) return;
        // Single-flight: mousemove cannot supersede its own in-flight edge
        // command before the coordinator's three-frame admission and settle.
        chartEdgeScrollPendingReference.current = true;
        void coordinator.request({ kind: "DRAG_EDGE", top }).then(outcome => {
          if (chartDragReference.current === drag && outcome === "SETTLED")
            renderVerticalDrag(chartDragPointerYReference.current ?? pointerY);
        }).finally(() => {
          chartEdgeScrollPendingReference.current = false;
          if (chartDragReference.current === drag && drag.intent === "vertical")
            chartEdgeScrollFrameReference.current = requestAnimationFrame(tick);
        });
      };
      chartEdgeScrollFrameReference.current = requestAnimationFrame(tick);
    };

    const handleMove = (event: MouseEvent) => {
      const drag = chartDragReference.current;
      if (!drag) return;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (drag.intent === "pending") drag.intent = resolveChartDragIntent(dx, dy);
      if (drag.intent !== "vertical") return;

      event.preventDefault();
      event.stopPropagation();
      if (!canCreateReference.current || inlineSessionReference.current) {
        clearChartEdgeScroll();
        clearChartDragFeedback();
        chartDragReference.current = null;
        return;
      }

      chartDragPointerYReference.current = event.clientY;
      renderVerticalDrag(event.clientY);
      scheduleEdgeScroll();
    };

    const handleUp = () => {
      const drag = chartDragReference.current;
      if (!drag) return;
      const drop = drag.intent === "vertical" ? drag.drop : null;
      clearChartEdgeScroll();
      clearChartDragFeedback();
      chartDragReference.current = null;
      if (!drop || !canCreateReference.current || inlineSessionReference.current) return;

      const command = buildChartReorderCommand(
        tasksReference.current,
        drag.taskId,
        drop.anchorTaskId,
        drop.placement,
      );
      if (!command || !taskHierarchyCommandStaysInSubtree(
        tasksReference.current,
        viewRootTaskIdReference.current,
        command,
      )) return;
      onTaskHierarchyCommandReference.current(command);
    };

    const handleBlur = () => {
      if (!chartDragReference.current) return;
      clearChartEdgeScroll();
      clearChartDragFeedback();
      chartDragReference.current = null;
    };

    window.addEventListener("mousemove", handleMove, true);
    window.addEventListener("mouseup", handleUp, true);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("mousemove", handleMove, true);
      window.removeEventListener("mouseup", handleUp, true);
      window.removeEventListener("blur", handleBlur);
      clearChartEdgeScroll();
      clearChartDragFeedback();
      chartDragReference.current = null;
    };
  }, [clearChartDragFeedback, clearChartEdgeScroll, updateChartDropFeedback]);

  useEffect(() => () => {
    inlineOpenTokenReference.current += 1;
    inlineNameVerificationReference.current?.();
    inlineNameVerificationReference.current = null;
    inlineTableReference.current?.detach("project-inline-name");
    inlineTableReference.current = null;
    inlineSessionReference.current = null;
    if (startDateOpenTimerReference.current !== null) window.clearTimeout(startDateOpenTimerReference.current);
  }, []);

  useLayoutEffect(() => {
    const identity = `${projectPublicId}:${apiInstanceId}`;
    if (inlineNameIdentityReference.current === identity) return;
    inlineNameIdentityReference.current = identity;
    inlineOpenTokenReference.current += 1;
    inlineNameVerificationReference.current?.();
    inlineNameVerificationReference.current = null;
    inlineNameStateReference.current = createInlineNameSession();
    inlineComposingReference.current = false;
    inlineSessionReference.current = null;
  }, [projectPublicId, apiInstanceId]);

  useEffect(() => {
    if (editable && !mutationLocked) return;
    if (startDateOpenTimerReference.current !== null) {
      window.clearTimeout(startDateOpenTimerReference.current);
      startDateOpenTimerReference.current = null;
    }
    queueMicrotask(() => setStartDatePicker(null));
    const session = inlineSessionReference.current;
    if (!session || session.committed) return;
    inlineOpenTokenReference.current += 1;
    inlineSessionReference.current = null;
    void session.table.exec("close-editor", { ignore: true });
  }, [editable, mutationLocked]);

  useLayoutEffect(() => {
    if (projectRevisionReference.current === projectRevision) return;
    projectRevisionReference.current = projectRevision;
    const session = inlineSessionReference.current;
    const pendingName = inlineNameStateReference.current.getState();
    const pendingTask = pendingName.phase !== "IDLE" ? tasksById.get(pendingName.taskId) : null;
    if (pendingTask) inlineNameStateReference.current.observeCanonical({ taskId: pendingTask.taskId, revision: projectRevision, name: pendingTask.name });
    // Own successful PATCH can commit React props before its Promise resolves.
    // Keep that request identity until its exact response and projection agree.
    if (!session?.committed) {
      inlineOpenTokenReference.current += 1;
      inlineSessionReference.current = null;
    }
    if (startDateOpenTimerReference.current !== null) {
      window.clearTimeout(startDateOpenTimerReference.current);
      startDateOpenTimerReference.current = null;
    }
    if (session && !session.committed) void session.table.exec("close-editor", { ignore: true });
    queueMicrotask(() => {
      setStartDatePicker(null);
      if (!session?.committed) {
        const nameState = inlineNameStateReference.current.getState();
        setInlineNameError(nameState.phase === "REJECTED");
        setInlineNameMessage(nameState.phase === "REJECTED" ? nameState.error : "");
      }
      setInlineStartError(false);
      setInlineStartMessage("");
    });
  }, [projectRevision, tasksById]);

  useEffect(() => {
    const root = ganttScrollReference.current;
    if (!root) return;
    const markRows = () => {
      root.querySelectorAll<HTMLElement>(".wx-table-container .wx-row[data-id]").forEach((row) => {
        const taskId = taskIdFromElement(row);
        const eligible = Boolean(taskId && editable && !mutationLocked && tasksById.has(taskId));
        if (row.dataset.inlineNameEligible !== String(eligible)) row.dataset.inlineNameEligible = String(eligible);
        const nameCell = row.querySelector<HTMLElement>('[role="gridcell"][data-col-id=":text"]');
        const startCell = row.querySelector<HTMLElement>('[role="gridcell"][data-col-id=":projectStart"]');
        const task = taskId ? tasksById.get(taskId) : undefined;
        const completed = task ? (task.status ?? taskStatusFromProgress(task.progress)) === "completed" : false;
        if (row.dataset.taskCompleted !== String(completed)) row.dataset.taskCompleted = String(completed);
        const startEditable = Boolean(task && canEditGridStartDate(task, editable && !mutationLocked));
        const summaryState = task?.type === "summary" && task.start === null
          ? tasks.some((candidate) => candidate.parentExternalId === task.externalId) ? "일정 있는 하위 작업 없음" : "하위 작업 없음"
          : null;
        if (nameCell && summaryState) {
          nameCell.dataset.summaryState = summaryState;
          nameCell.setAttribute("aria-description", t("요약 작업: {state}", { state: t(summaryState) }));
          nameCell.title = `${task!.name} · ${t(summaryState)}`;
        } else if (nameCell) {
          delete nameCell.dataset.summaryState;
          nameCell.removeAttribute("aria-description");
          nameCell.removeAttribute("title");
        }
        if (nameCell && !eligible && nameCell.getAttribute("aria-readonly") !== "true") nameCell.setAttribute("aria-readonly", "true");
        if (nameCell && eligible && nameCell.hasAttribute("aria-readonly")) nameCell.removeAttribute("aria-readonly");
        if (startCell) {
          if (startEditable) {
            if (startCell.dataset.inlineStartEditable !== "true") startCell.dataset.inlineStartEditable = "true";
            if (startCell.hasAttribute("aria-readonly")) startCell.removeAttribute("aria-readonly");
          } else {
            if (startCell.hasAttribute("data-inline-start-editable")) delete startCell.dataset.inlineStartEditable;
            if (startCell.getAttribute("aria-readonly") !== "true") startCell.setAttribute("aria-readonly", "true");
          }
        }
      });
    };
    markRows();
    const observer = new MutationObserver(markRows);
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-readonly"] });
    return () => observer.disconnect();
  }, [editable, links, mutationLocked, tasks, tasksById, t]);

  useEffect(() => {
    const frame = fullscreenFrameReference.current;
    if (!frame) return;
    const onFullscreenChange = () => {
      const active = document.fullscreenElement === frame;
      setIsFullscreen(active);
      if (active) {
        setFullscreenMessage("");
        fullscreenButtonReference.current?.focus({ preventScroll: true });
      } else if (fullscreenWasActiveReference.current && frame.isConnected && document.fullscreenElement === null) fullscreenButtonReference.current?.focus({ preventScroll: true });
      fullscreenWasActiveReference.current = active;
    };
    const onFullscreenError = () => setFullscreenMessage("전체화면으로 전환할 수 없습니다. 브라우저 권한을 확인해 주세요.");
    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("fullscreenerror", onFullscreenError);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("fullscreenerror", onFullscreenError);
      if (document.fullscreenElement === frame) void document.exitFullscreen().catch(() => {});
    };
  }, []);

  function captureSummaryToggleState(): Map<string, boolean> {
    const state = new Map(summaryToggleStateReference.current);
    const root = ganttScrollReference.current;
    if (!root) return state;
    root.querySelectorAll<HTMLElement>('[data-action="open-task"]').forEach((toggle) => {
      const row = toggle.closest<HTMLElement>(".wx-row");
      const taskId = row ? taskIdFromElement(row) : null;
      if (!taskId || tasksByIdReference.current.get(taskId)?.type !== "summary") return;
      const collapsed = toggle.classList.contains("wxi-menu-right");
      state.set(taskId, collapsed);
      summaryToggleStateReference.current.set(taskId, collapsed);
    });
    return state;
  }

  const restoreSummaryToggleState = useCallback(async (api: IApi, summaryState: ReadonlyMap<string, boolean>) => {
    for (const [taskId, collapsed] of summaryState) {
      const task = tasksByIdReference.current.get(taskId);
      if (!task || !tasksReference.current.some((candidate) => candidate.parentExternalId === task.externalId)) continue;
      await api.exec("open-task", { id: taskId, mode: !collapsed });
    }
  }, []);

  const restoreOwnedPresentationSort = useCallback(async (api: IApi, isCurrent: () => boolean) => {
    const source = presentationSortReference.current;
    const intent = localeSortIntentReference.current;
    if (source.api !== api || !source.active.length) return;
    const current = () => isCurrent() && apiReference.current === api && presentationSortReference.current === source &&
      localeSortIntentReference.current === intent;
    await restoreLocaleSort(api, source.active, current, source.effective);
    if (!current()) throw new Error("SUPERSEDED");
  }, []);

  const restoreFullscreenUiState = useCallback(async (
    savedColumns: IColumnConfig[],
    summaryState: ReadonlyMap<string, boolean>,
  ) => {
    const api = apiReference.current;
    if (!api) return;

    const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await nextFrame();
    await nextFrame();
    if (apiReference.current !== api) return;
    await api.exec("set-columns", { columns: currentLocaleColumns(savedColumns, nativeLocaleReference.current.locale, nativeLocaleReference.current.words) });
    await restoreSummaryToggleState(api, summaryState);
  }, [restoreSummaryToggleState]);

  useEffect(() => {
    const saved = fullscreenUiStateReference.current;
    if (!saved || !apiInstanceId) return;
    let cancelled = false;
    void (async () => {
      await restoreFullscreenUiState(saved.columns, saved.summaries);
      if (cancelled) return;
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      if (!cancelled) await restoreFullscreenUiState(saved.columns, saved.summaries);
    })().catch(() => {
      if (!cancelled) onCanonicalSyncFailureReference.current();
    });
    return () => { cancelled = true; };
  }, [apiInstanceId, isFullscreen, restoreFullscreenUiState]);

  async function toggleFullscreen() {
    const frame = fullscreenFrameReference.current;
    if (!frame || fullscreenPendingReference.current) return;
    fullscreenPendingReference.current = true;
    setFullscreenPending(true);
    setFullscreenMessage("");
    try {
      await canonicalSyncQueueReference.current;
      const api = apiReference.current;
      const savedColumns = (api?.getState().columns ?? []).map((column) => ({ ...column }));
      const summaryState = captureSummaryToggleState();
      fullscreenUiStateReference.current = { columns: savedColumns, summaries: summaryState };
      if (document.fullscreenElement === frame) {
        await document.exitFullscreen();
      } else if (!document.fullscreenElement && typeof frame.requestFullscreen === "function") {
        await frame.requestFullscreen();
      } else {
        throw new Error("Fullscreen unavailable");
      }
    } catch {
      setFullscreenMessage("전체화면으로 전환하거나 종료할 수 없습니다. 브라우저 권한을 확인해 주세요.");
    } finally {
      fullscreenPendingReference.current = false;
      setFullscreenPending(false);
    }
  }

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      const frame = fullscreenFrameReference.current;
      if (!frame || !frame.getClientRects().length || event.defaultPrevented || event.repeat || event.isComposing ||
        !event.shiftKey || !(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== "f" ||
        fullscreenShortcutBlocked(event.target) || document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;
      event.preventDefault();
      void toggleFullscreen();
    };
    document.addEventListener("keydown", onShortcut);
    return () => document.removeEventListener("keydown", onShortcut);
  });

  useEffect(() => {
    const root = ganttScrollReference.current;
    if (!root || !apiInstanceId) return;
    const onSummaryToggleClick = (event: MouseEvent) => {
      const toggle = event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-action="open-task"]')
        : null;
      if (!toggle || !root.contains(toggle)) return;
      const row = toggle.closest<HTMLElement>(".wx-row");
      const taskId = row ? taskIdFromElement(row) : null;
      if (!taskId || tasksByIdReference.current.get(taskId)?.type !== "summary") return;
      const currentlyCollapsed = toggle.classList.contains("wxi-menu-right");
      const nextCollapsed = !currentlyCollapsed;
      summaryToggleStateReference.current.set(taskId, nextCollapsed);
      if (projectPublicIdReference.current) {
        const summaries = new Set(
          tasksReference.current.filter((task) => task.type === "summary").map((task) => task.taskId),
        );
        const collapsedIds = extractCollapsedSummaryIds(summaryToggleStateReference.current, summaries);
        saveSummaryTogglePreference(projectPublicIdReference.current, collapsedIds);
      }
    };
    root.addEventListener("click", onSummaryToggleClick, true);
    return () => root.removeEventListener("click", onSummaryToggleClick, true);
  }, [apiInstanceId]);

  useEffect(() => {
    const api = apiReference.current;
    if (!api || !apiInstanceId) return;
    const tag = "project-summary-toggle-tracker";
    api.detach(tag);
    api.intercept("open-task", (event) => {
      // Core structural actions may open ancestors automatically. Those
      // renderer effects do not replace the tracked user preference.
      if (canonicalSyncDepthReference.current > 0) return true;
      if (typeof event.id === "string") {
        const taskId = event.id;
        const collapsed = !event.mode;
        summaryToggleStateReference.current.set(taskId, collapsed);
        if (projectPublicIdReference.current) {
          const summaries = new Set(
            tasksReference.current.filter((task) => task.type === "summary").map((task) => task.taskId),
          );
          const collapsedIds = extractCollapsedSummaryIds(summaryToggleStateReference.current, summaries);
          saveSummaryTogglePreference(projectPublicIdReference.current, collapsedIds);
        }
      }
      return true;
    }, { tag });
    return () => api.detach(tag);
  }, [apiInstanceId]);

  useEffect(() => {
    const api = apiReference.current;
    if (!api || !apiInstanceId || !projectPublicId) return;
    if (initialPreferenceRestoredReference.current) return;

    const currentSummaryIds = new Set(
      tasks.filter((task) => task.type === "summary").map((task) => task.taskId),
    );
    if (currentSummaryIds.size === 0) return;

    initialPreferenceRestoredReference.current = true;
    const collapsedIds = loadSummaryTogglePreference(projectPublicId, currentSummaryIds);
    if (collapsedIds.length > 0) {
      void (async () => {
        for (const id of collapsedIds) {
          summaryToggleStateReference.current.set(id, true);
          await api.exec("open-task", { id, mode: false });
        }
      })();
    }
  }, [apiInstanceId, projectPublicId, tasks]);

  useEffect(() => {
    const api = apiReference.current;
    const root = ganttScrollReference.current;
    if (!api || !root || !apiInstanceId) return;
    const tag = "project-task-editor";
    api.detach(tag);
    api.intercept("show-editor", (event) => {
      if (scheduleViewReference.current === "wbs" && !mutationLockedReference.current && apiReference.current === api && root.isConnected && typeof event.id === "string" && tasksByIdReference.current.has(event.id)) {
        onTaskEditorOpenReference.current(event.id);
      }
      // The project editor owns explicit server-confirmed saves, not Core's editor.
      return false;
    }, { tag });
    return () => api.detach(tag);
  }, [apiInstanceId]);

  useEffect(() => {
    const api = apiReference.current;
    if (!api || !apiInstanceId) return;
    const tag = "project-link-mutations";
    api.detach(tag);
    const add = createLinkAddGateway(({ source, target }) => {
      if (!canCreateReference.current) return;
      if (typeof source === "string" && typeof target === "string") onLinkCreateReference.current(source, target);
    });
    const remove = createLinkDeleteGateway((id) => {
      if (!canCreateReference.current) return;
      if (typeof id === "string") onLinkDeleteReference.current(id);
    });
    api.intercept("add-link", (event) => {
      if (canonicalSyncDepthReference.current > 0) return true;
      if (!canCreateReference.current) return false;
      const source = tasksByIdReference.current.get(String(event.link.source)), target = tasksByIdReference.current.get(String(event.link.target));
      if (!canCreateSchedulingLink(source, target)) { notify("error", completedMilestoneEndpoint(source, target) ? COMPLETED_LINK_EXPLANATION : MIXED_LINK_EXPLANATION, "일정 관계 연결 제한"); return false; }
      return add(event);
    }, { tag });
    api.intercept("delete-link", (event) => canonicalSyncDepthReference.current > 0 ? true : remove(event), { tag });
    return () => api.detach(tag);
  }, [apiInstanceId, notify]);

  useEffect(() => {
    const root = ganttScrollReference.current;
    if (!root) return;
    const activeScope = viewRootTaskId === null ? null : resolveTaskSubtreeScope(tasks, viewRootTaskId);
    const scopedTaskIds = activeScope?.kind === "valid" ? new Set(activeScope.taskIds) : null;
    const headerIntent = resolveNativeTaskAddIntent({
      tasks,
      rootTaskId: viewRootTaskId,
      source: "header",
    });
    const setNativeAddAccessibility = () => {
      root.querySelectorAll<HTMLElement>(".wx-header .wx-grip").forEach(grip => grip.setAttribute("aria-label", t("열 너비 조정")));
      root.querySelectorAll<HTMLElement>('[data-action="add-task"]').forEach((action) => {
        const row = action.closest<HTMLElement>(".wx-row[data-id]");
        const taskId = row ? taskIdFromElement(row) : null;
        const source: NativeTaskAddSource = taskId ? "row" : "header";
        const task = taskId ? tasksById.get(taskId) : undefined;
        const disabled = !editable || mutationLocked ||
          (source === "header"
            ? headerIntent.kind === "reject"
            : !task || task.type === "milestone" ||
              (viewRootTaskId !== null && scopedTaskIds?.has(taskId!) !== true));
        action.setAttribute("aria-disabled", String(disabled));
        action.tabIndex = disabled ? -1 : 0;
        if (!action.hasAttribute("role")) action.setAttribute("role", "button");
        if (source === "header") {
          const label = t(viewRootTaskId === null ? "프로젝트 최상위 작업 추가" : "범위 최상위 작업 추가");
          action.setAttribute("aria-label", label);
          action.setAttribute("title", label);
        }
      });
    };
    setNativeAddAccessibility();
    const observer = new MutationObserver(setNativeAddAccessibility);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [editable, mutationLocked, tasks, tasksById, viewRootTaskId, t]);
  const svarTasks = useMemo(() => projectTasksToSvarTasks(tasks, viewRootTaskId), [tasks, viewRootTaskId]);
  const svarLinks = useMemo(() => projectLinksToSvarLinks(links, tasks), [links, tasks]);
  const taskUpdateGateway = useMemo(
    () => createTaskUpdateGateway((local) => {
      const task = typeof local.taskId === "string" ? tasksById.get(local.taskId) : undefined;
      if (!task) return;
      const command = translateProjectTaskUpdate(local, task, calendar);
      if (command) void onTaskCommand(command);
    }),
    [calendar, onTaskCommand, tasksById],
  );
  const onUpdateTask = useCallback((event: TaskUpdateEvent) => {
    // Read mutable guards only when the widget dispatches an event, not
    // through a callback passed to a factory during React rendering.
    if (canonicalSyncDepthReference.current > 0 || !canCreateReference.current) return;
    taskUpdateGateway(event);
  }, [taskUpdateGateway]);
  const columns = useMemo(
    () => [{ id: "copySelection", header: "선택", width: 56, hidden: false, align: "center" as const, cell: ProjectTaskSelectionCell }, ...baseProjectColumns.map((column) => (
      column.id === "milestoneStage"
        ? { ...column, hidden: !columnVisibility.milestoneStage }
        : column.id === "externalId"
        ? { ...column, hidden: !columnVisibility.externalId }
        : column.id === "projectStart"
          ? {
            ...column,
            hidden: !columnVisibility.projectStart,
            sort: (first: ITask, second: ITask) => compareCanonicalTaskField(first, second, "start"),
            getter: (task: ITask) => {
              const start = typeof task.id === "string" ? tasksByIdReference.current.get(task.id)?.start : null;
              return start ? formatLocaleDateOnly(start, browserLocales()) : "—";
            },
          }
          : column.id === "projectDuration"
            ? {
              ...column,
              hidden: !columnVisibility.projectDuration,
              sort: (first: ITask, second: ITask) => compareCanonicalTaskField(first, second, "duration"),
              getter: (task: ITask) => (
                // Core renders elapsed calendar duration for its bar. Keep
                // the Grid contract truthful by reading the scheduler's
                // canonical working-day duration from the snapshot instead.
                typeof task.id === "string" && typeof tasksByIdReference.current.get(task.id)?.duration === "number"
                  ? new Intl.NumberFormat(browserLocales()).format(tasksByIdReference.current.get(task.id)!.duration!)
                  : "—"
              ),
            }
          : column.id === "baselineStart"
            ? { ...column, hidden: !columnVisibility.baselineStart, sort: (first: ITask, second: ITask) => compareCanonicalTaskField(first, second, "baselineStart") }
          : column.id === "baselineEnd"
            ? { ...column, hidden: !columnVisibility.baselineEnd, sort: (first: ITask, second: ITask) => compareCanonicalTaskField(first, second, "baselineEnd") }
          : column.id === "text"
            ? {
              ...column,
              hidden: !columnVisibility.text,
              editor: (row?: Record<string, unknown>) => {
                const taskId = typeof row?.id === "string" ? row.id : null;
                return canCreateReference.current && taskId && tasksByIdReference.current.has(taskId) ? "text" : null;
              },
            }
            : column
    ))],
    // Row updates refresh getters from the latest canonical DTO map. Column
    // definitions only change with actual layout preferences. Locale is read
    // at render time so changing language cannot replace native columns.
    [columnVisibility],
  );
  const columnDefinitionsReference = useRef(columns);
  useLayoutEffect(() => { columnDefinitionsReference.current = columns; }, [columns]);
  const initialConfig = useState(() => ({
    tasks: projectTasksToSvarTasks(tasks, viewRootTaskId),
    links: projectLinksToSvarLinks(links, tasks),
    columns: ganttWords === SVAR_LOCALES[locale]
      ? columns.map(column => ({ ...column }))
      : currentLocaleColumns(columns, locale, ganttWords),
  }))[0];
  const ganttColumnsReference = useRef<IColumnConfig[]>(initialConfig.columns);
  const initialRange = useState(() => {
    const fallback = emptyWorkspaceRange();
    const ends = initialConfig.tasks.flatMap((task) => task.end instanceof Date ? [task.end] : []).concat(fallback.end);
    // Retain the initial right extent for later compatibility expansion. Core
    // derives the left bound so a newly added earlier date cannot invert it.
    return { end: new Date(Math.max(...ends.map((date) => date.getTime()))) };
  })[0];

  const [today, setToday] = useGanttToday(projectViewVisible);
  const [todayOutcome, setTodayOutcome] = useState<"idle" | "failed">("idle");
  const todayRequest = useRef(0);
  const projectedToday = useRef<((date: string) => boolean) | null>(null);
  const registerProjectedToday = useCallback((handle: (date: string) => boolean) => {
    projectedToday.current = handle;
    return () => { if (projectedToday.current === handle) projectedToday.current = null; };
  }, []);
  const [axisStartOverride, setAxisStartOverride] = useState<{ date: Date; gridWidth: number }>();
  const controlledAxisStart = useMemo(() => {
    if (!axisStartOverride) return undefined;
    // An earlier Task added after Today must still be included in the axis.
    return svarTasks.reduce((earliest, task) => {
      if (!task.start || task.start >= earliest) return earliest;
      const padded = new Date(task.start);
      padded.setDate(padded.getDate() - 7);
      return padded;
    }, axisStartOverride.date);
  }, [axisStartOverride, svarTasks]);

  const [timelineEndMs, setTimelineEndMs] = useState(initialRange.end.getTime());
  const timelineEndReference = useRef(initialRange.end);
  const timelineExtensionFrameReference = useRef<number | null>(null);
  const timelineExtensionInputReference = useRef<ViewportStamp | undefined>(undefined);
  const deferredTimelineInputReference = useRef<ViewportStamp | null>(null);

  type TimelineState = Readonly<{
    _start?: Date;
    _end?: Date;
    _scales?: { width?: number };
    _chartWidth?: number;
    _chartHeight?: number;
    _scrollSize?: number;
    scrollLeft?: number;
  }>;

  const recordTimelineEnd = useCallback((api: IApi): void => {
    const end = (api.getState() as TimelineState)._end;
    if (!(end instanceof Date) || !Number.isFinite(end.getTime())) return;
    if (end.getTime() > timelineEndReference.current.getTime()) {
      timelineEndReference.current = new Date(end);
    }
    setTimelineEndMs(end.getTime());
  }, []);

  const expandTimelineScale = useCallback((api: IApi, minimumScaleWidth: number, source?: ViewportStamp): boolean => {
    const state = api.getState() as TimelineState;
    const scaleWidth = state._scales?.width;
    const chartWidth = state._chartWidth;
    const chartHeight = state._chartHeight;
    if (
      !Number.isFinite(minimumScaleWidth) ||
      !Number.isFinite(scaleWidth) ||
      !Number.isFinite(chartWidth) ||
      !Number.isFinite(chartHeight) ||
      !scaleWidth || !chartWidth || !chartHeight ||
      minimumScaleWidth <= scaleWidth
    ) {
      recordTimelineEnd(api);
      return false;
    }

    // Retain observed coverage only. A rejected or superseded request must
    // not create a future end that Core never rendered.
    void viewportCoordinatorReference.current?.request({ kind: "RANGE_EXTENSION", width: minimumScaleWidth }, source);
    recordTimelineEnd(api);
    return true;
  }, [recordTimelineEnd]);

  const ensureTimelineEnd = useCallback((api: IApi): void => {
    const state = api.getState() as TimelineState;
    const currentStart = state._start;
    const currentEnd = state._end;
    if (!(currentStart instanceof Date) || !(currentEnd instanceof Date)) return;

    if (currentEnd.getTime() >= timelineEndReference.current.getTime()) {
      recordTimelineEnd(api);
      return;
    }

    expandTimelineScale(api, minimumTimelineScaleWidthForEnd({
      start: currentStart,
      end: timelineEndReference.current,
      scaleMode: scaleModeReference.current,
    }));
  }, [expandTimelineScale, recordTimelineEnd]);

  const scheduleTimelineExtension = useCallback((api: IApi, source?: ViewportStamp): void => {
    if (source) timelineExtensionInputReference.current = source;
    if (timelineExtensionFrameReference.current !== null) return;
    timelineExtensionFrameReference.current = requestAnimationFrame(() => {
      timelineExtensionFrameReference.current = null;
      const input = timelineExtensionInputReference.current;
      timelineExtensionInputReference.current = undefined;
      if (apiReference.current !== api || (input && !viewportCoordinatorReference.current?.isCurrent(input))) return;
      if (viewportPortReference.current?.resizing()) {
        // Only a captured forward wheel can defer one edge check. Do not mint
        // authority or retry a passive/stale resize callback after completion.
        if (input) deferredTimelineInputReference.current = input;
        return;
      }
      const state = api.getState() as TimelineState;
      const retainedWidth = state._start instanceof Date && state._end instanceof Date && state._end < timelineEndReference.current
        ? minimumTimelineScaleWidthForEnd({ start: state._start, end: timelineEndReference.current, scaleMode: scaleModeReference.current }) : 0;
      const edgeWidth = nextTimelineScaleWidth({
        scaleWidth: state._scales?.width,
        scrollLeft: state.scrollLeft,
        viewportWidth: state._chartWidth,
        scaleMode: scaleModeReference.current,
      }) ?? 0;
      // One registered intent owns both retained coverage and edge growth.
      // A second request in this frame would cancel asynchronous recovery of
      // the first request before its geometry observation could complete.
      const minimumWidth = Math.max(retainedWidth, edgeWidth);
      if (minimumWidth) expandTimelineScale(api, minimumWidth, input);
      else recordTimelineEnd(api);
    });
  }, [expandTimelineScale, recordTimelineEnd]);

  useEffect(() => {
    const api = apiReference.current;
    if (!api || !apiInstanceId) return;
    const tag = "project-timeline-range-extension";
    api.detach(tag);

    api.on("scroll-chart", (event) => {
      if (viewportPortReference.current?.resizing() || typeof event.left !== "number") return;
      scheduleTimelineExtension(api);
    }, { tag });

    api.on("resize-chart", () => {
      if (viewportPortReference.current?.resizing()) return;
      scheduleTimelineExtension(api);
    }, { tag });

    ensureTimelineEnd(api);
    scheduleTimelineExtension(api);

    return () => {
      api.detach(tag);
      if (timelineExtensionFrameReference.current !== null) {
        cancelAnimationFrame(timelineExtensionFrameReference.current);
        timelineExtensionFrameReference.current = null;
      }
    };
  }, [apiInstanceId, ensureTimelineEnd, scheduleTimelineExtension]);

  const visibleTaskFilterKey = JSON.stringify(visibleTaskIds === null ? null : [...new Set(visibleTaskIds)].sort());
  const visibleTaskFilterKeyReference = useRef(visibleTaskFilterKey);
  useLayoutEffect(() => { visibleTaskFilterKeyReference.current = visibleTaskFilterKey; }, [visibleTaskFilterKey]);

  // Public Core coordinates must not be inferred from the integer-rounded
  // .wx-chart DOM position. The callback remains available in production.
  useLayoutEffect(() => {
    const api = apiReference.current;
    if (!api || !apiInstanceId) return;
    const read: PublicGanttViewportReader = () => {
      const state = api.getState();
      return { left: state.scrollLeft, top: state.scrollTop, continuity: {
        apiInstanceId, syncVersion: canonicalSyncVersionReference.current,
        filter: visibleTaskFilterKeyReference.current, scale: scaleModeReference.current,
        gridWidth: state.gridWidth,
        columns: JSON.stringify((state.columns ?? []).map(column => [column.id, column.width, column.hidden])),
        viewportWidth: window.innerWidth, viewportHeight: window.innerHeight,
        rootWidth: ganttScrollReference.current?.clientWidth,
        rootHeight: ganttScrollReference.current?.clientHeight,
        fullscreen: document.fullscreenElement !== null, fullscreenElement: document.fullscreenElement,
        syncDepth: canonicalSyncDepthReference.current,
      } };
    };
    onPublicViewportReader?.(read);
    return () => onPublicViewportReader?.(null);
  }, [apiInstanceId, onPublicViewportReader]);

  const diagnosticTraceReference = useRef<ReturnType<typeof createCoreActionTrace> | null>(null);
  const diagnosticContextReference = useRef<TraceContext | null>(null);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || new URLSearchParams(window.location.search).get("__coreTrace") !== "1") return;
    const api = apiReference.current, root = fullscreenFrameReference.current;
    if (!api || !root || !apiInstanceId) return;
    const context: TraceContext = { run: "manual", head: "unknown", scenario: "project", layer: "FULL_APP", apiInstance: apiInstanceId,
      projectRevision: projectRevisionReference.current, canonicalEpoch: canonicalSyncVersionReference.current, projectionEpoch: 0,
      scope: "project", filterKey: "all", scale: "Day", intentId: 0, intentSource: "initial" };
    diagnosticContextReference.current = context;
    const trace = createCoreActionTrace(() => ({ ...context, projectRevision: projectRevisionReference.current,
      canonicalEpoch: canonicalSyncVersionReference.current, scale: scaleModeReference.current,
      scope: traceFingerprint(viewRootTaskIdReference.current ?? "root"),
      filterKey: traceFingerprint(visibleTaskFilterKeyReference.current) }), () => readCoreTraceSample(api, root));
    diagnosticTraceReference.current = trace;
    trace.record("component-mount");
    const cleanup = observeCoreTrace(api, root, trace, source => { context.intentId++; context.intentSource = source; });
    Object.defineProperty(root, "__issue568Trace", { configurable: true, value: {
      snapshot: trace.snapshot, settle: trace.settle,
      configure(run: string, head: string, scenario: string) {
        if ([run, head, scenario].some(value => !/^[\w.-]{1,64}$/.test(value))) throw new Error("Invalid synthetic trace identity");
        trace.reset(); Object.assign(context, { run, head, scenario }); trace.record("scenario-start");
      },
    } });
    trace.record("react-effect-installed");
    return () => { trace.record("react-effect-cleanup"); trace.record("component-unmount"); cleanup();
      Reflect.deleteProperty(root, "__issue568Trace"); diagnosticTraceReference.current = null; diagnosticContextReference.current = null; };
  }, [apiInstanceId]);
  useLayoutEffect(() => {
    if (diagnosticContextReference.current) diagnosticContextReference.current.projectionEpoch++;
    diagnosticTraceReference.current?.record("react-commit");
  });
  const peerViewportConsumed = useRef<Readonly<{ key: string; left: number; top: number }> | null>(null);
  const peerViewportRestoreCount = useRef(0);
  const peerViewportContext = useRef({ visible: viewVisible, key: viewportContinuityKey });
  useLayoutEffect(() => { peerViewportContext.current = { visible: viewVisible, key: viewportContinuityKey }; }, [viewVisible, viewportContinuityKey]);

  useEffect(() => {
    const api = apiReference.current;
    if (!api || !apiInstanceId) return;
    if (process.env.NODE_ENV === "production") return;
    const tag = "project-peer-viewport-events", frame = fullscreenFrameReference.current;
    if (frame) Object.defineProperty(frame, "__masterganttPublicViewport", { configurable: true, get: () => { const state = api.getState(); return { left: state.scrollLeft, top: state.scrollTop }; } });
    if (frame) Object.defineProperty(frame, "__masterganttGridReveal", { configurable: true, get: () => {
      const state = api.getState();
      // Configuration start may be omitted; reveal evidence uses the rendered axis origin.
      return { start: state._scales?.start ?? state._start, cellWidth: state.cellWidth, scaleUnit: state.scales?.at(-1)?.unit, selected: state.selected };
    } });
    const events: { action: string; left: number; top: number; visible: boolean; requestedLeft?: number; width?: number; height?: number; taskId?: string; show?: boolean | string; eventSource?: string }[] = [];
    const record = (action: string, payload: { requestedLeft?: number; width?: number; height?: number; taskId?: string; show?: boolean | string; eventSource?: string }) => {
      const state = api.getState();
      events.push({ action, left: state.scrollLeft, top: state.scrollTop, visible: peerViewportContext.current.visible, ...payload });
      if (events.length > 256) events.shift();
      if (frame) frame.dataset.ganttPublicScrollEvents = JSON.stringify(events);
    };
    api.on("scroll-chart", (event) => record("scroll-chart", { requestedLeft: event.left }), { tag });
    api.on("resize-chart", (event) => record("resize-chart", { width: event.width, height: event.height }), { tag });
    api.on("select-task", (event) => record("select-task", { taskId: String(event.id), show: event.show, eventSource: event.eventSource }), { tag });
    return () => { api.detach(tag); if (frame) { Reflect.deleteProperty(frame, "__masterganttPublicViewport"); Reflect.deleteProperty(frame, "__masterganttGridReveal"); } };
  }, [apiInstanceId]);

  useEffect(() => {
    const api = apiReference.current, widget = timelineWidget.current, model = milestoneTimeline?.timelineModel;
    if (!timelineEnabled || !viewVisible || !api || !widget || !model) return;
    let cancelled = false, frame: number | null = null, awaiting = false, requested = false;
    const tag = "project-milestone-lane-geometry";
    const milestoneLaneMeasure = () => {
      frame = null;
      awaiting = true; requested = false;
      const queue = canonicalSyncQueueReference.current;
      void queue.then(() => {
        if (cancelled || apiReference.current !== api || !peerViewportContext.current.visible) return;
        // A queued canonical write can advance the version while we wait.
        // Measure its completed state; request again only if a newer queue won.
        if (canonicalSyncQueueReference.current !== queue) { requested = true; return; }
        const version = canonicalSyncVersionReference.current;
        const geometry = readMilestonePlotGeometry(api, widget), started = performance.now();
        const snapshot = api.getState(), reader = { getState: () => snapshot };
        const points: MilestoneLanePoint[] = [];
        if (geometry) for (const row of model.timeline.datedMilestones) {
          const coordinate = milestoneDateCoordinate(reader, row.date!);
          // Project against the rendered native scale origin, not a potentially
          // stale Core scrollLeft. Native bars and the scale share this DOM axis.
          const viewportX = coordinate ? coordinate.contentX + geometry.axisOrigin : NaN;
          if (coordinate?.insideRange && Number.isFinite(viewportX) && viewportX >= geometry.visibleLeft && viewportX < geometry.visibleRight) points.push({ row, viewportX });
        }
        setLaneGeometry(geometry); setLanePoints(points);
        setLaneSource({ model, context: viewportContinuityKey, scale: scaleMode, api: apiInstanceId, display: timelinePreviewDisplay });
        laneMeasurement.current = { count: (laneMeasurement.current?.count ?? 0) + 1, coordinateCount: model.timeline.datedMilestones.length,
          durationMs: performance.now() - started, sourceTasks: model.canonical.tasks.length, sourceMilestones: model.timeline.milestones.length, queueVersion: version };
      }).finally(() => {
        awaiting = false;
        if (!cancelled && requested) { requested = false; milestoneLaneSchedule(); }
      });
    };
    const milestoneLaneSchedule = () => { if (awaiting) requested = true; else if (frame === null) frame = requestAnimationFrame(milestoneLaneMeasure); };
    const owner = ganttScrollReference.current, chart = widget.querySelector<HTMLElement>(".wx-chart");
    for (const action of ["scroll-chart", "resize-chart", "resize-grid", "filter-tasks", "update-task"] as const) api.on(action, milestoneLaneSchedule, { tag });
    const resize = new ResizeObserver(milestoneLaneSchedule); resize.observe(widget); if (chart) resize.observe(chart); if (owner) resize.observe(owner);
    // Native Chart scrolling does not necessarily bubble to the outer wrapper.
    owner?.addEventListener("scroll", milestoneLaneSchedule, { passive: true }); chart?.addEventListener("scroll", milestoneLaneSchedule, { passive: true }); window.addEventListener("resize", milestoneLaneSchedule); milestoneLaneSchedule();
    return () => { cancelled = true; if (frame !== null) cancelAnimationFrame(frame); api.detach(tag); resize.disconnect(); owner?.removeEventListener("scroll", milestoneLaneSchedule); chart?.removeEventListener("scroll", milestoneLaneSchedule); window.removeEventListener("resize", milestoneLaneSchedule); };
  }, [apiInstanceId, timelineEnabled, viewVisible, milestoneTimeline?.timelineModel, scaleMode, viewportContinuityKey, timelinePreviewDisplay]);

  const milestoneProbeRequest = useRef<{ api: IApi; ids: string[]; source: readonly ProjectTaskDto[]; filterKey: string; request: number } | null>(null);
  const milestoneProbeGeneration = useRef(0);
  // Init can expose diagnostics before React commits the API identity. Readiness
  // is independently owned by the post-layout viewport installation below.
  const milestoneProbeReadyReference = useRef<{ api: IApi; id: string; coordinator: ViewportCoordinator } | null>(null);
  const milestoneProbeLifecycleReference = useRef<{ api: IApi; frame: HTMLDivElement; id: string; cleanup: () => void } | null>(null);
  const latestInitializedApiIdReference = useRef<string | null>(null);
  // MT1 technical probe only; never attach it in production. Initialize it
  // synchronously in SVAR init and reconcile StrictMode mount/cleanup here.
  const installMilestoneProbe = useCallback((api: IApi, instanceId: string, frame: HTMLDivElement) => {
    if (process.env.NODE_ENV === "production" || !frame.isConnected ||
        apiReference.current !== api || latestInitializedApiIdReference.current !== instanceId) return;
    const previous = milestoneProbeLifecycleReference.current;
    if (previous?.api === api && previous.frame === frame && previous.id === instanceId) return;
    previous?.cleanup();
    const tag = "project-milestone-timeline-probe";
    api.detach(tag);
    const events: { action: string; left: number; top: number }[] = [];
    for (const action of ["filter-tasks", "scroll-chart", "resize-chart"] as const) {
      api.on(action, () => {
        const state = api.getState();
        events.push({ action, left: state.scrollLeft, top: state.scrollTop });
        if (events.length > 64) events.shift();
      }, { tag });
    }
    let active = true;
    const isReady = () => {
      const ready = milestoneProbeReadyReference.current;
      return active && frame.isConnected && apiReference.current === api &&
        latestInitializedApiIdReference.current === instanceId &&
        frame.dataset.projectGanttApiInstance === instanceId &&
        ready?.api === api && ready.id === instanceId &&
        ready.coordinator === viewportCoordinatorReference.current;
    };
    Object.defineProperty(frame, "__masterganttMilestoneTimeline", { configurable: true, value: {
      // O(1): no large Core task/scale serialization in the readiness poll.
      instance: instanceId,
      get ready() { return isReady(); },
      preview: (enabled: boolean) => { if (isReady() && typeof enabled === "boolean") setTimelinePreview(enabled); },
      display: (mode: string) => { if (isReady() && (mode === "all" || mode === "grid" || mode === "chart")) setTimelinePreviewDisplay(mode); },
      laneMeasurement: () => laneMeasurement.current,
      coordinate: (date: string) => milestoneDateCoordinate(api, date),
      reveal: async (date: string) => {
        if (!isReady()) return false;
        await canonicalSyncQueueReference.current;
        if (!isReady() || !peerViewportContext.current.visible) return false;
        const coordinate = milestoneDateCoordinate(api, date), widget = timelineWidget.current;
        if (!coordinate?.insideRange || !widget) return false;
        const geometry = readMilestonePlotGeometry(api, widget);
        if (!geometry) return "NOT_MEASURABLE";
        const actualX = coordinate.contentX + geometry.axisOrigin;
        // Preserve calendar-day coordinates and an already-visible viewport.
        // Native {date} scrolling has distinct DST/week semantics. Only the
        // existing diagnostic owner may reconcile a delayed native offset.
        if (coordinate.visible && Math.abs(geometry.axisOrigin + api.getState().scrollLeft) <= 1 &&
          actualX >= 0 && actualX < geometry.width) return "SETTLED";
        const chart = widget.querySelector<HTMLElement>(".wx-chart");
        if (!chart) return "NOT_MEASURABLE";
        // Near the axis end Core reveals a date at the last scrollable offset;
        // its calendar contentX and native bar anchor remain unchanged.
        const left = Math.min(coordinate.contentX, Math.max(0, chart.scrollWidth - chart.clientWidth));
        return viewportCoordinatorReference.current?.request({ kind: "DIAGNOSTIC_SCROLL", left });
      },
      nativeDateReveal: (date: string) => isReady() ? viewportCoordinatorReference.current?.request({ kind: "DIAGNOSTIC_DATE_REVEAL", date: localDateFromDateOnly(date as DateOnly) }) : Promise.resolve(),
      scroll: (left: number) => isReady() && Number.isFinite(left) && left >= 0 ? viewportCoordinatorReference.current?.request({ kind: "DIAGNOSTIC_SCROLL", left }) : Promise.resolve(),
      filter: async (ids: string[] | null) => {
        if (!isReady() || (ids !== null && (ids.length > 500 || !ids.every(id => typeof id === "string")))) return;
        const generation = ++milestoneProbeGeneration.current;
        const source = tasksReference.current;
        milestoneProbeRequest.current = ids === null ? null : { api, ids: [...ids], source, filterKey: visibleTaskFilterKeyReference.current, request: generation };
        await canonicalSyncQueueReference.current;
        if (!isReady() || milestoneProbeGeneration.current !== generation || source !== tasksReference.current || !peerViewportContext.current.visible) return;
        await filterMilestoneWbsRows(api, process.env.NEXT_PUBLIC_GANTT_WBS_MODE === "legacy" ? ids : source.filter(task => task.type !== "milestone" && (ids === null || ids.includes(task.taskId))).map(task => task.taskId));
      },
      select: async (ids: string[]) => { if (!isReady()) return; for (const id of ids) await api.exec("select-task", { id, toggle: true, show: false, eventSource: "project-owned-selection" }); },
      read: () => {
        const state = api.getState();
        const serialized = api.serialize({ data: "tasks" });
        const coreTasks = Array.isArray(serialized) ? serialized as ITask[] : null;
        return { selected: (state.selected ?? []).map(String), appSelection: [...selectedTaskIdsReference.current],
          clipboardIds: taskClipboardReference.current === null ? [] : taskClipboardReference.current.mode === "cut"
            ? [taskClipboardReference.current.taskId] : [...taskClipboardReference.current.taskIds],
          canonicalTaskCount: tasksReference.current.length, coreTaskCount: coreTasks?.length ?? null,
          coreOrdinaryTaskCount: coreTasks?.filter(task => task.type === "task").length ?? null,
          coreMilestoneCount: coreTasks?.filter(task => task.type === "milestone").length ?? null, instance: instanceId, left: state.scrollLeft, top: state.scrollTop, gridWidth: state.gridWidth,
          start: state._scales?.start, end: state._scales?.end, width: state._scales?.width, chartWidth: state._chartWidth,
          weekStart: state._weekStart,
          scaleRows: state._scales?.rows.map(row => ({ count: row.cells.length, width: row.cells.reduce((sum, cell) => sum + cell.width, 0), first: row.cells.slice(0, 3).map(cell => ({ date: Reflect.get(cell, "date") instanceof Date ? Reflect.get(cell, "date") : null, width: cell.width, value: cell.value })), last: row.cells.slice(-3).map(cell => ({ date: Reflect.get(cell, "date") instanceof Date ? Reflect.get(cell, "date") : null, width: cell.width, value: cell.value })) })),
          rows: state._tasks.slice(0, 500).map(task => ({ id: task.id, y: task.$y, x: task.$x, height: task.$h })),
          links: state.links.map(link => ({ id: link.id, source: link.source, target: link.target, type: link.type })).slice(0, 500),
          canonicalIds: tasksReference.current.slice(0, 500).map(task => task.taskId), events: [...events] };
      },
    } });
    const published = Reflect.get(frame, "__masterganttMilestoneTimeline");
    const cleanup = () => {
      active = false;
      api.detach(tag);
      if (Reflect.get(frame, "__masterganttMilestoneTimeline") === published)
        Reflect.deleteProperty(frame, "__masterganttMilestoneTimeline");
      milestoneProbeRequest.current = null;
      milestoneProbeGeneration.current += 1;
      if (milestoneProbeLifecycleReference.current?.cleanup === cleanup)
        milestoneProbeLifecycleReference.current = null;
    };
    milestoneProbeLifecycleReference.current = { api, frame, id: instanceId, cleanup };
  }, []);
  useLayoutEffect(() => {
    const api = apiReference.current, frame = fullscreenFrameReference.current;
    const id = latestInitializedApiIdReference.current ?? apiInstanceId;
    if (api && frame && id) installMilestoneProbe(api, id, frame);
    return () => {
      const owned = milestoneProbeLifecycleReference.current;
      if (owned?.api === api && owned.frame === frame) owned.cleanup();
    };
  }, [apiInstanceId, installMilestoneProbe]);

  const projection = useMemo(() => buildProjection({ revision: projectRevision, tasks: svarTasks, links: svarLinks, displayTasks: tasks }, { scope: viewRootTaskId, filter: visibleTaskIds, displayMode: wbsDisplayMode, columnPrefs: [columnVisibility], scale: scaleMode }), [projectRevision, svarTasks, svarLinks, tasks, viewRootTaskId, visibleTaskIds, columnVisibility, scaleMode, wbsDisplayMode]);
  const projectionReference = useRef(projection);
  useLayoutEffect(() => { projectionReference.current = projection; }, [projection]);
  const appliedProjectionReference = useRef<CanonicalProjection | null>(null);
  const canonicalViewportGeometry = JSON.stringify([calendar, visibleTaskFilterKey, tasks.map((task) => [task.taskId, task.externalId, task.parentExternalId, task.siblingOrder, task.type, task.start, task.end, task.duration, task.requestedStart, task.scheduleMode, task.baselineStart, task.baselineDuration, task.baselineEnd]), svarLinks]);
  const canonicalViewportMetadata = JSON.stringify(tasks.map((task) => [task.name, task.description, task.url, task.progress, task.status]));
  // Explicit peer/navigation restoration outranks an older metadata-only scroll.
  const peerRestoreAuthorityEpoch = useRef(0);
  const metadataViewportReference = useRef<{ api: IApi; key: string; version: number; filter: string; left: number; top: number; scale: GanttScaleMode; gridWidth: number | undefined; columns: string; peerEpoch: number; stamp: ViewportStamp | null; protect: boolean; consumed: boolean; handoff: { left: number; top: number }; geometry: string; root: HTMLDivElement; hasInput: () => boolean; cleanup: () => void } | null>(null);
  // The visible navigation return has stronger authority than metadata-only
  // reconciliation. Hold it from the layout phase until its queued restore
  // settles, not just while scroll-chart is issued (nested frame returns).
  const pendingPeerRestoreReference = useRef<PeerViewportRestore | null>(null);
  const viewportContextReference = useRef<ViewportContext | null>(null);
  useLayoutEffect(() => {
    const api = apiReference.current;
    const columns = JSON.stringify((api?.getState().columns ?? []).map(column => [column.id, column.width, column.hidden]));
    viewportContextReference.current = {
      apiInstance: apiInstanceId ?? "", revision: projectRevision, key: viewportContinuityKey,
      scope: viewRootTaskId, filter: visibleTaskFilterKey, scale: scaleMode, columns,
      geometry: canonicalViewportGeometry, bookmarkGeometry: JSON.stringify([calendar, tasks.map(task => [task.taskId, task.parentExternalId, task.type, task.start, task.end, task.duration]), svarLinks]),
      visible: viewVisible, empty: projection.logicalVisibleIds.length === 0,
      filtered: filterActive,
      projectionEpoch: 0, receiptFilter: traceFingerprint(viewportContinuityKey),
    };
    const snapshot = metadataViewportReference.current;
    if (snapshot && (!viewVisible || snapshot.key !== viewportContinuityKey || snapshot.geometry !== canonicalViewportGeometry)) {
      snapshot.cleanup(); metadataViewportReference.current = null;
    }
    viewportCoordinatorReference.current?.contextChanged();
  }, [apiInstanceId, projectRevision, viewportContinuityKey, viewRootTaskId, visibleTaskFilterKey, scaleMode, canonicalViewportGeometry, viewVisible, projection.logicalVisibleIds.length, visibleTaskIds, filterActive, calendar, tasks, svarLinks]);
  useLayoutEffect(() => {
    const request = mutationRequest;
    if (!request?.copyViewport) { copyViewportRevocationReference.current = null; return; }
    if (copyViewportRevocationReference.current?.requestId !== request.requestId)
      copyViewportRevocationReference.current = { requestId: request.requestId, lease: createCopyViewportRevocation(request.copyViewport) };
    const lease = copyViewportRevocationReference.current.lease;
    try {
      const sample = viewportPortReference.current?.read();
      if (sample) lease.observe(sample, readCopyEnvironment());
      else lease.invalidate();
    } catch { lease.invalidate(); }
  });
  useEffect(() => {
    const api = apiReference.current;
    if (!api || !apiInstanceId) return;
    const tag = "project-copy-viewport-context";
    api.on("resize-grid", () => copyViewportRevocationReference.current?.lease.invalidate(), { tag });
    api.on("set-columns", () => {
      const lease = copyViewportRevocationReference.current?.lease;
      if (!lease) return;
      try {
        const sample = viewportPortReference.current?.read();
        if (sample) lease.observe(sample, readCopyEnvironment());
        else lease.invalidate();
      } catch { lease.invalidate(); }
    }, { tag });
    return () => api.detach(tag);
  }, [apiInstanceId, readCopyEnvironment]);
  useEffect(() => {
    const environmentChanged = (event: Event) => {
      const lease = copyViewportRevocationReference.current?.lease;
      if (!lease) return;
      if (event.type === "resize") lease.observeEnvironment(readCopyEnvironment());
      else lease.invalidate();
    };
    window.addEventListener("resize", environmentChanged);
    document.addEventListener("fullscreenchange", environmentChanged);
    document.addEventListener("visibilitychange", environmentChanged);
    return () => {
      window.removeEventListener("resize", environmentChanged);
      document.removeEventListener("fullscreenchange", environmentChanged);
      document.removeEventListener("visibilitychange", environmentChanged);
    };
  }, [readCopyEnvironment]);
  const extendTodayStart = useCallback(async (date: Date, width: number, current: () => boolean) => {
    const api = apiReference.current;
    const port = viewportPortReference.current;
    if (!api || !port || !current() || mutationLockedReference.current || inlineSessionReference.current) return false;
    const before = api.getState(), axis = before._scales;
    if (!axis) return false;
    const mode = scaleModeReference.current;
    const start = new Date(date);
    start.setDate(start.getDate() - (mode === "day" ? 7 : 28));
    const projectedWidth = width + (localDayOrdinal(axis.start) - localDayOrdinal(start)) * GANTT_CELL_WIDTH[mode] / (mode === "day" ? 1 : 7);
    if (!Number.isFinite(projectedWidth) || projectedWidth > MAX_TIMELINE_WIDTH) return false;

    const top = before.scrollTop;
    const selected = [...(before.selected ?? [])];
    const gridWidth = before.gridWidth ?? 480;
    const columns = before.columns ?? [];
    const parentIds = new Set((api.serialize({ data: "tasks" }) as ITask[] | null ?? [])
      .flatMap(task => task.parent ? [String(task.parent)] : []));
    const summaries = new Map([...parentIds].map(id => [id, api.getTask(id)?.open === true] as const));
    // Bounded, explicit opt-in to Core reconfiguration, using the existing
    // initial input objects so Core retains its current native tree.
    for (const column of initialConfig.columns) {
      const saved = columns.find(candidate => candidate.id === column.id);
      if (saved) Object.assign(column, { width: saved.width, hidden: saved.hidden, flexgrow: saved.flexgrow });
    }
    projectionReceiptReference.current = null;
    consistencyReference.current?.observation.invalidate();
    flushSync(() => setAxisStartOverride({ date: start, gridWidth }));

    const controller = new AbortController();
    try {
      for (let count = 0; count < 12 && current(); count++) {
        const observed = api.getState();
        if (observed.start?.getTime() === start.getTime() && observed._scales && localDayOrdinal(observed._scales.start) <= localDayOrdinal(date)) {
          const membership = new Set(projectionReference.current.membershipIds);
          await api.exec("filter-tasks", { open: false, filter: (task: ITask) => membership.has(String(task.id)) });
          if (!current()) return false;
          await restoreOwnedPresentationSort(api, current);
          for (const [id, open] of summaries) {
            if (!current()) return false;
            if (api.getTask(id) && Boolean(api.getTask(id).open) !== open)
              await api.exec("open-task", { id, mode: open });
          }
          for (const id of selected) {
            if (!current()) return false;
            if (!(api.getState().selected ?? []).includes(id))
              await api.exec("select-task", { id, toggle: true, show: false, eventSource: "project-owned-selection" });
          }
          if (!current()) return false;
          taskFilterAppliedReference.current = true;
          appliedTaskFilterReference.current = { api, key: projectionReference.current.keys.membership, structure: projectionReference.current.keys.structure };
          requestProjectionObservationReference.current?.();
          return Math.abs(api.getState().scrollTop - top) <= 1;
        }
        if (!await port.frame(controller.signal)) break;
      }
      return false;
    } finally {
      controller.abort();
    }
  }, [initialConfig, restoreOwnedPresentationSort]);

  async function revealToday() {
    const id = ++todayRequest.current;
    setTodayOutcome("idle");
    const date = todayLocalDateString();
    setToday(date);
    if (scheduleView !== "wbs") {
      if (projectedToday.current?.(date)) return;
      if (todayRequest.current === id) setTodayOutcome("failed");
      return;
    }
    nativeAddContinuityReference.current = null;
    metadataViewportReference.current?.cleanup();
    metadataViewportReference.current = null;
    gridStartRevealReference.current = null;
    const words = nativeLocaleReference.current.words;
    const pending = viewportCoordinatorReference.current?.request({
      kind: "DATE_REVEAL", date: localDateFromDateOnly(date as DateOnly),
      sourceCurrent: () => todayRequest.current === id && scheduleViewReference.current === "wbs" &&
        date === todayLocalDateString() && words === nativeLocaleReference.current.words && !mutationLockedReference.current && !inlineSessionReference.current,
    });
    requestProjectionObservationReference.current?.();
    const outcome = await pending;
    if (todayRequest.current === id && outcome !== "SETTLED" && outcome !== "SUPERSEDED") setTodayOutcome("failed");
  }

  useEffect(() => {
    const api = apiReference.current, root = ganttScrollReference.current, frame = fullscreenFrameReference.current;
    if (!api || !root || !frame || !apiInstanceId || !viewportContextReference.current) return;
    const observeAxis = () => {
      // Ordering only: viewport completion must never join the data queue.
      void canonicalSyncQueueReference.current.then(() => {
        if (apiReference.current === api && !consistencyBlockedReference.current)
          requestProjectionObservationReference.current?.();
      });
    };
    const port = createSvarViewportPort({ api, root, frame,
      context: () => ({ ...viewportContextReference.current!, projectionEpoch: projectionReceiptGeneration.current,
        columns: JSON.stringify((api.getState().columns ?? []).map(column => [column.id, column.width, column.hidden])) }),
      receipt: () => consistencyReference.current?.dataReady() ? projectionReceiptReference.current : null,
      requestedEnd: () => timelineEndReference.current, recordEnd: () => recordTimelineEnd(api),
      axisIdle: () => {
        const source = deferredTimelineInputReference.current;
        deferredTimelineInputReference.current = null;
        if (source && viewportCoordinatorReference.current?.isCurrent(source)) scheduleTimelineExtension(api, source);
      },
      axisSettled: observeAxis,
      axisRetiredWithLayoutChange: observeAxis,
      lease: () => ({ stamp: viewportCoordinatorReference.current!.stamp(), priority: 1 }),
      canChangeAxis: () => consistencyReference.current?.dataReady() === true && api.getState().scales?.at(-1)?.unit === scaleModeReference.current,
      extendStart: extendTodayStart,
      nativeForwardInput: left => {
        const coordinator = viewportCoordinatorReference.current;
        if (!coordinator) return;
        coordinator.userInput();
        const source = coordinator.stamp(), state = api.getState();
        const width = nextTimelineScaleWidth({ scaleWidth: state._scales?.width, scrollLeft: left, viewportWidth: state._chartWidth, scaleMode: scaleModeReference.current });
        if (width) expandTimelineScale(api, width, source);
      },
    });
    const coordinator = createViewportCoordinator(port);
    viewportPortReference.current = port; viewportCoordinatorReference.current = coordinator;
    const consistency = createProductConsistency({ api, root, apiInstance: apiInstanceId,
      projection: () => projectionReference.current,
      presentationSort: () => presentationSortReference.current.api === api ? presentationSortReference.current.effective : EMPTY_PRESENTATION_SORT,
      replayPresentationSort: isCurrent => restoreOwnedPresentationSort(api, isCurrent),
      identity: () => ({ revision: projectionReference.current.revision, keys: projectionReference.current.keys,
        query: viewportContextReference.current?.key ?? "", scope: viewportContextReference.current?.scope ?? null }),
      visible: () => peerViewportContext.current.visible,
      blocked: () => consistencyBlockedReference.current,
      intent: () => ({ stamp: coordinator.stamp(), priority: 1 }), frame: port.frame,
      observationFrame: observationAnimationFrame,
    });
    consistencyReference.current = consistency;
    const dirtyTag = "project-consistency-dirty";
    for (const action of ["add-task", "update-task", "move-task", "delete-task", "add-link", "update-link", "delete-link"] as const)
      api.on(action, () => { if (canonicalSyncDepthReference.current === 0) { consistency.invalidate(); projectionReceiptReference.current = null; } }, { tag: dirtyTag });
    onViewportController?.({ stamp: coordinator.stamp, isCurrent: coordinator.isCurrent, filterInput: () => { nativeAddContinuityReference.current = null; coordinator.filterInput(); metadataViewportReference.current?.cleanup(); metadataViewportReference.current = null; }, capture: () => { const sample = port.read(); return sample.measurable ? sample : null; }, request: command => {
      if (command.kind === "TASK_REVEAL" || command.kind === "DATE_REVEAL") { gridStartRevealReference.current = null; nativeAddContinuityReference.current = null; metadataViewportReference.current?.cleanup(); metadataViewportReference.current = null; }
      return coordinator.request(command);
    } });
    const input = (event: Event) => {
      gridStartRevealReference.current = null;
      if (!(event.target instanceof Element)) return;
      const filter = (event.type === "input" || event.type === "change") && event.target.closest(".project-schedule-filter-toolbar, .project-task-filter-panel");
      if (filter) coordinator.filterInput();
      else if (((root.contains(event.target) && event.target.closest(".wx-chart, .wx-gantt, .wx-table-container")) ||
          (frame?.contains(event.target) && event.target.closest("[data-schedule-view-scroll]"))) && !event.target.closest("dialog")) {
        // Density owns one wheel-burst lease. Sub-threshold tail events must
        // not revoke its in-flight anchor; unrelated native input still wins.
        if (!(event instanceof WheelEvent && event.ctrlKey && !event.altKey && !event.metaKey && event.cancelable && isDensityWheelTarget(event.target, frame ?? root, densityWheelPointer(event)))) coordinator.userInput();
        if (event instanceof WheelEvent && event.deltaX > 0 && !event.ctrlKey && event.target.closest(".wx-chart"))
          scheduleTimelineExtension(api, coordinator.stamp());
      }
      else return;
      metadataViewportReference.current?.cleanup(); metadataViewportReference.current = null;
      nativeAddContinuityReference.current = null;
    };
    const events = ["pointerdown", "wheel", "keydown", "touchstart", "input", "change"];
    for (const event of events) document.addEventListener(event, input, { capture: true, passive: true });
    scheduleTimelineExtension(api);
    // This effect runs after the React layout commit and only publishes after
    // the matching viewport coordinator and its input listeners are installed.
    if (process.env.NODE_ENV !== "production")
      milestoneProbeReadyReference.current = { api, id: apiInstanceId, coordinator };
    return () => {
      if (milestoneProbeReadyReference.current?.coordinator === coordinator)
        milestoneProbeReadyReference.current = null;
      nativeAddContinuityReference.current = null;
      consistency.dispose(); api.detach(dirtyTag);
      if (consistencyReference.current === consistency) consistencyReference.current = null;
      coordinator.dispose(); port.dispose();
      deferredTimelineInputReference.current = null;
      timelineExtensionInputReference.current = undefined;
      if (viewportCoordinatorReference.current === coordinator) viewportCoordinatorReference.current = null;
      if (viewportPortReference.current === port) viewportPortReference.current = null;
      for (const event of events) document.removeEventListener(event, input, true);
      onViewportController?.(null);
      metadataViewportReference.current?.cleanup(); metadataViewportReference.current = null;
    };
  }, [apiInstanceId, onViewportController, recordTimelineEnd, scheduleTimelineExtension, expandTimelineScale, restoreOwnedPresentationSort, extendTodayStart]);
  useEffect(() => {
    const root = ganttScrollReference.current;
    if (!root || !apiInstanceId) return;
    const inputRoot = fullscreenFrameReference.current;
    if (!inputRoot) return;
    const primary = window.matchMedia("(pointer: coarse)");
    const any = window.matchMedia("(any-pointer: coarse)");
    const accumulator = createDensityWheel();
    let coarseCapability: boolean | undefined;
    let scheduled = 0, direction = 0, lastWheel = -Infinity, pointerY: number | null = null;
    const change = (level: number, coarse: boolean, y: number | null) => {
      const previous = densityReference.current;
      if (level === previous.level && coarse === previous.coarse) return;
      const coordinator = viewportCoordinatorReference.current;
      const sample = viewportPortReference.current?.read();
      const vertical = root.querySelector<HTMLElement>(".wx-gantt");
      if (scheduleViewReference.current === "wbs" && coordinator && sample?.measurable && vertical) {
        const body = vertical.getBoundingClientRect();
        const targetY = y ?? body.top + body.height / 2;
        const rows = [...root.querySelectorAll<HTMLElement>(".wx-table .wx-row[data-id]")]
          .map(row => ({ row, box: row.getBoundingClientRect() }))
          .filter(({ box }) => box.bottom > body.top && box.top < body.bottom);
        const nearest = rows.reduce<(typeof rows)[number] | null>((nearest, candidate) => {
          const center = (box: DOMRect) => box.top + box.height / 2;
          return !nearest || Math.abs(center(candidate.box) - targetY) < Math.abs(center(nearest.box) - targetY) ? candidate : nearest;
        }, null);
        if (nearest?.row.dataset.id) {
          const { row, box } = nearest;
          pendingDensityAnchor.current = { rowId: row.dataset.id!, offset: box.top + box.height / 2 - body.top, left: sample.core.left, source: coordinator.stamp() };
        }
      }
      projectionReceiptReference.current = null;
      if (scheduleViewReference.current !== "wbs") {
        inputRoot.querySelector('[data-schedule-view-scroll]')?.dispatchEvent(
          new CustomEvent("project-gantt-density", { detail: { pointerY: y } }));
      }
      densityReference.current = { level, coarse };
      setDensity({ level, coarse });
    };
    const syncPointer = () => {
      // Capability is an initial hint, not the active input. A primary-pointer
      // change must not undo mouse density while secondary touch is unchanged.
      const coarse = primary.matches || any.matches;
      if (coarse === coarseCapability) return;
      coarseCapability = coarse;
      if (coarse === densityReference.current.coarse) return;
      viewportCoordinatorReference.current?.userInput();
      accumulator.reset();
      change(0, coarse, null);
    };
    const touch = (event: PointerEvent) => {
      if (!event.isTrusted || event.pointerType !== "touch" || !event.isPrimary ||
          !(event.target instanceof Element) || !isDensityWheelTarget(event.target, inputRoot, { x: event.clientX, y: event.clientY }) ||
          densityBlockedReference.current) return;
      cancelAnimationFrame(scheduled);
      scheduled = 0;
      accumulator.reset();
      lastWheel = -Infinity;
      viewportCoordinatorReference.current?.userInput();
      change(0, true, event.clientY);
    };
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey || event.altKey || event.metaKey || !event.cancelable || !(event.target instanceof Element) || !isDensityWheelTarget(event.target, inputRoot, densityWheelPointer(event))) return;
      event.preventDefault();
      event.stopPropagation();
      // Native mutation/recovery owns temporary row geometry. Consume the
      // shortcut but pause density until that canonical boundary settles.
      if (densityBlockedReference.current || event.buttons !== 0) {
        accumulator.reset();
        return;
      }
      pointerY = densityWheelPointer(event)?.y ?? null;
      const now = performance.now();
      if (now - lastWheel > 250) viewportCoordinatorReference.current?.userInput();
      lastWheel = now;
      const next = accumulator.push(event.deltaY, event.deltaMode, now);
      if (!next) return;
      direction = next;
      if (scheduled) return;
      const requestedView = scheduleViewReference.current;
      const requestedSource = viewportCoordinatorReference.current?.stamp();
      scheduled = requestAnimationFrame(() => {
        scheduled = 0;
        if (densityBlockedReference.current || requestedView !== scheduleViewReference.current ||
            (requestedSource && !viewportCoordinatorReference.current?.validSource(requestedSource))) { accumulator.reset(); return; }
        const current = densityReference.current;
        // Enter the mouse profile at 34px from the 44px touch default.
        // Upward input at the initial maximum must never shrink a row.
        const coarse = current.coarse && (!event.isTrusted || direction < 0);
        const level = current.coarse ? 0 : nextDensityLevel(current.level, direction, coarse);
        if (level !== current.level || coarse !== current.coarse) viewportCoordinatorReference.current?.userInput();
        change(level, coarse, pointerY);
      });
    };
    syncPointer();
    primary.addEventListener("change", syncPointer);
    any.addEventListener("change", syncPointer);
    inputRoot.addEventListener("wheel", wheel, { capture: true, passive: false });
    inputRoot.addEventListener("pointerdown", touch);
    return () => {
      cancelAnimationFrame(scheduled);
      inputRoot.removeEventListener("wheel", wheel, true);
      inputRoot.removeEventListener("pointerdown", touch);
      primary.removeEventListener("change", syncPointer);
      any.removeEventListener("change", syncPointer);
    };
  }, [apiInstanceId]);
  useEffect(() => {
    const anchor = pendingDensityAnchor.current;
    pendingDensityAnchor.current = null;
    const coordinator = viewportCoordinatorReference.current;
    if (anchor && coordinator?.validSource(anchor.source)) {
      void coordinator.request({ kind: "DENSITY_ANCHOR", rowId: anchor.rowId, offset: anchor.offset, left: anchor.left }, anchor.source);
    }
  }, [ganttCellHeight]);

  useLayoutEffect(() => {
    if (!viewVisible || !apiInstanceId || !peerViewportRestore ||
      peerViewportRestore.key !== viewportContinuityKey ||
      peerViewportConsumed.current === peerViewportRestore) return;
    pendingPeerRestoreReference.current = peerViewportRestore;
    peerRestoreAuthorityEpoch.current += 1;
    metadataViewportReference.current?.cleanup();
    metadataViewportReference.current = null;
    return () => {
      if (pendingPeerRestoreReference.current === peerViewportRestore)
        pendingPeerRestoreReference.current = null;
    };
  }, [viewVisible, apiInstanceId, peerViewportRestore, viewportContinuityKey]);
  useEffect(() => () => {
    metadataViewportReference.current?.cleanup();
    metadataViewportReference.current = null;
  }, []);
  const restoreCanonicalMetadataViewport = useCallback(async (api: IApi) => {
    const request = metadataViewportReference.current;
    if (!request || request.consumed) return;
    request.consumed = true;
    // A no-op render has no authority to replay coordinates after receipt wait.
    if (!request.protect && request.left === 0 && request.top === 0) return;
    // The data queue must finish before #570 can observe a projection receipt.
    // Enqueue viewport intent without awaiting that receipt inside the data queue.
    void canonicalSyncQueueReference.current.then(() => {
      if (metadataViewportReference.current !== request || request.hasInput() || pendingPeerRestoreReference.current ||
        request.peerEpoch !== peerRestoreAuthorityEpoch.current || api !== apiReference.current ||
        request.root !== ganttScrollReference.current || !request.stamp) return;
      void viewportCoordinatorReference.current?.request({ kind: "PASSIVE_RESTORE", position: { left: request.left, top: request.top }, protect: request.protect }, request.stamp);
    });
  }, []);
  useEffect(() => {
    const consistency = consistencyReference.current;
    if (!consistency) return;
    if (mutationPending && consistency.recovery.state().recovery.phase !== "PENDING") {
      if (!mutationRequest) return;
      mutationTicketReference.current = consistency.recovery.beginMutation(mutationRequest.requestId, mutationRequest.affectedIds, mutationRequest.baseRevision);
      projectionReceiptReference.current = null;
      consistency.observation.invalidate();
    } else if (!mutationPending && consistency.recovery.state().recovery.phase === "PENDING") {
      // The Workspace owns the exact HTTP response and latest canonical GET.
      // A completed request becomes reconcilable only once its result is known.
      consistency.invalidate();
      const ticket = mutationTicketReference.current;
      if (ticket) consistency.recovery.completeMutation(ticket, mutationRequest?.outcome === 401 ? 401 : canonicalRecoveryBlocked ? "NETWORK" : mutationRequest?.outcome ?? "SUCCESS");
      mutationTicketReference.current = null;
    }
  }, [mutationPending, mutationRequest, canonicalRecoveryBlocked, apiInstanceId]);

  useEffect(() => {
    // editable follows the Workspace's server-confirmed session check/unlock.
    if (editable) consistencyReference.current?.recovery.confirmAuthorization();
  }, [editable, apiInstanceId]);

  const appliedCanonicalViewportGeometryReference = useRef<string | null>(null);
  const appliedCanonicalViewportMetadataReference = useRef<string | null>(null);
  const appliedCanonicalViewportRevisionReference = useRef<number | null>(null);
  useEffect(() => {
    const requestedApi = apiReference.current;
    const viewportSource = viewportCoordinatorReference.current?.stamp() ?? null;
    const registeredViewport = viewportPortReference.current?.read();
    const coherentRegisteredViewport = registeredViewport?.measurable && registeredViewport.context.visible &&
      Math.abs(registeredViewport.core.left - registeredViewport.native.left) <= 1 && Math.abs(registeredViewport.core.top - registeredViewport.native.top) <= 1
      ? registeredViewport.core : null;
    const syncVersion = ++canonicalSyncVersionReference.current;
    if (process.env.NODE_ENV !== "production" && fullscreenFrameReference.current) {
      fullscreenFrameReference.current.dataset.ganttCanonicalSyncGeneration = String(syncVersion);
    }
    canonicalSyncQueueReference.current = canonicalSyncQueueReference.current.then(async () => {
      if (syncVersion !== canonicalSyncVersionReference.current || projectionReference.current.revision !== projection.revision || projectionReference.current.keys.data !== projection.keys.data || projectionReference.current.keys.structure !== projection.keys.structure) return;
      // Compare with the geometry that actually completed the previous canonical sync.
      // A render that was superseded before its queued sync ran must not become the
      // viewport-restoration baseline for the surviving update.
      const geometryUnchanged =
        appliedCanonicalViewportGeometryReference.current !== null &&
        appliedCanonicalViewportGeometryReference.current === canonicalViewportGeometry;
      const api = apiReference.current;
      if (!api || api !== requestedApi) return;
      const isCurrent = () => syncVersion === canonicalSyncVersionReference.current && apiReference.current === api && projectionReference.current.revision === projection.revision && projectionReference.current.keys.data === projection.keys.data && projectionReference.current.keys.structure === projection.keys.structure && projectRevisionReference.current === projection.revision;

      canonicalSyncDepthReference.current += 1;
      if (process.env.NODE_ENV !== "production" && fullscreenFrameReference.current) {
        fullscreenFrameReference.current.dataset.ganttCanonicalSyncDepth = String(canonicalSyncDepthReference.current);
      }
      const context = peerViewportContext.current;
      const viewport = api.getState();
      const root = ganttScrollReference.current;
      let viewportInput = false;
      const markViewportInput = (event: Event) => {
        if (event.target instanceof Element && !event.target.closest("dialog") && event.target.closest(".wx-chart, .wx-gantt, .wx-table-container")) {
          viewportInput = true;
          metadataViewportReference.current?.cleanup();
          metadataViewportReference.current = null;
        }
      };
      const previousSnapshot = metadataViewportReference.current;
      const protectAfterRestore = appliedCanonicalViewportMetadataReference.current !== canonicalViewportMetadata || appliedCanonicalViewportRevisionReference.current !== projectRevision;
      const columns = JSON.stringify((viewport.columns ?? []).map(column => [column.id, column.width, column.hidden]));
      const preserveSnapshot = geometryUnchanged && previousSnapshot?.consumed && previousSnapshot.stamp && viewportCoordinatorReference.current?.validSource(previousSnapshot.stamp) &&
        !previousSnapshot.hasInput() && previousSnapshot.api === api && previousSnapshot.root === root &&
        previousSnapshot.key === context.key && previousSnapshot.filter === visibleTaskFilterKey &&
        previousSnapshot.geometry === canonicalViewportGeometry && previousSnapshot.scale === scaleModeReference.current &&
        previousSnapshot.gridWidth === viewport.gridWidth && previousSnapshot.columns === columns &&
        previousSnapshot.peerEpoch === peerRestoreAuthorityEpoch.current;
      previousSnapshot?.cleanup();
      metadataViewportReference.current = null;
      if (geometryUnchanged && projection.logicalVisibleIds.length > 0 && context.visible && !pendingPeerRestoreReference.current && root?.isConnected && visibleTaskFilterKeyReference.current === visibleTaskFilterKey) {
        for (const event of ["pointerdown", "wheel", "keydown", "touchstart"]) root?.addEventListener(event, markViewportInput, true);
        const request = { api, key: context.key, version: syncVersion, filter: visibleTaskFilterKey, left: protectAfterRestore && preserveSnapshot ? previousSnapshot.handoff.left : coherentRegisteredViewport?.left ?? viewport.scrollLeft, top: protectAfterRestore && preserveSnapshot ? previousSnapshot.handoff.top : coherentRegisteredViewport?.top ?? viewport.scrollTop, scale: scaleModeReference.current, gridWidth: viewport.gridWidth, columns: JSON.stringify((viewport.columns ?? []).map((column) => [column.id, column.width, column.hidden])), peerEpoch: peerRestoreAuthorityEpoch.current, stamp: preserveSnapshot ? previousSnapshot.stamp : viewportSource, protect: protectAfterRestore, consumed: false, handoff: preserveSnapshot ? previousSnapshot.handoff : { left: viewport.scrollLeft, top: viewport.scrollTop }, geometry: canonicalViewportGeometry, root, hasInput: () => viewportInput, cleanup: () => { for (const event of ["pointerdown", "wheel", "keydown", "touchstart"]) root?.removeEventListener(event, markViewportInput, true); } };
        metadataViewportReference.current = request;
        const cleanup = () => { if (!request.consumed) { request.cleanup(); if (metadataViewportReference.current === request) metadataViewportReference.current = null; } };
        // Keep a retired capture only for the next metadata/revision handoff.
        // Repeated restore calls cannot reapply it; real chart input revokes it.
        void canonicalSyncQueueReference.current.then(cleanup, cleanup);
      }
      try {
        if (consistencyBlockedReference.current) return;
        const consistency = consistencyReference.current;
        if (!consistency) return;
        diagnosticTraceReference.current?.record("effect-apply", "canonical-sync");
        const recovery = await consistency.recovery.recover();
        if (process.env.NODE_ENV !== "production" && fullscreenFrameReference.current)
          fullscreenFrameReference.current.dataset.ganttCanonicalRecovery = JSON.stringify({ outcome: recovery.outcome, reason: "reason" in recovery ? recovery.reason : undefined, changed: "changed" in recovery ? recovery.changed : undefined });
        if (recovery.outcome === "SUPERSEDED" || recovery.outcome === "BLOCKED") return;
        if (recovery.outcome !== "SETTLED") throw new Error("CANONICAL_RECOVERY_FAILED");
        if (!isCurrent()) return;
        appliedProjectionReference.current = projection;
        appliedCanonicalViewportGeometryReference.current = canonicalViewportGeometry;
        if (recovery.changed) {
          ensureTimelineEnd(api);
          await restoreCanonicalMetadataViewport(api);
        } else {
          metadataViewportReference.current?.cleanup();
          metadataViewportReference.current = null;
        }
        if (isCurrent()) {
          appliedCanonicalViewportMetadataReference.current = canonicalViewportMetadata;
          appliedCanonicalViewportRevisionReference.current = projectRevision;
        }

      } catch {
        metadataViewportReference.current?.cleanup();
        metadataViewportReference.current = null;
        if (syncVersion === canonicalSyncVersionReference.current) onCanonicalSyncFailureReference.current();
      } finally {
        diagnosticTraceReference.current?.record("effect-settled", "canonical-sync");
        canonicalSyncDepthReference.current -= 1;
        if (process.env.NODE_ENV !== "production" && fullscreenFrameReference.current) {
          fullscreenFrameReference.current.dataset.ganttCanonicalSyncDepth = String(canonicalSyncDepthReference.current);
          if (syncVersion === canonicalSyncVersionReference.current) {
            fullscreenFrameReference.current.dataset.ganttCanonicalSyncSettledGeneration = String(syncVersion);
          }
        }
      }
    }).catch(() => onCanonicalSyncFailureReference.current());
  }, [canonicalViewportGeometry, canonicalViewportMetadata, ensureTimelineEnd, svarLinks, svarTasks, visibleTaskFilterKey, projection.keys.data, projection.keys.structure, projectRevision, apiInstanceId, restoreCanonicalMetadataViewport, projection, mutationPending, canonicalRecoveryBlocked]);

  // Core 2.7.3 reinitializes its store when Locale words change. Refresh its
  // stable input arrays before the child passive effect, then restore only
  // presentation state through public APIs and the existing viewport lease.
  useEffect(() => {
    const api = apiReference.current;
    if (!api || !apiInstanceId) return;
    const tag = "project-locale-sort-intent";
    if (presentationSortReference.current.api !== api) presentationSortReference.current = { api, active: [], effective: [] };
    api.intercept("sort-tasks", event => {
      const sourceFields: Readonly<Record<string, CanonicalSortField>> = { projectStart: "start", projectDuration: "duration", baselineStart: "baselineStart", baselineEnd: "baselineEnd" };
      const field = Object.hasOwn(sourceFields, event.key) ? sourceFields[event.key] : undefined;
      if (!field) return true;
      const tasks = api.serialize({ data: "tasks" });
      return Array.isArray(tasks) && tasks.every(task => canonicalTaskSortValue(task, field).ok);
    }, { tag });
    api.on("sort-tasks", event => {
      if (event.eventSource === LOCALE_SORT_EVENT_SOURCE) return;
      localeSortIntentReference.current++;
      const active = (api.getState()._sort ?? []).map(({ key, order }) => ({ key, order: order ?? "desc" }));
      const knownColumns = new Set((api.getState().columns ?? []).map(column => column.id));
      presentationSortReference.current = { api, active,
        effective: mergePresentationSort(active, presentationSortReference.current.effective.filter(clause => knownColumns.has(clause.key))) };
      projectionReceiptReference.current = null;
      consistencyReference.current?.observation.invalidate();
      requestProjectionObservationReference.current?.();
    }, { tag });
    return () => api.detach(tag);
  }, [apiInstanceId]);
  const localePresentationReference = useRef<{
    locale: typeof locale; words: typeof ganttWords; api: IApi; projection: CanonicalProjection; coordinator: ViewportCoordinator | null;
    columns: IColumnConfig[]; gridWidth: number; selected: string[];
    sort: LocaleSort[]; effectiveSort: readonly PresentationSortClause[]; sortPending: boolean; sortIntent: number;
    summaries: Map<string, boolean>; source: ViewportStamp | null;
    position: { left: number; top: number };
  } | null>(null);
  useLayoutEffect(() => {
    if (nativeLocaleReference.current.words === ganttWords) return;
    nativeLocaleReference.current = { locale, words: ganttWords };
    const api = apiReference.current;
    if (!api) return;
    const state = api.getState();
    const summaries = new Map(svarTasks.filter(task => tasksByIdReference.current.get(String(task.id))?.type === "summary")
      .map(task => [String(task.id), Boolean(api.getTask(task.id!)?.open)] as const));
    const sample = viewportPortReference.current?.read();
    const previous = localePresentationReference.current;
    const coordinator = viewportCoordinatorReference.current;
    const inheritPendingSort = previous?.sortPending && previous.api === api && previous.projection === projection &&
      previous.sortIntent === localeSortIntentReference.current && coordinator === previous.coordinator &&
      (!previous.source || coordinator?.validSource(previous.source) || (coordinator && canRestoreLocaleInitColumns(previous.source, coordinator.stamp())));
    const activeSort = state._sort?.length ? state._sort : inheritPendingSort ? previous.sort : [];
    const effectiveSort = mergePresentationSort(activeSort.map(({ key, order }) => ({ key, order: order ?? "desc" })),
      presentationSortReference.current.api === api ? presentationSortReference.current.effective : []);
    const saved = { locale, words: ganttWords, api, projection, coordinator: viewportCoordinatorReference.current, columns: currentLocaleColumns(state.columns ?? [], locale, ganttWords),
      gridWidth: state.gridWidth ?? 480, selected: (state.selected ?? []).map(String), summaries,
      sort: activeSort.map(descriptor => ({ ...descriptor })), effectiveSort, sortPending: true, sortIntent: localeSortIntentReference.current,
      source: viewportCoordinatorReference.current?.stamp() ?? null,
      position: sample?.measurable ? { ...sample.core } : { left: state.scrollLeft, top: state.scrollTop } };
    localePresentationReference.current = saved;
    // prepareColumns keeps these custom column objects by reference. Update
    // their layout fields before Core's queued init so the original viewport
    // stamp remains valid even after a user resized the Grid columns.
    for (const column of initialConfig.columns) {
      const current = saved.columns.find(candidate => candidate.id === column.id);
      if (current) Object.assign(column, { header: current.header, width: current.width, hidden: current.hidden, flexgrow: current.flexgrow });
    }
    refreshNativeLocaleInputs(initialConfig, tasks, links, viewRootTaskId, summaries);
    projectionReceiptReference.current = null;
    consistencyReference.current?.observation.invalidate();
  }, [ganttWords, locale, projection, svarTasks, tasks, links, viewRootTaskId, initialConfig]);
  useEffect(() => {
    const saved = localePresentationReference.current;
    if (!saved || saved.words !== ganttWords) return;
    let cancelled = false;
    let restoringInitColumns = true;
    const current = () => {
      const coordinator = viewportCoordinatorReference.current;
      return !cancelled && localePresentationReference.current === saved && apiReference.current === saved.api &&
        localeSortIntentReference.current === saved.sortIntent &&
        projectionReference.current === saved.projection && coordinator === saved.coordinator &&
        (!saved.source || coordinator?.validSource(saved.source) === true ||
          (restoringInitColumns && coordinator !== null && canRestoreLocaleInitColumns(saved.source, coordinator.stamp())));
    };
    canonicalSyncQueueReference.current = canonicalSyncQueueReference.current.then(async () => {
      if (!current()) return;
      const api = saved.api;
      canonicalSyncDepthReference.current += 1;
      try {
        await api.exec("set-columns", { columns: currentLocaleColumns(saved.columns, saved.locale, saved.words) });
        if (!current()) return;
        await api.exec("resize-grid", { width: saved.gridWidth });
        // The init-only exception ends here. Filter, selection, and viewport
        // restoration require the original, unmodified strict source lease.
        restoringInitColumns = false;
        if (!current()) return;
        const visible = wbsDisplayMode === "compatibility" && visibleTaskIds === null ? null : new Set(saved.projection.membershipIds);
        await api.exec("filter-tasks", { open: false, filter: visible ? (task: ITask) => visible.has(String(task.id)) : undefined });
        await restoreLocaleSort(api, saved.sort, current, saved.effectiveSort);
        if (!current()) return;
        saved.sortPending = false;
        for (const [id, open] of saved.summaries) {
          if (!current()) return;
          if (api.getTask(id)?.open !== open) await api.exec("open-task", { id, mode: open });
        }
        for (const id of saved.selected) {
          if (!current()) return;
          if (!(api.getState().selected ?? []).map(String).includes(id))
            await api.exec("select-task", { id, toggle: true, show: false, eventSource: "project-owned-selection" });
        }
        if (!current()) return;
        requestProjectionObservationReference.current?.();
        // Viewport completion must not join the canonical data queue: its
        // projection receipt is published only after this queue settles.
        if (saved.source) void viewportCoordinatorReference.current?.request({ kind: "PASSIVE_RESTORE", position: saved.position,
          compatibility: true, protect: false, sourceCurrent: current }, saved.source);
      } catch {
        if (current()) onCanonicalSyncFailureReference.current();
      } finally {
        canonicalSyncDepthReference.current -= 1;
      }
    });
    return () => { cancelled = true; };
  }, [ganttWords, visibleTaskIds, wbsDisplayMode]);

  useEffect(() => {
    const request = mutationRequest, coordinator = viewportCoordinatorReference.current;
    if (!request?.copyViewport || mutationPending || consumedCopyViewportReference.current === request.requestId) return;
    consumedCopyViewportReference.current = request.requestId;
    if (!coordinator || request.outcome !== "SUCCESS" || request.copyViewport.confirmedRevision === undefined || canonicalRecoveryBlocked) return;
    let cancelled = false;
    // This fork waits on data ordering; viewport completion never joins the data queue.
    void canonicalSyncQueueReference.current.then(async () => {
      if (cancelled || currentMutationRequestReference.current !== request || viewportCoordinatorReference.current !== coordinator) return;
      const port = viewportPortReference.current, consistency = consistencyReference.current, lifetime = copyViewportRevocationReference.current;
      if (!port || !consistency || lifetime?.requestId !== request.requestId) return;
      const sample = port.read(), applied = appliedProjectionReference.current, desired = projectionReference.current;
      const source = copyViewportHandoffSource(request, {
        requestId: currentMutationRequestReference.current.requestId, sample, stamp: coordinator.stamp(), environment: readCopyEnvironment(),
        blocked: consistencyBlockedReference.current, revoked: lifetime.lease.isRevoked(),
        canonicalReady: consistency.dataReady() && consistency.recovery.state().recovery.phase === "SETTLED" &&
          applied?.revision === desired.revision && applied.keys.data === desired.keys.data && applied.keys.structure === desired.keys.structure,
      });
      if (!source) return;
      const sourceCurrent = () => {
        if (cancelled || currentMutationRequestReference.current !== request || copyViewportRevocationReference.current !== lifetime ||
          viewportCoordinatorReference.current !== coordinator || consistencyBlockedReference.current || !consistency.dataReady()) return false;
        return lifetime.lease.observe(port.read(), readCopyEnvironment());
      };
      await coordinator.request({ kind: "PASSIVE_RESTORE", position: { left: request.copyViewport!.left, top: sample.core.top }, compatibility: true, protect: false, sourceCurrent }, source);
    }).catch(() => {
      const lifetime = copyViewportRevocationReference.current;
      if (lifetime?.requestId !== request.requestId) return;
      lifetime.lease.invalidate();
      if (process.env.NODE_ENV !== "production" && fullscreenFrameReference.current)
        fullscreenFrameReference.current.dataset.ganttCopyViewportFailure = "COPY_VIEWPORT_RESTORE_FAILED";
    });
    return () => { cancelled = true; };
  }, [mutationRequest, mutationPending, canonicalRecoveryBlocked, apiInstanceId, readCopyEnvironment]);

  const appliedTaskFilterReference = useRef<{ api: IApi; key: string; structure: string } | null>(null);
  const membershipRunReference = useRef<{ locale: typeof locale; signature: string } | null>(null);
  useEffect(() => {
    const signature = JSON.stringify([apiInstanceId, viewVisible, visibleTaskFilterKey, projection.keys,
      projectRevision, scaleMode, viewRootTaskId, wbsDisplayMode, ganttCellHeight]);
    const previous = membershipRunReference.current;
    const localeChanged = previous !== null && previous.locale !== locale;
    const localeOnly = localeChanged && previous.signature === signature;
    membershipRunReference.current = { locale, signature };
    // A hidden SVAR chart can discard its filter when native layout/axis is
    // reconstituted. Visibility is an application of WBS presentation, not a
    // canonical data revision: recheck the actual Core rows whenever the
    // schedule becomes visible again, without resetting the API instance.
    // Core 2.7.3 also rebuilds visible rows for a cellHeight-only config
    // update, so recheck membership and tracked tree intent after density.
    if (!viewVisible) return;
    const requestedProjection = projection;
    const requestedApi = apiReference.current;
    diagnosticTraceReference.current?.record("effect-request", "filter-tasks");
    let membershipChecked = false;
    canonicalSyncQueueReference.current = canonicalSyncQueueReference.current.then(async () => {
      const api = apiReference.current;
      if (!viewVisible || !peerViewportContext.current.visible || !api || api !== requestedApi || !apiInstanceId || projectionReference.current.revision !== requestedProjection.revision || projectionReference.current.keys.membership !== requestedProjection.keys.membership || projectionReference.current.keys.structure !== requestedProjection.keys.structure || projectRevisionReference.current !== requestedProjection.revision) return;
      membershipChecked = true;
      const applied = appliedTaskFilterReference.current;
      // Parent renders produce fresh arrays; avoid reapplying the same
      // filter while the project editor owns focus.
      const currentTasks = (api.serialize({ data: "tasks" }) ?? []) as ITask[];
      const expandedTree = new Set(currentTasks.filter(task => task.open !== false).map(task => String(task.id)));
      const expected = buildProjection({ revision: requestedProjection.revision, tasks: currentTasks, links: [], displayTasks: [] }, { scope: viewRootTaskId, filter: visibleTaskIds, displayMode: wbsDisplayMode, expandedTree, columnPrefs: null, scale: scaleMode });
      const actualVisibleIds = api.getState()._tasks.map(task => String(task.id));
      const expectedOrder = expectedPresentationOrder(currentTasks, api.getState().columns ?? [],
        presentationSortReference.current.api === api ? presentationSortReference.current.effective : []);
      const expectedVisibleIds = expectedOrder?.filter(id => expected.logicalVisibleIds.includes(id));
      const membershipCorrect = expectedVisibleIds !== undefined && JSON.stringify(actualVisibleIds) === JSON.stringify(expectedVisibleIds);
      const resetEmptyFilter = async () => {
        // Locale is presentation-only. An unchanged empty query has no new
        // authority to reset a timeline the user has subsequently panned.
        if (localeOnly) return;
        const coordinator = viewportCoordinatorReference.current;
        const viewport = viewportPortReference.current?.read();
        // #822 CI #3326.1: an empty active query must discard stale x=120.
        if (coordinator && viewport?.context.empty && viewport.context.filtered &&
            requestedProjection.logicalVisibleIds.length === 0 && api.getState()._tasks.length === 0 &&
            (viewport.core.left > 1 || viewport.native.left > 1) &&
            projectionReference.current.keys.membership === requestedProjection.keys.membership)
          await coordinator.request({ kind: "FILTER_EMPTY_RESET" });
      };
      if (applied?.api === api && applied.key === requestedProjection.keys.membership && applied.structure === requestedProjection.keys.structure && membershipCorrect) {
        await resetEmptyFilter();
        return;
      }
      const visible = wbsDisplayMode === "compatibility" && visibleTaskIds === null ? null : new Set(requestedProjection.membershipIds);
      // Matching IDs alone do not prove that Core's rendered tree has the new
      // hierarchy/type payload. Structural commits still need a public refresh.
      if (!visible && !taskFilterAppliedReference.current && membershipCorrect && applied?.api === api && applied.structure === requestedProjection.keys.structure) {
        appliedTaskFilterReference.current = { api, key: requestedProjection.keys.membership, structure: requestedProjection.keys.structure };
        return;
      }
      diagnosticTraceReference.current?.record("effect-apply", "filter-tasks");
      await api.exec("filter-tasks", {
        open: false,
        filter: visible ? (task: ITask) => typeof task.id === "string" && visible.has(task.id) : undefined,
      });
      // A scale commit may have captured older flags; preserve the user's
      // tracked tree intent only for actual containers. Core's open-task(true)
      // on a leaf makes its tree traversal recurse into a null child collection.
      const summaryIntent = new Map(summaryToggleStateReference.current);
      const parentIds = new Set(currentTasks.filter(task => task.parent).map(task => String(task.parent)));
      for (const [id, collapsed] of summaryIntent) {
        if (apiReference.current !== api || projectRevisionReference.current !== requestedProjection.revision || projectionReference.current.keys.membership !== requestedProjection.keys.membership) return;
        const task = api.getTask(id);
        if (task && parentIds.has(id) && Boolean(task.open) === collapsed) await api.exec("open-task", { id, mode: !collapsed });
      }
      taskFilterAppliedReference.current = visible !== null;
      appliedTaskFilterReference.current = { api, key: requestedProjection.keys.membership, structure: requestedProjection.keys.structure };
      await resetEmptyFilter();
    }).then(() => {
      // Locale invalidates the receipt even when membership was already
      // correct and no open/select event was needed to restore presentation.
      if (localeChanged && membershipChecked && apiReference.current === requestedApi &&
        projectionReference.current === requestedProjection && peerViewportContext.current.visible &&
        !consistencyBlockedReference.current) requestProjectionObservationReference.current?.();
    }).catch(() => onCanonicalSyncFailureReference.current());
  }, [apiInstanceId, viewVisible, visibleTaskFilterKey, projection.keys.structure, projection.keys.membership, projectRevision, scaleMode, columns, projection, viewRootTaskId, visibleTaskIds, wbsDisplayMode, ganttCellHeight, locale]);
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const request = milestoneProbeRequest.current;
    if (!request) return;
    if (request.api !== apiReference.current || request.source !== tasksReference.current || request.filterKey !== visibleTaskFilterKey) {
      milestoneProbeRequest.current = null;
      milestoneProbeGeneration.current += 1;
      return;
    }
    let cancelled = false;
    const scale = scaleMode, generation = canonicalSyncVersionReference.current;
    canonicalSyncQueueReference.current = canonicalSyncQueueReference.current.then(async () => {
      if (cancelled || milestoneProbeRequest.current !== request || request.request !== milestoneProbeGeneration.current ||
        request.api !== apiReference.current || request.source !== tasksReference.current ||
        request.filterKey !== visibleTaskFilterKeyReference.current || scale !== scaleModeReference.current ||
        generation !== canonicalSyncVersionReference.current || !peerViewportContext.current.visible || !request.api.getState()._chartWidth) return;
      await filterMilestoneWbsRows(request.api, request.ids);
    });
    return () => { cancelled = true; };
  }, [apiInstanceId, scaleMode, viewVisible, tasks, visibleTaskFilterKey]);


  useEffect(() => {
    const requestedApi = apiReference.current;
    diagnosticTraceReference.current?.record("effect-request", "set-columns");
    canonicalSyncQueueReference.current = canonicalSyncQueueReference.current.then(async () => {
      const api = apiReference.current;
      if (!api || api !== requestedApi || columnDefinitionsReference.current !== columns) return;
      canonicalSyncDepthReference.current += 1;
      if (process.env.NODE_ENV !== "production" && fullscreenFrameReference.current) {
        fullscreenFrameReference.current.dataset.ganttCanonicalSyncDepth = String(canonicalSyncDepthReference.current);
      }
      try {
        // State columns are optional; retain configured defaults when absent.
        const summaryState = pendingScaleSummaryReference.current ?? captureSummaryToggleState();
        const currentColumns = api.getState().columns ?? [];
        const nextColumns = columns.map((column) => {
          const current = currentColumns.find((candidate) => candidate.id === column.id);
          return current ? { ...column, width: current.width, flexgrow: current.flexgrow } : { ...column };
        });
        const visibleWidth = (items: IColumnConfig[]) => items.reduce((width, column) => width + (column.hidden ? 0 : column.id === "text" ? Math.max(180, column.width ?? 180) : column.width ?? 0), 0);
        const previousWidth = visibleWidth(currentColumns);
        const nextWidth = visibleWidth(nextColumns);
        const gridWidth = api.getState().gridWidth ?? 480;
        ganttColumnsReference.current.splice(
          0,
          ganttColumnsReference.current.length,
          ...nextColumns.map((column) => ({ ...column })),
        );
        diagnosticTraceReference.current?.record("effect-apply", "set-columns");
        await api.exec("set-columns", { columns: currentLocaleColumns(nextColumns, nativeLocaleReference.current.locale, nativeLocaleReference.current.words) });
        // Add/remove optional columns without consuming the user's name-column
        // width. Core's flex column otherwise absorbs the fixed stage width.
        if (previousWidth !== nextWidth) {
          await api.exec("resize-grid", { width: Math.max(nextWidth, gridWidth + nextWidth - previousWidth) });
        }
        await restoreSummaryToggleState(api, summaryState);

      } catch {
        onCanonicalSyncFailureReference.current();
      } finally {
        // State reads and column mapping must also release the sync guard.
        canonicalSyncDepthReference.current -= 1;
        if (process.env.NODE_ENV !== "production" && fullscreenFrameReference.current) {
          fullscreenFrameReference.current.dataset.ganttCanonicalSyncDepth = String(canonicalSyncDepthReference.current);
        }
      }
    }).catch(() => onCanonicalSyncFailureReference.current());
  // Scale changes have their own saved-width restoration path below.
  }, [columns, ensureTimelineEnd, apiInstanceId, restoreSummaryToggleState]);


  const observedProjectionReference = useRef<CanonicalProjection | null>(null);
  const observedQueryReference = useRef<string | null>(null);
  const observedSelectionReference = useRef<{ api: IApi; ids: readonly string[] } | null>(null);
  useEffect(() => {
    const api = apiReference.current, root = fullscreenFrameReference.current;
    if (!api || !root || !apiInstanceId) return;
    let disposed = false;
    let observation: ReturnType<typeof observeProjectionSettled> | null = null;
    const requested = projection;
    const reasons = diffProjection(observedProjectionReference.current, requested).reasons;
    observedProjectionReference.current = requested;
    const observe = (triggers: readonly ("projection" | "open-task" | "select-task" | "layout")[]) => {
      observation?.cancel();
      const queryConditionsChanged = observedQueryReference.current !== viewportContinuityKey;
      const selectedIds = (api.getState().selected ?? []).map(String);
      const previousSelection = observedSelectionReference.current?.api === api ? observedSelectionReference.current.ids : [];
      const taskSelectionChanged = triggers.includes("select-task") || selectedIds.length !== previousSelection.length || selectedIds.some((id, index) => id !== previousSelection[index]);
      const generation = ++projectionObservationAttempt.current;
      const sortIntent = localeSortIntentReference.current;
      const reportObservation = (stage: "rows" | "semantic" | "delivery", outcome: string) => {
        if (process.env.NODE_ENV !== "production" && !disposed && generation === projectionObservationAttempt.current)
          root.dataset.ganttProjectionObservation = JSON.stringify({ generation, stage, outcome });
      };
      reportObservation("rows", "PENDING");
      const isCurrent = () => !disposed && apiReference.current === api &&
        sortIntent === localeSortIntentReference.current &&
        generation === projectionObservationAttempt.current && projectRevisionReference.current === requested.revision &&
        projectionReference.current.keys.data === requested.keys.data && projectionReference.current.keys.structure === requested.keys.structure && projectionReference.current.keys.membership === requested.keys.membership &&
        projectionReference.current.keys.layout === requested.keys.layout && peerViewportContext.current.visible;
      observation = observeProjectionSettled(api, root, requested, { apiInstance: apiInstanceId, generation,
        expectedTaskOrder: expectedPresentationOrder(requested.tasks, api.getState().columns ?? [], presentationSortReference.current.api === api ? presentationSortReference.current.effective : []),
        reasons: triggers.includes("layout") ? [...new Set([...reasons, "layout"])] : reasons, scale: scaleMode, scope: viewRootTaskId, filterKey: traceFingerprint(viewportContinuityKey), taskSelectionChanged, queryConditionsChanged, expectedColumns: columns.map(column => ({ id: column.id, hidden: column.hidden ?? false })) }, isCurrent);
      void observation.promise.then(receipt => {
        if (disposed || generation !== projectionObservationAttempt.current) return;
        reportObservation("rows", receipt.outcome);
        const consistency = consistencyReference.current;
        if (receipt.outcome !== "SETTLED") return;
        if (!consistency) { reportObservation("semantic", "UNAVAILABLE"); return; }
        if (consistencyBlockedReference.current) { reportObservation("semantic", "BLOCKED"); return; }
        reportObservation("semantic", "PENDING");
        void consistency.observation.observe(requested).promise.then(result => {
        reportObservation("semantic", result.outcome);
        if (!result.receipt || result.outcome !== "SETTLED") return;
        if (!isCurrent()) { reportObservation("delivery", "SUPERSEDED"); return; }
        const accepted = consistency.observation.deliver(result.receipt, semantic => {
        const semanticGeneration = semantic.semanticId;
        projectionReceiptGeneration.current = semanticGeneration;
        const bridged = { ...receipt, generation: semanticGeneration };
        const delivered = deliverProjectionReceipt(bridged, () => !disposed && consistency.observation.isCurrent(semantic), receipt => {
        // Later tree/selection/layout observations must compare with the last
        // delivered query, rather than reuse the effect's initial change flag.
        observedQueryReference.current = viewportContinuityKey;
        observedSelectionReference.current = { api, ids: receipt.selectedIds };
        projectionReceiptReference.current = receipt;
        root.dispatchEvent(new CustomEvent("mastergantt:projection-settled", { bubbles: true, detail: receipt }));
        if (process.env.NODE_ENV !== "production") {
          root.dataset.ganttProjectionReceipt = JSON.stringify(receipt);
          root.dataset.ganttSemanticProjectionReceipt = JSON.stringify({ semanticId: semantic.semanticId, observation: result.observation.id, reused: result.reused });
          reportObservation("delivery", "SETTLED");
        }
        });
        if (!delivered) reportObservation("delivery", "SUPERSEDED");
        });
        if (!accepted) reportObservation("delivery", "REJECTED");
        });
      });
    };
    const scheduler = createProjectionObservationScheduler({
      queue: () => canonicalSyncQueueReference.current,
      current: () => !disposed && apiReference.current === api,
      observe,
      failed: () => {
        if (process.env.NODE_ENV !== "production" && !disposed && apiReference.current === api)
          root.dataset.ganttProjectionObservation = JSON.stringify({ stage: "ordering", outcome: "FAILED" });
      },
    });
    const observeAxisLayout = () => scheduler.request("layout");
    requestProjectionObservationReference.current = observeAxisLayout;
    // The queue is only an ordering barrier; success is determined by observation.
    scheduler.request("projection");
    const tag = "project-projection-settled";
    for (const action of ["open-task", "select-task"] as const) api.on(action, () => {
      queueMicrotask(() => scheduler.request(action));
    }, { tag });
    const chart = root.querySelector(".wx-chart");
    const readLayout = () => JSON.stringify([root.clientWidth, root.clientHeight,
      chart?.getBoundingClientRect().width, chart?.getBoundingClientRect().height]);
    let layoutSignature = readLayout();
    const layoutObserver = new ResizeObserver(() => {
      const next = readLayout();
      if (next === layoutSignature) return;
      layoutSignature = next;
      scheduler.request("layout");
    });
    layoutObserver.observe(root);
    if (chart) layoutObserver.observe(chart);
    return () => {
      disposed = true;
      scheduler.dispose();
      if (requestProjectionObservationReference.current === observeAxisLayout) requestProjectionObservationReference.current = null;
      observation?.cancel(); layoutObserver.disconnect(); api.detach(tag);
    };
  }, [apiInstanceId, projectRevision, projection.keys.data, projection.keys.structure, projection.keys.membership,
    projection.keys.layout, scaleMode, columns, viewVisible, projection, viewportContinuityKey, viewRootTaskId, mutationPending, canonicalRecoveryBlocked, ganttCellHeight]);

  useEffect(() => {
    if (!viewVisible || !apiInstanceId || !peerViewportRestore || peerViewportRestore.key !== viewportContinuityKey || peerViewportConsumed.current === peerViewportRestore) return;
    peerViewportConsumed.current = peerViewportRestore;
    const request = peerViewportRestore, coordinator = viewportCoordinatorReference.current, source = coordinator?.stamp();
    let cancelled = false;
    void canonicalSyncQueueReference.current.then(async () => {
      if (cancelled || apiReference.current === null || coordinator !== viewportCoordinatorReference.current || !source) return;
      const continuity = request.continuity, sample = viewportPortReference.current?.read();
      if (continuity && (!sample || continuity.apiInstanceId !== apiInstanceId || continuity.filter !== sample.context.filter ||
        continuity.scale !== sample.context.scale || continuity.columns !== sample.context.columns ||
        continuity.viewportWidth !== window.innerWidth || continuity.viewportHeight !== window.innerHeight ||
        continuity.fullscreen !== (document.fullscreenElement !== null) || continuity.fullscreenElement !== document.fullscreenElement)) return;
      // Preserve the existing #568 trace contract: it identifies the
      // actual pending peer operation, not a resurrected second scroll writer.
      diagnosticTraceReference.current?.record("effect-request", "peer-restore", { left: request.left, top: request.top });
      const outcome = await coordinator?.request({ kind: "PEER_RETURN", position: { left: request.left, top: request.top }, positions: request.positions, compatibility: true }, source);
      diagnosticTraceReference.current?.record("effect-cleanup", "peer-restore");
      if (pendingPeerRestoreReference.current === request) pendingPeerRestoreReference.current = null;
      if (!cancelled && outcome === "SETTLED") {
        peerViewportRestoreCount.current++;
        if (process.env.NODE_ENV !== "production" && fullscreenFrameReference.current) {
          const sample = viewportPortReference.current?.read();
          fullscreenFrameReference.current.dataset.ganttPeerRestore = JSON.stringify({ count: peerViewportRestoreCount.current, requestedLeft: request.left, publicLeft: sample?.core.left, publicTop: sample?.core.top, domLeft: sample?.native.left, nativeCapacity: sample?.capacity.left, admissionCapacity: sample?.capacity.left, capacityStableFrames: 3, settleStableFrames: 3 });
        }
      } else if (!cancelled && outcome && !["SUPERSEDED", "NOT_MEASURABLE"].includes(outcome)) notify("error", "보기 전환 뒤 스크롤 위치를 복원하지 못했습니다. 일정에서 위치를 직접 조정해 주세요.", "일정 보기 전환");
    });
    return () => { cancelled = true; };
  }, [viewVisible, viewportContinuityKey, peerViewportRestore, apiInstanceId, notify]);

  useEffect(() => {
    if (!columnMenuPosition) return;
    const restoreColumnMenuTrigger = () => {
      queueMicrotask(() => columnMenuTriggerReference.current?.focus({ preventScroll: true }));
    };
    const closeForOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && columnMenuReference.current?.contains(event.target)) return;
      setColumnMenuPosition(null);
      restoreColumnMenuTrigger();
    };
    document.addEventListener("pointerdown", closeForOutsidePointer, true);
    const closeForViewportChange = (event?: Event) => {
      if (event?.target instanceof Node && columnMenuReference.current?.contains(event.target)) return;
      setColumnMenuPosition(null);
      restoreColumnMenuTrigger();
    };
    window.addEventListener("resize", closeForViewportChange);
    document.addEventListener("scroll", closeForViewportChange, true);
    return () => {
      document.removeEventListener("pointerdown", closeForOutsidePointer, true);
      window.removeEventListener("resize", closeForViewportChange);
      document.removeEventListener("scroll", closeForViewportChange, true);
    };
  }, [columnMenuPosition]);

  useEffect(() => {
    if (!taskMenu) return;
    const restoreTaskMenuTrigger = () => {
      queueMicrotask(() => taskMenuTriggerReference.current?.focus({ preventScroll: true }));
    };
    const closeForOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && taskMenuReference.current?.contains(event.target)) return;
      setTaskMenu(null);
      setTaskSubmenu(null);
      restoreTaskMenuTrigger();
    };
    const closeForViewportChange = (event?: Event) => {
      if (event?.target instanceof Node && taskMenuReference.current?.contains(event.target)) return;
      // 메뉴 open 직후 selection/virtual-row layout이 만드는 내부 scroll은
      // bounded two-frame settle 동안 새 기준으로 흡수한다. 임의 timeout은 쓰지 않는다.
      if (event?.type === "scroll" && taskMenuScrollSettlingReference.current) {
        const root = ganttScrollReference.current;
        const connectedTrigger = taskMenuTriggerReference.current;
        const currentElement = connectedTrigger?.isConnected && root?.contains(connectedTrigger)
          ? connectedTrigger
          : root
            ? Array.from(root.querySelectorAll<HTMLElement>(
                taskMenuScrollSurfaceReference.current === "chart"
                  ? ".wx-chart .wx-bar[data-task-id]"
                  : ".wx-table-container .wx-row[data-id], .wx-table-container .wx-row[data-task-id]",
              )).find((candidate) => taskIdFromElement(candidate) === taskMenu.taskId) ?? null
            : null;
        if (currentElement) taskMenuScrollChangedReference.current = captureMenuScrollChange(currentElement);
        return;
      }
      // 열기 전에 완료된 scrollIntoView/SVAR 동기화의 지연 알림은 무시한다.
      if (event?.type === "scroll" && !taskMenuScrollChangedReference.current()) return;
      setTaskMenu(null);
      setTaskSubmenu(null);
      restoreTaskMenuTrigger();
    };
    document.addEventListener("pointerdown", closeForOutsidePointer, true);
    window.addEventListener("resize", closeForViewportChange);
    document.addEventListener("scroll", closeForViewportChange, true);
    return () => {
      document.removeEventListener("pointerdown", closeForOutsidePointer, true);
      window.removeEventListener("resize", closeForViewportChange);
      document.removeEventListener("scroll", closeForViewportChange, true);
    };
  }, [taskMenu]);

  useEffect(() => {
    if (!columnMenuPosition) return;
    columnMenuReference.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus({ preventScroll: true });
  }, [columnMenuPosition]);

  useLayoutEffect(() => {
    if (!columnMenuPosition) return;
    const menu = columnMenuReference.current;
    if (!menu) return;
    const bounds = menu.getBoundingClientRect();
    const next = clampMenuPosition(bounds.left, bounds.top, bounds.width, bounds.height);
    if (Math.abs(next.left - bounds.left) < 1 && Math.abs(next.top - bounds.top) < 1) return;
    setColumnMenuPosition(next);
  }, [columnMenuPosition]);

  useLayoutEffect(() => {
    if (!taskMenu) return;
    const menu = taskMenuReference.current;
    if (!menu) return;
    const bounds = menu.getBoundingClientRect();
    const next = clampMenuPosition(bounds.left, bounds.top, bounds.width, bounds.height);
    if (Math.abs(next.left - bounds.left) < 1 && Math.abs(next.top - bounds.top) < 1) return;
    setTaskMenu((current) => current ? { ...current, ...next } : current);
  }, [taskMenu]);

  useLayoutEffect(() => {
    if (!taskSubmenu || taskSubmenu.placement === "drilldown") return;
    const menu = taskSubmenuReference.current;
    if (!menu) return;
    const bounds = menu.getBoundingClientRect();
    const top = Math.max(8, Math.min(taskSubmenu.top, window.innerHeight - bounds.height - 8));
    if (Math.abs(top - taskSubmenu.top) >= 1) setTaskSubmenu((current) => current ? { ...current, top } : current);
  }, [taskSubmenu]);

  useEffect(() => {
    const root = ganttScrollReference.current;
    if (!root) return;
    const makeContextTargetsFocusable = () => {
      root.querySelectorAll<HTMLElement>(".wx-table-container .wx-header").forEach((header) => {
        if (!header.hasAttribute("tabindex")) header.tabIndex = 0;
      });
      root.querySelectorAll<HTMLElement>(TASK_TARGET_SELECTOR).forEach((element) => {
        const id = taskIdFromElement(element);
        if (id && tasksByIdReference.current.has(id) && !element.hasAttribute("tabindex")) element.tabIndex = 0;
      });
    };
    makeContextTargetsFocusable();
    const observer = new MutationObserver(makeContextTargetsFocusable);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const formattedToday = today ? formatLocaleDateOnly(today, locales) : "";
  const todayLabel = today ? t("오늘 날짜로 이동: {date}", { date: formattedToday }) : "";
  const todayHeading = today ? `${t("오늘")} · ${formattedToday}` : "";
  const todayOrdinal = scheduleDateOrdinal(today);
  const weekTooltipTodayOffset = weekHeaderTooltip ? todayOrdinal - scheduleDateOrdinal(weekHeaderTooltip.data.start) : NaN;
  useEffect(() => {
    const root = ganttScrollReference.current, api = apiReference.current;
    if (!root || !api || !apiInstanceId || !today || !viewVisible) return;
    const area = root.querySelector<HTMLElement>(".wx-chart > .wx-area");
    if (!area) return;
    const marker = document.createElement("div");
    marker.className = "project-gantt-today-band";
    marker.setAttribute("aria-hidden", "true");
    marker.dataset.ganttTodayBand = today;
    marker.hidden = true;
    area.prepend(marker);
    const decorate = () => {
      const state = api.getState(), scale = state._scales;
      const band = scale && scale.minUnit === scaleMode
        ? todayBand(today, localDayOrdinal(scale.start), scale.width, (state.cellWidth ?? 0) / (scaleMode === "week" ? 7 : 1))
        : null;
      marker.hidden = !band;
      if (band) {
        marker.style.left = `${band.left}px`;
        marker.style.width = `${band.width}px`;
      }
    };
    const resize = new ResizeObserver(decorate);
    resize.observe(area);
    decorate();
    return () => { resize.disconnect(); marker.remove(); };
  }, [apiInstanceId, today, scaleMode, viewVisible, projectRevision, visibleTaskFilterKey, viewRootTaskId, controlledAxisStart]);

  useEffect(() => {
    const root = ganttScrollReference.current;
    if (!root || scaleMode !== "day") {
      setDayHeaderTooltip(null);
      return;
    }

    const selector = ".project-gantt-day-scale";
    let activeCell: HTMLElement | null = null;
    let hoveredCell: HTMLElement | null = null;
    let focusedCell: HTMLElement | null = null;
    let repositionFrame: number | null = null;

    const tooltipData = (cell: HTMLElement): GanttDayHeaderTooltipData | null => {
      const date = dateOnlyFromGanttDayScaleClassName(cell.className);
      if (!date) return null;
      const data = buildGanttDayHeaderTooltipDataForDateOnly(date, calendar, locales);
      return date === today ? { ...data, ariaLabel: `${data.ariaLabel} · ${todayHeading}` } : data;
    };

    const markCells = () => {
      root.querySelectorAll<HTMLElement>(selector).forEach((cell) => {
        if (!cell.hasAttribute("tabindex")) cell.tabIndex = 0;
        delete cell.dataset.workingDays;
        cell.querySelector<HTMLElement>(".project-gantt-week-working-days")?.remove();
        const data = tooltipData(cell);
        if (data) cell.setAttribute("aria-label", data.ariaLabel);
        if (today && dateOnlyFromGanttDayScaleClassName(cell.className) === today) cell.dataset.ganttTodayHeader = today;
        else delete cell.dataset.ganttTodayHeader;
      });
    };

    const findCell = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof Element)) return null;
      const cell = target.closest<HTMLElement>(selector);
      return cell && root.contains(cell) ? cell : null;
    };

    const show = (cell: HTMLElement) => {
      const data = tooltipData(cell);
      if (!data) return;
      if (activeCell && activeCell !== cell && activeCell.getAttribute("aria-describedby") === dayHeaderTooltipId) {
        activeCell.removeAttribute("aria-describedby");
      }
      activeCell = cell;
      cell.setAttribute("aria-describedby", dayHeaderTooltipId);
      const bounds = cell.getBoundingClientRect();
      setDayHeaderTooltip({
        data,
        left: bounds.left + bounds.width / 2,
        top: bounds.bottom + 6,
        anchorTop: bounds.top,
      });
    };

    const hide = () => {
      if (activeCell?.getAttribute("aria-describedby") === dayHeaderTooltipId) activeCell.removeAttribute("aria-describedby");
      activeCell = null;
      setDayHeaderTooltip(null);
    };

    const showTrackedCell = () => {
      const hover = hoveredCell?.isConnected ? hoveredCell : null;
      const focus = focusedCell?.isConnected ? focusedCell : null;
      if (hover) show(hover);
      else if (focus) show(focus);
      else hide();
    };

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const cell = findCell(event.target);
      if (!cell) return;
      hoveredCell = cell;
      show(cell);
    };
    const onPointerOut = (event: PointerEvent) => {
      const cell = findCell(event.target);
      if (!cell) return;
      const related = findCell(event.relatedTarget);
      if (related === cell) return;
      if (hoveredCell === cell) hoveredCell = related;
      showTrackedCell();
    };
    const onFocusIn = (event: FocusEvent) => {
      const cell = findCell(event.target);
      if (!cell) return;
      focusedCell = cell;
      // Explicit keyboard/programmatic focus must immediately expose the focused
      // date even when the pointer is still resting on another day cell.
      show(cell);
    };
    const onFocusOut = (event: FocusEvent) => {
      const cell = findCell(event.target);
      if (!cell) return;
      const related = findCell(event.relatedTarget);
      if (related === cell) return;
      if (focusedCell === cell) focusedCell = related;
      showTrackedCell();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !activeCell) return;
      hoveredCell = null;
      focusedCell = null;
      hide();
    };
    const onViewportChange = () => {
      if (repositionFrame !== null) return;
      repositionFrame = window.requestAnimationFrame(() => {
        repositionFrame = null;
        if (activeCell?.isConnected) show(activeCell);
        else showTrackedCell();
      });
    };

    const stopScaleDecoration = observeScaleDecoration(root, selector, markCells, true);
    root.addEventListener("pointerover", onPointerOver);
    root.addEventListener("pointerout", onPointerOut);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    root.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);
    return () => {
      stopScaleDecoration();
      root.removeEventListener("pointerover", onPointerOver);
      root.removeEventListener("pointerout", onPointerOut);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      root.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
      if (repositionFrame !== null) window.cancelAnimationFrame(repositionFrame);
      if (activeCell?.getAttribute("aria-describedby") === dayHeaderTooltipId) activeCell.removeAttribute("aria-describedby");
      setDayHeaderTooltip(null);
    };
  }, [calendar, dayHeaderTooltipId, locales, scaleMode, today, todayHeading]);

  useLayoutEffect(() => {
    const tooltip = dayHeaderTooltipReference.current;
    if (!tooltip || !dayHeaderTooltip) return;
    const bounds = tooltip.getBoundingClientRect();
    let left = dayHeaderTooltip.left;
    let top = dayHeaderTooltip.top;
    const gutter = 8;
    if (bounds.left < gutter) left += gutter - bounds.left;
    else if (bounds.right > window.innerWidth - gutter) left -= bounds.right - (window.innerWidth - gutter);
    if (bounds.bottom > window.innerHeight - gutter) top = dayHeaderTooltip.anchorTop - bounds.height - 6;
    if (top < gutter) top = gutter;
    if (Math.abs(left - dayHeaderTooltip.left) >= 1 || Math.abs(top - dayHeaderTooltip.top) >= 1) {
      setDayHeaderTooltip((current) => current ? { ...current, left, top } : current);
    }
  }, [dayHeaderTooltip]);

  useEffect(() => {
    const root = ganttScrollReference.current;
    if (!root || scaleMode !== "week") {
      setWeekHeaderTooltip(null);
      return;
    }

    const selector = ".project-gantt-week-scale";
    let activeCell: HTMLElement | null = null;
    let hoveredCell: HTMLElement | null = null;
    let focusedCell: HTMLElement | null = null;
    let repositionFrame: number | null = null;

    const tooltipData = (cell: HTMLElement): WeekTimelineTooltipData | null => {
      const date = dateOnlyFromGanttWeekScaleClassName(cell.className);
      if (!date) return null;
      const data = weekTimelineTooltip(date, calendar, locale);
      const offset = todayOrdinal - scheduleDateOrdinal(data.start);
      return offset >= 0 && offset < 7 ? { ...data, ariaLabel: `${data.ariaLabel} · ${todayHeading}` } : data;
    };

    const markCells = () => {
      root.querySelectorAll<HTMLElement>(".project-gantt-week-calendar-scale").forEach(cell => {
        const interval = weekCalendarIntervalFromClass(cell.className, locale);
        if (interval) { cell.setAttribute("aria-label", interval.description); cell.setAttribute("role", "group"); cell.title = interval.description; }
      });
      root.querySelectorAll<HTMLElement>(selector).forEach((cell) => {
        if (!cell.hasAttribute("tabindex")) cell.tabIndex = 0;
        const data = tooltipData(cell);
        if (!data) return;
        cell.setAttribute("aria-label", data.ariaLabel);
        cell.dataset.workingDays = String(data.workingDays);
        const offset = todayOrdinal - scheduleDateOrdinal(data.start);
        if (offset >= 0 && offset < 7) {
          cell.dataset.ganttTodayHeader = today;
          cell.style.setProperty("--gantt-today-offset", `${offset * GANTT_CELL_WIDTH.week / 7}px`);
          cell.style.setProperty("--gantt-today-width", `${GANTT_CELL_WIDTH.week / 7}px`);
        } else {
          delete cell.dataset.ganttTodayHeader;
          cell.style.removeProperty("--gantt-today-offset");
          cell.style.removeProperty("--gantt-today-width");
        }

        const labelText = data.workingDays === null ? t("미산정") : formatGanttWeekWorkingDaysLabel(data.workingDays, locale);
        let label = cell.querySelector<HTMLElement>(".project-gantt-week-working-days");
        if (!label) {
          label = document.createElement("span");
          label.className = "project-gantt-week-working-days";
          label.setAttribute("aria-hidden", "true");
          label.textContent = labelText;
          cell.append(label);
        } else if (label.textContent !== labelText) {
          label.textContent = labelText;
        }
      });
    };

    const findCell = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof Element)) return null;
      const cell = target.closest<HTMLElement>(selector);
      return cell && root.contains(cell) ? cell : null;
    };

    const show = (cell: HTMLElement) => {
      const data = tooltipData(cell);
      if (!data) return;
      if (activeCell && activeCell !== cell && activeCell.getAttribute("aria-describedby") === weekHeaderTooltipId) {
        activeCell.removeAttribute("aria-describedby");
      }
      activeCell = cell;
      cell.setAttribute("aria-describedby", weekHeaderTooltipId);
      const bounds = cell.getBoundingClientRect();
      setWeekHeaderTooltip({
        data,
        left: bounds.left + bounds.width / 2,
        top: bounds.bottom + 6,
        anchorTop: bounds.top,
      });
    };

    const hide = () => {
      if (activeCell?.getAttribute("aria-describedby") === weekHeaderTooltipId) activeCell.removeAttribute("aria-describedby");
      activeCell = null;
      setWeekHeaderTooltip(null);
    };

    const showTrackedCell = () => {
      const hover = hoveredCell?.isConnected ? hoveredCell : null;
      const focus = focusedCell?.isConnected ? focusedCell : null;
      if (hover) show(hover);
      else if (focus) show(focus);
      else hide();
    };

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const cell = findCell(event.target);
      if (!cell) return;
      hoveredCell = cell;
      show(cell);
    };
    const onPointerOut = (event: PointerEvent) => {
      const cell = findCell(event.target);
      if (!cell) return;
      const related = findCell(event.relatedTarget);
      if (related === cell) return;
      if (hoveredCell === cell) hoveredCell = related;
      showTrackedCell();
    };
    const onFocusIn = (event: FocusEvent) => {
      const cell = findCell(event.target);
      if (!cell) return;
      focusedCell = cell;
      show(cell);
    };
    const onFocusOut = (event: FocusEvent) => {
      const cell = findCell(event.target);
      if (!cell) return;
      const related = findCell(event.relatedTarget);
      if (related === cell) return;
      if (focusedCell === cell) focusedCell = related;
      showTrackedCell();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !activeCell) return;
      hoveredCell = null;
      focusedCell = null;
      hide();
    };
    const onViewportChange = () => {
      if (repositionFrame !== null) return;
      repositionFrame = window.requestAnimationFrame(() => {
        repositionFrame = null;
        if (activeCell?.isConnected) show(activeCell);
        else showTrackedCell();
      });
    };

    const stopScaleDecoration = observeScaleDecoration(root,
      `${selector}, .project-gantt-week-calendar-scale`, markCells, true);
    root.addEventListener("pointerover", onPointerOver);
    root.addEventListener("pointerout", onPointerOut);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    root.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);
    return () => {
      stopScaleDecoration();
      root.removeEventListener("pointerover", onPointerOver);
      root.removeEventListener("pointerout", onPointerOut);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      root.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
      if (repositionFrame !== null) window.cancelAnimationFrame(repositionFrame);
      if (activeCell?.getAttribute("aria-describedby") === weekHeaderTooltipId) activeCell.removeAttribute("aria-describedby");
      root.querySelectorAll<HTMLElement>("[data-working-days]").forEach((cell) => {
        delete cell.dataset.workingDays;
      });
      root.querySelectorAll<HTMLElement>(".project-gantt-week-working-days").forEach((label) => {
        label.remove();
      });
      setWeekHeaderTooltip(null);
    };
  }, [calendar, locale, t, scaleMode, weekHeaderTooltipId, today, todayHeading, todayOrdinal]);

  useLayoutEffect(() => {
    const tooltip = weekHeaderTooltipReference.current;
    if (!tooltip || !weekHeaderTooltip) return;
    const bounds = tooltip.getBoundingClientRect();
    let left = weekHeaderTooltip.left;
    let top = weekHeaderTooltip.top;
    const gutter = 8;
    if (bounds.left < gutter) left += gutter - bounds.left;
    else if (bounds.right > window.innerWidth - gutter) left -= bounds.right - (window.innerWidth - gutter);
    if (bounds.bottom > window.innerHeight - gutter) top = weekHeaderTooltip.anchorTop - bounds.height - 6;
    if (top < gutter) top = gutter;
    if (Math.abs(left - weekHeaderTooltip.left) >= 1 || Math.abs(top - weekHeaderTooltip.top) >= 1) {
      setWeekHeaderTooltip((current) => current ? { ...current, left, top } : current);
    }
  }, [weekHeaderTooltip]);
  const scales = useMemo(() => scaleMode === "day" ? [
    { unit: "month", step: 1, format: (date: Date) => new Intl.DateTimeFormat(locales, { year: "numeric", month: "long" }).format(date) },
    { unit: "day", step: 1, format: formatGanttDayOfMonth, css: ganttDayScaleClassName },
  ] : [
    // Each upper cell describes the same ISO week as the lower cell. Native
    // month spans on a week axis round partial weeks independently in 2.7.2.
    { unit: "week", step: 1, format: (date: Date) => weekCalendarInterval(date).label, css: weekCalendarScaleClass },
    { unit: "week", step: 1, format: formatIsoWeek, css: weekTimelineScaleClass },
  ], [locales, scaleMode]);

  function changeScaleMode(nextMode: GanttScaleMode): void {
    if (nextMode === scaleMode) return;
    setTodayOutcome("idle");
    pendingScaleSummaryReference.current = captureSummaryToggleState();
    scaleModeReference.current = nextMode;
    const currentColumns = (apiReference.current?.getState().columns ?? []).map((column) => ({ ...column }));
    if (currentColumns.length > 0) {
      pendingScaleColumnsReference.current = currentColumns;
      ganttColumnsReference.current.splice(
        0,
        ganttColumnsReference.current.length,
        ...currentColumns.map((column) => ({ ...column })),
      );
    }
    setScaleMode(nextMode);
  }

  useLayoutEffect(() => {
    const savedColumns = pendingScaleColumnsReference.current;
    const api = apiReference.current;
    if (!savedColumns || !api || !apiInstanceId) return;
    pendingScaleColumnsReference.current = null;
    const savedSummary = pendingScaleSummaryReference.current;
    let cancelled = false;
    const restore = async () => {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (!cancelled) {
        await api.exec("set-columns", { columns: currentLocaleColumns(savedColumns, nativeLocaleReference.current.locale, nativeLocaleReference.current.words) });
        if (savedSummary && !cancelled && apiReference.current === api) await restoreSummaryToggleState(api, savedSummary);
        if (pendingScaleSummaryReference.current === savedSummary) pendingScaleSummaryReference.current = null;
        ensureTimelineEnd(api);
        scheduleTimelineExtension(api);
      }
    };
    void restore().catch(() => {
      if (!cancelled) onCanonicalSyncFailureReference.current();
    });
    return () => { cancelled = true; };
  }, [apiInstanceId, ensureTimelineEnd, scaleMode, scheduleTimelineExtension, restoreSummaryToggleState]);



  function rememberNativeAddContinuity(source: NativeTaskAddSource, targetTaskId?: string): void {
    const root = ganttScrollReference.current;
    const coordinator = viewportCoordinatorReference.current;
    if (!root || !coordinator || !viewportPortReference.current?.read().measurable) return;
    const ganttScroller = root.querySelector<HTMLElement>(".wx-gantt");
    nativeAddContinuityReference.current = {
      source, coordinator, stamp: coordinator.stamp(), context: currentNativeAddContext(),
      ...(targetTaskId ? { targetTaskId } : {}),
      viewRootTaskId: viewRootTaskIdReference.current,
      windowScrollX: window.scrollX,
      windowScrollY: window.scrollY,
      rootScrollLeft: root.scrollLeft,
      rootScrollTop: root.scrollTop,
      ganttScrollLeft: ganttScroller?.scrollLeft ?? 0,
      ganttScrollTop: ganttScroller?.scrollTop ?? 0,
    };
  }

  useEffect(() => {
    const root = ganttScrollReference.current;
    if (!root || !apiInstanceId) return;

    const normalizeNativeAddBeforeCore = (event: MouseEvent) => {
      if (event.button !== 0 || mutationLockedReference.current) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const action = target.closest<HTMLElement>('[data-action="add-task"]');
      if (!action || !root.contains(action)) return;

      const row = action.closest<HTMLElement>(".wx-row[data-id]");
      const taskId = row ? taskIdFromElement(row) : null;
      const source: NativeTaskAddSource = taskId ? "row" : "header";
      const intent = resolveNativeTaskAddIntent({
        tasks: tasksReference.current,
        rootTaskId: viewRootTaskIdReference.current,
        source,
        ...(taskId ? { targetTaskId: taskId, mode: "child" as const } : {}),
      });
      const reason: NativeTaskAddRejectReason | null =
        !canCreateReference.current ? "scope" :
        intent.kind === "reject" ? intent.reason : null;
      if (reason) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        onTaskAddRejectedReference.current(reason);
        return;
      }

      const trigger = { source, ...(taskId ? { targetTaskId: taskId } : {}) };
      nativeAddTriggerReference.current = trigger;
      window.setTimeout(() => {
        if (nativeAddTriggerReference.current === trigger) nativeAddTriggerReference.current = null;
      }, 0);
    };

    root.addEventListener("click", normalizeNativeAddBeforeCore, true);
    return () => root.removeEventListener("click", normalizeNativeAddBeforeCore, true);
  }, [apiInstanceId]);

  function interceptNativeTaskAdd(local: LocalTaskAddCommand): void {
    if (!canCreateReference.current) {
      if (!mutationLockedReference.current) onTaskAddRejectedReference.current("scope");
      return;
    }

    const captured = nativeAddTriggerReference.current;
    nativeAddTriggerReference.current = null;
    const eventTargetTaskId = typeof local.targetTaskId === "string" ? local.targetTaskId : undefined;
    const source: NativeTaskAddSource = captured?.source ?? (eventTargetTaskId ? "row" : "header");
    const targetTaskId = captured
      ? captured.source === "row" ? captured.targetTaskId : undefined
      : eventTargetTaskId;
    const mode = captured
      ? captured.source === "row" ? "child" as const : undefined
      : local.mode;
    const intent = resolveNativeTaskAddIntent({
      tasks: tasksReference.current,
      rootTaskId: viewRootTaskIdReference.current,
      source,
      ...(targetTaskId ? { targetTaskId } : {}),
      ...(mode ? { mode } : {}),
    });
    if (intent.kind === "reject") {
      onTaskAddRejectedReference.current(intent.reason);
      return;
    }

    rememberNativeAddContinuity(intent.source, intent.parentTaskId);
    onTaskCreateReference.current({
      name: "새 작업",
      type: "task",
      start: todayDateOnly(),
      duration: 1,
      progress: 0,
      ...(intent.parentTaskId ? { parentTaskId: intent.parentTaskId } : {}),
    });
  }

  const initialize = useMemo(() => (api: IApi) => {
    apiReference.current = api;
    const initializedId = `svar-api-${nextApiInstanceId++}`;
    latestInitializedApiIdReference.current = initializedId;
    // Probe existence is diagnostic only. Its commands remain guarded until
    // React commits this identity and the viewport coordinator is installed.
    const frame = fullscreenFrameReference.current;
    if (frame) installMilestoneProbe(api, initializedId, frame);
    setApiInstanceId(initializedId);
    api.detach("project-native-add");
    api.intercept(
      "add-task",
      (event) => event.eventSource === "project-canonical-sync" && canonicalSyncDepthReference.current > 0
        ? undefined
        : canonicalSyncDepthReference.current > 0
          ? false
          : createTaskAddGateway(interceptNativeTaskAdd)(event),
      { tag: "project-native-add" },
    );
    api.detach("project-native-move");
    api.intercept("move-task", createTaskMoveGateway({
      canMutate: () => canCreateReference.current && inlineSessionReference.current === null,
      isCanonicalSync: () => canonicalSyncDepthReference.current > 0,
      hasTask: (id) => tasksByIdReference.current.has(id),
      canApply: (command) => taskHierarchyCommandStaysInSubtree(
        Array.from(tasksByIdReference.current.values()),
        viewRootTaskIdReference.current,
        command,
      ),
      dispatch: (command) => onTaskHierarchyCommandReference.current(command),
    }), { tag: "project-native-move" });
    api.detach("project-summary-update");
    api.intercept(
      "update-task",
      (event) => {
        const task = typeof event.id === "string"
          ? tasksByIdReference.current.get(event.id)
          : undefined;
        if (event.eventSource === "project-canonical-sync" && canonicalSyncDepthReference.current > 0) return undefined;
        return canonicalSyncDepthReference.current > 0 || !canCreateReference.current ||
          (inlineSessionReference.current?.taskId === event.id) || task?.type === "summary" ? false : undefined;
      },
      { tag: "project-summary-update" },
    );
    api.detach("project-null-start-reveal");
    api.intercept("select-task", (event) => {
      // Ordinary Grid clicks have one coordinator-owned reveal. Keep Core's
      // native selection, but suppress its independent horizontal show action.
      if (event.id === gridStartRevealReference.current && event.eventSource !== "project-owned-selection") {
        event.show = false;
        gridStartRevealReference.current = null;
      }
      // A date-less Summary has renderer coordinates, not a schedule start.
      // Preserve native selection/vertical reveal without navigating to that anchor.
      if (event.show === "xy" && typeof event.id === "string" && tasksByIdReference.current.get(event.id)?.start === null) event.show = "y";
    }, { tag: "project-null-start-reveal" });
    api.detach("project-owned-selection");
    api.on("select-task", (event) => {
      if (canonicalSyncDepthReference.current > 0 || event.eventSource === "project-canonical-sync" ||
        event.eventSource === "project-owned-selection" || typeof event.id !== "string" ||
        !tasksByIdReference.current.has(event.id)) return;
      if (event.show === true || event.show === "x" || event.show === "y" || event.show === "xy") {
        // Core owns native Grid reveal. Revoke older app captures without
        // replacing its show action with another coordinate writer.
        viewportCoordinatorReference.current?.userInput();
        metadataViewportReference.current?.cleanup();
        metadataViewportReference.current = null;
        nativeAddContinuityReference.current = null;
      }
      if (!selectedTaskIdsReference.current.includes(event.id)) {
        selectionAnchorReference.current = event.id;
        updateSelection([event.id]);
      }
    }, { tag: "project-owned-selection" });
  // SVAR retains this initializer for the mounted instance. Refs keep the
  // revision and callback current without re-registering EventBus handlers.
  }, [updateSelection, installMilestoneProbe]);

  function headerFrom(target: EventTarget | null): HTMLElement | null {
    if (!(target instanceof Element)) return null;
    const header = target.closest(".wx-table-container .wx-header");
    return header instanceof HTMLElement ? header : null;
  }

  function openColumnMenu(header: HTMLElement, x: number, y: number) {
    header.focus({ preventScroll: true });
    columnMenuTriggerReference.current = header;
    setTaskMenu(null);
    setRelationMenu(null);
    setColumnMenuPosition(clampMenuPosition(x, y, 208, 196));
  }

  function openRelationMenu(target: EventTarget | null, x: number, y: number): boolean {
    if (!(target instanceof Element)) return false;
    const linkElement = target.closest("[data-link-id]");
    if (!linkElement) return false;
    const rawId = linkElement.getAttribute("data-link-id");
    if (!rawId) return false;
    const linkId = rawId.startsWith(":") ? rawId.slice(1) : rawId;
    const exists = links.some((l) => l.id === linkId);
    if (!exists) return false;

    setTaskMenu(null);
    setTaskSubmenu(null);
    setColumnMenuPosition(null);
    setRelationMenu({ linkId, left: x, top: y });
    return true;
  }

  function openTaskMenu(target: EventTarget | null, x?: number, y?: number, fallbackTaskId?: string | null): boolean {
    const root = ganttScrollReference.current;
    if (!root || !apiReference.current || !apiInstanceId) return false;
    let match = resolveSelectionTarget(target, root);
    if (!match && fallbackTaskId) {
      const currentElement = findTaskContextElement(root, fallbackTaskId);
      if (currentElement) match = { taskId: fallbackTaskId, element: currentElement };
    }
    if (!match) return false;
    // Preserve viewport and Copy feedback height while anchoring a context menu.
    if (!selectedTaskIdsReference.current.includes(match.taskId)) applySelectionGesture(match.taskId, "single", true, false, true);
    if (!match.element.hasAttribute("tabindex")) match.element.tabIndex = 0;
    const focusTrigger = target instanceof HTMLElement && target.matches("input[data-copy-selection]")
      ? target
      : match.element;
    focusTrigger.focus({ preventScroll: true });
    taskMenuTriggerReference.current = focusTrigger;
    taskMenuScrollSurfaceReference.current = match.element.classList.contains("wx-bar") ? "chart" : "grid";
    // Opening a menu can synchronously select the row and then let React/SVAR
    // normalize virtualized row geometry. Ignore only that bounded opening
    // settle, then capture the actual post-layout scroll baseline. This keeps
    // real user scroll as an immediate close signal after the settle window.
    const scrollGuardTaskId = match.taskId;
    const scrollGuardGeneration = ++taskMenuScrollSettleGenerationReference.current;
    taskMenuScrollSettlingReference.current = true;
    taskMenuScrollChangedReference.current = () => false;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (taskMenuScrollSettleGenerationReference.current !== scrollGuardGeneration) return;
        const currentRoot = ganttScrollReference.current;
        const connectedTrigger = taskMenuTriggerReference.current;
        const currentElement = connectedTrigger?.isConnected && currentRoot?.contains(connectedTrigger)
          ? connectedTrigger
          : currentRoot
            ? Array.from(currentRoot.querySelectorAll<HTMLElement>(
                taskMenuScrollSurfaceReference.current === "chart"
                  ? ".wx-chart .wx-bar[data-task-id]"
                  : ".wx-table-container .wx-row[data-id], .wx-table-container .wx-row[data-task-id]",
              )).find((candidate) => taskIdFromElement(candidate) === scrollGuardTaskId) ?? null
            : null;
        if (currentElement) taskMenuScrollChangedReference.current = captureMenuScrollChange(currentElement);
        taskMenuScrollSettlingReference.current = false;
      });
    });
    const bounds = focusTrigger.getBoundingClientRect();
    const anchorX = x ?? bounds.left + Math.min(bounds.width / 2, 24);
    const anchorY = y ?? bounds.top + Math.min(bounds.height / 2, 24);
    const rootRem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const rootWidth = Math.min(16 * rootRem, window.innerWidth - 16);
    setColumnMenuPosition(null);
    setTaskSubmenu(null);
    suppressTaskSubmenuFocusOpenReference.current = null;
    focusTaskMenuOnOpenReference.current = true;
    setTaskMenu({ taskId: match.taskId, ...clampMenuPosition(anchorX, anchorY, rootWidth, Math.min(488, window.innerHeight - 16)) });
    return true;
  }

  function openTaskEditorFromMenu(initialTab?: "task" | "memberships") {
    const api = apiReference.current;
    if (!api || !taskMenu || mutationLockedReference.current) return;
    const taskId = taskMenu.taskId;
    setTaskMenu(null);
    if (initialTab) onTaskEditorOpenReference.current(taskId, initialTab);
    else void api.exec("show-editor", { id: taskId });
  }

  function openTaskAsRootFromMenu() {
    if (!taskMenu || !canOpenTaskAsSubtreeRoot(tasks, taskMenu.taskId)) return;
    const taskId = taskMenu.taskId;
    closeTaskMenu();
    onTaskOpenAsRoot(taskId);
  }

  async function writeTaskIdToClipboard(taskId: string): Promise<boolean> {
    try {
      const modernWrite = window.isSecureContext && navigator.clipboard?.writeText
        ? navigator.clipboard.writeText.bind(navigator.clipboard)
        : undefined;
      await writeTextWithCompatibility(taskId, modernWrite, copyTextWithLegacyCommand);
      notify("success", "작업 ID를 복사했습니다.", "작업 ID 복사");
      return true;
    } catch {
      return false;
    }
  }

  async function copyTaskIdFromMenu() {
    if (!taskMenu) return;
    const taskId = taskMenu.taskId;
    closeTaskMenu();
    if (!tasksByIdReference.current.has(taskId)) {
      notify("error", "선택한 작업을 찾을 수 없습니다. 최신 정보를 다시 확인해 주세요.", "작업 ID 복사");
      return;
    }
    if (!(await writeTaskIdToClipboard(taskId))) setCopyTaskIdFallback(taskId);
  }

  async function retryCopyTaskId() {
    if (!copyTaskIdFallback) return;
    if (await writeTaskIdToClipboard(copyTaskIdFallback)) setCopyTaskIdFallback(null);
  }

  function requestTaskDeleteFromMenu() {
    if (!taskMenu) return;
    const taskId = taskMenu.taskId;
    const trigger = taskMenuTriggerReference.current;
    setTaskMenu(null);
    onTaskDeleteRequestReference.current(taskId, trigger);
  }

  function executeHierarchyCommand(command: TaskHierarchyCommandRequest) {
    if (!taskHierarchyCommandStaysInSubtree(tasks, viewRootTaskId, command)) {
      closeTaskMenu();
      return;
    }
    const trigger = taskMenuTriggerReference.current ?? undefined;
    setTaskMenu(null);
    onTaskHierarchyCommandReference.current(command, trigger);
  }

  function createTaskFromMenu(placement: "before" | "after" | "child") {
    if (!taskMenu) return;
    executeHierarchyCommand({
      kind: "create",
      anchorTaskId: taskMenu.taskId,
      placement,
      task: {
        name: "새 작업",
        type: "task",
        start: todayDateOnly(),
        duration: 1,
        progress: 0,
      },
    });
  }

  function storeClipboard(mode: "cut" | "copy") {
    if (!taskMenu) return;
    if (!editable || mutationLocked) return;
    if (mode === "copy") copyCurrentSelection(taskMenu.taskId);
    else setTaskClipboard({ mode: "cut", taskId: taskMenu.taskId, revision: projectRevision });
    closeTaskMenu();
  }

  function pasteFromMenu(placement: "before" | "after" | "child" = "after") {
    if (!taskMenu || !activeClipboard) return;
    executeHierarchyCommand(createPasteCommand(activeClipboard, taskMenu.taskId, placement));
  }

  function resolveSelectionTarget(target: EventTarget | null, root: HTMLElement) {
    if (target instanceof Element && target.matches("input[data-copy-selection]")) {
      const row = target.closest<HTMLElement>(".wx-row[data-id]");
      const id = row ? taskIdFromElement(row) : null;
      if (row && id && root.contains(row) && tasksByIdReference.current.has(id)) return { taskId: id, element: row };
    }
    return resolveTaskContextTarget(target, root, (id) => tasksByIdReference.current.has(id));
  }

  function selectionPointerTarget(target: EventTarget | null) {
    const root = ganttScrollReference.current;
    if (!root || !(target instanceof Element) || target.closest(
      'input, label, [data-action="open-task"], [data-action="add-task"], .wx-reorder-task',
    )) return null;
    return resolveTaskContextTarget(target, root, (id) => tasksByIdReference.current.has(id));
  }

  function handleSelectionPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    gridStartRevealReference.current = null;
    namePointerIntentReference.current = null;
    startDatePointerIntentReference.current = null;
    if (event.button === 2) {
      const root = ganttScrollReference.current;
      contextPointerTaskIdReference.current = root ? resolveSelectionTarget(event.target, root)?.taskId ?? null : null;
    } else {
      contextPointerTaskIdReference.current = null;
    }
    if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.target instanceof Element) {
      const text = event.target.closest('.wx-table-container [role="gridcell"][data-col-id=":text"] .wx-content > .wx-text');
      const row = text?.closest<HTMLElement>(".wx-row[data-id]");
      const taskId = row ? taskIdFromElement(row) : null;
      if (taskId) namePointerIntentReference.current = { taskId, x: event.clientX, y: event.clientY };

      const startCell = event.target.closest<HTMLElement>('[role="gridcell"][data-col-id=":projectStart"]');
      const startRow = startCell?.closest<HTMLElement>(".wx-row[data-id]");
      const startTaskId = startRow ? taskIdFromElement(startRow) : null;
      if (startCell && startTaskId) {
        startDatePointerIntentReference.current = {
          taskId: startTaskId,
          x: event.clientX,
          y: event.clientY,
          cell: startCell,
        };
      }
    }
    if (event.button === 0 && (event.ctrlKey || event.metaKey || event.shiftKey) && selectionPointerTarget(event.target)) event.stopPropagation();
  }

  function handleSelectionClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const match = selectionPointerTarget(event.target);
    const nameIntent = namePointerIntentReference.current;
    const startIntent = startDatePointerIntentReference.current;
    startDatePointerIntentReference.current = null;
    const fallbackTarget = event.target instanceof Element && event.target.matches(".wx-scroll");
    const nameIntentTaskId = nameIntent && fallbackTarget && Math.hypot(event.clientX - nameIntent.x, event.clientY - nameIntent.y) <= 4
      ? nameIntent.taskId
      : null;
    const startIntentTaskId = startIntent && Math.hypot(event.clientX - startIntent.x, event.clientY - startIntent.y) <= 4
      ? startIntent.taskId
      : null;
    const taskId = match?.taskId ?? nameIntentTaskId ?? startIntentTaskId;
    if (!taskId) return;
    const modifier = event.ctrlKey || event.metaKey;
    const ordinaryGrid = !modifier && !event.shiftKey && event.target instanceof Element && Boolean(event.target.closest(".wx-table-container"));
    if (ordinaryGrid) {
      gridStartRevealReference.current = taskId;
    }
    applySelectionGesture(taskId, event.shiftKey ? "range" : modifier ? "toggle" : "single", ordinaryGrid || modifier || event.shiftKey, false);
    if (ordinaryGrid) void viewportCoordinatorReference.current?.request({ kind: "TASK_REVEAL", taskId, align: "start" });
    if (!modifier && !event.shiftKey) {
      const directCell = startDateCellFrom(event.target);
      const intendedStartClick = directCell !== null || startIntentTaskId === taskId;
      const task = tasksByIdReference.current.get(taskId);
      if (intendedStartClick && task && canEditGridStartDate(task, editable && !mutationLocked)) {
        scheduleStartDatePicker(taskId, directCell ?? startIntent!.cell);
      }
    }
    if (modifier || event.shiftKey) { event.preventDefault(); event.stopPropagation(); }
  }

  function copyCurrentSelection(fallbackTaskId?: string) {
    if (!editable || mutationLocked) return;
    const selected = selectedTaskIdsReference.current;
    const ids = fallbackTaskId && !selected.includes(fallbackTaskId) ? [fallbackTaskId] : selected.length ? selected : fallbackTaskId ? [fallbackTaskId] : [];
    const taskIds = normalizeCopySelection(tasks, wbsDisplayMode === "compatibility" ? ids : wbsClipboardRootIds(tasks, ids));
    if (!taskIds.length || taskIds.length > 500) {
      setSelectionMessage(taskIds.length > 500 ? "한 번에 최대 500개 root를 복사할 수 있습니다." : "복사할 작업을 선택해 주세요.");
      return;
    }
    setTaskClipboard({ mode: "copy", taskIds, revision: projectRevision });
    const impact = canonicalSubtreeImpact(tasks, taskIds);
    setSelectionMessage({ key: wbsDisplayMode !== "compatibility" && impact.milestoneTaskIds.length ? "선택한 {count}개 작업을 복사했습니다. 요약 작업의 하위 작업도 포함됩니다. 숨겨진 Milestone {milestoneCount}개가 포함됩니다." : "선택한 {count}개 작업을 복사했습니다. 요약 작업의 하위 작업도 포함됩니다.", parameters: { count: taskIds.length, milestoneCount: impact.milestoneTaskIds.length } });
  }

  function runTaskShortcut(event: ReactKeyboardEvent<HTMLDivElement>): boolean {
    if (!(event.target instanceof Element)) return false;
    const selectionCheckbox = event.target.matches("input[data-copy-selection]");
    if (!selectionCheckbox && event.target.closest("input, textarea, select, button, a, [contenteditable=true], dialog, .project-task-context-menu")) return false;
    const modifier = event.ctrlKey || event.metaKey;
    const shortcutKey = event.key.toLowerCase();
    if (selectionCheckbox && !(modifier && (shortcutKey === "c" || shortcutKey === "v"))) return false;
    const root = ganttScrollReference.current;
    if (!root) return false;
    const match = resolveSelectionTarget(event.target, root);
    if (!match) return false;
    const taskSnapshot = tasksByIdReference.current.size
      ? Array.from(tasksByIdReference.current.values())
      : tasks;
    const selectedHasLinks = taskSubtreeHasDependencyLinks(taskSnapshot, match.taskId, links);
    const selectedHasExternalLinks = taskSubtreeHasExternalDependencyLinks(taskSnapshot, match.taskId, links);
    const canCopy = editable && !mutationLocked;
    const canHierarchyMutate = canCopy && !selectedHasLinks;
    const canCut = canCopy && !selectedHasExternalLinks && match.taskId !== viewRootTaskId;
    const pasteCommand = activeClipboard ? createPasteCommand(activeClipboard, match.taskId) : null;
    const shortcutCapabilities = taskContextCapabilities(
      taskSnapshot,
      match.taskId,
      editable,
      mutationLocked,
      links,
      activeClipboard,
      viewRootTaskId,
    );
    const canPaste = Boolean(
      pasteCommand &&
      shortcutCapabilities.canPaste &&
      taskHierarchyCommandStaysInSubtree(tasks, viewRootTaskId, pasteCommand),
    );
    if (modifier && shortcutKey === "c" && canCopy) {
      copyCurrentSelection(match.taskId);
    } else if (modifier && shortcutKey === "x" && canCut) {
      setTaskClipboard({ mode: "cut", taskId: match.taskId, revision: projectRevision });
    } else if (modifier && shortcutKey === "v" && canPaste && pasteCommand) {
      onTaskHierarchyCommandReference.current(pasteCommand);
    } else if ((event.key === "Delete" || event.key === "Backspace" || (modifier && shortcutKey === "d")) && canHierarchyMutate) {
      onTaskDeleteRequestReference.current(match.taskId, match.element);
    } else {
      return false;
    }
    event.preventDefault();
    event.stopPropagation();
    return true;
  }

  function handleHeaderContextMenu(event: ReactMouseEvent<HTMLDivElement>) {
    const fallbackTaskId = contextPointerTaskIdReference.current;
    contextPointerTaskIdReference.current = null;
    const header = headerFrom(event.target);
    if (header) {
      event.preventDefault();
      openColumnMenu(header, event.clientX, event.clientY);
    } else if (openRelationMenu(event.target, event.clientX, event.clientY)) {
      event.preventDefault();
      event.stopPropagation();
    } else if (openTaskMenu(event.target, event.clientX, event.clientY, fallbackTaskId)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function handleTaskDoubleClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.target instanceof Element) {
      if (event.target.closest('[role="gridcell"][data-col-id=":projectStart"]')) {
        if (startDateOpenTimerReference.current !== null) {
          window.clearTimeout(startDateOpenTimerReference.current);
          startDateOpenTimerReference.current = null;
        }
        setStartDatePicker(null);
      }
      const linkElement = event.target.closest("[data-link-id]");
      if (linkElement) {
        const rawId = linkElement.getAttribute("data-link-id");
        if (rawId) {
          const linkId = rawId.startsWith(":") ? rawId.slice(1) : rawId;
          if (linksReference.current.some((link) => link.id === linkId)) {
            event.preventDefault();
            event.stopPropagation();
            setRelationMenu(null);
            onRelationEditorOpenReference.current?.(linkId);
            return;
          }
        }
      }
    }

    // Editable name cells belong to the inline editor.
    // Readonly names retain the information editor double-click entry.
    const root = ganttScrollReference.current;
    if (!root) return;
    const match = resolveTaskContextTarget(event.target, root, (id) => tasksByIdReference.current.has(id));
    if (!match) return;
    if (editable) return;
    event.preventDefault();
    event.stopPropagation();
    onTaskEditorOpenReference.current(match.taskId);
  }

  function startDateCellFrom(target: EventTarget | null): HTMLElement | null {
    const root = ganttScrollReference.current;
    if (!root || !(target instanceof Element)) return null;
    const cell = target.closest<HTMLElement>('[role="gridcell"][data-col-id=":projectStart"]');
    return cell && root.contains(cell) ? cell : null;
  }

  function focusStartDateCell(): void {
    const cell = startDateTriggerReference.current;
    if (cell?.isConnected) cell.focus({ preventScroll: true });
  }

  function closeStartDatePicker(restoreFocus = true): void {
    startDatePickerClosingReference.current = true;
    setStartDatePicker(null);
    if (restoreFocus) requestAnimationFrame(focusStartDateCell);
  }

  function openStartDatePicker(taskId: string, cell: HTMLElement): void {
    const task = tasksByIdReference.current.get(taskId);
    if (!task || !task.start || !canEditGridStartDate(task, canCreateReference.current)) return;
    const bounds = cell.getBoundingClientRect();
    const width = Math.min(Math.max(bounds.width, 176), Math.max(176, window.innerWidth - 16));
    const position = clampMenuPosition(bounds.left, bounds.bottom + 4, width, 72);
    startDatePickerClosingReference.current = false;
    startDateTriggerReference.current = cell;
    setInlineStartError(false);
    setInlineStartMessage("");
    setStartDatePicker({
      taskId,
      revision: projectRevisionReference.current,
      value: task.start,
      left: position.left,
      top: position.top,
      width,
    });
  }

  function scheduleStartDatePicker(taskId: string, cell: HTMLElement): void {
    if (startDateOpenTimerReference.current !== null) window.clearTimeout(startDateOpenTimerReference.current);
    startDateOpenTimerReference.current = window.setTimeout(() => {
      startDateOpenTimerReference.current = null;
      if (!canCreateReference.current) return;
      if (document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;
      const root = ganttScrollReference.current;
      const currentRow = root && Array.from(root.querySelectorAll<HTMLElement>(".wx-table-container .wx-row[data-id]"))
        .find((candidate) => taskIdFromElement(candidate) === taskId);
      const currentCell = currentRow?.querySelector<HTMLElement>('[role="gridcell"][data-col-id=":projectStart"]')
        ?? (cell.isConnected ? cell : null);
      if (currentCell) openStartDatePicker(taskId, currentCell);
    }, 0);
  }

  function commitStartDate(value: string): void {
    const picker = startDatePicker;
    if (!picker || picker.revision !== projectRevisionReference.current || !canCreateReference.current) {
      closeStartDatePicker(false);
      return;
    }
    const task = tasksByIdReference.current.get(picker.taskId);
    if (!task) {
      closeStartDatePicker();
      return;
    }
    const command = createGridStartDateCommand(task, value);
    if (!command) {
      closeStartDatePicker();
      return;
    }
    setStartDatePicker(null);
    setInlineStartError(false);
    setInlineStartMessage("시작일을 저장하는 중…");
    void onTaskCommandReference.current(command, picker.revision).then((result) => {
      if (result.status === "saved") {
        setInlineStartMessage("시작일을 저장했습니다.");
      } else {
        setInlineStartError(true);
        setInlineStartMessage(result.message);
        requestAnimationFrame(focusStartDateCell);
      }
    });
  }

  const focusInlineNameCell = useCallback((taskId: string, fallback: HTMLElement): void => {
    const root = ganttScrollReference.current;
    const row = root && Array.from(root.querySelectorAll<HTMLElement>(".wx-table-container .wx-row[data-id]"))
      .find((candidate) => taskIdFromElement(candidate) === taskId);
    const cell = row?.querySelector<HTMLElement>('[role="gridcell"][data-col-id=":text"]');
    const target = cell ?? (fallback.isConnected ? fallback : null);
    target?.focus({ preventScroll: true });
  }, []);

  const findInlineNameInput = useCallback((taskId: string): HTMLInputElement | null => {
    const root = ganttScrollReference.current;
    const row = root && Array.from(root.querySelectorAll<HTMLElement>(".wx-table-container .wx-row[data-id]"))
      .find((candidate) => taskIdFromElement(candidate) === taskId);
    return row?.querySelector<HTMLInputElement>(".wx-cell.wx-editor input.wx-text") ?? null;
  }, []);

  function isCurrentInlineNameInput(target: EventTarget | null): target is HTMLInputElement {
    if (!(target instanceof HTMLInputElement) || !target.matches(".wx-cell.wx-editor input.wx-text")) return false;
    const row = target.closest(".wx-row[data-id]");
    return !!row && taskIdFromElement(row) === inlineSessionReference.current?.taskId;
  }

  const commitInlineName = useCallback((value: unknown, session: NonNullable<typeof inlineSessionReference.current>): void => {
    if (session.committed) return;
    if (!canCreateReference.current || session.revision !== projectRevisionReference.current) {
      setInlineNameError(true);
      setInlineNameMessage("기준 Revision 또는 편집 권한이 변경되었습니다. 초안을 검토하거나 Escape로 취소한 뒤 다시 편집해 주세요.");
      return;
    }
    const task = tasksByIdReference.current.get(session.taskId);
    const normalized = normalizeInlineTaskName(value);
    if (normalized.error || normalized.name === null) {
      setInlineNameError(true);
      setInlineNameMessage(normalized.error ?? "작업명을 확인해 주세요.");
      const input = findInlineNameInput(session.taskId);
      if (input) {
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", `${instanceId}-inline-name-status`);
        const token = inlineOpenTokenReference.current;
        const api = apiReference.current;
        requestAnimationFrame(() => {
          if (input.isConnected && inlineSessionReference.current === session &&
            inlineOpenTokenReference.current === token && apiReference.current === api) input.focus({ preventScroll: true });
        });
      } else {
        inlineSessionReference.current = null;
        requestAnimationFrame(() => focusInlineNameCell(session.taskId, session.cell));
      }
      return;
    }
    if (!task || normalized.name === task.name) {
      inlineSessionReference.current = null;
      setInlineNameMessage("");
      return;
    }
    const model = inlineNameStateReference.current;
    model.updateDraft(session.sessionId, String(value ?? ""));
    const state = model.getState();
    if (state.phase === "REJECTED" && !state.conflict) model.retry(session.sessionId);
    const submission = model.submit(session.sessionId, inlineNameCauseReference.current);
    if (!submission) return;
    session.committed = true;
    setInlineNameError(false);
    setInlineNameMessage("작업명을 저장하는 중…");
    const token = inlineOpenTokenReference.current;
    const api = apiReference.current;
    const current = () => {
      const pending = model.getState();
      return inlineOpenTokenReference.current === token && apiReference.current === api &&
        pending.phase !== "IDLE" && pending.sessionId === session.sessionId &&
        "requestId" in pending && pending.requestId === submission.requestId;
    };
    void onTaskCommandReference.current({ taskId: task.taskId, payload: { name: submission.name } }, session.revision,
      { successFeedback: "deferred" }).then(async result => {
      if (!current()) return;
      if (result.status === "failed") {
        model.reject(submission.requestId, result);
        setInlineNameError(true);
        setInlineNameMessage(result.message);
        return;
      }
      if (!result.confirmed || !model.confirm(submission.requestId, result.confirmed)) {
        model.reject(submission.requestId, { message: "저장 결과를 확인할 수 없습니다. 최신 정보를 확인해 주세요." });
        setInlineNameError(true);
        setInlineNameMessage("저장 결과를 확인할 수 없습니다. 최신 정보를 확인해 주세요.");
        return;
      }
      setInlineNameMessage("저장한 작업명의 화면 반영을 확인하는 중…");
      const confirmed = result.confirmed;
      const root = ganttScrollReference.current;
      if (!root) return;
      let cancelled = false, pendingFrame = 0, pendingTimer = 0;
      let finishWait: (() => void) | null = null;
      const observer = new MutationObserver(() => { verify(); });
      const cleanup = () => {
        if (cancelled) return;
        cancelled = true;
        observer.disconnect();
        cancelAnimationFrame(pendingFrame);
        window.clearTimeout(pendingTimer);
        finishWait?.();
        if (inlineNameVerificationReference.current === cleanup) inlineNameVerificationReference.current = null;
      };
      const verify = () => {
        if (cancelled || !current()) { cleanup(); return false; }
        const root = ganttScrollReference.current;
        const committedCanonical = inlineCanonicalReference.current;
        const canonical = committedCanonical.tasksById.get(confirmed.taskId);
        if (!root?.isConnected || root.closest("[hidden], [inert]")) return false;
        if (canonical) model.observeCanonical({ taskId: canonical.taskId, revision: committedCanonical.revision, name: canonical.name });
        const pending = model.getState();
        if (pending.phase === "REJECTED") {
          setInlineNameError(true);
          setInlineNameMessage(pending.error);
          cleanup();
          return false;
        }
        const core = api?.getTask(confirmed.taskId);
        const row = Array.from(root.querySelectorAll<HTMLElement>(".wx-table-container .wx-row[data-id]"))
          .find(candidate => taskIdFromElement(candidate) === confirmed.taskId);
        const label = row?.querySelector<HTMLElement>('[data-col-id=":text"] .wx-content > .wx-text');
        const bars = Array.from(root.querySelectorAll<HTMLElement>(".wx-chart .wx-bar[data-task-id]"))
          .filter(bar => taskIdFromElement(bar) === confirmed.taskId);
        const barsAgree = bars.every(bar => (bar.querySelector(".wx-text-out") ?? bar.querySelector(".wx-content"))?.textContent === confirmed.name);
        if (canonical?.name === confirmed.name && committedCanonical.revision === confirmed.revision &&
          core?.text === confirmed.name && label?.textContent === confirmed.name && barsAgree &&
          model.projectionConfirmed(submission.requestId, confirmed)) {
          setInlineNameMessage("작업명을 저장했습니다.");
          cleanup();
          return true;
        }
        return false;
      };
      inlineNameVerificationReference.current?.();
      inlineNameVerificationReference.current = cleanup;
      observer.observe(root, { childList: true, subtree: true, characterData: true });
      // Switching workspace tabs changes the containing panel, not the Gantt
      // subtree. Recheck a previously deferred name once the panel is visible.
      const schedulePanel = root.closest<HTMLElement>("#project-panel-schedule");
      if (schedulePanel) {
        observer.observe(schedulePanel, { attributes: true, attributeFilter: ["hidden", "inert"] });
      }
      const deadline = performance.now() + 2000;
      // Initial observation is finite. If virtualization unmounts this row,
      // subsequent actual row mounts can acknowledge this same request.
      for (let frame = 0; frame < 120 && performance.now() < deadline && !cancelled; frame += 1) {
        if (verify()) return;
        await new Promise<void>(resolve => {
          let finished = false;
          const finish = () => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(pendingFrame);
            window.clearTimeout(pendingTimer);
            finishWait = null;
            resolve();
          };
          finishWait = finish;
          pendingTimer = window.setTimeout(finish, 100);
          pendingFrame = requestAnimationFrame(finish);
        });
      }
      if (!cancelled && current()) {
        setInlineNameError(false);
        setInlineNameMessage("작업명은 저장되었습니다. 해당 행이 표시되면 화면 반영을 확인합니다.");
      }
    }).catch(() => {
      if (!current()) return;
      const message = "네트워크 연결을 확인해 주세요. 입력은 유지되며 자동으로 다시 보내지 않습니다.";
      model.reject(submission.requestId, { message });
      setInlineNameError(true);
      setInlineNameMessage(message);
    }).finally(() => {
      if (inlineSessionReference.current === session) inlineSessionReference.current = null;
    });
  }, [findInlineNameInput, focusInlineNameCell, instanceId, setInlineNameError, setInlineNameMessage]);

  const installInlineTableHandlers = useCallback((table: Awaited<ReturnType<IApi["getTable"]>>): void => {
    if (inlineTableReference.current === table) return;
    inlineTableReference.current?.detach("project-inline-name");
    inlineTableReference.current = table;
    table.detach("project-inline-name");
    table.intercept("open-editor", (request) => {
      const column = request.column ?? table.getState().focusCell?.column;
      if (column !== "text") return false;
      request.column = "text";
      const root = ganttScrollReference.current;
      const taskId = typeof request.id === "string" ? request.id : null;
      const task = taskId ? tasksByIdReference.current.get(taskId) : null;
      if (!root || !taskId || !task || !canCreateReference.current) return false;
      const row = Array.from(root.querySelectorAll<HTMLElement>(".wx-table-container .wx-row[data-id]"))
        .find((candidate) => taskIdFromElement(candidate) === taskId);
      const cell = row?.querySelector<HTMLElement>('[role="gridcell"][data-col-id=":text"]');
      if (!cell) return false;
      const current = inlineSessionReference.current;
      if (current) return false;
      inlineNameVerificationReference.current?.();
      inlineNameVerificationReference.current = null;
      const model = inlineNameStateReference.current;
      const previous = model.getState();
      const rejected = previous.phase === "REJECTED" && previous.taskId === taskId ? previous : null;
      const staleDraft = rejected && (rejected.conflict || rejected.baseRevision !== projectRevisionReference.current);
      const sessionId = staleDraft ? rejected.sessionId : model.begin({ taskId, baseRevision: projectRevisionReference.current, rawDraft: task.name });
      if (rejected) model.updateDraft(sessionId, rejected.rawDraft);
      inlineOpenTokenReference.current += 1;
      inlineNameCauseReference.current = "blur";
      inlineComposingReference.current = false;
      inlineSessionReference.current = { sessionId, taskId, revision: staleDraft ? rejected.baseRevision : projectRevisionReference.current, cell, table, committed: false };
      setInlineNameMessage(staleDraft ? "기준 Revision이 변경되었습니다. 초안을 검토하거나 Escape로 취소한 뒤 다시 편집해 주세요." : "");
      setInlineNameError(Boolean(staleDraft));
      return undefined;
    }, { tag: "project-inline-name" });
    table.on("open-editor", () => {
      const session = inlineSessionReference.current;
      const state = inlineNameStateReference.current.getState();
      if (session && (state.phase === "EDITING" || state.phase === "REJECTED") && state.sessionId === session.sessionId && state.rawDraft !== state.originalName) {
        void table.exec("editor", { value: state.rawDraft });
      }
    }, { tag: "project-inline-name" });
    // Installed before user interaction: native double-click and keyboard
    // editor entries use the same protected gateway as single click.
    table.intercept("update-cell", (change) => {
      if (change.column !== "text") return undefined;
      if (inlineComposingReference.current) return false;
      const current = inlineSessionReference.current;
      if (current && change.id === current.taskId) {
        // Core may coerce numeric-looking text before update-cell (e.g. "001"
        // to 1). Capture the editor's raw string while it is still mounted.
        const rawValue = findInlineNameInput(current.taskId)?.value;
        commitInlineName(rawValue ?? change.value, current);
      }
      return false;
    }, { tag: "project-inline-name" });
    table.intercept("close-editor", (change) => {
      const current = inlineSessionReference.current;
      const editor = table.getState().editor;
      if (current && !change?.ignore && inlineComposingReference.current) return false;
      if (!current || current.committed || change?.ignore || editor?.id !== current.taskId || editor.column !== "text") return undefined;
      const state = inlineNameStateReference.current.getState();
      if (current.revision !== projectRevisionReference.current || (state.phase === "REJECTED" && state.conflict)) {
        setInlineNameError(true);
        setInlineNameMessage("기준 Revision이 변경되었습니다. 초안을 검토하거나 Escape로 취소한 뒤 다시 편집해 주세요.");
        const input = findInlineNameInput(current.taskId);
        input?.setAttribute("aria-invalid", "true");
        input?.setAttribute("aria-describedby", `${instanceId}-inline-name-status`);
        return false;
      }
      const checked = normalizeInlineTaskName(editor.value);
      if (!checked.error) return undefined;
      setInlineNameError(true);
      setInlineNameMessage(checked.error);
      const input = findInlineNameInput(current.taskId);
      input?.setAttribute("aria-invalid", "true");
      input?.setAttribute("aria-describedby", `${instanceId}-inline-name-status`);
      const token = inlineOpenTokenReference.current;
      const api = apiReference.current;
      requestAnimationFrame(() => {
        if (input?.isConnected && inlineSessionReference.current === current &&
          inlineOpenTokenReference.current === token && apiReference.current === api) input.focus({ preventScroll: true });
      });
      return false;
    }, { tag: "project-inline-name" });
    table.on("close-editor", () => {
      const current = inlineSessionReference.current;
      if (current && !current.committed) {
        inlineSessionReference.current = null;
        setInlineNameMessage("");
      }
    }, { tag: "project-inline-name" });
  }, [commitInlineName, findInlineNameInput, instanceId, setInlineNameError, setInlineNameMessage]);

  useEffect(() => {
    const api = apiReference.current;
    if (!api || !apiInstanceId) return;
    let active = true;
    void Promise.resolve(api.getTable(true)).then((table) => {
      if (active && apiReference.current === api && ganttScrollReference.current?.isConnected) installInlineTableHandlers(table);
    });
    return () => { active = false; };
  }, [apiInstanceId, installInlineTableHandlers]);

  useEffect(() => {
    if (!startDatePicker) return;
    // Picker opening is already deferred until after the Grid click/selection
    // completes. Own focus on mount, then repair only if SVAR subsequently
    // restores focus into the Gantt while this picker is still open.
    const focusInput = () => {
      if (startDatePickerClosingReference.current) return;
      const input = startDateInputReference.current;
      if (input?.isConnected && document.activeElement !== input) input.focus({ preventScroll: true });
    };
    const focusTimer = window.setTimeout(focusInput, 0);

    const closeForOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && startDatePickerReference.current?.contains(event.target)) return;
      if (event.target instanceof Node && startDateTriggerReference.current?.contains(event.target)) return;
      closeStartDatePicker(false);
    };
    const repairGridFocus = (event: FocusEvent) => {
      if (startDatePickerClosingReference.current || event.target === startDateInputReference.current) return;
      if (!(event.target instanceof Node) || !ganttScrollReference.current?.contains(event.target)) return;
      queueMicrotask(focusInput);
    };
    const closeForViewportResize = () => closeStartDatePicker(false);
    const closeForEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      closeStartDatePicker();
    };
    document.addEventListener("pointerdown", closeForOutsidePointer, true);
    document.addEventListener("focusin", repairGridFocus, true);
    document.addEventListener("keydown", closeForEscape, true);
    window.addEventListener("resize", closeForViewportResize);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("pointerdown", closeForOutsidePointer, true);
      document.removeEventListener("focusin", repairGridFocus, true);
      document.removeEventListener("keydown", closeForEscape, true);
      window.removeEventListener("resize", closeForViewportResize);
    };
  }, [startDatePicker]);

  async function handleNameClick(event: ReactMouseEvent<HTMLDivElement>) {
    const intent = namePointerIntentReference.current;
    namePointerIntentReference.current = null;
    if (!editable || mutationLocked || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const currentInline = inlineSessionReference.current;
    if (currentInline) {
      const editor = currentInline.table.getState().editor;
      const input = findInlineNameInput(currentInline.taskId);
      const activeEditor = editor?.id === currentInline.taskId && editor.column === "text" && input?.isConnected;
      if (activeEditor) return;
      // Drag/reorder or selection can leave an intercepted open-editor session
      // without a mounted editor. Do not let that stale session block the next
      // explicit name click.
      inlineSessionReference.current = null;
    }
    const root = ganttScrollReference.current;
    const api = apiReference.current;
    if (!root || !api || !(event.target instanceof Element)) return;
    let text = event.target.closest<HTMLElement>('.wx-table-container [role="gridcell"][data-col-id=":text"] .wx-content > .wx-text');
    // Core can replace a row during the pointer gesture (selection or resize).
    // Preserve only a plain name click at the original point; drag/other cells
    // cannot become an inline edit. Resolve the currently mounted row by ID.
    if (!text && intent && event.target.matches(".wx-scroll") && Math.hypot(event.clientX - intent.x, event.clientY - intent.y) <= 4) {
      const currentRow = Array.from(root.querySelectorAll<HTMLElement>(".wx-table-container .wx-row[data-id]"))
        .find((candidate) => taskIdFromElement(candidate) === intent.taskId);
      text = currentRow?.querySelector<HTMLElement>('[role="gridcell"][data-col-id=":text"] .wx-content > .wx-text') ?? null;
    }
    const cell = text?.closest<HTMLElement>('[role="gridcell"][data-col-id=":text"]');
    const row = cell?.closest<HTMLElement>(".wx-row[data-id]");
    const taskId = row ? taskIdFromElement(row) : null;
    if (!text || !cell || !taskId || !root.contains(cell) || !tasksByIdReference.current.has(taskId)) return;
    const token = ++inlineOpenTokenReference.current;
    setInlineNameMessage("");
    setInlineNameError(false);
    try {
      const table = await api.getTable(true);
      if (token !== inlineOpenTokenReference.current || apiReference.current !== api || !root.isConnected ||
        !canCreateReference.current) return;
      // SVAR may replace the clicked row/cell while applying selection before
      // getTable() resolves. The open-editor interceptor resolves the current
      // row/cell again by taskId, so a stale clicked cell must not cancel edit.
      installInlineTableHandlers(table);
      await table.exec("open-editor", { id: taskId, column: "text" });
    } catch {
      if (token !== inlineOpenTokenReference.current || !root.isConnected) return;
      inlineSessionReference.current = null;
      setInlineNameError(true);
      setInlineNameMessage("작업명 편집기를 열 수 없습니다. 다시 시도해 주세요.");
      focusInlineNameCell(taskId, cell);
    }
  }

  function handleInlineEscape(event: ReactKeyboardEvent<HTMLDivElement>): boolean {
    const session = inlineSessionReference.current;
    if (event.key !== "Escape" || !session || session.committed) return false;
    if (inlineComposingReference.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
      // Preserve the IME's default key behavior; keep Core's editor hotkey
      // handler from treating the same composition key as an edit command.
      event.stopPropagation();
      return true;
    }
    event.preventDefault();
    event.stopPropagation();
    inlineSessionReference.current = null;
    inlineNameStateReference.current.cancel(session.sessionId);
    const token = ++inlineOpenTokenReference.current;
    const api = apiReference.current;
    setInlineNameMessage("");
    void session.table.exec("close-editor", { ignore: true }).finally(() => {
      // A later name gesture owns focus even if this close finishes last.
      if (inlineOpenTokenReference.current !== token || apiReference.current !== api) return;
      focusInlineNameCell(session.taskId, session.cell);
    });
    return true;
  }

  function handleHeaderKeyboardMenu(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" && isCurrentInlineNameInput(event.target)) {
      if (inlineComposingReference.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
        event.stopPropagation();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      // Core's input saves on Enter while its editor wrapper also cancels on
      // the bubbling Enter. Own the key before either handler can run.
      if (!inlineComposingReference.current && !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) {
        const session = inlineSessionReference.current;
        inlineNameCauseReference.current = "enter";
        if (session && !session.committed) void session.table.exec("close-editor", { ignore: false });
      }
      return;
    }
    if (event.key === "Tab" && isCurrentInlineNameInput(event.target)) {
      inlineNameCauseReference.current = "tab";
      // Core's Tab opens another editor before saving this app-owned session.
      // Preserve browser traversal; its resulting blur uses the same gateway.
      event.stopPropagation();
      return;
    }
    if (handleInlineEscape(event)) return;
    if ((event.key === "Enter" || event.key === " ") && event.target instanceof Element) {
      const addAction = event.target.closest<HTMLElement>('[data-action="add-task"]');
      const root = ganttScrollReference.current;
      if (addAction && root?.contains(addAction)) {
        event.preventDefault();
        event.stopPropagation();
        if (addAction.getAttribute("aria-disabled") !== "true") addAction.click();
        return;
      }
    }
    if (!startDatePicker && (event.key === "Enter" || event.key === " ")) {
      const cell = startDateCellFrom(event.target);
      const row = cell?.closest<HTMLElement>(".wx-row[data-id]");
      const taskId = row ? taskIdFromElement(row) : null;
      const task = taskId ? tasksByIdReference.current.get(taskId) : undefined;
      if (cell && taskId && task && canEditGridStartDate(task, editable && !mutationLocked)) {
        event.preventDefault();
        event.stopPropagation();
        openStartDatePicker(taskId, cell);
        return;
      }
    }
    if (event.key === "Escape" && !taskMenu && !columnMenuPosition && selectedTaskIdsReference.current.length &&
      event.target instanceof Element && !event.target.closest('input:not([data-copy-selection]), textarea, select, [contenteditable=true], dialog, .wx-scale, .wx-header')) {
      event.preventDefault();
      event.stopPropagation();
      selectionAnchorReference.current = null;
      updateSelection([]);
      setSelectionMessage("선택을 해제했습니다.");
      return;
    }
    if (runTaskShortcut(event)) return;
    if (event.key !== "ContextMenu" && !(event.key === "F10" && event.shiftKey)) return;
    const header = headerFrom(event.target);
    if (header) {
      event.preventDefault();
      const bounds = header.getBoundingClientRect();
      openColumnMenu(header, bounds.left + Math.min(bounds.width / 2, 24), bounds.top + Math.min(bounds.height / 2, 24));
    } else if (openTaskMenu(event.target)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function closeColumnMenu() {
    setColumnMenuPosition(null);
    queueMicrotask(() => columnMenuTriggerReference.current?.focus({ preventScroll: true }));
  }

  function closeTaskMenu() {
    setTaskMenu(null);
    setTaskSubmenu(null);
    suppressTaskSubmenuFocusOpenReference.current = null;
    queueMicrotask(() => taskMenuTriggerReference.current?.focus({ preventScroll: true }));
  }

  function openTaskSubmenu(name: TaskSubmenuName, explicit: boolean) {
    if (!explicit && suppressTaskSubmenuFocusOpenReference.current === name) {
      suppressTaskSubmenuFocusOpenReference.current = null;
      return;
    }
    const root = taskMenuReference.current;
    const trigger = taskSubmenuTriggers.current[name];
    if (!root || !trigger || trigger.disabled) return;
    const rootBounds = root.getBoundingClientRect();
    const triggerBounds = trigger.getBoundingClientRect();
    // Match the CSS 10.5rem width even when the user changes the root font size.
    const childWidth = Math.min(10.5 * parseFloat(getComputedStyle(document.documentElement).fontSize), window.innerWidth - 16);
    const right = rootBounds.right - 4;
    const left = rootBounds.left - childWidth + 4;
    const placement = right + childWidth <= window.innerWidth - 8
      ? "right"
      : left >= 8 ? "left" : "drilldown";
    if (placement === "drilldown" && !explicit) return;
    setTaskSubmenu({
      name,
      placement,
      left: placement === "left" ? left : right,
      top: Math.max(8, triggerBounds.top - 6),
    });
  }

  function focusFirstTaskSubmenuItem() {
    requestAnimationFrame(() => {
      const submenu = taskSubmenuReference.current;
      const first = submenu?.querySelector<HTMLButtonElement>(
        '.project-task-context-submenu-command[role="menuitem"]:not(:disabled)',
      ) ?? submenu?.querySelector<HTMLButtonElement>(".project-task-context-submenu-back");
      if (first) focusTaskMenuItem(first);
    });
  }

  function returnToTaskMenu() {
    const name = taskSubmenu?.name;
    suppressTaskSubmenuFocusOpenReference.current = name ?? null;
    setTaskSubmenu(null);
    requestAnimationFrame(() => {
      const trigger = name ? taskSubmenuTriggers.current[name] : null;
      if (trigger) focusTaskMenuItem(trigger);
      if (suppressTaskSubmenuFocusOpenReference.current === name) suppressTaskSubmenuFocusOpenReference.current = null;
    });
  }

  function focusTaskMenuItem(item: HTMLButtonElement) {
    item.focus({ preventScroll: true });
    const scroller = item.closest<HTMLElement>(".project-task-context-submenu-flyout") ?? taskMenuReference.current;
    if (!scroller) return;
    const itemBounds = item.getBoundingClientRect();
    const scrollBounds = scroller.getBoundingClientRect();
    if (itemBounds.bottom > scrollBounds.bottom - 4) {
      scroller.scrollTo({ top: scroller.scrollTop + itemBounds.bottom - scrollBounds.bottom + 4 });
    } else if (itemBounds.top < scrollBounds.top + 4) {
      scroller.scrollTo({ top: scroller.scrollTop - (scrollBounds.top - itemBounds.top + 4) });
    }
  }

  function closeTaskSubmenuForOrdinaryRootItem(target: EventTarget | null) {
    if (!taskSubmenu || !(target instanceof Element)) return;
    const item = target.closest<HTMLButtonElement>('button[role="menuitem"]');
    if (!item || !taskMenuReference.current?.contains(item)) return;
    if (item.closest(".project-task-context-submenu-host") || item.closest(".project-task-context-submenu")) return;
    setTaskSubmenu(null);
  }

  function handleColumnMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeColumnMenu();
    }
  }

  function enabledMenuItems(menu: HTMLElement): HTMLButtonElement[] {
    return Array.from(menu.querySelectorAll<HTMLButtonElement>(
      ':scope > button[role="menuitem"]:not(:disabled), :scope > .project-task-context-submenu-host > button[role="menuitem"]:not(:disabled), :scope > .project-task-context-submenu-content > button[role="menuitem"]:not(:disabled)',
    ));
  }

  function handleTaskMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeTaskMenu();
      return;
    }
    const rootMenu = taskMenuReference.current;
    if (!rootMenu) return;
    if (event.target === rootMenu && taskSubmenu?.placement !== "drilldown") {
      const items = enabledMenuItems(rootMenu);
      const targetIndex = event.key === "ArrowUp" || event.key === "End" ? items.length - 1 : 0;
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) && items[targetIndex]) {
        event.preventDefault();
        event.stopPropagation();
        focusTaskMenuItem(items[targetIndex]);
      }
      return;
    }

    if (!(event.target instanceof HTMLButtonElement)) return;
    const currentMenu = event.target.closest<HTMLElement>('[role="menu"]');
    if (!currentMenu) return;

    if (event.key === "ArrowRight") {
      const name = event.target.closest<HTMLElement>(".project-task-context-submenu-host")?.getAttribute("data-submenu") as TaskSubmenuName | null;
      if (name && !event.target.disabled) {
        event.preventDefault();
        event.stopPropagation();
        openTaskSubmenu(name, true);
        focusFirstTaskSubmenuItem();
      }
      return;
    }

    if (event.key === "ArrowLeft" && currentMenu.classList.contains("project-task-context-submenu")) {
      event.preventDefault();
      event.stopPropagation();
      returnToTaskMenu();
      return;
    }

    const items = enabledMenuItems(currentMenu);
    const index = items.indexOf(event.target);
    if (index < 0 || items.length === 0) return;
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") nextIndex = (index + 1) % items.length;
    else if (event.key === "ArrowUp") nextIndex = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;
    if (nextIndex !== null) {
      event.preventDefault();
      event.stopPropagation();
      if (items[nextIndex]) focusTaskMenuItem(items[nextIndex]);
    }
  }

  const selectedTaskHasLinks = taskMenu ? taskHasDependencyLinks(tasks, taskMenu.taskId, links) : false;
  const selectedSubtreeHasLinks = taskMenu ? taskSubtreeHasDependencyLinks(tasks, taskMenu.taskId, links) : false;
  const selectedSubtreeHasExternalLinks = taskMenu
    ? taskSubtreeHasExternalDependencyLinks(tasks, taskMenu.taskId, links)
    : false;
  const canOpenAsRoot = taskMenu
    ? taskMenu.taskId !== viewRootTaskId && canOpenTaskAsSubtreeRoot(tasks, taskMenu.taskId)
    : false;
  const canCopy = editable && !mutationLocked;
  const canMutate = canCopy && !selectedTaskHasLinks;
  const canCut = canCopy && !selectedSubtreeHasExternalLinks && taskMenu?.taskId !== viewRootTaskId;
  const canDelete = canCopy && !selectedSubtreeHasLinks;
  const activeClipboard = taskClipboard?.revision === projectRevision ? taskClipboard : null;
  const menuCapabilities = taskMenu
    ? taskContextCapabilities(tasks, taskMenu.taskId, editable, mutationLocked, links, activeClipboard, viewRootTaskId)
    : null;
  const submenuId = taskSubmenu ? `${instanceId}-${taskSubmenu.name.replaceAll(" ", "-")}-submenu` : undefined;
  const submenuCommands = taskMenu && menuCapabilities && taskSubmenu ? (() => {
    switch (taskSubmenu.name) {
      case "Add": return <>
        <button className="project-task-context-submenu-command" disabled={!menuCapabilities.canAddChild} onClick={() => createTaskFromMenu("child")} role="menuitem" type="button">{ganttWords.gantt["Child task"] ?? "Child task"}</button>
        <button className="project-task-context-submenu-command" disabled={!menuCapabilities.canAddChild} onClick={() => {
          executeHierarchyCommand({ kind: "create", anchorTaskId: taskMenu.taskId, placement: "child", task: { name: "새 요약 작업", type: "summary" } });
        }} role="menuitem" type="button">{t("요약 작업 추가")}</button>
        <button className="project-task-context-submenu-command" disabled={!canMutate || taskMenu.taskId === viewRootTaskId} onClick={() => createTaskFromMenu("before")} role="menuitem" type="button">{ganttWords.gantt["Task above"] ?? "Task above"}</button>
        <button className="project-task-context-submenu-command" disabled={!canMutate || taskMenu.taskId === viewRootTaskId} onClick={() => createTaskFromMenu("after")} role="menuitem" type="button">{ganttWords.gantt["Task below"] ?? "Task below"}</button>
      </>;
      case "Convert to": return <>
        <button className="project-task-context-submenu-command" disabled={!menuCapabilities.canConvertToTask} onClick={() => executeHierarchyCommand({ kind: "convert", taskId: taskMenu.taskId, targetType: "task" })} role="menuitem" type="button">{ganttWords.gantt["Task"] ?? "Task"}</button>
        <button className="project-task-context-submenu-command" disabled={!menuCapabilities.canConvertToSummary} onClick={() => executeHierarchyCommand({ kind: "convert", taskId: taskMenu.taskId, targetType: "summary" })} role="menuitem" type="button">{ganttWords.gantt["Summary task"] ?? "Summary task"}</button>
        <button className="project-task-context-submenu-command" disabled={!menuCapabilities.canConvertToMilestone} onClick={() => executeHierarchyCommand({ kind: "convert", taskId: taskMenu.taskId, targetType: "milestone" })} role="menuitem" type="button">{ganttWords.gantt["Milestone"] ?? "Milestone"}</button>
      </>;
      case "Paste": return <>
        <button className="project-task-context-submenu-command" disabled={!menuCapabilities.canPaste || !menuCapabilities.canAddChild} onClick={() => pasteFromMenu("child")} role="menuitem" type="button">{t("하위로 붙여넣기")}</button>
        <button className="project-task-context-submenu-command" disabled={!menuCapabilities.canPaste || taskMenu.taskId === viewRootTaskId} onClick={() => pasteFromMenu("before")} role="menuitem" type="button">{t("위에 붙여넣기")}</button>
        <button className="project-task-context-submenu-command" disabled={!menuCapabilities.canPaste || taskMenu.taskId === viewRootTaskId} onClick={() => pasteFromMenu("after")} role="menuitem" type="button">{t("아래에 붙여넣기")}</button>
      </>;
      case "Move": return <>
        <button className="project-task-context-submenu-command" disabled={!menuCapabilities.canMoveUp} onClick={() => executeHierarchyCommand(createHierarchyCommand("move-up", taskMenu.taskId))} role="menuitem" type="button">{ganttWords.gantt["Move up"] ?? "Move up"}</button>
        <button className="project-task-context-submenu-command" disabled={!menuCapabilities.canMoveDown} onClick={() => executeHierarchyCommand(createHierarchyCommand("move-down", taskMenu.taskId))} role="menuitem" type="button">{ganttWords.gantt["Move down"] ?? "Move down"}</button>
      </>;
    }
  })() : null;

  useLayoutEffect(() => {
    const frame = fullscreenFrameReference.current;
    return frame ? registerTaskUrlSnapshot(frame, tasks) : undefined;
  }, [tasks, projectPublicId]);

  useEffect(() => {
    if (!taskMenu || !focusTaskMenuOnOpenReference.current) return;
    focusTaskMenuOnOpenReference.current = false;
    if (!taskSubmenu) queueMicrotask(() => {
      if (!taskSubmenuReference.current) taskMenuReference.current?.focus({ preventScroll: true });
    });
  }, [taskMenu, taskSubmenu]);

  return (
    <div className="project-gantt-frame" ref={fullscreenFrameReference} data-schedule-view-mode={scheduleView} data-gantt-scale-mode={scaleMode} data-gantt-cell-width={GANTT_CELL_WIDTH[scaleMode]} data-gantt-cell-height={ganttCellHeight} data-gantt-density-level={density.level} style={{ "--project-gantt-density-font": `${Math.max(12, 14 * densityFontScale(density.level, density.coarse))}px` } as React.CSSProperties} data-gantt-timeline-end={timelineEndMs} data-project-gantt-api-instance={apiInstanceId ?? undefined} data-project-gantt-instance={instanceId} data-task-mutation-locked={mutationLocked || undefined} data-task-inline-editable={(editable && !mutationLocked ) || undefined}>
      {operationNotice}
      <CopySelectionContext.Provider value={selectionContext}><Willow>
      <div className="project-gantt-scale-toolbar">
        {isFullscreen ? <LocaleSelector /> : null}
        {process.env.NODE_ENV !== "production" && milestoneTimeline ? <button type="button" aria-pressed={timelinePreview} onClick={() => setTimelinePreview(value => !value)}>{t("Milestone Timeline 기술 미리보기")}</button> : null}
        <div className="project-schedule-view-controls">
          <label htmlFor={`${instanceId}-schedule-view`}>{t("View")}</label>
          <select id={`${instanceId}-schedule-view`} data-schedule-view-selector value={scheduleView}
            disabled={projectMutationLocked || mutationPending || canonicalRecoveryBlocked}
            title={projectMutationLocked || mutationPending || canonicalRecoveryBlocked ? t("현재 작업을 마친 뒤 View를 전환해 주세요.") : undefined}
            onChange={(event) => {
              const next = event.target.value;
              if (next !== "wbs" && next !== "resource" && next !== "equipment") return;
              if (projectMutationLocked || mutationPending || canonicalRecoveryBlocked || inlineSessionReference.current) return;
              setTaskMenu(null); setRelationMenu(null); setColumnMenuPosition(null);
              setTodayOutcome("idle");
              setScheduleView(next);
              if (next === "wbs") requestAnimationFrame(() => {
                const api = apiReference.current;
                if (!api || scheduleViewReference.current !== "wbs") return;
                const selected = selectedTaskIdsReference.current.filter(id => tasksByIdReference.current.has(id));
                // A presentation transition is not a new selection gesture.
                // Keep the existing primary, Copy roots and Shift anchor when
                // they still belong to the application selection.
                if ((api.getState().selected ?? []).some(id => selected.includes(String(id)))) return;
                const primary = selected.at(-1);
                if (!primary) return;
                void api.exec("select-task", { id: primary, show: false, eventSource: "project-owned-selection" });
                void viewportCoordinatorReference.current?.request({ kind: "TASK_REVEAL", taskId: primary });
              });
            }}>
            <option value="wbs">WBS</option><option value="resource">Resource</option><option value="equipment">{t("설비")}</option>
          </select>
        </div>
        <div aria-label={t("Gantt 표시 단위")} className="project-gantt-scale-controls" role="group">
          <span aria-hidden="true" className="project-gantt-scale-label">{t("표시 단위")}</span>
          <button aria-pressed={scaleMode === "day"} onClick={() => changeScaleMode("day")} type="button">{t("일")}</button>
          <button aria-pressed={scaleMode === "week"} onClick={() => changeScaleMode("week")} type="button">{t("주")}</button>
          <button className="project-gantt-today-button" type="button"
            aria-describedby={today ? `${instanceId}-today-date` : undefined}
            title={todayLabel || undefined}
            disabled={projectMutationLocked || mutationPending || canonicalRecoveryBlocked}
            onClick={() => void revealToday()}>{t("오늘")}</button>
          <span className="sr-only" id={`${instanceId}-today-date`}>{todayLabel}</span>
        </div>
        <div className="project-gantt-view-status-slot">
        <div aria-hidden={scheduleView !== "wbs" || undefined} inert={scheduleView !== "wbs"} data-inactive={scheduleView !== "wbs" || undefined} className="project-copy-selection-controls" role="group" aria-label={t("복사 대상 선택")}>
          <span role="status" aria-atomic="true">{t("선택 {count}개", { count: selectedTaskIds.length })}{selectionHiddenCount ? t(" · 접힌 하위 {count}개", { count: selectionHiddenCount }) : ""}</span>
          <button type="button" disabled={!selectedTaskIds.length || !editable || mutationLocked} onClick={() => copyCurrentSelection()}>{t("선택 복사")}</button>
          <button type="button" disabled={!selectedTaskIds.length} onClick={() => {
            selectionAnchorReference.current = null;
            updateSelection([]);
            setSelectionMessage("선택을 해제했습니다.");
            ganttScrollReference.current?.focus({ preventScroll: true });
          }}>{t("선택 해제")}</button>
          <span className="project-copy-selection-help"><ContextHelp label={t("복사 대상 선택")}>
            {t("체크박스 · Ctrl/Cmd · Shift로 선택")}
          </ContextHelp></span>
        </div>
        <div ref={setScheduleStatusContainer} className="project-gantt-projected-status-slot" hidden={scheduleView === "wbs"} />
        </div>
        {projectEditable && viewRootTaskId === null ? (
              <button className="project-gantt-fullscreen-button" disabled={mutationLocked} onClick={() => onTaskCreateReference.current({ name: "새 요약 작업", type: "summary" })} type="button">{t("요약 작업 추가")}</button> ) : null}
        <button className="project-gantt-fullscreen-button" ref={fullscreenButtonReference} type="button"
          aria-label={isFullscreen ? t("Gantt 전체 화면 종료") : t("Gantt 전체 화면")} aria-pressed={isFullscreen}
          aria-keyshortcuts="Control+Shift+F Meta+Shift+F"
          title={isFullscreen ? t("전체 화면 종료 (Esc)") : t("전체 화면 (Ctrl/Cmd+Shift+F)")}
          aria-busy={fullscreenPending || undefined} aria-disabled={fullscreenPending || undefined}
          onClick={() => void toggleFullscreen()}>
          {isFullscreen ? t("전체 화면 종료") : t("전체 화면")}
        </button>
        <span className="project-gantt-fullscreen-status" role="status" aria-live="polite">{todayOutcome === "failed" ? t("오늘 날짜로 이동하지 못했습니다. 다시 시도해 주세요.") : t(fullscreenMessage)}</span>
      </div>
      {scheduleView !== "wbs" ? <ScheduleViewPanel
        key={projectPublicId} view={scheduleView} projectPublicId={projectPublicId} projectRevision={projectRevision}
        tasks={tasks} visibleTaskIds={projection.membershipIds} contextKey={viewportContinuityKey}
        scaleMode={scaleMode} cellHeight={ganttCellHeight} readApi={readScheduleApi}
        calendar={calendar} today={today} registerTodayReveal={registerProjectedToday} statusContainer={scheduleStatusContainer}
        selectedTaskIds={selectedTaskIds} active={projectViewVisible} blocked={projectMutationLocked || mutationPending || canonicalRecoveryBlocked}
        onSelect={id => applySelectionGesture(id, "single", false, false)}
        onOpenTask={id => { if (!projectMutationLocked && !mutationPending && !canonicalRecoveryBlocked && tasksByIdReference.current.has(id)) onTaskEditorOpenReference.current(id); }}
      /> : null}
      <div hidden={scheduleView !== "wbs"} inert={scheduleView !== "wbs"}
        aria-label={t("프로젝트 일정 Grid와 Gantt 차트")}
          className="project-gantt-scroll"
          onContextMenu={handleHeaderContextMenu}
          onMouseDownCapture={handleChartMouseDownCapture}
          onPointerDownCapture={handleSelectionPointerDown}
          onPointerMoveCapture={(event) => {
            const intent = namePointerIntentReference.current;
            if (intent && Math.hypot(event.clientX - intent.x, event.clientY - intent.y) > 4) namePointerIntentReference.current = null;
          }}
          onPointerCancelCapture={() => {
            namePointerIntentReference.current = null;
            startDatePointerIntentReference.current = null;
            contextPointerTaskIdReference.current = null;
          }}
          onClickCapture={handleSelectionClick}
          onClick={(event) => { void handleNameClick(event); }}
          onBlurCapture={(event) => {
            if (!isCurrentInlineNameInput(event.target) || inlineComposingReference.current) return;
            const session = inlineSessionReference.current;
            if (session && !session.committed) {
              // Save before toolbar changes can replace the native editor and
              // remove Core's document clickOutside handler.
              if (event.relatedTarget instanceof HTMLElement) void session.table.exec("focus-cell", {});
              void session.table.exec("close-editor", { ignore: false });
            }
          }}
          onCompositionStart={() => {
            inlineComposingReference.current = true;
            const session = inlineSessionReference.current;
            if (session) inlineNameStateReference.current.setComposing(session.sessionId, true);
          }}
          onCompositionEnd={() => {
            inlineComposingReference.current = false;
            const session = inlineSessionReference.current;
            if (session) inlineNameStateReference.current.setComposing(session.sessionId, false);
          }}
          onInput={(event) => {
            if (!isCurrentInlineNameInput(event.target)) return;
            const session = inlineSessionReference.current;
            if (session) inlineNameStateReference.current.updateDraft(session.sessionId, event.target.value);
            event.target.removeAttribute("aria-invalid");
            event.target.removeAttribute("aria-describedby");
            setInlineNameError(false);
            setInlineNameMessage("");
          }}
          onDoubleClick={handleTaskDoubleClick}
          onKeyDownCapture={handleHeaderKeyboardMenu}
          ref={ganttScrollReference}
          role="region"
          tabIndex={0}
        >
          <div ref={timelineWidget} className="wx-theme gantt-widget project-gantt-widget project-gantt-lane-layout" style={{ minWidth: Math.max(720, columns.reduce((width, column) => width + (column.hidden ? 0 : (column.width ?? 0)), 0) + 100) }}>
            {timelineEnabled && timelinePreviewDisplay !== "grid" && milestoneTimeline ? <MilestoneTimelineLane capability={milestoneTimeline}
              geometry={viewVisible && laneSource?.model === milestoneTimeline.timelineModel && laneSource.context === viewportContinuityKey && laneSource.scale === scaleMode && laneSource.api === apiInstanceId && laneSource.display === timelinePreviewDisplay ? laneGeometry : null}
              points={viewVisible && laneSource?.model === milestoneTimeline.timelineModel && laneSource.context === viewportContinuityKey && laneSource.scale === scaleMode && laneSource.api === apiInstanceId && laneSource.display === timelinePreviewDisplay ? lanePoints : []}
              contextKey={`${viewportContinuityKey}:${viewVisible}`} busy={mutationLocked} readOnly={!editable} onGuide={setLaneGuide} /> : null}
            <div className="project-gantt-native-owner"><Locale words={ganttWords}><Gantt
              cellHeight={ganttCellHeight}
              cellWidth={GANTT_CELL_WIDTH[scaleMode]}
              columns={initialConfig.columns}
              gridWidth={axisStartOverride?.gridWidth ?? 480}
              start={controlledAxisStart}
              displayMode={process.env.NODE_ENV !== "production" ? timelinePreviewDisplay : "all"}
              highlightTime={scaleMode === "day" ? highlightWeekend : undefined}
              init={initialize}
              links={initialConfig.links}
              onUpdateTask={onUpdateTask}
              readonly={!editable}
              scales={scales}
              autoScale={false}
              tasks={initialConfig.tasks}
              taskTypes={projectTaskTypes}
            /></Locale></div>
            {timelineEnabled && timelinePreviewDisplay !== "grid" && viewVisible && laneSource?.model === milestoneTimeline?.timelineModel && laneSource?.context === viewportContinuityKey && laneSource.scale === scaleMode && laneSource.api === apiInstanceId && laneSource.display === timelinePreviewDisplay && laneGeometry && laneGuide !== null ? <div className="project-milestone-lane-guide" aria-hidden="true" style={{ left: laneGeometry.left + laneGuide, top: laneGeometry.bodyTop, height: laneGeometry.bodyHeight }} /> : null}
          </div>
        </div>
        <TaskHoverTooltipLayer
          key={`${projectRevision}:${scaleMode}:${viewRootTaskId ?? "root"}`}
          locales={locales}
          rootReference={ganttScrollReference}
          tasks={tasks}
        />
        {startDatePicker ? (
          <div
            aria-label={t("시작일 날짜 선택")}
            className="project-gantt-start-date-picker"
            ref={startDatePickerReference}
            role="dialog"
            style={{ left: startDatePicker.left, top: startDatePicker.top, width: startDatePicker.width }}
          >
            <label htmlFor={`${instanceId}-start-date-input`}>{t("시작일")}</label>
            <input
              aria-label={t("시작일 선택")}
              autoFocus
              id={`${instanceId}-start-date-input`}
              max="2199-12-31"
              min="1900-01-01"
              onChange={(event) => commitStartDate(event.target.value)}
              ref={startDateInputReference}
              type="date"
              value={startDatePicker.value}
            />
          </div>
        ) : null}
        {dayHeaderTooltip ? (
          <div
            className="project-gantt-day-header-tooltip"
            id={dayHeaderTooltipId}
            ref={dayHeaderTooltipReference}
            role="tooltip"
            style={{ left: dayHeaderTooltip.left, top: dayHeaderTooltip.top }}
          >
            {dayHeaderTooltip.data.date === today ? <span>{todayHeading}</span> : null}
            <span className="project-gantt-day-header-tooltip-weekday">{dayHeaderTooltip.data.weekday}</span>
            {dayHeaderTooltip.data.holidayNames.map((name) => (
              <span className="project-gantt-day-header-tooltip-holiday" key={name}>{name}</span>
            ))}
          </div>
        ) : null}
        {selectionMessage ? (
            <p className="project-copy-selection-status" role="status">{typeof selectionMessage === "string" ? t(selectionMessage) : t(selectionMessage.key, selectionMessage.parameters)}</p> ) : null}
        {weekHeaderTooltip ? (
          <div
            className="project-gantt-week-header-tooltip"
            id={weekHeaderTooltipId}
            ref={weekHeaderTooltipReference}
            role="tooltip"
            style={{ left: weekHeaderTooltip.left, top: weekHeaderTooltip.top }}
          >
            {weekTooltipTodayOffset >= 0 && weekTooltipTodayOffset < 7 ? <span>{todayHeading}</span> : null}
            <span>{weekCalendarInterval(localDateFromDateOnly(weekHeaderTooltip.data.start), locale).description}</span>
            <span className="project-gantt-week-header-tooltip-working">{t("근무일: {value}", { value: weekHeaderTooltip.data.workingDays === null ? t("미산정") : t("{count}일", { count: weekHeaderTooltip.data.workingDays }) })}</span>
            {weekHeaderTooltip.data.reason ? <span>{weekHeaderTooltip.data.reason}</span> : null}
            {weekHeaderTooltip.data.holidays.length > 0 ? (
              <span className="project-gantt-week-header-tooltip-holidays">
                <span className="project-gantt-week-header-tooltip-label">{t("공휴일:")}</span>
                {weekHeaderTooltip.data.holidays.flatMap((holiday) =>
                  holiday.names.map((name) => (
                    <span className="project-gantt-week-header-tooltip-holiday" key={holiday.date + "-" + name}>
                      <time dateTime={holiday.date}>{formatLocaleDateOnly(holiday.date, locales)}</time> {" "}
                        {name}
                    </span>
                  )),
                )}
              </span>
            ) : null}
          </div>
        ) : null}
        {inlineNameMessage ? (
            <p className="project-gantt-inline-name-status" role={inlineNameError ? "alert" : "status"} id={`${instanceId}-inline-name-status`}>{t(inlineNameMessage)}</p> ) : null}
        {inlineStartMessage ? (
            <p className="project-gantt-inline-name-status" role={inlineStartError ? "alert" : "status"} id={`${instanceId}-inline-start-status`}>{t(inlineStartMessage)}</p> ) : null}
        {columnMenuPosition ? (
            <div
          aria-label={t("표시 열 선택")}
          className="project-column-menu"
          onKeyDown={handleColumnMenuKeyDown}
          ref={columnMenuReference}
          style={columnMenuPosition}
        >
          <fieldset>
            <legend>{t("표시 열")}</legend>
            {dataColumns.map((column) => {
              const isOnlyVisible = columnVisibility[column.id] && dataColumns.every(
                (candidate) => candidate.id === column.id || !columnVisibility[candidate.id],
              );
              return <label
                className={isOnlyVisible ? "project-column-menu-option is-disabled" : "project-column-menu-option"}
                key={column.id}
              >
                <input
                  checked={columnVisibility[column.id]}
                  disabled={isOnlyVisible}
                  onChange={() => onColumnVisibilityChange(column.id)}
                  type="checkbox"
                />
                {t(column.label)}
              </label>;
            })}
          </fieldset>
        </div> ) : null}
        {taskMenu && menuCapabilities ? (
            <div
          aria-label={t("작업 메뉴")}
          className="project-task-context-menu"
          onFocusCapture={(event) => closeTaskSubmenuForOrdinaryRootItem(event.target)}
          onKeyDown={handleTaskMenuKeyDown}
          onPointerOver={(event) => { if (event.pointerType === "mouse") closeTaskSubmenuForOrdinaryRootItem(event.target); }}
          onScroll={(event) => { if (event.target === event.currentTarget && taskSubmenu?.placement !== "drilldown") setTaskSubmenu(null); }}
          ref={taskMenuReference}
          role="menu"
          tabIndex={-1}
          style={{ left: taskMenu.left, top: taskMenu.top }}
        >
          {taskSubmenu?.placement === "drilldown" ? (
                <div
            aria-label={ganttWords.gantt[taskSubmenu.name]}
            className="project-task-context-submenu project-task-context-submenu-drilldown"
            id={submenuId}
            ref={taskSubmenuReference}
            role="menu"
          >
            <button className="project-task-context-submenu-back" onClick={returnToTaskMenu} role="menuitem" type="button">{t("‹ 뒤로")}</button>
            <div className="project-task-context-submenu-content">{submenuCommands}</div>
          </div> ) : (
                <>
          <div className="project-task-context-submenu-host" data-submenu="Add">
            <button aria-controls={taskSubmenu?.name === "Add" ? submenuId : undefined} aria-expanded={taskSubmenu?.name === "Add"} aria-haspopup="menu" aria-label={ganttWords.gantt["Add"]} disabled={!canMutate} onClick={() => { openTaskSubmenu("Add", true); focusFirstTaskSubmenuItem(); }} onFocus={() => openTaskSubmenu("Add", false)} onPointerEnter={(event) => { if (event.pointerType === "mouse") openTaskSubmenu("Add", false); }} ref={(node) => { taskSubmenuTriggers.current.Add = node; }} role="menuitem" type="button">
              <span aria-hidden="true" className="project-task-context-menu-icon">＋</span><span>{ganttWords.gantt["Add"]}</span><span className="project-task-context-menu-arrow">›</span>
            </button>
          </div>
          <div className="project-task-context-submenu-host" data-submenu="Convert to">
            <button aria-controls={taskSubmenu?.name === "Convert to" ? submenuId : undefined} aria-expanded={taskSubmenu?.name === "Convert to"} aria-haspopup="menu" aria-label={ganttWords.gantt["Convert to"]} disabled={!canMutate} onClick={() => { openTaskSubmenu("Convert to", true); focusFirstTaskSubmenuItem(); }} onFocus={() => openTaskSubmenu("Convert to", false)} onPointerEnter={(event) => { if (event.pointerType === "mouse") openTaskSubmenu("Convert to", false); }} ref={(node) => { taskSubmenuTriggers.current["Convert to"] = node; }} role="menuitem" type="button">
              <span aria-hidden="true" className="project-task-context-menu-icon">↻</span><span>{ganttWords.gantt["Convert to"]}</span><span className="project-task-context-menu-arrow">›</span>
            </button>
          </div>
          <button aria-label={ganttWords.gantt["Edit"]} disabled={mutationLocked} onClick={() => openTaskEditorFromMenu()} role="menuitem" type="button">
            <span aria-hidden="true" className="project-task-context-menu-icon">i</span><span>{ganttWords.gantt["Edit"]}</span>
          </button>
          <button disabled={mutationLocked} role="menuitem" type="button" onClick={() => openTaskEditorFromMenu(tasksById.get(taskMenu.taskId)?.type === "milestone" ? "memberships" : "task")}><span aria-hidden="true" className="project-task-context-menu-icon">▤</span><span>{tasksById.get(taskMenu.taskId)?.type === "milestone" ? t("소속 작업 관리…") : t("Milestone 연결…")}</span></button>
          {canOpenAsRoot ? (
                    <button aria-label={t("최상위로 열기 (작업공간 탭)")} onClick={openTaskAsRootFromMenu} role="menuitem" type="button">
            <span aria-hidden="true" className="project-task-context-menu-icon">▤</span><span>{t("최상위로 열기")}</span>
          </button> ) : null}
          <button aria-label={t("작업 ID 복사")} onClick={() => void copyTaskIdFromMenu()} role="menuitem" type="button">
            <span aria-hidden="true" className="project-task-context-menu-icon">#</span><span>{t("작업 ID 복사")}</span>
          </button>
          <div className="project-task-context-menu-separator" role="separator" />
          <button aria-label={ganttWords.gantt["Cut"]} disabled={!canCut} onClick={() => storeClipboard("cut")} role="menuitem" type="button">
            <span aria-hidden="true" className="project-task-context-menu-icon">✂</span><span>{ganttWords.gantt["Cut"]}</span><kbd>Ctrl+X</kbd>
          </button>
          <button aria-label={ganttWords.gantt["Copy"]} disabled={!canCopy} onClick={() => storeClipboard("copy")} role="menuitem" type="button">
            <span aria-hidden="true" className="project-task-context-menu-icon">□</span><span>{ganttWords.gantt["Copy"]}</span><kbd>Ctrl+C</kbd>
          </button>
          <div className="project-task-context-submenu-host" data-submenu="Paste">
            <button aria-controls={taskSubmenu?.name === "Paste" ? submenuId : undefined} aria-expanded={taskSubmenu?.name === "Paste"} aria-haspopup="menu" aria-label={ganttWords.gantt["Paste"]} disabled={!menuCapabilities.canPaste} onClick={() => { openTaskSubmenu("Paste", true); focusFirstTaskSubmenuItem(); }} onFocus={() => openTaskSubmenu("Paste", false)} onPointerEnter={(event) => { if (event.pointerType === "mouse") openTaskSubmenu("Paste", false); }} ref={(node) => { taskSubmenuTriggers.current.Paste = node; }} role="menuitem" type="button">
              <span aria-hidden="true" className="project-task-context-menu-icon">▣</span><span>{ganttWords.gantt["Paste"]}</span><span className="project-task-context-menu-arrow">›</span>
            </button>
          </div>
          <div className="project-task-context-menu-separator" role="separator" />
          <div className="project-task-context-submenu-host" data-submenu="Move">
            <button aria-controls={taskSubmenu?.name === "Move" ? submenuId : undefined} aria-expanded={taskSubmenu?.name === "Move"} aria-haspopup="menu" aria-label={ganttWords.gantt["Move"]} disabled={!canMutate && !menuCapabilities.canMoveUp && !menuCapabilities.canMoveDown} onClick={() => { openTaskSubmenu("Move", true); focusFirstTaskSubmenuItem(); }} onFocus={() => openTaskSubmenu("Move", false)} onPointerEnter={(event) => { if (event.pointerType === "mouse") openTaskSubmenu("Move", false); }} ref={(node) => { taskSubmenuTriggers.current.Move = node; }} role="menuitem" type="button">
              <span aria-hidden="true" className="project-task-context-menu-icon">↕</span><span>{ganttWords.gantt["Move"]}</span><span className="project-task-context-menu-arrow">›</span>
            </button>
          </div>
          <button aria-label={ganttWords.gantt["Indent"]} disabled={!menuCapabilities.canIndent} onClick={() => executeHierarchyCommand(createHierarchyCommand("indent", taskMenu.taskId))} role="menuitem" type="button">
            <span aria-hidden="true" className="project-task-context-menu-icon">→</span><span>{ganttWords.gantt["Indent"]}</span>
          </button>
          <button aria-label={ganttWords.gantt["Outdent"]} disabled={!menuCapabilities.canOutdent} onClick={() => executeHierarchyCommand(createHierarchyCommand("outdent", taskMenu.taskId))} role="menuitem" type="button">
            <span aria-hidden="true" className="project-task-context-menu-icon">←</span><span>{ganttWords.gantt["Outdent"]}</span>
          </button>
          <div className="project-task-context-menu-separator" role="separator" />
          <button aria-label={ganttWords.gantt["Delete"]} className="project-task-context-menu-danger" disabled={!canDelete} onClick={requestTaskDeleteFromMenu} role="menuitem" type="button">
            <span aria-hidden="true" className="project-task-context-menu-icon">×</span><span>{ganttWords.gantt["Delete"]}</span><kbd>Ctrl+D / Backspace</kbd>
          </button>
          {taskSubmenu ? (
                    <div
            aria-label={ganttWords.gantt[taskSubmenu.name]}
            className="project-task-context-submenu project-task-context-submenu-flyout"
            data-placement={taskSubmenu.placement}
            id={submenuId}
            ref={taskSubmenuReference}
            role="menu"
            style={{ left: taskSubmenu.left, top: taskSubmenu.top }}
          >{submenuCommands}</div> ) : null}
          </>)}
        </div> ) : null}
        {copyTaskIdFallback ? (
            <WorkspaceDialog title={t("작업 ID 수동 복사")} onClose={() => setCopyTaskIdFallback(null)}>
          <p>{t("자동 복사를 사용할 수 없습니다. 아래 작업 ID를 선택해 수동으로 복사해 주세요.")}</p>
          <input aria-label={t("작업 ID")} className={feedbackStyles.copyValue} readOnly value={copyTaskIdFallback}
            onFocus={(event) => event.currentTarget.select()} />
          <div className="standalone-actions"><button className="secondary-button" type="button" onClick={() => void retryCopyTaskId()}>{t("복사 다시 시도")}</button></div>
        </WorkspaceDialog> ) : null}
        {relationMenu ? (
          <RelationContextMenu
            key={relationMenu.linkId}
            editable={editable && !mutationLocked}
            linkId={relationMenu.linkId}
            links={links}
            onClose={() => setRelationMenu(null)}
            onOpenEditor={(id) => onRelationEditorOpenReference.current?.(id)}
            onDelete={async (id) => {
              onLinkDeleteReference.current(id);
            }}
            onSave={async (id, patch) => {
              if (!onLinkUpdateReference.current) return false;
              return onLinkUpdateReference.current(id, patch);
            }}
            position={{ left: relationMenu.left, top: relationMenu.top }}
            tasks={tasks}
          />
        ) : null}
      </Willow></CopySelectionContext.Provider>
    </div>
  );
}
