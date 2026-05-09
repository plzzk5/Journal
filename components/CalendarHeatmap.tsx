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

const LEVEL_CLASS: Record<number, string> = {
  0: "border border-line bg-white",
  1: "border border-emerald-200/90 bg-emerald-100",
  2: "border border-emerald-400/90 bg-emerald-300",
  3: "border border-emerald-600 bg-emerald-500",
  4: "border border-emerald-900/40 bg-emerald-700",
};

const WEEK_DAYS = ["日", "一", "二", "三", "四", "五", "六"];

export function CalendarHeatmap({ byDay }: Props) {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());

  const { maxScore } = useMemo(() => {
    let max = 0;
    for (const k of Object.keys(byDay)) {
      const d = byDay[k];
      const score = d.totalWords + d.count * 120;
      if (score > max) max = score;
    }
    return { maxScore: Math.max(max, 1) };
  }, [byDay]);

  const allMonths = useMemo(() => {
    const months: { key: string; label: string; firstDay: Date; lastDay: Date }[] = [];
    const monthNames = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];

    for (let m = 1; m <= 12; m++) {
      const firstDay = new Date(selectedYear, m - 1, 1);
      const lastDay = new Date(selectedYear, m, 0);
      months.push({
        key: `${selectedYear}-${String(m).padStart(2, "0")}`,
        label: monthNames[m - 1],
        firstDay,
        lastDay,
      });
    }
    return months;
  }, [selectedYear]);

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

  function getMonthGrid(firstDay: Date, lastDay: Date): (string | null)[][] {
    const cols: (string | null)[][] = [];
    const weekStart = new Date(firstDay);
    weekStart.setDate(weekStart.getDate() - firstDay.getDay());

    let cursor = new Date(weekStart);
    while (cursor <= lastDay || cursor.getDay() !== 0) {
      const col: (string | null)[] = [];
      for (let i = 0; i < 7; i++) {
        const day = addDays(cursor, i);
        if (day < firstDay || day > lastDay) col.push(null);
        else col.push(localDateKey(day));
      }
      cols.push(col);
      cursor = addDays(cursor, 7);
    }
    return cols;
  }

  const todayKey = localDateKey(new Date());

  return (
    <div className="relative">
      {/* 年份选择器 */}
      <div className="mb-6 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedYear((y) => y - 1)}
          className="group inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm text-ink-muted transition hover:bg-paper-1 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <svg className="size-4 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span>上一年</span>
        </button>

        <div className="mx-4 flex items-center gap-3">
          <span className="font-serif text-2xl font-semibold text-ink">{selectedYear}</span>
          <span className="text-lg text-ink-faint">年</span>
        </div>

        <button
          type="button"
          onClick={() => setSelectedYear((y) => y + 1)}
          disabled={selectedYear >= new Date().getFullYear()}
          className="group inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm text-ink-muted transition hover:bg-paper-1 hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span>下一年</span>
          <svg className="size-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* 日历主体 */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {allMonths.map((month) => {
          const columns = getMonthGrid(month.firstDay, month.lastDay);

          return (
            <div
              key={month.key}
              className="rounded-xl border border-line bg-paper-0 p-2 transition-all duration-300 hover:border-accent/50"
            >
              {/* 月份标题 */}
              <div className="mb-1 text-center font-serif text-sm font-semibold text-ink">
                {month.label}
              </div>

              {/* 星期标题 */}
              <div className="mb-0.5 grid grid-cols-7 gap-px">
                {WEEK_DAYS.map((d, i) => (
                  <div
                    key={d}
                    className={`text-center text-[9px] leading-tight ${i === 0 || i === 6 ? "text-ink-faint" : "text-ink-muted"}`}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* 日期格子 */}
              <div className="grid grid-cols-7 gap-px">
                {columns.flatMap((week) =>
                  week.map((key, di) => {
                    if (!key) {
                      return <div key={`empty-${di}`} className="aspect-square" />;
                    }
                    const lv = intensity(key);
                    const isToday = key === todayKey;

                    return (
                      <div
                        key={key}
                        className="group relative aspect-square"
                        onMouseEnter={(e) => {
                          if (!key) return;
                          const r = e.currentTarget.getBoundingClientRect();
                          const tipText =
                            byDay[key]?.entries?.length
                              ? `${key}\n${byDay[key].entries.map((en) => `${en.title} · ${en.wordCount} 字`).join("\n")}\n共 ${byDay[key].count} 篇 · ${byDay[key].totalWords} 字`
                              : `${key}\n（当日无手记）`;
                          setTip({ x: r.left + r.width / 2, y: r.top, text: tipText });
                        }}
                        onMouseLeave={() => setTip(null)}
                      >
                        <button
                          type="button"
                          className={`size-full rounded-[2px] transition-all duration-150 ${LEVEL_CLASS[lv]} ${isToday ? "ring-1 ring-accent ring-offset-0.5" : ""}`}
                        />
                      </div>
                    );
                  }),
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tooltip */}
      {tip ? (
        <div
          role="tooltip"
          className="pointer-events-none fixed z-50 max-w-[min(90vw,18rem)] whitespace-pre-wrap rounded-lg border border-line bg-paper-1 px-3 py-2 text-left text-xs leading-relaxed text-ink shadow-lg transition-opacity duration-150"
          style={{
            left: tip.x,
            top: tip.y - 6,
            transform: "translate(-50%, -100%)",
          }}
        >
          {tip.text}
        </div>
      ) : null}

      {/* 图例 */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-ink-faint">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-sm border border-line bg-white" /> 无
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-sm border border-emerald-200/90 bg-emerald-100" /> 少
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-sm border border-emerald-400/90 bg-emerald-300" /> 中
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-sm border border-emerald-600 bg-emerald-500" /> 多
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-sm border border-emerald-900/40 bg-emerald-700" /> 很多
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-sm border border-accent ring-1 ring-accent ring-offset-0.5" /> 今日
        </span>
      </div>
    </div>
  );
}
