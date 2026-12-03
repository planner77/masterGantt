import { useEffect, useState } from "react";
import { todayLocalDateString } from "@/lib/date-display";
import { millisecondsToNextLocalDay } from "./timeline-today";

export function useGanttToday(active: boolean) {
  const [date, setDate] = useState("");
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(timer);
      if (document.visibilityState !== "visible") return;
      const now = new Date();
      setDate(todayLocalDateString(now));
      timer = setTimeout(refresh, millisecondsToNextLocalDay(now));
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [active]);
  return [date, setDate] as const;
}
