"use client";

import { useI18n } from "../lib/i18n/provider";


import { useContext, useEffect, useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { WorkspaceMessageContext } from "./workspace-message-context";
import styles from "./workspace-feedback.module.css";

export function WorkspaceDialog({ title, children, onClose, onEscape, onAfterClose, busy = false, feedback = true, restoreFocusRef, initialFocusRef, size = "standard", scrollBody = false, controlledEscape = false }: Readonly<{
  title: string; children: ReactNode; onClose: () => void; onEscape?: () => void; busy?: boolean; feedback?: boolean;
  /** Runs after native close and trigger restoration, including effect cleanup. */
  onAfterClose?: () => void;
  restoreFocusRef?: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  size?: "standard" | "wide";
  scrollBody?: boolean;
  controlledEscape?: boolean;
}>) {
  const { t } = useI18n();
  const reference = useRef<HTMLDialogElement>(null);
  const afterCloseReference = useRef(onAfterClose);
  useLayoutEffect(() => { afterCloseReference.current = onAfterClose; }, [onAfterClose]);
  const titleId = useId();
  const message = useContext(WorkspaceMessageContext);
  useEffect(() => {
    const dialog = reference.current;
    // 비동기 조회 중 호출 버튼이 disabled 되면 activeElement가 이미 바뀔 수 있다.
    // 호출 시점에 보존한 버튼을 우선하고, 동기 모달은 기존 activeElement를 사용한다.
    const trigger = restoreFocusRef?.current ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    if (!dialog) return;
    const { scrollX, scrollY } = window;
    dialog.showModal();
    initialFocusRef?.current?.focus({ preventScroll: true });
    window.scrollTo(scrollX, scrollY);
    return () => {
      dialog.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
      afterCloseReference.current?.();
    };
  }, [restoreFocusRef, initialFocusRef]);
  useLayoutEffect(() => {
    if (!busy) return;
    const dialog = reference.current;
    if (!dialog) return;
    const guardPendingEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !dialog.open || !dialog.matches(":modal")) return;
      // Native backdrops hit-test to their modal owner, including body focus
      // after a submitted control is disabled. A nested modal owns its Escape.
      if (document.elementFromPoint(0, 0)?.closest("dialog") !== dialog) return;
      event.preventDefault();
    };
    // Rapid repeated Escape can produce a non-cancelable native close request.
    // Install before the busy DOM commit can receive another key event.
    document.addEventListener("keydown", guardPendingEscape, true);
    return () => document.removeEventListener("keydown", guardPendingEscape, true);
  }, [busy]);
  return <dialog ref={reference} className={`${styles.dialog} ${size === "wide" ? styles.dialogWide : ""} ${scrollBody ? styles.dialogScrollBody : ""}`} aria-labelledby={titleId}
    onCancel={(event) => { event.preventDefault(); if (!busy) (onEscape ?? onClose)(); }}
    onKeyDown={(event) => {
      if (controlledEscape && event.key === "Escape" && !event.defaultPrevented) {
        const openDialogs = document.querySelectorAll("dialog[open]");
        if (openDialogs.item(openDialogs.length - 1) !== event.currentTarget) return;
        // Own repeated Escape before native close-watcher handling can bypass draft confirmation.
        event.preventDefault();
        event.stopPropagation();
        if (!busy) (onEscape ?? onClose)();
        return;
      }
      if (event.key !== "Tab" || !(event.target instanceof HTMLElement) || event.target.closest("dialog") !== event.currentTarget) return;
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], summary, [tabindex]'))
        .filter((element) => element.tabIndex >= 0 && !element.matches(":disabled") && !element.closest("[hidden], [inert]") && element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first || !last) { event.preventDefault(); event.currentTarget.focus(); return; }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }}>
    <div className={styles.dialogHeading}>
      <h2 id={titleId}>{title}</h2>
      <button className="secondary-button" type="button" disabled={busy} onClick={onClose} aria-label={t("{value0} 닫기", { value0: title })}>{t("닫기")}</button>
    </div>
    {children}
    {feedback ? <div className={`${styles.toast} ${message ? styles.toastVisible : ""}`} role="status" aria-live="polite" aria-atomic="true">{t(message)}</div> : null}
  </dialog>;
}
