"use client";

import { useI18n } from "../../lib/i18n/provider";


import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import type {
  CreateProjectRequest,
  CreateProjectResponse,
  ProjectStatus,
  ProjectVisibility,
} from "@/contracts/projects";
import { PROJECT_STATUS_OPTIONS } from "./project-status";
import { ProjectMasterSelectFields, useProjectMasterSelectionCatalog } from "./project-master-select-fields";

import styles from "./create-project-form.module.css";

const MINIMUM_PASSWORD_LENGTH = 1;
const MAXIMUM_PASSWORD_LENGTH = 12;
const MAXIMUM_OWNER_LENGTH = 100;
type ProjectField = "name" | "ownerName" | "editPassword";
const API_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  INVALID_JSON: "입력 전송 형식을 확인한 뒤 다시 시도해 주세요.",
  INVALID_REQUEST: "프로젝트 입력값을 확인해 주세요.",
  ORIGIN_NOT_ALLOWED: "페이지 주소와 서버 설정이 일치하지 않습니다.",
  RATE_LIMITED: "프로젝트 생성 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
  REQUEST_TOO_LARGE: "입력 데이터가 허용된 크기를 초과했습니다.",
  UNSUPPORTED_MEDIA_TYPE: "입력 전송 형식을 확인한 뒤 다시 시도해 주세요.",
};

function codePointLength(value: string): number {
  return Array.from(value).length;
}

function errorMessage(response: unknown): string {
  if (
    typeof response === "object" &&
    response !== null &&
    "error" in response &&
    typeof response.error === "object" &&
    response.error !== null &&
    "code" in response.error &&
    typeof response.error.code === "string"
  ) {
    if (Object.hasOwn(API_ERROR_MESSAGES, response.error.code)) return API_ERROR_MESSAGES[response.error.code]!;
  }
  return "프로젝트를 만들 수 없습니다. 잠시 후 다시 시도해 주세요.";
}

function createdPublicId(response: unknown): string | null {
  const body = response as Partial<CreateProjectResponse>;
  const publicId = body.data?.project?.publicId;
  return typeof publicId === "string" && publicId.length > 0 ? publicId : null;
}

interface SubmissionProps {
  readonly onBeginSubmission?: () => boolean;
  readonly onEndSubmission?: () => void;
}

export function CreateProjectForm({ onBeginSubmission, onEndSubmission }: SubmissionProps = {}) {
  const { t } = useI18n();
  const router = useRouter();
  const submissionRef = useRef(false);
  const errorReference = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("planned");
  const [visibility, setVisibility] = useState<ProjectVisibility>("public");
  const [editPassword, setEditPassword] = useState("");
  const [masterSelection, setMasterSelection] = useState({ businessUnitId: "", productId: "", siteEntityId: "" });
  const masterCatalog = useProjectMasterSelectionCatalog();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ProjectField,string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (error) errorReference.current?.focus();
  }, [error]);
  function clearFieldError(field: ProjectField) {
    setFieldErrors((current) => { if (!current[field]) return current; const next = { ...current }; delete next[field]; return next; });
    setError(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionRef.current) return;

    const issues: Partial<Record<ProjectField,string>> = {};
    if (name.trim().length === 0) issues.name = "프로젝트 이름을 입력해 주세요.";
    const normalizedOwnerName = ownerName.trim();
    if (normalizedOwnerName.length === 0) issues.ownerName = "소유자를 입력해 주세요.";
    else if (codePointLength(normalizedOwnerName) > MAXIMUM_OWNER_LENGTH) issues.ownerName = `소유자는 ${MAXIMUM_OWNER_LENGTH}자 이하여야 합니다.`;
    const passwordLength = codePointLength(editPassword);
    if (passwordLength < MINIMUM_PASSWORD_LENGTH || passwordLength > MAXIMUM_PASSWORD_LENGTH) issues.editPassword = "편집 비밀번호는 1~12자로 입력해 주세요.";
    if (Object.keys(issues).length > 0) {
      setFieldErrors(issues);
      setError(null);
      requestAnimationFrame(() => errorReference.current?.focus({ preventScroll: true }));
      return;
    }
    if (masterCatalog.state !== "ready" || !masterCatalog.catalog) {
      setFieldErrors({});
      setError("프로젝트 기준정보를 확인하지 못했습니다. 다시 불러온 후 프로젝트를 만들어 주세요.");
      requestAnimationFrame(() => errorReference.current?.focus({ preventScroll: true }));
      return;
    }

    setFieldErrors({});
    setError(null);
    if (onBeginSubmission && !onBeginSubmission()) return;
    submissionRef.current = true;
    setIsSubmitting(true);
    const request: CreateProjectRequest = {
      name,
      description,
      status,
      visibility,
      ownerName: normalizedOwnerName,
      editPassword,
      businessUnitId: masterSelection.businessUnitId || null,
      productId: masterSelection.productId || null,
      siteEntityId: masterSelection.siteEntityId || null,
    };
    setEditPassword("");

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok || response.status !== 201) {
        setError(errorMessage(body));
        return;
      }

      const publicId = createdPublicId(body);
      if (!publicId) {
        setError("프로젝트 생성 응답을 확인할 수 없습니다. 새로고침 후 다시 확인해 주세요.");
        return;
      }
      router.replace(`/projects/${encodeURIComponent(publicId)}`);
    } catch {
      setError("네트워크 연결을 확인한 뒤 다시 시도해 주세요.");
    } finally {
      setEditPassword("");
      submissionRef.current = false;
      setIsSubmitting(false);
      onEndSubmission?.();
    }
  }

  return (
    <form className={`project-form project-create-form ${styles.createForm}`} noValidate onSubmit={submit}>
      <section
        aria-labelledby="project-create-basic-heading"
        className="project-create-section project-create-basic-section"
      >
        <h2 className="project-create-section-title" id="project-create-basic-heading">{t("기본 정보")}</h2>
        <div className="project-create-section-grid project-create-basic-grid">
          <div className="form-field project-create-name-field">
            <label htmlFor="project-name">{t("프로젝트 이름")}</label>
            <input
              autoComplete="off"
              disabled={isSubmitting}
              id="project-name"
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "project-name-error" : undefined}
              name="name"
              onChange={(event) => { setName(event.target.value); clearFieldError("name"); }}
              required
              value={name}
            />
            {fieldErrors.name ? <p className="form-field-error" id="project-name-error">{t(fieldErrors.name)}</p> : null}
          </div>

          <div className="form-field project-create-owner-field">
            <label htmlFor="project-owner">{t("소유자")}</label>
            <input
              autoComplete="off"
              disabled={isSubmitting}
              id="project-owner"
              aria-invalid={Boolean(fieldErrors.ownerName)}
              aria-describedby={fieldErrors.ownerName ? "project-owner-help project-owner-error" : "project-owner-help"}
              name="ownerName"
              onChange={(event) => { setOwnerName(event.target.value); clearFieldError("ownerName"); }}
              required
              value={ownerName}
            />
            <p id="project-owner-help">{t("프로젝트 담당자를 표시하는 정보이며 계정/권한과는 연결되지 않습니다. Unicode 문자 기준 최대 100자입니다.")}</p>
            {fieldErrors.ownerName ? <p className="form-field-error" id="project-owner-error">{t(fieldErrors.ownerName)}</p> : null}
          </div>

          <div className="form-field project-create-status-field">
            <label htmlFor="project-status">{t("프로젝트 상태")}</label>
            <select disabled={isSubmitting} id="project-status" name="status" value={status}
              onChange={(event) => setStatus(event.target.value as ProjectStatus)}>
              {PROJECT_STATUS_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{t(label)}</option>)}
            </select>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="project-create-classification-heading"
        className="project-create-section project-create-classification-section"
      >
        <h2 className="project-create-section-title" id="project-create-classification-heading">{t("프로젝트 분류")}</h2>
        {masterCatalog.state === "ready" && masterCatalog.catalog ? (
          <ProjectMasterSelectFields
            value={masterSelection}
            onChange={setMasterSelection}
            disabled={isSubmitting}
            catalog={masterCatalog.catalog}
          />
        ) : (
          <div className={masterCatalog.state === "error" ? "form-error" : "form-status"} role={masterCatalog.state === "error" ? "alert" : "status"}>
            <span>{masterCatalog.state === "loading" ? t("프로젝트 기준정보를 불러오는 중…") : t("프로젝트 기준정보를 불러오지 못했습니다.")}</span>
            {masterCatalog.state === "error" ? <button className="secondary-button" type="button" onClick={masterCatalog.reload}>{t("다시 시도")}</button> : null}
          </div>
        )}
      </section>

      <section
        aria-labelledby="project-create-description-heading"
        className="project-create-section project-create-description-section"
      >
        <h2 className="project-create-section-title" id="project-create-description-heading">{t("설명")}</h2>
        <div className="form-field project-create-description-field">
          <label htmlFor="project-description">{t("프로젝트 설명 ")}<span>{t("(선택)")}</span></label>
          <textarea
            disabled={isSubmitting}
            id="project-description"
            name="description"
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            value={description}
          />
        </div>
      </section>

      <section
        aria-labelledby="project-create-permission-heading"
        className="project-create-section project-create-permission-section"
      >
        <h2 className="project-create-section-title" id="project-create-permission-heading">{t("접근 및 편집 권한")}</h2>
        <fieldset className="form-field" disabled={isSubmitting}>
          <legend>{t("공개범위")}</legend>
          <label><input type="radio" name="project-visibility" value="public" checked={visibility === "public"} onChange={() => setVisibility("public")} /> {t(" 공개")}</label>
          <p>{t("목록에서 바로 열 수 있으며 편집할 때 비밀번호가 필요합니다.")}</p>
          <label><input type="radio" name="project-visibility" value="private" checked={visibility === "private"} onChange={() => setVisibility("private")} /> {t(" 비공개")}</label>
          <p>{t("목록에는 표시되지만 비밀번호 인증 후에만 일정을 열 수 있습니다.")}</p>
        </fieldset>
        <div className="form-field project-create-password-field">
          <label htmlFor="project-edit-password">{t("편집 비밀번호")}</label>
          <input
            aria-describedby={fieldErrors.editPassword ? "project-password-help project-password-error" : "project-password-help"}
            aria-invalid={Boolean(fieldErrors.editPassword)}
            autoComplete="new-password"
            disabled={isSubmitting}
            id="project-edit-password"
            minLength={MINIMUM_PASSWORD_LENGTH}
            name="editPassword"
            onChange={(event) => { setEditPassword(event.target.value); clearFieldError("editPassword"); }}
            required
            type="password"
            value={editPassword}
          />
          <p id="project-password-help">
            {t("1~12자, UTF-8 기준 최대 1,024 bytes입니다. 비공개 프로젝트를 열 때도 같은 비밀번호를 사용합니다.")}</p>
          {fieldErrors.editPassword ? <p className="form-field-error" id="project-password-error">{t(fieldErrors.editPassword)}</p> : null}
        </div>
      </section>

      {Object.keys(fieldErrors).length > 0 ? <div className="form-error" ref={errorReference} role="alert" tabIndex={-1}>
        <strong>{t("프로젝트 입력 ")}{Object.keys(fieldErrors).length}{t("곳을 확인해 주세요.")}</strong>
        <ul>{(["name", "ownerName", "editPassword"] as const).filter((field) => fieldErrors[field]).map((field) => <li key={field}><button type="button" onClick={() => document.getElementById(field === "name" ? "project-name" : field === "ownerName" ? "project-owner" : "project-edit-password")?.focus()}>{fieldErrors[field]}</button></li>)}</ul>
      </div> : error ? (
        <div className="form-error" ref={errorReference} role="alert" tabIndex={-1}>
          {t(error)}
        </div>
      ) : null}

      <button className="primary-button" disabled={isSubmitting} type="submit">
        {isSubmitting ? t("프로젝트를 만드는 중…") : t("프로젝트 만들기")}
      </button>
    </form>
  );
}
