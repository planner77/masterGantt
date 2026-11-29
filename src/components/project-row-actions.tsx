"use client";

import { useI18n } from "../lib/i18n/provider";


import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { IdentifierDetails } from "./identifier-details";
import { WorkspaceDialog } from "./workspace-dialog";
import { ProjectLinkButton } from "@/components/project-link-button";
import type { ProjectListItemDto } from "@/contracts/projects";
import styles from "./project-row-actions.module.css";

type MenuPosition = { top: number; left: number };
type TriggerRect = Pick<DOMRect, "top" | "right" | "bottom" | "left">;

function projectPath(publicId: string): string {
  return `/projects/${encodeURIComponent(publicId)}`;
}

export function ProjectRowActions({ project, projectUrl, disabled, onDelete, onPrivateOpen }: Readonly<{
  project: ProjectListItemDto;
  projectUrl: string | null;
  disabled: boolean;
  onDelete: (project: ProjectListItemDto, restoreTarget: HTMLElement) => void | Promise<void>;
  onPrivateOpen?: (project: ProjectListItemDto, restoreTarget: HTMLElement, copy: boolean) => void;
}>) {
  const { t } = useI18n();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const triggerRectAtOpenRef = useRef<TriggerRect | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [identityOpen, setIdentityOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition>({ top: 0, left: 0 });

  function closeMenu(restoreFocus: boolean) {
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  }

  function openMenu() {
    const trigger = triggerRef.current;
    if (!trigger || disabled) return;
    const rect = trigger.getBoundingClientRect();
    triggerRectAtOpenRef.current = {
      top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left,
    };
    const menuWidth = 208;
    const menuHeight = 214;
    const gutter = 8;
    setPosition({
      top: Math.max(gutter, Math.min(rect.bottom + 6, window.innerHeight - menuHeight - gutter)),
      left: Math.max(gutter, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - gutter)),
    });
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    const firstItem = menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])');
    firstItem?.focus();

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    }
    function onResize() {
      setOpen(false);
    }
    function onScroll() {
      const trigger = triggerRef.current;
      const origin = triggerRectAtOpenRef.current;
      if (!trigger?.isConnected || !origin) {
        setOpen(false);
        return;
      }
      const current = trigger.getBoundingClientRect();
      if (Math.abs(current.top - origin.top) > 0.25
        || Math.abs(current.right - origin.right) > 0.25
        || Math.abs(current.bottom - origin.bottom) > 0.25
        || Math.abs(current.left - origin.left) > 0.25) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open]);

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []);
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key === "Tab") {
      closeMenu(false);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) || items.length === 0) return;
    event.preventDefault();
    const current = Math.max(0, items.indexOf(document.activeElement as HTMLElement));
    const next = event.key === "Home" ? 0
      : event.key === "End" ? items.length - 1
        : event.key === "ArrowDown" ? (current + 1) % items.length
          : (current - 1 + items.length) % items.length;
    items[next]?.focus();
  }

  return <div className={styles.root}>
    <button ref={triggerRef} type="button" className={styles.trigger}
      aria-label={t("{value0} 프로젝트 작업", { value0: project.name })}
      aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
      disabled={disabled}
      onClick={() => open ? closeMenu(true) : openMenu()}>
      <span aria-hidden="true">•••</span>
    </button>
    {open ? createPortal(
      <div id={menuId} ref={menuRef} role="menu" aria-label={t("{value0} 프로젝트 작업", { value0: project.name })}
        className={styles.menu} style={{ top: position.top, left: position.left }}
        onKeyDown={handleMenuKeyDown}>
        {project.visibility === "private"
          ? <button role="menuitem" type="button" tabIndex={-1} className={styles.menuItem}
              onClick={() => { const trigger = triggerRef.current; closeMenu(true); if (trigger) onPrivateOpen?.(project, trigger, true); }}>{t("프로젝트 복사")}</button>
          : <Link role="menuitem" tabIndex={-1} className={styles.menuItem}
              href={`${projectPath(project.publicId)}?copy=1`}
              onClick={() => closeMenu(false)}>{t("프로젝트 복사")}</Link>}
        <ProjectLinkButton projectName={project.name} projectUrl={projectUrl}
          className={styles.menuItem} role="menuitem" tabIndex={-1} onActionComplete={() => closeMenu(true)} />
        <button type="button" role="menuitem" tabIndex={-1} className={styles.menuItem}
          onClick={() => { closeMenu(false); setIdentityOpen(true); }}>{t("식별 정보")}</button>
        <div className={styles.separator} role="separator" />
        <button role="menuitem" tabIndex={-1} type="button" className={`${styles.menuItem} ${styles.destructive}`}
          onClick={() => {
            const restoreTarget = triggerRef.current;
            closeMenu(true);
            if (restoreTarget) void onDelete(project, restoreTarget);
          }}>{t("삭제")}</button>
      </div>,
      document.body,
    ) : null}
    {identityOpen ? <WorkspaceDialog title={project.name} restoreFocusRef={triggerRef} onClose={() => setIdentityOpen(false)}>
      <IdentifierDetails initiallyOpen identifiers={[{ label: "Project ID", value: project.publicId }]} />
    </WorkspaceDialog> : null}
  </div>;
}
