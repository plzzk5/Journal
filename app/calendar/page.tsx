import { CalendarHeatmap, type CalendarDayData } from "@/components/CalendarHeatmap";
import { listEntries } from "@/lib/entries";

export default async function CalendarPage() {
  const entries = await listEntries();
  const byDay: Record<string, CalendarDayData> = {};

  for (const e of entries) {
    const k = e.diaryDate;
    if (!byDay[k]) {
      byDay[k] = { totalWords: 0, count: 0, entries: [] };
    }
    byDay[k].count += 1;
    byDay[k].totalWords += e.wordCount;
    byDay[k].entries.push({
      title: e.title?.trim() || "未命名篇章",
      wordCount: e.wordCount,
    });
  }

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-serif text-2xl font-semibold text-ink">手记日历</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
          按<strong className="font-medium text-ink">手记日期</strong>汇总（非编辑保存时间）。格子越深表示当日提交越多、字数越多；鼠标悬停或键盘聚焦可查看标题与字数。
        </p>
      </header>

      <div className="paper-card p-5 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-2">
            <span className="size-3 rounded-sm border border-line bg-white" /> 无
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-3 rounded-sm border border-emerald-200 bg-emerald-100" /> 少
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-3 rounded-sm border border-emerald-600 bg-emerald-500" /> 多
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-3 rounded-sm border border-emerald-900/40 bg-emerald-700" /> 很多
          </span>
        </div>
        <CalendarHeatmap byDay={byDay} />
      </div>
    </div>
  );
}
