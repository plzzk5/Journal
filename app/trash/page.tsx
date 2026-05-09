import Link from "next/link";
import { listTrash } from "@/lib/entries";
import { TrashClient } from "@/components/TrashClient";

export default async function TrashPage() {
  const items = await listTrash();

  return (
    <div>
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink">回收站</h1>
          <p className="mt-2 text-sm text-ink-muted">
            删除的文件保留 7 天，之后自动清除。
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1 rounded-full border border-line bg-paper-1 px-4 py-2 text-sm font-medium text-ink-muted transition hover:bg-paper-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          ← 返回首页
        </Link>
      </header>

      <TrashClient initialItems={items} />
    </div>
  );
}
