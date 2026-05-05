"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function NewEntryPage() {
  const router = useRouter();
  const started = useRef(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      try {
        const res = await fetch("/api/entries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ template: "daily" }),
        });
        if (!res.ok) throw new Error();
        const { id } = (await res.json()) as { id: string };
        router.replace(`/entry/${id}`);
      } catch {
        setErr("暂时连不上保存服务。请确认本机已运行 npm run dev 或 npm start，然后重试。");
      }
    })();
  }, [router]);

  return (
    <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <div
        className="size-9 animate-spin rounded-full border-2 border-line border-t-accent"
        style={{ animationDuration: "0.85s" }}
        aria-hidden
      />
      <div>
        <p className="text-sm font-medium text-ink">{err ? "出了一点问题" : "正在打开空白页"}</p>
        <p className="mt-2 max-w-sm text-xs leading-relaxed text-ink-muted">
          {err ?? "马上进入编辑界面，手记类型可在页面里随时修改。"}
        </p>
        {err ? (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-full border border-line bg-paper-1 px-4 py-2 text-sm text-ink transition hover:bg-paper-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            重试
          </button>
        ) : null}
      </div>
    </div>
  );
}
