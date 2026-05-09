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

  const totalWords = entries.reduce((sum, e) => sum + e.wordCount, 0);
  const streakDays = count > 0 ? new Set(entries.map((e) => e.diaryDate)).size : 0;

  return (
    <div>
      <section className="paper-card relative mb-12 overflow-hidden p-6 sm:p-10">
        <div className="tape-top absolute left-8 top-0 w-36" aria-hidden />

        {count === 0 ? (
          <div className="py-4 text-center">
            <h1 className="font-serif text-2xl font-semibold text-ink sm:text-[1.75rem]">
              终于等到你 ✨
            </h1>
            <p className="mt-4 max-w-md mx-auto text-sm text-ink-muted">
              这里是你的私人角落，可以写写心情、记录日常，或者就发发呆。没人会看到，只有你自己。
            </p>
            <div className="mt-8 flex flex-col items-center gap-3">
              <Link
                href="/entry/new"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-8 py-3 text-sm font-medium text-paper-0 shadow-md transition hover:bg-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                写点什么吧
              </Link>
              <span className="text-xs text-ink-faint">自动保存，不用担心丢失</span>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl font-semibold text-ink sm:text-[1.75rem]">
                  {getGreeting()} ✎
                </h1>
                <p className="mt-2 text-sm text-ink-muted">
                  {streakDays >= 7
                    ? `连续记录了 ${streakDays} 天，真棒！`
                    : streakDays >= 3
                      ? `已经有 ${streakDays} 天的故事了`
                      : `最近有在写呢`}
                </p>
              </div>
              <div className="flex gap-3">
                <Link
                  href="/entry/new"
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper-0 shadow-md transition hover:bg-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  写一页
                </Link>
                <Link
                  href="/calendar"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-paper-0 px-5 py-2.5 text-sm font-medium text-ink transition hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  历年足迹
                </Link>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-4">
              <div className="flex items-center gap-2 rounded-lg bg-paper-0 px-4 py-2">
                <svg className="size-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm text-ink-muted">
                  <strong className="text-ink font-medium">{count}</strong> 篇手记
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-paper-0 px-4 py-2">
                <svg className="size-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                <span className="text-sm text-ink-muted">
                  <strong className="text-ink font-medium">{totalWords.toLocaleString()}</strong> 字
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-paper-0 px-4 py-2">
                <svg className="size-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm text-ink-muted">
                  <strong className="text-ink font-medium">{streakDays}</strong> 天
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {count > 0 && (
        <>
          <div className="mb-6">
            <h2 className="font-serif text-lg font-semibold text-ink">时光走廊</h2>
          </div>

          <ol className="relative space-y-12 border-l border-line pl-6 sm:pl-8">
            {[...groups.entries()].map(([month, items]) => (
              <li key={month}>
                <h3 className="-ml-1 mb-5 font-serif text-lg font-semibold text-ink">
                  <span
                    className="absolute -left-[5px] mt-1.5 size-2.5 rounded-full bg-accent ring-4 ring-paper-0"
                    aria-hidden
                  />
                  {month}
                  <span className="ml-2 text-xs font-normal text-ink-faint">（{items.length} 篇）</span>
                </h3>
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
                            {formatDiaryDateZh(e.diaryDate)}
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
        </>
      )}
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 6) return "夜深了，注意休息";
  if (hour < 9) return "早安，今天想写点什么";
  if (hour < 12) return "上午好";
  if (hour < 14) return "午安，吃了吗";
  if (hour < 18) return "下午好，休息一下";
  if (hour < 22) return "晚上好 ᕕ( ᐛ )ᕗ";
  return "夜深了，注意休息";
}
