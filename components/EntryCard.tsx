import Link from "next/link";
import { formatDiaryDateZh } from "@/lib/dates";
import { isMoodColorHex } from "@/lib/mood-colors";
import type { EntrySummary } from "@/lib/types";

const tplLabel: Record<string, string> = {
  daily: "日常",
  travel: "旅行",
  note: "随感",
};

export function EntryCard({ entry }: { entry: EntrySummary }) {
  const title = entry.title?.trim() || "未命名篇章";
  const label = `打开「${title}」继续编辑`;

  return (
    <Link
      href={`/entry/${entry.id}`}
      aria-label={label}
      className="group block rounded-card outline-none transition-transform duration-200 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper-0"
    >
      <article className="paper-card relative h-full overflow-hidden p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
        <div className="tape-top absolute left-1/2 top-0 w-28 -translate-x-1/2" aria-hidden />
        <div className="mt-2 flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            {isMoodColorHex(entry.mood) ? (
              <span
                className="mt-1.5 size-3 shrink-0 rounded-full ring-2 ring-white/90 shadow-sm"
                style={{ backgroundColor: entry.mood }}
                title="本篇心情/天气色标"
                aria-hidden
              />
            ) : null}
            <h2 className="min-w-0 font-serif text-lg font-semibold leading-snug text-ink group-hover:text-accent">
              {title}
            </h2>
          </div>
          <span className="shrink-0 rounded-full bg-paper-2 px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
            {tplLabel[entry.template] ?? entry.template}
          </span>
        </div>
        <p className="mt-3 line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-ink-muted">
          {entry.excerpt || "正文还是空白，点进来写下第一行吧。"}
        </p>
        {entry.tags.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {entry.tags.slice(0, 4).map((t) => (
              <span key={t} className="rounded-md bg-paper-0 px-2 py-0.5 text-[11px] text-ink-muted">
                {t}
              </span>
            ))}
          </div>
        ) : null}
        <div className="mt-5 flex items-center justify-between border-t border-line/60 pt-4 text-xs text-ink-faint">
          <div>
            <time dateTime={entry.diaryDate} className="text-ink-muted">
              手记 {formatDiaryDateZh(entry.diaryDate)}
            </time>
            <span className="mt-0.5 block text-[10px] text-ink-faint">
              编辑{" "}
              {new Date(entry.updatedAt).toLocaleString("zh-CN", {
                month: "numeric",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          <span className="font-medium text-accent opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            继续写 →
          </span>
        </div>
      </article>
    </Link>
  );
}
