import { describe, expect, it } from "vitest";
import { centeredDateLeft, localDayOrdinal, millisecondsToNextLocalDay, todayBand } from "../../../src/features/gantt/timeline-today";

describe("Today timeline coordinates", () => {
  it("places Friday four days into an ISO week across the year boundary", () => {
    const origin = localDayOrdinal(new Date(2026, 11, 28));
    expect(todayBand("2027-01-01", origin, 68, 68 / 7)).toEqual({ left: 4 * 68 / 7, width: 68 / 7 });
    expect(todayBand("2026-12-27", origin, 68, 68 / 7)).toBeNull();
    expect(todayBand("2027-01-04", origin, 68, 68 / 7)).toBeNull();
  });

  it("centers a visible day and rejects a physical clamp that cannot show it", () => {
    expect(centeredDateLeft({ left: 860, width: 36 }, 400, 1000)).toBe(678);
    expect(centeredDateLeft({ left: 860, width: 36 }, 400, 500)).toBe(500);
    expect(centeredDateLeft({ left: 860, width: 36 }, 400, 400)).toBeNull();
    expect(centeredDateLeft({ left: 0, width: 36 }, 0, 0)).toBeNull();
  });

  it("uses browser calendar boundaries for dates and midnight refresh", () => {
    const night = new Date(2026, 2, 8, 23, 59, 59, 500);
    expect(millisecondsToNextLocalDay(night)).toBe(500);
    expect(localDayOrdinal(new Date(2026, 2, 9)) - localDayOrdinal(new Date(2026, 2, 8))).toBe(1);
  });
});
