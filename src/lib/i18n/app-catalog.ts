import { masterLogisticsMessages } from "./catalogs/master-logistics";
import { i18nAdminMessages } from "./catalogs/i18n-admin";
import { issueEquipmentMessages } from "./catalogs/issue-equipment";
import { scheduleViewMessages } from "./catalogs/schedule-views";
import { shellMessages } from "./catalogs/shell";
import { domainsMessages } from "./catalogs/domains";
import { domainErrorsMessages } from "./catalogs/domain-errors";
import { coreMessages } from "./catalogs/core";
import { phaseCMessages } from "./catalogs/phase-c";
import { workspaceVisibilityMessages } from "./catalogs/workspace-visibility";
import type { AppLocale } from "./locales";

export type MessageParameters = Readonly<Record<string, string | number | null | undefined>>;
export type MessageEntry = Readonly<{
  ko?: string;
  en: string;
  vi: string;
  plural?: Partial<Record<AppLocale, Readonly<{ one: string; other: string }>>>;
}>;
export type MessageCatalog = Readonly<Record<string, MessageEntry>>;
export const appCatalogs = [
  ["master-logistics", masterLogisticsMessages],
  ["i18n-admin", i18nAdminMessages],
  ["issue-equipment", issueEquipmentMessages],
  ["workspace-visibility", workspaceVisibilityMessages],
  ["schedule-views", scheduleViewMessages],
  ["phase-c", phaseCMessages],
  ["core", coreMessages],
  ["shell", shellMessages],
  ["domains", domainsMessages],
  ["domain-errors", domainErrorsMessages],
] as const satisfies readonly (readonly [string, MessageCatalog])[];

export const messages: MessageCatalog = Object.assign(Object.create(null), ...appCatalogs.map(([, catalog]) => catalog));

export type MessageKey = keyof typeof masterLogisticsMessages | keyof typeof i18nAdminMessages | keyof typeof issueEquipmentMessages | keyof typeof workspaceVisibilityMessages | keyof typeof scheduleViewMessages | keyof typeof coreMessages | keyof typeof shellMessages | keyof typeof domainsMessages | keyof typeof domainErrorsMessages | keyof typeof phaseCMessages;
