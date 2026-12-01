"use client";

import { useLayoutEffect, useRef, useState, type ReactNode, type SyntheticEvent } from "react";
import { useI18n } from "@/lib/i18n/provider";
import styles from "./project-issue-workspace.module.css";

type Props = {
  id: string;
  label: string;
  browseLabel: string;
  open: boolean;
  disabled: boolean;
  value: string;
  maxLength: number;
  onSearch: (value: string) => void;
  onBrowse: () => void;
  onClose: () => void;
  children: (close: (event: SyntheticEvent<HTMLElement>) => void) => ReactNode;
  summary?: ReactNode;
};

export function IssueRelationSearch({ id, label, browseLabel, open, disabled, value, maxLength,
  onSearch, onBrowse, onClose, children, summary }: Props) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [fromBrowse, setFromBrowse] = useState(false);
  const composing = useRef(false);
  const [composition, setComposition] = useState<string | null>(null);
  const panelId = id + "-picker";
  const visible = open && !disabled;

  useLayoutEffect(() => {
    if (!visible) return;
    const place = () => {
      const trigger = input.current, result = panel.current;
      const body = trigger?.closest<HTMLElement>('[data-editor-body="issue"]');
      if (!trigger || !result || !body) return;
      const anchor = trigger.getBoundingClientRect();
      const viewport = body.getBoundingClientRect();
      const bottom = result.previousElementSibling?.getBoundingClientRect().bottom ?? anchor.bottom;
      // Keep the panel inside the existing editor's scroll owner when there is no room.
      result.dataset.anchored = String(window.innerWidth >= 1024 &&
        anchor.top >= viewport.top && viewport.bottom - bottom >= 320);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [visible]);

  function close(event: SyntheticEvent<HTMLElement>, browseClicked = false) {
    onClose();
    const root = event.currentTarget.closest('[data-issue-relation-search]');
    root?.querySelector<HTMLElement>(fromBrowse || browseClicked ? '[data-relation-browse]' : 'input')?.focus();
  }

  return <div className={styles.relationSearch} data-issue-relation-search onBlur={event => {
    if (visible && !event.currentTarget.contains(event.relatedTarget)) onClose();
  }} onKeyDown={event => {
    if (event.nativeEvent.isComposing || composing.current) {
      if (event.key === "Escape" || event.key === "Enter") event.stopPropagation();
      return;
    }
    if (event.key === "Escape" && visible) {
      event.preventDefault();
      event.stopPropagation();
      close(event);
    }
    if (event.key === "Enter" && event.target === input.current) event.preventDefault();
  }}>
    <label className={styles.relationLabel} htmlFor={id}>{t(label)}</label>
    <div className={styles.relationControl}>
      <input id={id} ref={input} type="text" disabled={disabled} value={composition ?? value} maxLength={maxLength}
        autoComplete="off" aria-controls={visible ? panelId : undefined}
        onFocus={event => { if (!visible) event.currentTarget.select(); }}
        onCompositionStart={event => { composing.current = true; setComposition(event.currentTarget.value); }}
        onCompositionEnd={event => {
          composing.current = false;
          setComposition(null);
          setFromBrowse(false);
          onSearch(event.currentTarget.value);
        }}
        onChange={event => {
          if (composing.current) { setComposition(event.currentTarget.value); return; }
          setFromBrowse(false);
          onSearch(event.currentTarget.value);
        }} />
      <button data-relation-browse className={`secondary-button ${styles.relationBrowse}`} type="button"
        aria-label={t(browseLabel)} aria-expanded={visible} aria-controls={visible ? panelId : undefined}
        disabled={disabled} onClick={event => {
          setFromBrowse(true);
          if (visible) close(event, true);
          else onBrowse();
        }}><span aria-hidden="true">▾</span></button>
    </div>
    {summary}
    {visible ? <div ref={panel} id={panelId} className={styles.relationPanel} role="region" aria-label={t(browseLabel)}>
      {children(close)}
    </div> : null}
  </div>;
}
