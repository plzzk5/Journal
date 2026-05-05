"use client";

import { useMemo, useState } from "react";
import { localDateKey } from "@/lib/dates";

export type CalendarDayData = {
  totalWords: number;
  count: number;
  entries: { title: string; wordCount: number }[];
};

type Props = {
  byDay: Record<string, CalendarDayData>;
};

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  x.setHours(0, 0, 0, 0);
  return x;
}

function startOfSunday(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - x.getDay());
  return x;
}

const LEVEL_CLASS: Record<number, string> = {
  0: "border border-line bg-white",
  1: "border border-emerald-200/90 bg-emerald-100",
  2: "border border-emerald-400/90 bg-emerald-300",
  3: "border border-emerald-600 bg-emerald-500",
  4: "border border-emerald-900/40 bg-emerald-700",
};

export function CalendarHeatmap({ byDay }: Props) {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);

  const { columns, maxScore, rangeStartKey, rangeEndKey } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const rangeEnd = new Date(today);
    const rangeStart = addDays(today, -363);

    const weekStart = startOfSunday(rangeStart);
    const cols: (string | null)[][] = [];
    let cursor = new Date(weekStart);

    while (cursor <= rangeEnd) {
      const col: (string | null)[] = [];
      for (let i = 0; i < 7; i++) {
        const day = addDays(cursor, i);
        if (day < rangeStart || day > rangeEnd) col.push(null);
        else col.push(localDateKey(day));
      }
      cols.push(col);
      const lastInCol = addDays(cursor, 6);
      if (lastInCol >= rangeEnd) break;
      cursor = addDays(cursor, 7);
    }

    let max = 0;
    for (const k of Object.keys(byDay)) {
      const d = byDay[k];
      const score = d.totalWords + d.count * 120;
      if (score > max) max = score;
    }

    return {
      columns: cols,
      maxScore: Math.max(max, 1),
      rangeStartKey: localDateKey(rangeStart),
      rangeEndKey: localDateKey(rangeEnd),
    };
  }, [byDay]);

  function intensity(key: string | null): 0 | 1 | 2 | 3 | 4 {
    if (!key) return 0;
    const d = byDay[key];
    if (!d || (d.count === 0 && d.totalWords === 0)) return 0;
    const score = d.totalWords + d.count * 120;
    const r = score / maxScore;
    if (r <= 0) return 0;
    if (r <= 0.22) return 1;
    if (r <= 0.45) return 2;
    if (r <= 0.68) return 3;
    return 4;
  }

  return (
    <div className="relative">
      <div className="overflow-x-auto pb-2 pt-1 [-webkit-overflow-scrolling:touch]">
        <div className="flex min-w-max gap-[3px]">
          {columns.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((key, di) => {
                const lv = intensity(key);
                const tipText =
                  key && byDay[key]?.entries?.length
                    ? `${key}\n${byDay[key].entries.map((e) => `${e.title} · ${e.wordCount} 字`).join("\n")}\n────────\n共 ${byDay[key].count} 篇 · ${byDay[key].totalWords} 字`
                    : key
                      ? `${key}\n（当日无手记）`
                      : "";

                if (!key) {
                  return <div key={`${wi}-${di}`} className="size-3 shrink-0" aria-hidden />;
                }

                return (
                  <button
                    key={`${wi}-${di}-${key}`}
                    type="button"
                    title={tipText.replace(/\n/g, " · ")}
                    className={`size-3 shrink-0 rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${LEVEL_CLASS[lv]}`}
                    onMouseEnter={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setTip({
                        x: r.left + r.width / 2,
                        y: r.top,
                        text: tipText,
                      });
                    }}
                    onMouseLeave={() => setTip(null)}
                    onFocus={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setTip({ x: r.left + r.width / 2, y: r.top, text: tipText });
                    }}
                    onBlur={() => setTip(null)}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {tip ? (
        <div
          role="tooltip"
          className="pointer-events-none fixed z-50 max-w-[min(90vw,18rem)] whitespace-pre-wrap rounded-lg border border-line bg-paper-1 px-3 py-2 text-left text-xs leading-relaxed text-ink shadow-lg"
          style={{
            left: tip.x,
            top: tip.y - 6,
            transform: "translate(-50%, -100%)",
          }}
        >
          {tip.text}
        </div>
      ) : null}

      <p className="mt-3 text-xs text-ink-faint">
        覆盖约一年（{rangeStartKey} 至 {rangeEndKey}）。颜色越深表示当日篇数越多、总字数越多；空白为无手记。
      </p>
    </div>
  );
}
