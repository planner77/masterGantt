import { scheduleDateOrdinal } from "./schedule-view-scale";
import { dateOnlyFromLocalDate } from "./date-adapter";

export const MAX_TIMELINE_WIDTH = 1_000_000;

export function localDayOrdinal(date: Date): number {
  return Number.isFinite(date.getTime()) ? scheduleDateOrdinal(dateOnlyFromLocalDate(date)) : NaN;
}

export function todayBand(date: string, start: number, width: number, pixelsPerDay: number) {
  const left = (scheduleDateOrdinal(date) - start) * pixelsPerDay;
  if (!Number.isFinite(left) || !Number.isFinite(width) || pixelsPerDay <= 0 || left < 0 || left >= width) return null;
  return { left, width: Math.min(pixelsPerDay, width - left) };
}

export function centeredDateLeft(band: { left: number; width: number }, visibleWidth: number, capacity: number): number | null {
  if (![band.left, band.width, visibleWidth, capacity].every(Number.isFinite) ||
    band.width <= 0 || visibleWidth <= 0 || capacity < 0) return null;
  const left = Math.min(Math.floor(capacity), Math.max(0, Math.round(band.left + (band.width - visibleWidth) / 2)));
  return band.left + band.width > left && band.left < left + visibleWidth ? left : null;
}

export function millisecondsToNextLocalDay(now: Date): number {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(1, next.getTime() - now.getTime());
}

/** If the Grid and Chart share an outer scroller on narrow screens, locate
 * the visible slice of the Chart after exposing it in that scroller. */
export function chartWindow(host: HTMLElement, chart: HTMLElement, gridWidth = 0) {
  const hostLeft = host.getBoundingClientRect().left + host.clientLeft;
  const plotLeft = chart.getBoundingClientRect().left + chart.clientLeft + gridWidth;
  const plotWidth = chart.clientWidth - gridWidth;
  const plotStart = plotLeft - hostLeft + host.scrollLeft;
  const outerCapacity = Math.max(0, host.scrollWidth - host.clientWidth);
  const outerLeft = Math.max(host.scrollLeft, Math.min(outerCapacity, Math.ceil(plotStart)));
  const left = Math.max(0, outerLeft - plotStart);
  const right = Math.min(plotWidth, outerLeft + host.clientWidth - plotStart);
  return { outerLeft, left, width: Math.max(0, right - left) };
}
