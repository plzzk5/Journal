import Link from "next/link";
import { formatDiaryDateZh } from "@/lib/dates";
import { listEntries } from "@/lib/entries";

function monthKeyFromDiary(ymd: string) {
  const [y, m] = ymd.split("-").map(Number);
  return `${y} 年 ${m} 月`;
}

export default async function HomePage() {
  const entries = await listEntries();
  const count = entries.length;

  const groups = new Map<string, typeof entries>();
  for (const e of entries) {
    const k = monthKeyFromDiary(e.diaryDate);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(e);
  }

  return (
    <div>
      <section className="paper-card relative mb-12 overflow-hidden p-6 sm:p-10">
        <div className="tape-top absolute left-8 top-0 w-36" aria-hidden />
        <p className="text-xs font-medium uppercase tracking-widest text-ink-faint">工作台</p>
        <h1 className="mt-3 font-serif text-2xl font-semibold leading-snug text-ink sm:text-[1.75rem]">
          想为本子添上哪一段？
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-muted">
          正文用 Markdown，手记<strong className="font-medium text-ink">日期</strong>
          可在编辑里自选（默认当天）；列表按手记日期排列。停下打字会自动保存。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/entry/new"
            className="inline-flex rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper-0 shadow-md transition hover:bg-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            写一页
          </Link>
          <Link
            href="/calendar"
            className="inline-flex rounded-full border border-line bg-paper-0 px-5 py-3 text-sm font-medium text-ink transition hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            手记日历
          </Link>
        </div>
      </section>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-serif text-lg font-semibold text-ink">时间轴</h2>
          <p className="mt-1 text-xs text-ink-faint">
            {count === 0
              ? "还没有篇章，点上方「写一页」开始。"
              : `共 ${count} 篇，按手记日期从新到旧；同一天多篇按最近编辑在前。`}
          </p>
        </div>
      </div>

      {count === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-paper-1/40 px-6 py-14 text-center">
          <p className="font-serif text-base text-ink-muted">本子还是崭新的。</p>
          <p className="mt-2 text-sm text-ink-faint">从上方「写一页」开始，内容只留在你的设备上。</p>
          <Link
            href="/entry/new"
            className="mt-6 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper-0 shadow-sm transition hover:bg-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            新开一页
          </Link>
        </div>
      ) : (
        <ol className="relative space-y-12 border-l border-line pl-6 sm:pl-8">
          {[...groups.entries()].map(([month, items]) => (
            <li key={month}>
              <h2 className="-ml-1 mb-5 font-serif text-lg font-semibold text-ink">
                <span
                  className="absolute -left-[5px] mt-1.5 size-2.5 rounded-full bg-accent ring-4 ring-paper-0"
                  aria-hidden
                />
                {month}
                <span className="ml-2 text-xs font-normal text-ink-faint">（{items.length} 篇）</span>
              </h2>
              <ul className="space-y-1">
                {items.map((e) => {
                  const t = e.title?.trim() || "未命名篇章";
                  return (
                    <li key={e.id}>
                      <Link
                        href={`/entry/${e.id}`}
                        className="group flex flex-col gap-0.5 rounded-xl border border-transparent px-3 py-2.5 transition-colors duration-200 hover:border-line hover:bg-paper-1 sm:flex-row sm:items-baseline sm:justify-between"
                      >
                        <span className="font-medium text-ink group-hover:text-accent">{t}</span>
                        <time className="shrink-0 text-xs text-ink-faint" dateTime={e.diaryDate}>
                          手记 {formatDiaryDateZh(e.diaryDate)}
                        </time>
                      </Link>
                      {e.excerpt ? (
                        <p className="px-3 pb-2 text-xs leading-relaxed text-ink-muted line-clamp-2">{e.excerpt}</p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
