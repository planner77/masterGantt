import "server-only";
import { getDatabase } from "../db";
import { I18nService } from "./i18n-service-core";

export function getI18nService(): I18nService { return new I18nService(getDatabase()); }
