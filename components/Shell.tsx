import Link from "next/link";
import { NavLinks } from "./NavLinks";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 pb-12 pt-5 sm:px-6">
      <a
        href="#main-content"
        className="fixed left-4 top-2 z-[100] -translate-y-16 rounded-full bg-ink px-4 py-2 text-sm text-paper-0 transition-transform focus:translate-y-0 focus:outline-none"
      >
        跳到正文
      </a>

      <header className="mb-10 flex flex-col gap-6 border-b border-line/80 pb-8 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/" className="group inline-flex flex-col gap-1">
            <span className="font-serif text-2xl font-semibold tracking-tight text-ink transition-colors duration-200 group-hover:text-accent sm:text-[1.75rem]">
              手账本
            </span>
            <span className="text-xs leading-relaxed text-ink-faint">仅保存在本机 · 私密书写</span>
          </Link>
        </div>
        <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2" aria-label="主导航">
          <NavLinks />
        </nav>
      </header>

      <main id="main-content" className="flex-1" tabIndex={-1}>
        {children}
      </main>

      <footer className="mt-16 border-t border-line pt-8">
        <div className="mx-auto max-w-2xl space-y-2 text-center text-xs leading-relaxed text-ink-faint">
          <p>
            所有内容写入项目目录{" "}
            <code className="rounded-md bg-paper-1 px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
              journal-data/entries
            </code>{" "}
            下的 <span className="text-ink-muted">.md</span> 文件，可随时用编辑器备份。
          </p>
          <p className="text-[11px]">编辑页会在你停顿输入约一秒后自动保存，无需反复点击保存。</p>
          <p className="text-[11px]">
            <Link href="/trash" className="underline underline-offset-2 hover:text-ink-muted">回收站</Link> · 删除的篇章保留 7 天
          </p>
        </div>
      </footer>
    </div>
  );
}
