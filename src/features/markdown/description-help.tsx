"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ButtonWithTooltip } from "@mdxeditor/editor";
import { useI18n } from "@/lib/i18n/provider";
import { MarkdownDescription } from "./markdown-description";
import styles from "./description-field.module.css";

import { overrideLookup } from "@/lib/i18n/override-runtime";
import { descriptionUi } from "./description-translations";
import { markdownHelpLabelKeys, markdownHelpCopy, markdownHelpExamples } from "./description-help-content";

/** Static local examples; shares the existing safe renderer and native top-layer pattern. */
export function DescriptionHelp({ overlay }: { overlay: HTMLElement }) {
  const { locale, overrides } = useI18n();
  const label = (key: string) => {
    const override = overrideLookup(`mdx.ui:${key}`, locale, overrides);
    return typeof override === "string" ? override : descriptionUi[locale][key];
  };
  const ui = { title: label("helpTitle"), close: label("helpClose"), syntax: label("helpSource"), result: label("helpResult"), note: label("helpNote"),
    shortcut: markdownHelpCopy[locale].shortcut, labels: markdownHelpLabelKeys.map(label) };
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const host = overlay.closest("dialog, [role='dialog']") ?? overlay;
  const close = (restore: boolean) => {
    panel.current?.hidePopover();
    setOpen(false);
    if (restore) trigger.current?.focus({ preventScroll: true });
  };
  useLayoutEffect(() => {
    if (!open || !panel.current) return;
    panel.current.showPopover();
    panel.current.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault(); event.stopImmediatePropagation();
      panel.current?.hidePopover(); setOpen(false); trigger.current?.focus({ preventScroll: true });
    };
    const outside = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || panel.current?.contains(event.target) || trigger.current?.contains(event.target)) return;
      panel.current?.hidePopover(); setOpen(false);
    };
    document.addEventListener("keydown", escape, true);
    document.addEventListener("pointerdown", outside, true);
    return () => {
      document.removeEventListener("keydown", escape, true);
      document.removeEventListener("pointerdown", outside, true);
    };
  }, [open]);
  return <>
    <ButtonWithTooltip type="button" className={styles.helpTrigger} ref={trigger} title={`${ui.title} (${ui.shortcut})`} aria-haspopup="dialog" aria-expanded={open} aria-controls={id}
      onPointerDown={event => event.preventDefault()} onClick={() => open ? close(true) : setOpen(true)}>
      <span aria-hidden="true">?</span>
    </ButtonWithTooltip>
    {open ? createPortal(<div ref={panel} id={id} role="dialog" aria-label={ui.title} popover="manual" tabIndex={-1} className={styles.helpPanel}>
      <header><strong>{ui.title}</strong><button type="button" onClick={() => close(true)}>{ui.close}</button></header>
      <p>{ui.note}</p>
      {markdownHelpExamples.map((example, index) => <section key={index}>
        <h2>{ui.labels[index]}</h2>
        <div className={styles.helpExample}><div><h3>{ui.syntax}</h3><pre>{example}</pre></div>
          <div><h3>{ui.result}</h3><MarkdownDescription value={example} format="markdown" /></div></div>
      </section>)}
    </div>, host) : null}
  </>;
}
