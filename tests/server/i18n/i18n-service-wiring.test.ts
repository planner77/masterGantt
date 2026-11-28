import { afterEach, expect, it, vi } from "vitest";
import { join } from "node:path";
import { openDatabase } from "../../../src/server/db/core";
import { getI18nService } from "../../../src/server/i18n/i18n-service";

const { getDatabase } = vi.hoisted(() => ({ getDatabase: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("../../../src/server/db", () => ({ getDatabase }));
afterEach(() => vi.clearAllMocks());

it("Issue #892 service factory reads the shared application SQLite connection and remains statically available", () => {
  const { database } = openDatabase({ filename: ":memory:", migrationsDirectory: join(process.cwd(), "db/migrations") });
  try {
    getDatabase.mockReturnValue(database);
    expect(getI18nService().runtime()).toEqual({ revision: 1, entries: {} });
    expect(getDatabase).toHaveBeenCalledOnce();
  } finally { database.close(); }
});
