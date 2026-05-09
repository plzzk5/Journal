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

  const totalDays = new Set(entries.map((e) => e.diaryDate)).size;
  const currentYear = new Date().getFullYear();

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-serif text-2xl font-semibold text-ink">历年足迹</h1>
        <p className="mt-2 max-w-xl text-sm text-ink-muted">
          {totalDays > 0
            ? `你已经在 ${currentYear} 年的 ${totalDays} 天留下了文字。颜色越深 = 写得越多。`
            : "还没有记录，开始写第一篇吧！"}
        </p>
      </header>

      <div className="paper-card p-5 sm:p-8">
        <CalendarHeatmap byDay={byDay} />
      </div>
    </div>
  );
}
