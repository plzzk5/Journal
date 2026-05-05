import Link from "next/link";

export default function NotFound() {
  return (
    <div className="paper-card mx-auto max-w-md p-8 text-center sm:p-10">
      <p className="text-xs font-medium uppercase tracking-widest text-ink-faint">404</p>
      <h1 className="mt-3 font-serif text-xl font-semibold text-ink">找不到这一篇</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        链接可能过期，或这篇手记已被删除。若刚删过页面，回到工作台看看列表是否已更新。
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/"
          className="inline-flex justify-center rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper-0 shadow-sm transition hover:bg-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          回工作台
        </Link>
        <Link
          href="/calendar"
          className="inline-flex justify-center rounded-full border border-line bg-paper-0 px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-paper-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          打开日历
        </Link>
      </div>
    </div>
  );
}
